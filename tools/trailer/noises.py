"""Every noise in the film, made from nothing (numpy, scipy): footsteps, fire, falling stars, steam, monsters and one goose."""
import numpy as np
from scipy.signal import butter, istft, sosfilt, stft

SR, END = 44100, 80.
rng = np.random.default_rng(41)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
T = lambda d: np.arange(int(d * SR)) / SR


def flt(x, lo=None, hi=None, n=2):
    if lo: x = sosfilt(butter(n, lo, 'high', fs=SR, output='sos'), x, axis=0)
    if hi: x = sosfilt(butter(n, hi, 'low', fs=SR, output='sos'), x, axis=0)
    return x


def env(t, d, a, r): return np.clip(t / a, 0, 1) ** 1.5 * np.clip((d - t) / r, 0, 1)
def noise(d): return rng.normal(size=int(d * SR))
def bump(u): return np.sin(np.pi * np.clip(u, 0, 1))
def norm(x): return x / (np.abs(x).max() + 1e-9)


def sweep(d, f0, f1, width=.5, curve=1., amp=bump):
    """air whose pitch moves from f0 to f1"""
    f, t, Z = stft(noise(d), SR, nperseg=2048); u = np.clip(t / d, 0, 1); c = f0 * (f1 / f0) ** (u ** curve)
    Z = Z * np.exp(-(np.log2(np.maximum(f, 20)[:, None] / c[None]) / width) ** 2); x = istft(Z, SR, nperseg=2048)[1][:int(d * SR)]
    return norm(np.pad(x, (0, int(d * SR) - len(x)))) * amp(T(d) / d)


def hall(d=3.2, wet=.9):
    """a big stone room: a few early walls, then the air"""
    t = T(d); ir = np.stack([(flt(noise(d), 160, 7500, 1) * np.exp(-t * 6.9 / d) * .7 + flt(noise(d), 160, 2600, 1) * np.exp(-t * 4.6 / d) * .5) * np.clip(t / .03, 0, 1) for _ in (0, 1)], 1)
    for i, (a, g) in enumerate(((.013, .5), (.021, .42), (.034, .36), (.047, .3), (.063, .24))): ir[int(a * SR), i % 2] += g * 6; ir[int((a + .004) * SR), 1 - i % 2] += g * 4
    return ir / np.sqrt((ir ** 2).sum(0)) * wet


# ------------------------------------------------------------------ things that are hit
def boom(d=3.4, f=52): t = T(d); return np.tanh(2.1 * np.sin(2 * np.pi * (28 * t + (f - 28) * (1 - np.exp(-t * 5)) / 5)) * np.exp(-t * 1.35)) + flt(noise(d), 40, 900) * np.exp(-t * 7) * .8
def thud(d=.5, f=70): t = T(d); return np.sin(2 * np.pi * (f * t + f * .06 * (1 - np.exp(-t * 30)))) * np.exp(-t * 13) + flt(noise(d), 120, 1800) * np.exp(-t * 45) * .5
def anvil(f=1240, d=1.8): t = T(d); return sum(a * np.sin(2 * np.pi * f * r * t + r) * np.exp(-t * k) for r, a, k in ((1, 1, 5), (1.52, .8, 6), (2.31, .7, 8), (3.17, .5, 10), (4.6, .4, 16), (.5, .5, 5))) * .5 + flt(noise(d), 2500) * np.exp(-t * 130) * .7
def tick(f=2400, d=.06): t = T(d); return np.sin(2 * np.pi * f * t) * np.exp(-t * 140) + flt(noise(d), 3000) * np.exp(-t * 300) * .4
def wood(f=620, d=.18): t = T(d); return np.sin(2 * np.pi * f * t * (1 + .02 * np.exp(-t * 60))) * np.exp(-t * 38) + .5 * np.sin(2 * np.pi * f * 2.7 * t) * np.exp(-t * 60) + flt(noise(d), 900, 5000) * np.exp(-t * 120) * .5
def step_(): d = .32; t = T(d); return flt(noise(d), 90, 420) * np.exp(-t * 30) * 2.6 + flt(noise(d), 1300, 6000) * (np.exp(-t * 60) + .5 * np.exp(-np.abs(t - .07) * 60)) * .28
def ding(m, d=3.): t = T(d); f = hz(m); return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for r, a, k in ((1, 1, 1.4), (2.01, .5, 2.4), (2.76, .35, 3.4), (5.4, .2, 7)))
def crack(d=2.4): t = T(d); return flt(noise(d), 700, 9000) * sum(np.exp(-np.abs(t - a) * 60) * (t >= a) * g for a, g in ((0, 1), (.04, .7), (.1, .55), (.17, .35), (.29, .2))) + flt(noise(d), 28, 300, 3) * np.exp(-t * 1.6) * 4 * (1 + .7 * np.interp(t, np.linspace(0, d, 22), rng.uniform(-1, 1, 22)))


# ------------------------------------------------------------------ things that breathe
def fire(d, lo=300, hi=5200):
    t = T(d); c = np.zeros(len(t)); k = (rng.random(int(26 * d)) * len(t)).astype(int); c[k] = rng.random(len(k)) ** 2; c = np.convolve(c, np.exp(-np.arange(500) / 60) * rng.normal(size=500), 'same')
    return flt(noise(d), lo, hi, 1) * (.7 + .3 * np.interp(t, np.linspace(0, d, int(18 * d) + 2), rng.random(int(18 * d) + 2))) * .35 + c * .9


def throat(d, f, bend, rough=31, wet=((190, 1.4), (520, 1.1), (1300, .5)), air=.5, a=.12, r=.6):
    """a very large animal. bend: its pitch over time, 0 to 1"""
    t = T(d); u = t / d; p = f * np.interp(u, np.linspace(0, 1, len(bend)), bend) * (1 + .05 * np.interp(t, np.linspace(0, d, int(40 * d)), rng.normal(size=int(40 * d)))); ph = 2 * np.pi * np.cumsum(p) / SR
    g = sum(np.sin(h * ph + rng.uniform(0, 6)) / h ** .6 for h in range(1, 30)) * .22 + np.sign(np.sin(ph)) * .4; x = (g * (1 + .8 * np.sin(2 * np.pi * rough * t)) + noise(d) * air) * env(t, d, a, d * r)
    return norm(np.tanh(sum(sosfilt(butter(2, (c * .75, c * 1.3), 'band', fs=SR, output='sos'), x) * k for c, k in wet) * 2.4))


def honk(d=.42, f=352):
    """HONK"""
    t = T(d); u = t / d; p = f * (1 + .34 * np.exp(-((u - .30) / .22) ** 2) - .22 * np.clip((u - .55) / .45, 0, 1)) * (1 + .012 * np.sin(2 * np.pi * 38 * t)); ph = np.cumsum(p) / SR
    x = (np.where(ph % 1 < .28, 1., -.39) + .15 * noise(d)) * (1 + .35 * np.sin(2 * np.pi * 74 * t)); y = sum(sosfilt(butter(2, (c * .82, c * 1.2), 'band', fs=SR, output='sos'), x) * g for c, g in ((620, .7), (1150, 1.5), (1950, 1.0), (3100, .5)))
    return norm(np.tanh(y * 2.2)) * env(t, d, .012, .11)


def chirp(): d = rng.uniform(.06, .16); t = T(d); f = rng.uniform(2600, 4600); return np.sin(2 * np.pi * np.cumsum(f * (1 + rng.choice([-1, 1]) * .28 * t / d + .06 * np.sin(2 * np.pi * rng.uniform(18, 40) * t))) / SR) * bump(t / d)
def flap(d=.55): t = T(d); return flt(noise(d), 40, 700) * bump(t / d) ** 2 * (1 + .5 * np.sin(2 * np.pi * 23 * t)) + flt(noise(d), 40, 130) * bump(t / d) ** 3 * 2.
def bubbles(d): x = np.zeros(int(d * SR)); [x.__iadd__(place(x, i, np.sin(2 * np.pi * np.cumsum(f * (1 + 1.1 * T(.09) / .09)) / SR) * np.exp(-T(.09) * 40))) for i, f in zip((rng.random(int(34 * d)) * (len(x) - 5000)).astype(int), rng.uniform(260, 1100, int(34 * d)))]; return x
def place(x, i, y): z = np.zeros_like(x); z[i:i + len(y)] = y * rng.uniform(.3, 1); return z
def coin(): t = T(.4); return (np.sin(2 * np.pi * 2093 * t) * (t < .07) + np.sin(2 * np.pi * 2794 * t) * (t >= .07) * np.exp(-(t - .07) * 11)) * .8


def riser(d, m=50):
    t = T(d); u = t / d; ph = 2 * np.pi * np.cumsum(hz(m) * 2 ** (u ** 1.6)) / SR; s = sum(np.sin(h * ph * k) / h ** 1.2 for h in range(1, 9) for k in (1, 1.004, 1.498)) * .1
    return (sweep(d, 300, 7000, .8, 1.3, lambda v: v ** 2.4) * .9 + s * u ** 2.6 * .6) * np.clip((d - t) / .012, 0, 1)


def braam(m, d=2.6):
    t = T(d); f = hz(m); y = 0
    for k, g in ((0, 1), (.08, .8), (-12, 1.1), (7, .45), (12, .3)):
        ph = 2 * np.pi * f * 2 ** (k / 12) * t; e = env(t, d, .03, d * .75); y = y + g * sum(np.sin(h * ph) * np.exp(-h * (.62 - .42 * e)) for h in range(1, 20)) * e
    return np.tanh(y * .5 * (1 + .1 * np.sin(2 * np.pi * 27 * t))) * np.exp(-t * .8)


# ------------------------------------------------------------------ the film, noise by noise
def effects():
    n = int((END + 4) * SR); dry, wet = np.zeros((n, 2)), np.zeros((n, 2))

    def put(at, x, vol=1., pan=0., send=.35, to=None):
        """to: where it has got to by the end, if it moves"""
        i = int(round(at * SR)); a = (np.linspace(pan, pan if to is None else to, len(x)) + 1) * np.pi / 4
        if i < 0: x, a, i = x[-i:], a[-i:], 0
        x = x[:max(0, n - i)]; a = a[:len(x)]; x = np.stack([x * np.cos(a), x * np.sin(a)], 1) * vol; dry[i:i + len(x)] += x; wet[i:i + len(x)] += x * send

    def whoosh(at, d=.55, f0=300, f1=3600, v=.22, side=1): put(at - d * .6, sweep(d, f0, f1, .7, 1, lambda u: np.sin(np.pi * np.clip(u, 0, 1) ** 1.6)), v, -.8 * side, .3, .8 * side)
    def slam(at, v=1., m=38, big=True): put(at, boom(), .62 * v, 0, .15); put(at, flt(noise(1.8), 2600) * np.exp(-T(1.8) * 4), .035 * v, 0, .6); big and put(at, braam(m), .20 * v, 0, .4)

    # I. night
    t = T(15.2); put(0, flt(noise(15.2), 120, 620, 1) * (.55 + .45 * np.sin(2 * np.pi * .13 * t + 1) * np.sin(2 * np.pi * .31 * t)) * np.clip(t / .8, 0, 1) * np.clip((15.2 - t) / .3, 0, 1), .034, -.3, .4, .4)
    put(1.0, flt(noise(.45), 1800, 9000) * (np.exp(-np.abs(T(.45) - .05) * 38) + .35 * np.exp(-T(.45) * 7)), .20, -.15, .4); put(1.06, sweep(.7, 180, 900, 1.1, 1, lambda u: np.exp(-u * 4) * np.clip(u * 30, 0, 1)), .34, -.15, .5); put(1.1, fire(4.3) * np.clip(T(4.3) * 4, 0, 1) * np.clip((4.3 - T(4.3)) / .5, 0, 1), .06, -.25, .2)
    for i, a in enumerate(np.arange(5.55, 9.0, .526)): put(a, step_(), .34, -.12 if i % 2 else .12, .5); put(a + .2, anvil(3900 + 300 * (i % 3), .25), .018, .35, .6)
    put(9.0, fire(2.6) * bump(T(2.6) / 5.2), .05, .3, .3); whoosh(9.0, .9, 200, 1400, .06)
    # II. the star, and the day after it
    put(12.5, sweep(2.5, 3200, 420, .35, 1.4, lambda u: u ** 2.2 * np.clip((1 - u) * 60, 0, 1)), .42, .8, .5, .1); put(12.5, flt(noise(2.5), 30, 190) * (T(2.5) / 2.5) ** 3, .9, .4, .2, 0); put(13.0, riser(2.0, 45), .40, 0, .3)
    slam(15.0, 1.35, 38); put(15.0, crack(3.2), .30, 0, .5); put(15.04, sweep(.96, 5200, 240, 1.2, .5, lambda u: (1 - u) ** 1.4), .30, 0, .6); put(15.3, sweep(.72, 260, 5400, .8, 1.3, lambda u: u ** 2.2), .34, 0, .3)
    slam(16.0, .8, 38, False)
    for i in range(30): put(16.15 + 1.9 * (i / 30) ** .85 + rng.random() * .05, wood(rng.choice([392, 440, 494, 587, 659, 784]) * rng.choice([.5, 1]), .2), .13, rng.uniform(-.8, .8), .35); i % 3 or put(16.15 + 1.9 * (i / 30) + .02, thud(.3, 95), .16, rng.uniform(-.6, .6), .2)
    for i in range(26): put(16.6 + rng.random() * 3.2, chirp(), .022, rng.uniform(-.9, .9), .5)
    for a in (20, 22, 24): whoosh(a, .6, 260, 3400, .17, (-1) ** int(a / 2))
    t = T(2.2); put(19.9, flt(noise(2.2), 200, 1700) * bump(t / 2.2) * (.5 + .5 * np.sin(2 * np.pi * .8 * t)), .06, -.4, .3, .4)
    for a, f in ((20.4, 1500), (20.62, 1350), (21.2, 1560)): d = .24; q = T(d); put(a, np.sin(2 * np.pi * np.cumsum(f * (1 + .25 * np.sin(np.pi * q / d))) / SR) * bump(q / d) * (1 + .5 * np.sin(2 * np.pi * 60 * q)), .035, .6, .7)
    put(22, fire(2.0) * bump(T(2.0) / 2.0), .08, 0, .3); put(22, sweep(2.0, 700, 1500, .3, 1, lambda u: np.sin(np.pi * u) ** 2), .05, .5, .6, -.5); put(24, sweep(2.0, 420, 900, .5, 1, lambda u: np.sin(np.pi * u) ** 2), .06, -.6, .6, .6)
    for i, a in enumerate((26, 26.5, 27, 27.5)): whoosh(a, .34, 320, 4600, .22, (-1) ** i); slam(a, .42, 38, False)
    put(26.05, sum(anvil(f, .8)[:int(.8 * SR)] for f in (700, 940)), .05, .3, .5); put(27.05, tick(1800), .2, -.2, .4), put(27.3, tick(1500), .2, -.2, .4), put(27.55, tick(1800), .2, .2, .4), put(27.8, tick(1500), .2, .2, .4)
    # III. the game
    for i, a in enumerate((28, 30, 32, 34, 36, 38, 39, 42)): whoosh(a, .42, 380, 5200, .16, (-1) ** i); put(a, thud(.4, 80), .34, 0, .2)
    for a in (28.7, 29.2, 29.7): put(a, wood(760, .12), .10, .3, .3); put(a + .06, coin(), .035, .3, .5)
    for i in range(16): put(30.35 + i * .062, tick(rng.uniform(1500, 2100), .03), .045, -.2, .2)
    slam(32.45, .5, 38, False); put(32.45, ding(86, 2.4), .06, .2, .8); put(32.6, ding(90, 2.4), .05, -.2, .8)
    put(34.1, ding(79, 2.6), .10, -.3, .7); t = T(2.); put(34, flt(noise(2.), 180, 1500) * bump(t / 2) * (.6 + .4 * np.sin(2 * np.pi * .9 * t)), .08, .4, .3, -.4)
    for a, f in ((36.3, 1500), (36.85, 1320), (37.35, 1650), (37.8, 1400)): put(a, sweep(.16, 900, 5200, .7), .16, -.4, .2, .3); put(a + .1, anvil(f, .7), .10, .3, .5); put(a + .1, thud(.3, 90), .22, .3, .2)
    for a, f in ((38.2, 330), (38.55, 392), (38.88, 440)): d = .22; q = T(d); put(a, np.sin(2 * np.pi * np.cumsum(f * (1 + 1.4 * np.exp(-q * 16))) / SR) * np.exp(-q * 14), .24, rng.uniform(-.4, .4), .3); put(a, wood(300, .15), .16, 0, .2)
    put(39.15, sweep(.35, 400, 2600, .4, 1, lambda u: u), .10, 0, .3); put(39.5, ding(81, 2.2), .22, .1, .7); put(39.5, thud(.3, 110), .3, 0, .2)
    for i in range(4): put(40 + i * .5, tick(1500 if i % 2 else 1900), .07, -.3, .5)
    put(40.2, sweep(1.6, 240, 330, .4, 1, lambda u: np.sin(np.pi * u) ** 2), .05, .3, .3)
    put(42.05, sweep(1.6, 2400, 6000, .3, 1, bump), .035, 0, .9); put(43.0, riser(1.0, 57), .34, 0, .3)
    # IV. what is in the way
    slam(44, 1.0, 38); slam(45, 1.15, 38); [put(44.03 + i * .031, flt(noise(.09), 1500, 7000) * np.exp(-T(.09) * 50), .07, rng.uniform(-.8, .8), .2) for i in range(30)]; put(45.35, riser(.65, 50), .30, 0, .3)
    slam(46, .8, 38, False); put(46.05, flt(noise(.9), 2200, 9000) * np.exp(-T(.9) * 3.4), .10, .5, .3); [put(46.15 + i * .125, tick(900 + 300 * (i % 2), .05), .13, -.3, .3) for i in range(6)]; put(46.55, sweep(.45, 200, 1200, .7, 1, lambda u: u ** 1.5), .30, .5, .2, 0)
    slam(47.0, 1.35, 38); put(47.0, anvil(420, 2.2), .24, .1, .5); put(47.0, anvil(980, 1.6), .14, -.2, .5); [put(47.1 + rng.random() * .5, anvil(rng.uniform(1500, 3800), .4), .03, rng.uniform(-.8, .8), .4) for _ in range(9)]; put(47.9, flt(noise(.7), 1800, 8000) * np.exp(-T(.7) * 4), .08, -.4, .3)
    slam(48.5, .9, 43); put(48.5, bubbles(2.4) * bump(T(2.4) / 2.6 + .1), .10, -.2, .5); put(48.9, throat(1.9, 58, (.7, 1.25, 1.0, .6), 9, ((160, 1.6), (420, 1.0), (900, .25)), .12, .25, .5), .32, 0, .9); put(48.5, flt(noise(2.5), 30, 240) * bump(T(2.5) / 2.5), .5, 0, .2)
    slam(51.0, 1.0, 39); put(51.0, flt(noise(1.0), 40, 700) * np.exp(-T(1.0) * 3), .5, 0, .3); put(51.95, throat(1.15, 74, (.8, 1.5, 1.35, .7)), .62, 0, .6); put(51.0, fire(2.0), .10, .3, .2)
    slam(53.0, .8, 41); put(53.15, flap(), .36, -.5, .3); put(53.62, flap(.45), .32, .5, .3); put(53.6, sweep(.4, 900, 300, .8, 1, lambda u: u), .14, 0, .4); put(53.98, throat(1.4, 104, (.8, 1.6, 1.5, 1.1, .7), 37, ((260, 1.2), (780, 1.2), (1900, .7)), .6, .05, .5), .46, .1, .6); slam(54.0, .8, 45, False)
    d = 1.45; t = T(d); put(53.98, (flt(noise(d), 60, 900) * 1.5 + flt(noise(d), 900, 7000) * .5) * env(t, d, .06, .35) * (1 + .3 * np.sin(2 * np.pi * 17 * t)), .30, .1, .4, .8)
    slam(55.5, 1.2, 38); put(55.95, crack(2.0), .34, -.6, .5); put(56.75, crack(1.6), .30, .6, .5); put(57.4, crack(.9), .36, 0, .5); put(56.0, throat(1.95, 41, (.8, 1.0, 1.2, 1.5), 23, ((120, 1.6), (380, 1.1), (1500, .4)), .5, .5, .05), .42, 0, .7); put(56.4, riser(1.58, 38), .38, 0, .2); [put(57.0 + .125 * i, thud(.2, 60), .3 + .04 * i, 0, .1) for i in range(8)]
    # V. a nice day
    t = T(4.7); put(58.3, flt(noise(4.7), 200, 900, 1) * np.clip(t / .5, 0, 1) * np.clip((4.7 - t) / .1, 0, 1), .012, 0, .2); [put(a, chirp(), .034, rng.uniform(-.9, .9), .5) for a in np.r_[58.45 + rng.random(17) * 2.0, 61.95 + rng.random(5) * .9]]
    put(60.6, honk(.44), .95, .15, .1); put(60.6, thud(.4, 95), .35, 0, .1); put(60.6, flt(noise(.3), 500, 6000) * np.exp(-T(.3) * 14), .14, .1, .1); put(60.62, flap(.5), .22, .3, .1); slam(61.1, .9, 38); put(62.0, honk(.16, 300), .20, .2, .2)
    # VI. everything
    put(62.55, riser(.45, 57), .3, 0, .2)
    for i in range(8): a = 63 + i * .5; whoosh(a, .34, 340, 5000, .20, (-1) ** i); slam(a, .5 if i else .9, 38, False)
    put(64.55, throat(.45, 104, (1.2, 1.6, 1.0), 37), .22, .2, .4); put(65.05, anvil(1500, .5), .10, .2, .4); put(66.02, anvil(1250, .6), .12, -.2, .4); put(66.5, crack(.6), .18, 0, .4)
    for k in range(9): put(67.12 + .25 * ((k * 4) % 9), sweep(1.1, 500, 2600, .5, .6, lambda u: np.exp(-u * 3.4) * np.clip(u * 25, 0, 1)), .07, (k - 4) / 5, .8)
    t = T(4.); put(67, flt(noise(4.), 140, 560, 1) * bump(t / 4), .022, -.3, .4, .3)
    # VII. the star
    for i in range(20): put(71.2 + 1.7 * (i / 20) ** .7, anvil(rng.uniform(2400, 5200), .5), .010 + .0010 * i, rng.uniform(-.9, .9), .8)
    put(71.0, riser(2.0, 50), .46, 0, .3); put(72.3, sweep(.7, 700, 6500, .5, 1.2, lambda u: u ** 2), .22, 0, .4); slam(73.0, 1.4, 38); put(73.0, crack(2.4), .12, 0, .6); put(73.0, ding(86, 5), .10, 0, 1.); put(73.05, sweep(1.6, 6000, 900, .8, .6, lambda u: (1 - u) ** 2), .16, 0, .8)
    slam(77.0, .8, 38, False); put(75.4, ding(81, 2.5), .04, .3, .9); put(76.4, ding(86, 2.5), .04, -.3, .9)
    return dry, wet
