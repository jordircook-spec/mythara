"""The film: every shot, word and cut.   python film.py <stage> <work> <pc|phone> look <t,t,...>      a sheet of stills
                                         python film.py <stage> <work> <pc|phone> make <from> <to> <out.mp4>"""
import json, math, os, subprocess, sys, time
import cv2
import numpy as np
from world import *
import cast as K

SHOTS, END = [], 80.


def shot(a, b, **k):
    def go(fn): SHOTS.append((a, b, fn, k)); return fn
    return go


class Film:
    def __init__(s, stage, work, shape, scale=1.):
        s.W = World(stage, shape, scale); s.work, s.phone, s.pc, s.scale = work, shape == 'phone', shape == 'pc', scale; s.w, s.h = s.W.w, s.W.h; s.who, s.keep = {}, {}

    def lens(s, f): return (f * .72, f * 1.28) if s.phone else (f * 16 / 9, f)

    def actor(s, cls):
        if cls not in s.who: s.who[cls] = cls(s.W)
        return s.who[cls]

    def once(s, k, fn):
        if k not in s.keep: s.keep[k] = fn()
        return s.keep[k]


# ------------------------------------------------------------------ things in the air
def specks(n, t, lo, hi, size=.012, c=(1, .8, .5), a=1., drift=(0, 0, .1), seed=0, wander=.3, near=None, reach=2.):
    """motes in a box, drifting and wrapping round; brighter near a lamp"""
    r = np.random.default_rng(seed); lo, hi = V(*lo), V(*hi); p = r.random((n, 3)); ph = r.random((n, 3)) * 6.28; q = lo + (p * (hi - lo) + V(*drift) * t * (.6 + .8 * r.random((n, 1)))) % (hi - lo)
    q += wander * np.sin(t * (.5 + r.random((n, 3))) + ph); b = a * (.4 + .6 * r.random(n)) * (.7 + .3 * np.sin(t * 5 * r.random(n) + ph[:, 0]))
    if near is not None: b = b * np.exp(-(np.linalg.norm(q - V(*near), axis=1) / reach) ** 2)
    return np.c_[q, size * (.5 + r.random(n)), np.tile(V(*c), (n, 1)), b].astype('f')


def burst(n, t, at, speed=4., life=1.4, size=.03, c=(1, .7, .3), a=3., g=-6., seed=0, up=.4, flat=1.):
    """sparks thrown out from a point, t seconds ago"""
    if t < 0 or t > life * 1.3: return np.zeros((0, 8), 'f')
    r = np.random.default_rng(seed); d = r.normal(size=(n, 3)) * V(1, 1, flat); d /= np.linalg.norm(d, axis=1, keepdims=True); d[:, 2] = d[:, 2] * .8 + up; v = d * speed * (.25 + r.random((n, 1))); l = life * (.4 + .9 * r.random(n)); u = t / l
    k = 1.6; q = V(*at) + v * (1 - math.exp(-k * t)) / k + V(0, 0, .5 * g) * t * t * .5; b = a * np.clip(1 - u, 0, 1) ** 1.5
    return np.c_[q, size * (.4 + r.random(n)) * np.clip(1.2 - u, 0, 1), np.tile(V(*c), (n, 1)), b].astype('f')[u < 1]


def ribbon(P, size, c, a, n=60, tail=2.):
    """a bright line of light along points, fading to its tail"""
    q = np.array([path(P, i / (n - 1)) for i in range(n)]); u = np.linspace(0, 1, n); return np.c_[q, size * (.25 + .75 * u), np.tile(V(*c), (n, 1)), a * u ** tail].astype('f')


def disc(at, r, n, size, c, a, wob_=0., t=0.):
    th = np.linspace(0, 2 * np.pi, n, endpoint=False); k = r * (1 + wob_ * np.sin(th * 7 + t * 3)); return np.c_[at[0] + k * np.cos(th), at[1] + k * np.sin(th), np.full(n, at[2]), np.full(n, size), np.tile(V(*c), (n, 1)), np.full(n, a)].astype('f')


halo = lambda at, size, c, a: np.array([[*at, size, *c, a]], 'f')
air = lambda *x: np.concatenate([q for q in x if len(q)]) if any(len(q) for q in x) else None
shake = lambda t, a, k=0: V(wob(t * 6, k), wob(t * 6.7, k + 2), wob(t * 5.9, k + 4)) * a
WARM, COLD = V(1.9, 1.02, .36), V(.42, .62, 1.15)
FORTY = dict(day=0., tintN=V(.62, .76, 1.08) * .92, exposure=1.2, mist=(.034, .056, .105, .042), stars=.6, back=(.012, .020, .040), skyN=1.15)
MOON = V(.42, .62, 1.15)


def wayfarer(F, t, at, yaw, scale=1.25, **k):
    """the hero, standing at a place and facing a way, and the light they carry"""
    h = F.actor(K.Hero).go(t, **k); M = move(at) @ rot(yaw, 'z') @ size(scale); return h, M, h.where('lamp', M)


# ================================================================== I. what was forgotten
@shot(0, 5.4)
def strike(F, t, d):
    s = F.W.get('the_forty'); s.reset(); p = (0, 3.3, s.ground(0, 3.3)); on = ramp(t, 1.0, 1.12) * (1 + 1.6 * hit(t, 1.05, .5)) * flick(t) if t > 1 else 0.
    if 1.16 < t < 1.3: on *= .25
    h, M, L = wayfarer(F, t, p, .12, nod=lerp(.42, .06, soft(ramp(t, 1.7, 3.6))), lift=lerp(-.35, .08, soft(ramp(t, 1.2, 3.4))), near=.38, wind=.35)
    u = soft(ramp(t, .9, 5.4)); head = V(0, 3.3, p[2] + 2.02); to = lerp(L + V(.10, 0, -.02), lerp(L, head, .62), u); eye = to + V(lerp(-.25, .30, u), -lerp(1.05, 2.45, u), lerp(.0, -.06, u)) + shake(t, .006)
    return dict(FORTY, cam=look(eye, to), tan=F.lens(.30 if F.pc else .37), sky='the_forty', time=t, draw=[('the_forty', dict(stone=.17)), ('hero', dict(model=M, figure=True, day=1., tint=V(.5, .62, .95) * .11, glow=on, rim=COLD * .45 * ramp(t, .4, 2.5), rimD=(.5, .8, .5)))],
                lights=[(L, WARM * 2.3 * on, 1.15)], shadow=True, soften=.02, dof=1.0, focus=float(np.linalg.norm(eye - lerp(L, head, u * .8))), bloom=.75, fade=ramp(t, .5, 1.) if t < 1 else 1., vig=.65,
                dots=air(specks(130, t, (-1.6, 2.0, .4), (1.6, 4.6, 3.0), .007, (1, .72, .38), 1.6 * min(1, on), near=L, reach=1.3), burst(46, t - 1.02, L, 1.5, .8, .012, (1, .75, .4), 6., -3, 3), halo(L, .34, (1, .55, .18), .8 * on)), stars=.5 * ramp(t, 1.5, 4))


@shot(5.4, 9.0)
def avenue(F, t, d):
    s = F.W.get('the_forty'); s.reset(); y = 4.2 + 1.05 * t; p = (.0, y, s.ground(0, y) + .02)
    h, M, L = wayfarer(F, t + 3, p, math.pi - .06, walk=1., lift=.12, wind=.9)
    eye = V(lerp(.95, .35, soft(t / d)), y - lerp(3.6, 3.1, t / d) - (0 if F.pc else .9), p[2] + lerp(1.0, 1.5, t / d)) + shake(t, .012); to = V(-.15, y + 4, p[2] + lerp(2.1, 1.85, t / d))
    return dict(FORTY, cam=look(eye, to), tan=F.lens(.44 if F.pc else .66), sky='the_forty', time=t, draw=[('the_forty', dict(stone=.17)), ('hero', dict(model=M, figure=True, day=1., tint=V(.5, .62, .95) * .13, glow=flick(t), rim=COLD * .8))],
                lights=[(L, WARM * 3.4 * flick(t), 3.0), (V(7, y + 1, 7), MOON * 2.6, 7.)], shadow=True, soften=.02, dof=.35, focus=3.6, bloom=.7, vig=.55, blobs=[(p[0], p[1], p[2], .7)],
                dots=air(specks(420, t, (-4, y - 3, .2), (4, y + 9, 4), .010, (1, .75, .42), 1.1, near=L, reach=2.6), halo(L, .5, (1, .55, .18), .55)))


@shot(9.0, 11.6)
def face(F, t, d):
    s = F.W.get('the_forty'); s.reset(); y = 9.; k = V(-2.7, y, s.ground(-2.7, y) - .1 + .95 * 2.62); u = soft(ramp(t, 0, d)); L = k + V(lerp(2.0, 1.15, u), lerp(-1.5, -.30, u), lerp(-1.55, -.10, u)); L = L + V(0, 0, .02 * wob(t * 2))
    eye = k + V(lerp(1.45, 1.05, u), lerp(-1.55, -1.35, u), lerp(-.35, .02, u)) + shake(t, .006); to = k + V(.10, 0, lerp(-.10, .06, u))
    return dict(FORTY, cam=look(eye, to), tan=F.lens(.36), sky='the_forty', time=t, draw=[('the_forty', dict(stone=.17))], lights=[(L, WARM * 5.2 * flick(t), .95), (k + V(3.5, 3.0, 2.6), MOON * 2.4, 3.4)], shadow=True, soften=.03, dof=.5, focus=1.7, bloom=.8, vig=.6,
                dots=air(specks(160, t, tuple(k - 1.6), tuple(k + 1.6), .006, (1, .75, .42), 1.4, near=L, reach=1.2), halo(L, .05, (1, .55, .18), .0)))


# ================================================================== II. raise them
def village(F):
    s = F.W.get('winnow')
    def go():
        c = s.pivot[12]; q = s.v - c; blades = (s.g == 12) & (q[:, 1] < -.95 * 1.7) if (s.g == 12).any() else None; hub = s.v[blades].mean(0); k = s.split(blades, hub); return k
    return s, F.once('blades', go)


FALL = V(1.5, 9.0, .1)


@shot(11.6, 20.0)
def dawn(F, t, d):
    """one unbroken shot: the dark valley, the star, the day it brings and everything that comes back with it"""
    s, blade = village(F); s.reset(); BANG = 3.4; GO = 4.4; g = t - GO
    for i, p in enumerate(s.pid):
        q = s.pivot[i]; r = float(np.hypot(q[0] - FALL[0], q[1] - FALL[1]))
        if p == -1 and i == 508: continue
        if i >= 586 and p == -1: s.pose(i, size(ramp(g, 1.5, 2.2))) if g < 2.2 else None; continue
        far = q[1] > 24 or 12 <= p <= 14
        if far: continue
        tall = p in (0, 1, 2, 3, 4, 5, -2); b = .1 + r * .10 + .35 * rnd(i) if not (p == -1 and i > 528) else 1.5 + .012 * (i % 19) + .2 * ((i - 529) // 19)
        if 15 <= p <= 17: b = .05 + r * .09 + .3 * rnd(i)
        if 6 <= p <= 11: b = 1.0 + r * .10 + .5 * rnd(i)
        if p in (4, -2): b = .25
        u = clamp((g - b) / (.9 if p in (4, -2) else .5)); z = max(1e-3, back(u, 2.2)) if u > 0 else 1e-3
        if p == -2:
            c, m = s.pivot[i], s.pivot[12]; a = -.9 * g - 2.2 * (1 - math.exp(-max(0, g - .6) * 1.2)); s.m[i] = move(*m) @ size(lerp(1.25, 1, u) * min(1, z * 1.2), None, z) @ move(*(c - m)) @ rot(a if g > 0 else 0, 'y') @ move(*-c); continue
        if u < 1 or p in range(6, 12):
            hop = .10 * abs(math.sin((g - b) * 7 + i)) if 6 <= p <= 11 and u >= 1 else 0.
            s.pose(i, move(0, 0, hop) @ size(lerp(.4, 1, min(1, u * 1.6)) if tall else max(z, 1e-3), None, z))
    bang = t - BANG; star = clamp((t - .9) / (BANG - .9)); sk = [(26, 58, 34), (15, 36, 20), (5.5, 17, 7.5), tuple(FALL)]; at = path(sk, star ** 1.7); day = 0 if g < 0 else 1
    px = -1.3 if F.pc else -.5; hp = V(px, 1.6, s.ground(px, 1.6)); up = soft(ramp(t, 1.4, 2.6)); h, M, L = wayfarer(F, t, hp, math.pi - lerp(.1, -.55, up) * .4, nod=-.22 * up * (1 - ramp(t, 3, 3.4)), wind=.6 + 1.6 * hit(t, BANG, 1.2), lift=.0)
    e0 = V(px + 1.25, -3.6, hp[2] + 1.05); u = soft(ramp(t, GO - .1, d + .5)); eye = path([e0, e0 + V(.2, .6, .1), V(2.6, .2, 2.9), V(1.6, 1.2, 5.4)], u) + shake(t, .008 + .07 * hit(t, BANG, .7) + .05 * hit(t, GO, .8)); to = path([V(px + .9, 9, 3.2), V(.5, 11, 2.4), V(0, 13, 2.0), V(0, 14, 1.6)], u)
    fl = 5.5 * hit(t, BANG, .8) + 3 * hit(t, GO, .8); glow_ = (0 if t < .9 else .5 + 1.4 * star ** 3) if bang < 0 else 0.
    return dict(cam=look(eye, to, .0), tan=F.lens(.46 if F.pc else .56), sky='winnow', time=t, day=float(day), skyDay=soft(ramp(g, .0, 1.1)), wipe=V(*FALL[:2], 0, 34 * max(0, g) ** 1.25), wipeSoft=2.2, tintN=V(.8, .9, 1.15) * 1.15, stars=1.1 * (1 - ramp(g, 0, .8)), drift=.0, exposure=1.08,
                draw=[('winnow', dict(glow=lerp(1, 1.7, 1 - ramp(g, 1, 2.6)))), ('hero', dict(model=M, figure=True, day=1., tint=lerp(V(.5, .62, .95) * .16, V(1, .95, .85) * .75, soft(ramp(g, 0, .9))), glow=1., rim=lerp(COLD * .55, V(1.6, 1.1, .6), ramp(g, 0, .6)) + V(1, .8, .5) * fl * .5, rimD=(0, 1, .4)))],
                lights=[(FALL + V(0, 0, .5) if bang > 0 else at, V(1.6, 1.25, .8) * (9 * hit(t, BANG, 2.2) + glow_ * 6 * star ** 2), 5.), (L, WARM * 1.6 * flick(t) * (1 - day), 1.5)], shadow=False, blobs=[(*hp, .75)],
                rays=.0, sun=(12, 40, 14), bloom=.6, dof=.0, sat=1.18, fade=1., flash=V(1, .93, .8) * min(.92, .75 * hit(t, BANG, .55) + .5 * hit(t, GO, .5)), vig=.45, ab=.004 * hit(t, BANG, .6), grain=.02,
                dots=air(ribbon([path(sk, max(0, star ** 1.7 - k * .05 * star)) for k in range(8, -1, -1)], .10 + .25 * star, (1, .86, .6), 2.4 * min(1, star * 5), 90) if 0 < star < 1 else np.zeros((0, 8)), halo(at, .35 + 1.7 * star ** 2, (1, .85, .6), 3. * min(1, star * 6)) if 0 < star < 1 else np.zeros((0, 8)),
                         burst(500, bang, FALL, 9, 1.7, .05, (1, .75, .4), 5, -7, 5, .55), halo(FALL + V(0, 0, .3), 3 + bang * 9, (1, .8, .5), 9 * hit(t, BANG, .9)) if bang > 0 else np.zeros((0, 8)),
                         disc(FALL + V(0, 0, .25), 34 * max(0, g) ** 1.25, 1400, .16, (1, .74, .36), 3.2 * (1 - ramp(g, .3, 1.5)), .02, t) if g > 0 else np.zeros((0, 8)), specks(500, t, (-9, -2, .1), (9, 18, 6), .018, (1, .8, .45), 1.6 * ramp(g, .2, 1) * (1 - ramp(g, 2.6, 4)), (0, 0, 1.2), 7)))


# ------------------------------------------------------------------ words
WORDS = []


def say(a, b, text, **k): WORDS.append((a, b, text, k))


def letters(F, text, font, px, gold, track, shade, most=1.):
    """a line of words drawn once: colour, solidity and where each letter begins"""
    from PIL import Image, ImageDraw, ImageFont, ImageFilter
    px = max(8, int(px * F.scale)); f = ImageFont.truetype(f'{F.W.dir}/{font}.ttf', px)
    wide = (f.getlength(text) + track * px * (len(text) - 1)) / F.w
    if F.phone and wide > most: px = int(px * most / wide); f = ImageFont.truetype(f'{F.W.dir}/{font}.ttf', px)   # clear of the edges, however much it grows
    t = track * px; x = 0; xs = []
    for i, c in enumerate(text): xs.append(x); x += f.getlength(text[i:i + 2]) - (f.getlength(text[i + 1:i + 2]) if i + 1 < len(text) else 0) + t
    pad = int(px * .9); w, h = int(x - t + 2 * pad), int(px * 1.35 + 2 * pad); m = Image.new('L', (w, h)); d = ImageDraw.Draw(m)
    for c, q in zip(text, xs): d.text((pad + q, pad), c, 255, f)
    M = np.asarray(m, 'f') / 255; y = np.clip((np.arange(h) - pad - px * .22) / (px * .86), 0, 1)[:, None]
    lerp3 = lambda A, B, u: np.array(A)[None, None] * (1 - u[..., None]) + np.array(B)[None, None] * u[..., None]
    col = np.where((y < .52)[..., None], lerp3((186, 240, 255), (92, 196, 250), y / .52), lerp3((60, 150, 226), (110, 214, 255), (y - .52) / .48)) if gold else lerp3((250, 253, 255), (206, 226, 238), y)
    col = np.broadcast_to(col, (h, w, 3)).astype('f'); e = np.asarray(m.filter(ImageFilter.GaussianBlur(px * .02 + .6)), 'f') / 255; lit = np.clip((e - np.roll(e, (max(1, px // 60),) * 2, (0, 1))) * 3, -1, 1); col = np.clip(col * (1 + .28 * lit[..., None]), 0, 255)
    sh = np.maximum(np.asarray(m.filter(ImageFilter.GaussianBlur(px * .28)), 'f') * 1.25, np.asarray(m.filter(ImageFilter.GaussianBlur(px * .06)), 'f') * 1.1) / 255 * shade; gl = np.asarray(m.filter(ImageFilter.GaussianBlur(px * .16)), 'f') / 255
    return col, M, np.clip(sh, 0, .92), gl, pad, (w, h)


def lay(img, F, T):
    """puts the words on the picture"""
    for a, b, text, k in WORDS:
        if not a <= T < b or k.get('only', F.pc and 'pc' or 'phone') != (F.pc and 'pc' or 'phone'): continue
        px = k.get('px', 90); px = px[F.phone] if isinstance(px, tuple) else px; y = k.get('y', .5); y = y[F.phone] if isinstance(y, tuple) else y; how = k.get('how', 'fade'); key = ('w', text, px, k.get('gold', False), k.get('font', 'cinzel7'))
        col, M, sh, gl, pad, (w, h) = F.once(key, lambda: letters(F, text, k.get('font', 'cinzel7'), px, k.get('gold', False), k.get('track', .03), k.get('shade', 1.), .88 / (1 + (.03 * (b - a) if how == 'hit' else .035))))
        t, left = T - a, b - T; gone = soft(clamp(left / k.get('out', .35))); g = 0.
        if how == 'fade':
            r = clamp(t / k.get('in_', .8)) * 1.3; x = np.linspace(0, 1, w); show = np.clip((r - x) / .3, 0, 1) ** 1.4; show = show[None, :] * gone; z = 1 + .035 * t / max(1, b - a); g = .9 * np.clip(1 - np.abs(r - .15 - x) / .22, 0, 1)[None, :] * (r < 1.3)
        elif how == 'hit':
            u = clamp(t / .16); show = np.full((1, 1), min(1, u * 1.6) * gone); z = lerp(1.75, 1, out(u)) + .03 * t; g = 1.6 * math.exp(-t * 7)
        else: show = np.full((1, 1), soft(clamp(t / .5)) * gone); z = 1 + .01 * t; g = .15
        cx, cy = k.get('x', .5) * F.w, y * F.h
        if k.get('left'): cx = (k['left'][F.phone] if isinstance(k['left'], tuple) else k['left']) * F.w + (w / 2 - pad) * z
        W_, H_ = int(w * z) // 2 * 2 + 2, int(h * z) // 2 * 2 + 2; A = np.dstack([col, (M * show)[..., None] if M.shape == show.shape else (M * show)[..., None], (sh * show)[..., None], (gl * (g + k.get('halo', .12)) * show)[..., None]]).astype('f')
        Mx = np.array([[z, 0, (W_ - w * z) / 2 + (cx % 1)], [0, z, (H_ - h * z) / 2 + (cy % 1)]], 'f'); q = cv2.warpAffine(A[..., :3], Mx, (W_, H_), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); n = cv2.warpAffine(A[..., 3:], Mx, (W_, H_), flags=cv2.INTER_LINEAR)
        x0, y0 = int(cx) - W_ // 2, int(cy) - H_ // 2; X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(F.w, x0 + W_), min(F.h, y0 + H_)
        if X1 <= X0 or Y1 <= Y0: continue
        q, n = q[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0], n[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0]; P = img[Y0:Y1, X0:X1].astype('f'); P = P * (1 - n[..., 1:2]) * (1 - n[..., 0:1]) + q * n[..., 0:1] + np.array((90, 180, 255), 'f') * n[..., 2:3]; img[Y0:Y1, X0:X1] = np.clip(P, 0, 255).astype('u1')
    return img


# ------------------------------------------------------------------ the real game, filmed by play.mjs
def game(F, clip, n):
    d = f'{F.work}/play/{"pc" if F.pc else "phone"}/{clip}'; k = F.once(('n', clip), lambda: len(os.listdir(d))); im = cv2.imread(f'{d}/{min(max(0, n), k - 1):03d}.jpg'); return cv2.resize(im, (F.w, F.h), interpolation=cv2.INTER_AREA if F.scale < 1 else cv2.INTER_LINEAR)


def push(im, z, x=.5, y=.5, dx=0., blur=0):
    """closer, or sideways with a smear"""
    h, w = im.shape[:2]; M = np.array([[z, 0, (1 - z) * x * w + dx * w], [0, z, (1 - z) * y * h]], 'f'); im = cv2.warpAffine(im, M, (w, h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    return cv2.blur(im, (max(1, int(blur * w)), 1)) if blur > .002 else im


def screen(F, clip, t, d, start=0., z=(1.0, 1.05), at=(.5, .4), dark=(.55, .0), whip=0):
    """the game filling the whole picture, with room made for a few words"""
    u = t / d; w = whip * (1 - out(clamp(t / .22))); im = push(game(F, clip, round((start + t) * 30)), lerp(*z, u) + .10 * hit(t, 0, .3), at[0], at[1], w, abs(whip) * .22 * (1 - clamp(t / .18)))
    b, c = (F.once(('veil', dark), lambda: (lambda y: (np.clip((y - .56) / .30, 0, 1)[:, None, None] * dark[0], np.clip((.30 - y) / .30, 0, 1)[:, None, None] * dark[1]))(np.linspace(0, 1, F.h))))
    im = im.astype('f') * (1 - b) * (1 - c); f = .55 * hit(t, 0, .22); return np.clip(im * (1 + f) + 60 * f, 0, 255).astype('u1')


# ------------------------------------------------------------------ helpers for places
def stand(s, i, u, over=2.2, wide=.5):
    """thing i, u of the way up out of the ground"""
    s.pose(i, size(lerp(wide, 1, clamp(u * 1.5)), None, max(1e-3, back(clamp(u), over)) if u > 0 else 1e-3))


NOW = lambda i: float(np.sin(i * 12.9898) * 43758.5453 % 1)
none = np.zeros((0, 8), 'f')


@shot(20, 22)
def bells(F, t, d):
    """a harbour town going up along the quay, and the ships that were missing coming home to it"""
    s = F.W.get('low_bells'); s.reset(); u = t / d
    for i, p in enumerate(s.pid):
        q = s.pivot[i]
        if 0 <= p <= 4: stand(s, i, (t - (.02 + .034 * abs(q[0] + 2) + .035 * (q[1] - 11) + .06 * NOW(i))) / .42, 2.6)
        elif 7 <= p <= 10: g = out(clamp((t + .15) / 1.7)); s.pose(i, move((14 if q[0] > 0 else -14) * (1 - g), 0, .07 * math.sin(t * 3 + i)) @ rot(.05 * math.sin(t * 2.4 + i) + .16 * (1 - g), 'y'))
        elif 11 <= p <= 16: stand(s, i, (t - .75 - .4 * NOW(i)) / .3); s.m[i] = move(0, 0, .12 * abs(math.sin(t * 9 + i)) * (t > 1.1)) @ s.m[i]
    eye = path([(-6.6, -6.5, 1.1), (-3, -5.4, 2.4), (1.2, -4.2, 4.2)], soft(u * .9 + .05)) + shake(t, .02); to = path([(-1, 12, 3.2), (.6, 13, 3.4), (.8, 14, 3.5)], u)
    return dict(cam=look(eye, to, .03 * (1 - u)), tan=F.lens(.46 if F.pc else .60), sky='low_bells', time=t, draw=[('low_bells', {})], bloom=.55, sat=1.16, vig=.4, exposure=1.06 + .5 * hit(t, 0, .25), shutter=2, flash=V(1, .95, .85) * .5 * hit(t, 0, .2),
                dots=air(*[burst(26, t - .05 - .05 * k, (-10 + 2.5 * k, 11, .3), 2.4, .8, .10, (.9, .8, .6), .5, -3, k) for k in range(9)], specks(90, t, (-10, 0, .2), (10, 14, 7), .02, (1, .95, .8), .5)))


@shot(22, 24)
def hush(F, t, d):
    """midnight in the snow; a fire is lit, and one hall after another answers it"""
    s = F.W.get('hushwinter'); s.reset(); u = t / d; g = t - .22
    for i, p in enumerate(s.pid):
        q = s.pivot[i]; r = math.hypot(q[0], q[1] - 9.4)
        if p == 0: stand(s, i, (g - .02 * r - .1) / .4, 2.4)
        elif 1 <= p <= 6: stand(s, i, (g - .35 - .5 * NOW(i)) / .3); s.m[i] = move(0, 0, .14 * abs(math.sin(t * 8 + i)) * (g > .8)) @ s.m[i]
        elif i == 126: k = max(.02, back(clamp(g / .35), 3)); s.pose(i, size(k, None, k * (1 + .14 * wob(t * 9))))
        elif i in (134, 135): s.pose(i, size(1e-3))
    fire = clamp(g / .1) * (1 + 2.5 * hit(g, 0, .5)) if g > 0 else 0.; eye = path([(.5, 4.2, 1.0), (-.9, .4, 2.0), (-2.2, -4.4, 3.6)], out(clamp(t / d)) * .9 + .05 * u) + shake(t, .012)
    return dict(cam=look(eye, V(0, 12, lerp(2.0, 3.4, soft(u)))), tan=F.lens(.44 if F.pc else .60), sky='hushwinter', time=t, day=1. if g > 0 else 0., skyDay=1., wipe=V(0, 9.4, 0, 30 * max(0, g) ** 1.2), wipeSoft=3., tintN=V(.30, .42, .85) * .5, skyD=1.15, draw=[('hushwinter', dict(glow=lerp(.15, 1.25, ramp(g, 0, .6))))],
                lights=[(V(0, 9.0, 1.3), WARM * 3.4 * fire * flick(t), 4.5)], bloom=.75, exposure=1.08, vig=.5, stars=.5, shutter=2, flash=V(1, .7, .35) * .30 * hit(g, 0, .3),
                dots=air(specks(900, t, (-9, -4, .1), (9, 18, 8), .034, (.85, .92, 1.), 1.0, (.5, -.3, -1.5), 5), burst(220, g, (0, 9.4, .7), 5, 1.3, .06, (1, .62, .25), 5, 1.5, 2, .9), halo((0, 9.2, 1.1), 2.6, (1, .5, .15), .8 * fire)))


@shot(24, 26)
def isles(F, t, d):
    """the islands come up through the clouds and find their old places"""
    s = F.W.get('skyreach'); s.reset(); u = t / d; I = [i for i, p in enumerate(s.pid) if p in (0, 1, 2)]; P = s.pivot
    near = F.once('isle', lambda: [min(I, key=lambda k: np.hypot(*(P[i][:2] - P[k][:2])) / (1.8 if k == I[0] else 1.)) for i in range(len(P))])
    for i, p in enumerate(s.pid):
        k = near[i]; q = P[k]
        if p == -1:
            a = clamp((t - .75 - .1 * (i % 4)) / .4); s.m[i] = move(*P[i]) @ size(max(1e-3, back(a, 1.5))) @ move(*-P[i]); continue
        if p == 11: s.pose(i, move(lerp(-9, .5, soft(u)), lerp(-1, .5, u), .12 * math.sin(t * 2.5)) @ rot(.06 * math.sin(t * 2), 'y')); continue
        b = .02 + .045 * (I.index(k)) if k in I else 0.; v = clamp((t - b) / (.62 + .03 * q[1])); z = back(v, 1.3); M = move(*q) @ rot((1 - v) * (1.1 if NOW(k) > .5 else -1.1), 'z') @ move(0, 0, -26 * (1 - z)) @ move(*-q)
        if p in (3, 4): a = clamp((t - b - .45) / .4); s.m[i] = M @ move(*P[i]) @ size(lerp(.5, 1, a), None, max(1e-3, back(a, 2.6))) @ move(*-P[i])
        else: s.m[i] = move(0, 0, .08 * math.sin(t * 1.7 + k)) @ M
    eye = path([(-1.5, -7, -1.5), (.8, -5, 1.6), (2.2, -3.6, 4.6)], soft(u)) + shake(t, .015)
    return dict(cam=look(eye, V(lerp(.4, 0, u), 14, lerp(1.0, 3.2, soft(u))), lerp(-.06, 0, u)), tan=F.lens(.50 if F.pc else .64), sky='skyreach', time=t, draw=[('skyreach', {})], bloom=.55, sat=1.16, vig=.35, exposure=1.04, shutter=2, flash=V(.9, .85, 1) * .45 * hit(t, 0, .2), rays=.0,
                dots=air(specks(500, t, (-12, -3, -8), (12, 24, 9), .05, (1, .96, 1), .7, (0, -1, 2.6), 3)))


def over(s, e, h=.6):
    """keeps the camera out of the ground"""
    return V(e[0], e[1], max(e[2], s.ground(e[0], e[1]) + h))


def dash(F, name, t, d, a, b, to, f=.5, **k):
    """a place that is only on the screen for a breath, taken at a run"""
    u = t / d; s = F.W.get(name); s.reset(); eye = lerp(V(*a), V(*b), out(u) * .8 + .2 * u) + shake(t, .02); return dict(dict(cam=look(eye, V(*to), .0), tan=F.lens(f * (1.12 if F.phone else 1) * lerp(1.12, 1, out(u))), sky=name, time=t, draw=[(name, {})], bloom=.6, sat=1.16, vig=.45, exposure=1.05 + .9 * hit(t, 0, .1), shutter=3, ab=.004 * hit(t, 0, .2)), **k)


@shot(26, 26.5)
def moot(F, t, d): return dash(F, 'copper_moot', t, d, (-1.6, -7, 1.6), (.3, -2.2, 2.6), (0, 14, 3.0))


@shot(26.5, 27)
def under(F, t, d): return dash(F, 'undermarch', t, d, (.2, -6, 1.0), (0, .8, 2.2), (0, 16, 4.2))


@shot(27, 27.5)
def aure(F, t, d): return dash(F, 'aurelion', t, d, (1.8, -7, 1.4), (-.2, -2.0, 2.8), (0, 16, 5.0))


@shot(27.5, 28)
def suns(F, t, d): return dash(F, 'sun_kings', t, d, (-1.4, -7.4, 1.3), (.2, -2.2, 2.5), (0, 16, 4.4), fade=1 - ramp(t, .42, .5) * .6)


# ================================================================== III. the game itself
def play_(a, b, clip, start=0., **k):
    z = k.pop('z', (1.0, 1.045)); SHOTS.append((a, b, lambda F, t, d: screen(F, clip, t, d, start[F.phone] if isinstance(start, tuple) else start, z, k.get('at', (.6, .35) if F.pc else (.5, .4)), (.95, .0), k.get('whip', 0)), dict(flat=True)))


play_(28, 30, 'skills'), play_(30, 32, 'talk', .05), play_(32, 34, 'kingdom', .1), play_(34, 36, 'sail', .75), play_(36, 38, 'fight', .5), play_(38, 39, 'goblins', (0, 1.45)), play_(39, 40, 'bell', .5), play_(40, 42, 'away', .1), play_(42, 44, 'legends', .15)


def wall_(F):
    """every creature in the game, each in front of the place it lives"""
    import cv2
    A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'art'); C = json.load(open(f'{F.W.dir}/creatures.json')); im = []
    for c in C:
        b = cv2.imread(f'{A}/regions/{c["region"]}.webp'); b = b[:, (b.shape[1] - b.shape[0]) // 2:][:, :b.shape[0]]; b = cv2.GaussianBlur(cv2.resize(b, (384, 384), interpolation=cv2.INTER_AREA), (0, 0), 5).astype('f') * .55; m = cv2.resize(cv2.imread(f'{A}/monsters/{c["id"]}.webp', -1), (384, 384), interpolation=cv2.INTER_AREA).astype('f'); a = m[..., 3:] / 255
        q = b * (1 - a) + m[..., :3] * a; y, x = np.mgrid[0:384, 0:384] / 383. - .5; q *= (1.08 - 1.0 * (x * x + y * y))[..., None]; q[(np.abs(x) > .488) | (np.abs(y) > .488)] = (90, 176, 236) if not c['boss'] else (70, 90, 250); im.append(np.dstack([np.clip(q, 0, 255)[..., ::-1], np.full((384, 384), 255)]).astype('u1'))
    F.W.deck('beasts', im); return C


@shot(44, 46)
def wall(F, t, d):
    C = F.once('wall', lambda: wall_(F)); n = len(C); cols = 16 if F.pc else 8; rows = -(-n // cols); L = []; u = t / d; order = sorted(range(n), key=lambda i: (NOW(i + 5)))
    if 'wallorder' not in F.keep: B = [i for i in range(n) if C[i]['boss']]; r = np.random.default_rng(5); O = [i for i in range(n) if not C[i]['boss']]; r.shuffle(O); r.shuffle(B); slot = [None] * (rows * cols); mid = sorted(range(rows * cols), key=lambda k: math.hypot(k % cols - cols / 2 + .5, (k // cols - rows / 2 + .5) * 1.3)); [slot.__setitem__(mid[j * 3], b) for j, b in enumerate(B)]; it = iter(O); F.keep['wallorder'] = [x if x is not None else next(it, None) for x in slot]
    for k, i in enumerate(F.keep['wallorder']):
        if i is None: continue
        x, z = k % cols - cols / 2 + .5, rows / 2 - .5 - k // cols; boss = C[i]['boss']; r_ = math.hypot(x, z); v = clamp((t - .012 * r_ ** 1.4 - .05 * NOW(k)) / .34); w = clamp((t - 1.0) / .22)
        th = x * (.060 if F.pc else .05); R_ = 1 / (.060 if F.pc else .05); M = move(R_ * math.sin(th) * 1.06, -R_ * (math.cos(th) - 1) * -1.0 * 1.0 if False else R_ * (1 - math.cos(th)) * -1.0, z * 1.06) @ rot(-th * 1.0, 'z') @ rot((1 - out(v)) * 2.6, 'z') @ rot(HALF, 'x') @ size((.5 + (.07 * back(w, 2.5) if boss else -.0)) * max(1e-3, back(v, 1.6)))
        if boss: M = move(0, -.35 * soft(w), 0) @ M
        L.append((M, i, lerp(1.1, 1.75, w) if boss else lerp(1.1, .30, w), 0., 1.))
    z0 = 4.2; eye = lerp(V(-2.4, -2.6, .6), V(.3, -9.4 if F.pc else -9.6, .05), out(clamp(t / 1.5)) * .9 + .1 * u) + shake(t, .02 + .1 * hit(t, 1., .3))
    return dict(cam=look(eye, V(0, 0, lerp(.3, -.0, u)), lerp(-.10, 0, soft(clamp(t / 1.2)))), tan=(.72, .405) if F.pc else (.40, .711), draw=[], cards=[dict(deck='beasts', at=sorted(L, key=lambda q: -q[0][1, 3] * -1 if False else -float(np.linalg.norm(q[0][:3, 3] - eye))), aspect=1., frame=False)], back=(.004, .006, .012), stars=.5, time=t, bloom=.35, exposure=1.2, vig=.6, shutter=3, flash=V(1, .7, .4) * (.4 * hit(t, 0, .15) + .3 * hit(t, 1., .2)), dots=specks(160, t, (-6, -8, -4), (6, 0, 4), .02, (1, .75, .4), 1.))


HALF = math.pi / 2


# ================================================================== IV. what else came back
@shot(46, 48.5)
def foreman(F, t, d):
    s = F.W.get('brasswork'); s.reset(); f = F.actor(K.Foreman); SL = 1.0; u = t / d; hitn = t - SL
    w, sl, bk = soft(clamp(t / .8)), clamp((hitn + .10) / .10) ** 1.6, soft(clamp((hitn - .55) / .7))
    f.go(t, raise_=lerp(lerp(0, .55, w), lerp(-2.2, -.6, bk), sl), lean=lerp(lerp(0, -.16, w), lerp(.92, .10, bk), sl), nod=lerp(.0, lerp(-.75, .05, bk), sl), look=.12 * math.sin(t * 2) * (1 - sl), open_=0)
    M = move(-.2, 9.0, .05) @ rot(.10, 'z') @ size(2.3); fist = f.where('fist', M); fist[2] = .25
    eye = path([(-1.6, 1.2, .7), (-.8, .8, 1.2), (-.2, .2, 1.7)], soft(u)) + shake(t, .02 + .22 * hit(hitn, 0, .45)); to = V(.2, 9, lerp(3.3, 3.7, soft(u)))
    return dict(cam=look(eye, to, .05 * (1 - u)), tan=F.lens(.52 if F.pc else .56), sky='brasswork', time=t, tintD=V(.62, .5, .5) * .75, skyD=V(.6, .5, .55) * .7, draw=[('brasswork', dict(glow=1.3)), ('foreman', dict(model=M, figure=True, day=1., tint=V(1, .82, .66) * .62, glow=1.7, rim=V(2.2, 1.1, .4), rimD=(.3, 1, .6)))],
                lights=[(fist, V(1.8, 1.0, .4) * 7 * hit(hitn, 0, .5), 4.)], blobs=[(0, 9, .1, 2.2)], bloom=.8, vig=.6, shutter=3, flash=V(1, .75, .4) * (.35 * hit(t, 0, .15) + .35 * hit(hitn, 0, .16)), ab=.005 * hit(hitn, 0, .3),
                dots=air(burst(420, hitn, fist, 8, 1.2, .05, (1, .66, .28), 5, -9, 4, .7), burst(120, hitn, fist, 3.5, 1.6, .5, (.45, .32, .22), .16, .6, 6, .3, .4), specks(220, t, (-6, 0, .2), (6, 14, 7), .028, (1, .6, .25), 1.6, (.2, 0, .9), 2)))


@shot(48.5, 51)
def fathom(F, t, d):
    s = F.W.get('sunkenreach'); s.reset(); f = F.actor(K.Fathom); u = t / d; up = out(clamp(t / 1.5)); f.go(t, rear=lerp(.1, 1.1, up), look=.25 * math.sin(t * 1.4)); k = 2.7; M = move(.1, 9.0, lerp(-7.8, -.7, up)) @ size(k)
    for i, c in F.once('shoal', lambda: [(i, s.v[s.g == i].mean(0)) for i in range(91, len(s.pid)) if (s.g == i).any() and s.v[s.g == i][:, 2].min() > 2.9 and np.ptp(s.v[s.g == i], axis=0).max() < 1.6]):  # the shoal thinks better of it
        a = c - V(.1, 9, 3); a = a / (np.linalg.norm(a[[0, 2]]) + .3); s.pose(i, move(a[0] * 7 * up + .1 * wob(t * 3, i), -1.5 * up, abs(a[2]) * 3 * up + .05 * wob(t * 4, i + 5)) @ rot(.25 * wob(t * 6, i), 'z'))
    for i in range(167, 176): s.pose(i, size(0))
    h, HM, L = wayfarer(F, t, (-1.15, 3.6, s.ground(-1.15, 3.6)), math.pi - .25, 1.0, nod=-.35 * up, lift=.3 * up, wind=1.2, look=.1)
    eye = path([(.5, -2.6, .8), (.3, -2.0, 1.2), (.0, -1.6, 1.6)], u) + shake(t, .015 + .06 * (1 - up)); to = V(.1, 9, lerp(1.9, 3.6, soft(clamp(t / 1.7))))
    return dict(cam=look(eye, to), tan=F.lens(.52 if F.pc else .62), sky='sunkenreach', time=t, tintD=V(.34, .55, .72) * lerp(.75, .42, up), skyD=V(.3, .55, .75) * lerp(.7, .4, up), draw=[('sunkenreach', dict(glow=1.2)), ('old_fathom', dict(model=M, figure=True, day=1., tint=V(.55, .8, .9) * .62, glow=2.6, rim=V(.3, 1.5, 1.5) * .9, rimD=(0, .7, 1))), ('hero', dict(model=HM, figure=True, day=1., tint=V(.4, .65, .75) * .35, glow=1., rim=V(.3, 1.1, 1.1)))],
                lights=[(L, WARM * 2.4 * flick(t), 2.0), (f.where('eyes', M), V(.4, 1.6, 1.3) * 2.2 * up, 5.)], mist=(.02, .12, .16, .03), bloom=.85, vig=.65, shutter=2, flash=V(.5, 1, 1) * .25 * hit(t, 0, .15),
                dots=air(specks(420, t, (-7, -2, .1), (7, 18, 9), .035, (.7, 1, 1), .55, (0, 0, 1.6), 3), burst(260, t - .1, (.1, 7.6, .2), 6, 2.2, .13, (.5, .9, .95), .5, 1.5, 7, .9), halo(L, .5, (1, .6, .2), .8)))


@shot(51, 53)
def smoulder(F, t, d):
    s = F.W.get('cinderforge'); s.reset(); f = F.actor(K.Smoulderhorn); u = t / d; up = out(clamp(t / .9)); r = t - .95; o = soft(clamp(r / .4)) if r > 0 else 0
    f.go(t, raise_=lerp(-.1, .7, o), open_=lerp(0, .7, o), lean=lerp(.62, -.10, up), nod=lerp(.5, -.25, o)); M = move(.0, 8.6, lerp(-5.6, s.ground(.0, 8.6) - .1, up)) @ size(2.35)
    eye = path([(1.8, 1.2, .9), (1.0, .8, 1.0), (.3, .4, 1.1)], u) + shake(t, .05 * (1 - up) + .02 + .16 * hit(r, 0, .7)); k = .30 + .5 * hit(r, 0, .5)
    return dict(cam=look(over(s, eye), V(.0, 8.6, lerp(2.6, 4.2, soft(clamp(t / 1.2)))), -.04 * (1 - u)), tan=F.lens(.52 if F.pc else .60), sky='cinderforge', time=t, tintD=V(.55, .40, .55) * k, skyD=V(.55, .35, .50) * k, draw=[('cinderforge', dict(glow=.42 + .5 * hit(r, 0, .5))), ('ignarok', dict(model=M, figure=True, day=1., tint=V(.62, .48, .55) * .62, glow=1.25 + 1.3 * hit(r, 0, .8), rim=V(2.8, 1.2, .4), rimD=(0, 1, .4)))],
                lights=[(V(-3.4, 5, 1.0), V(1.9, .75, .2) * (1.6 + 4 * hit(r, 0, .8)), 3.6), (V(4.5, 6, 6), V(.35, .5, 1.3) * 1.5, 5.)], bloom=.62, vig=.7, shutter=4, flash=V(1, .5, .2) * (.35 * hit(t, 0, .15) + .22 * hit(r, 0, .3)), ab=.005 * hit(r, 0, .4), exposure=1.02,
                dots=air(specks(420, t, (-7, 0, .1), (7, 14, 9), .026, (1, .5, .16), 1.6, (.3, 0, 1.9), 4), burst(420, t - .05, (.1, 8.4, .2), 9, 1.5, .06, (1, .5, .16), 3.5, -8, 1, 1.0), burst(260, r, (.0, 7.8, 5.6), 8, 1.1, .045, (1, .6, .2), 3, -3, 2, .3)))


def breath(t, at, way, seed=3, n=1500):
    """fire, thrown from a mouth"""
    if t <= 0: return none
    r = np.random.default_rng(seed); b = r.random(n) * .95; a = t - b * 1.0; k = (a > 0) & (a < .75); a = a[k]; m = int(k.sum()); w = V(*way) / np.linalg.norm(way); j = r.normal(size=(n, 3))[k] * (.16 + .95 * a[:, None]) * 1.3; q = V(*at) + w * (13 * a - 5 * a * a)[:, None] + j + V(0, 0, 1.2) * (a ** 2)[:, None]
    u = a / .75; c = np.stack([np.ones(m), .40 - .30 * u ** .6, .08 - .075 * u ** .5], 1); return np.c_[q, (.16 + 1.15 * u) * (.6 + .8 * r.random(n)[k]), c, (.16 + .7 * (1 - u) ** 7) * (1 - u) ** 1.1].astype('f')


@shot(53, 55.5)
def ashmother(F, t, d):
    """she stands up on her nest"""
    s = F.W.get('cinderforge'); s.reset(); f = F.actor(K.Dragon); u = t / d; r = t - .98; ro = soft(clamp((t - .66) / .32)) * (1 - soft(clamp((t - 2.25) / .25)))
    f.go(t + .35, flap=lerp(.55, .95, soft(clamp(t / .6))), rate=.8, neck=lerp(-.28, .20, ro), look=lerp(-.35, .12, soft(clamp(t / .9))), roar=ro); g = s.ground(-.6, 10.5); M = move(-.6, 10.5, g - .1) @ rot(.10, 'z') @ size(3.0); m = f.where('mouth', M)
    eye = path([(-2.6, 1.6, g + .9), (-1.4, 1.4, g + 1.2), (-.2, 1.0, g + 1.7)], soft(u)) + shake(t, .02 + .08 * ro); way = eye + V(3.4, 0, .3) - m; k = .30 + .30 * ro
    return dict(cam=look(over(s, eye, .8), V(-.3, 10, g + lerp(4.3, 4.9, u)), .05 * (1 - u)), tan=F.lens(.60 if F.pc else .74), sky='cinderforge', time=t, tintD=V(.55, .40, .58) * k, skyD=V(.50, .34, .55) * k, draw=[('cinderforge', dict(glow=.40 + .3 * ro)), ('ashmother', dict(model=M, figure=True, day=1., tint=V(.75, .52, .52) * .62, glow=.95 + .5 * ro, rim=V(2.0, 1.0, .5), rimD=(0, 1, .5)))],
                lights=[(m, V(1.9, .85, .25) * (.6 + 3.4 * ro * flick(t)), 4.), (V(5, 6, 8), V(.35, .5, 1.3) * 1.6, 5.)], blobs=[(-.6, 10.5, g, 3.0)], bloom=.62, vig=.65, shutter=4, exposure=1.0, flash=V(1, .55, .2) * .30 * hit(t, 0, .15), ab=.003 * ro,
                dots=air(breath(r, m, way), specks(360, t, (-9, 0, .1), (9, 16, 13), .028, (1, .5, .16), 1.5, (.5, 0, 1.6), 4)))


@shot(55.5, 58)
def voidking(F, t, d):
    s = F.W.get('rift'); s.reset(); f = F.actor(K.Void); u = t / d; up = out(clamp(t / 1.6)); f.go(t, flap=.45 + .5 * hit(t, 1.2, .8), rate=.42, neck=.10 + .10 * soft(clamp((t - 1) / 1)), look=.06 * math.sin(t)); k = 4.7; M = move(.5, 13.2, lerp(-7, -1.9, up)) @ size(k)
    for i, m in ((40, move(-1.6, 0, 0)), (41, move(1.9, 0, 0)), (43, move(2.6, 1, 0)), (42, move(-1.6, 1, 0)), (44, size(0)), (45, size(0))): s.pose(i, m)
    hx = -1.25 if F.pc else -.62; p = (hx, 3.6, s.ground(hx, 3.6)); h, HM, L = wayfarer(F, t, p, math.pi, .95, nod=-.30 * up, lift=lerp(0, .75, soft(clamp((t - .5) / 1.2))), wind=1.6)
    eye = path([(-.2, .9, p[2] + .6), (.0, .0, p[2] + .8), (.1, -1.2, p[2] + 1.0)], soft(u)) + shake(t, .02 + .05 * hit(t, 0, 1)); bolt = max(hit(t, .45, .18), hit(t, 1.25, .2), hit(t, 1.9, .15))
    return dict(cam=look(eye, V(.2, 12, lerp(3.4, 5.4, soft(u)))), tan=F.lens(.56 if F.pc else .64), sky='rift', time=t, tintD=V(.42, .42, .85) * .42, skyD=V(.42, .38, .8) * (.42 + 1.3 * bolt), draw=[('rift', dict(glow=.42 + .5 * bolt)), ('nulvareth', dict(model=M, figure=True, day=1., tint=V(.75, .6, 1.) * (.62 + .7 * bolt), glow=2.6, rim=V(1.0, .8, 2.6) * (1 + 2 * bolt), rimD=(0, .8, .9))), ('hero', dict(model=HM, figure=True, day=1., tint=V(.5, .4, .8) * .22, glow=1., rim=V(1.0, .5, 1.8)))],
                lights=[(L, WARM * 3.0 * flick(t), 2.2), (V(0, 11, 7), V(1.2, .5, 2.2) * (1 + 6 * bolt), 7.)], bloom=.85, vig=.65, shutter=2, fade=1 - ramp(t, d - .12, d - .04), flash=V(.7, .5, 1) * (.3 * hit(t, 0, .15) + .14 * bolt), ab=.003 * bolt,
                dots=air(specks(620, t, (-7, 0, 0), (7, 16, 12), .035, (.75, .4, 1), 1.7, (0, 0, .9), 6), halo(L, .6, (1, .6, .2), 1.1), specks(90, t, tuple(L - 1.2), tuple(L + 1.2), .012, (1, .75, .4), 1.6, near=L, reach=1.)))


# ================================================================== V. the goose
@shot(58.3, 63)
def goose(F, t, d):
    """a lovely morning, and somebody behind you"""
    s, blade = village(F); s.reset(); a = -.7 * t; s.m[blade] = move(*s.pivot[blade]) @ rot(a, 'y') @ move(*-s.pivot[blade]); x, y = (-1.75, 3.2) if F.pc else (-.95, 3.2); p = (x, y, s.ground(x, y)); HK = 2.3
    peek = soft(ramp(t, .95, 1.75)); f = F.actor(K.Gander); big = 2.05; hk = clamp((t - HK) / .07) * (1 - soft(clamp((t - HK - .85) / .35))); f.go(t, honk=hk, spread=back(clamp((t - HK) / .16), 1.3) * (1 - soft(clamp((t - HK - 1.0) / .4))) if t > HK else 0, look=.5 * soft(ramp(t, HK + 1.3, HK + 1.6)), tilt=0)
    g = V(x + 2.35, y + 1.5, 0) if F.pc else V(x + 1.55, y + 1.6, 0); g[2] = s.ground(g[0], g[1]); GM = move(g[0], g[1], g[2] + lerp(-5.0, 0, peek)) @ rot(1.02, 'z') @ rot(.05, 'y') @ size(big)
    jump = .6 * math.sin(math.pi * clamp((t - HK - .02) / .5)); h, HM, L = wayfarer(F, t, (x - (.5 * out(clamp((t - HK) / .5)) if t > HK else 0), y, p[2] + jump), .12 + (.3 * out(clamp((t - HK) / .5)) if t > HK else 0), 1.12, look=.9 * soft(ramp(t, 1.75, 2.15)), nod=.05 * math.sin(t * 4) * (t < 1.6) - .22 * soft(ramp(t, 1.95, 2.2)), wind=.4 + 4 * hit(t, HK, .8), lift=0 if t < HK else 1.1 * (1 - soft(clamp((t - HK - 1) / .5))))
    X = x + (1.15 if F.pc else .72); eye = V(X, y - 4.6 - .1 * t, p[2] + 1.35) + shake(t, .006 + .12 * hit(t, HK, .8)); to = V(X, y + 1, p[2] + lerp(1.75, 2.5, peek)); beak = f.where('beak', GM)
    return dict(cam=look(eye, to), tan=F.lens(.50 if F.pc else .56), sky='winnow', time=t, draw=[('winnow', {}), ('gander', dict(model=GM, figure=True, day=1., tint=V(1, .96, .88) * .78, glow=1., rim=V(1.0, .85, .6) * .6, rimD=(.4, 1, .6))), ('hero', dict(model=HM, figure=True, day=1., tint=V(1, .95, .85) * .82, glow=1., rim=V(1, .8, .5) * .5))],
                blobs=[(x, y, p[2], .7), (g[0], g[1], g[2], 1.5 * peek)], bloom=.45, sat=1.15, vig=.35, fade=soft(clamp(t / .5)) * (1 - ramp(t, d - .08, d)), shutter=2 if t > HK - .05 and t < HK + 1 else 1, dof=.35, focus=4.9, ab=.007 * hit(t, HK, .5), flash=.10 * hit(t, HK, .1),
                dots=air(specks(70, t, (-5, 0, .4), (4, 9, 4), .018, (1, .95, .75), .8), burst(110, t - HK, beak, 6, .9, .06, (.9, .95, 1), .9, -4, 3, .1), burst(70, t - HK, g + V(0, 0, 2.2), 3.2, 2.4, .09, (1, 1, 1), .8, -1.6, 9, .5)))


# ================================================================== VI. all of it, quickly
play_(63, 63.5, 'craft', .6, whip=.25), play_(64, 64.5, 'bank', .9, whip=-.25), play_(65, 65.5, 'beasts', .8, whip=.25), play_(66, 66.5, 'fight', 1.6, whip=-.25)


@shot(63.5, 64)
def m1(F, t, d): return dash(F, 'winnow', t, d, (-6, -3, 1.4), (-1.5, 1.5, 3.6), (1, 14, 2.4))


@shot(64.5, 65)
def m2(F, t, d):
    S = ashmother(F, 1.3 + t, 2.5); S['cam'] = look(V(1.9, 4.4 + 1.2 * t, S['cam'][2, 3] + 1.6) + shake(t, .05), V(-.5, 10, S['cam'][2, 3] + 4.6)); return S


@shot(65.5, 66)
def m3(F, t, d): return dash(F, 'low_bells', t, d, (7, -5, 1.0), (2.4, -2.4, 3.4), (-1, 14, 3.6))


@shot(66.5, 67)
def m4(F, t, d):
    S = voidking(F, 1.3 + t, 9.); S['cam'] = look(V(-.9, 1.7 - .6 * t, S['cam'][2, 3] + .25), V(.2, 12, 5.4)); S['fade'] = 1 - ramp(t, .4, .5); return S


# ================================================================== VII. five minutes, or five years
@shot(67, 71)
def nine(F, t, d):
    """a hill at night, and a light for every kingdom that is standing again"""
    s, blade = village(F); s.reset(); u = t / d; a = -.4 * t; s.m[blade] = move(*s.pivot[blade]) @ rot(a, 'y') @ move(*-s.pivot[blade]); x, y = -1.6 if F.pc else -.55, 1.2; p = (x, y, s.ground(x, y)); h, HM, L = wayfarer(F, t, p, math.pi - .12, 1.15, nod=-.12, lift=lerp(.0, .5, soft(ramp(t, .2, 1.6))), wind=1.)
    eye = V(x + lerp(.9, 1.5, u), lerp(-2.2, -4.0, soft(u)), p[2] + lerp(1.5, 2.2, soft(u))) + shake(t, .006); B = []
    for k in range(9):
        c = [(1, .8, .4), (.5, .85, 1), (1, .6, .35), (.6, 1, .7), (1, .85, .6), (.75, .7, 1), (1, .5, .4), (1, .95, .75), (.6, .9, 1)][k]; on = back(clamp((t - .12 - .25 * ((k * 4) % 9)) / .5), 1.2); X = (k - 4) * (8.2 if F.pc else 4.4) + 1.5 * math.sin(k * 7); Y = 58 + 8 * math.sin(k * 3)
        if on > 0: n = 260; zz = np.linspace(-1, 46 * clamp(on), n); B += [np.c_[np.full(n, X), np.full(n, Y), zz, np.full(n, 2.6), np.tile(V(*c), (n, 1)), .115 * np.exp(-zz / 24) * (1 + 1.5 * hit(t, .12 + .25 * ((k * 4) % 9), .4))], np.c_[np.full(n, X), np.full(n, Y), zz, np.full(n, .55), np.ones((n, 3)), .30 * np.exp(-zz / 20)], halo((X, Y, 2), 9, c, .55 * clamp(on))]
    return dict(cam=look(eye, V(x + (1.6 if F.pc else .4), 14, p[2] + lerp(3.4, 4.4, soft(u)))), tan=F.lens(.46 if F.pc else .56), sky='winnow', time=t, day=0., tintN=V(.85, .95, 1.2) * 1.0, stars=1.2, exposure=1.05, draw=[('winnow', dict(glow=1.5)), ('hero', dict(model=HM, figure=True, day=1., tint=V(.5, .62, .95) * .2, glow=1., rim=V(.9, .85, .9) * .6 * ramp(t, .2, 2)))],
                lights=[(L, WARM * 2.2 * flick(t), 1.8)], blobs=[(*p, .7)], bloom=.7, vig=.5, fade=soft(clamp(t / .35)) * (1 - ramp(t, d - .45, d)), dots=air(*B, halo(L, .5, (1, .6, .2), .7), specks(160, t, (-6, -1, .3), (6, 12, 4), .016, (1, .8, .4), 1.3)))


MEND = 2.0


@shot(71, 80)
def logo(F, t, d):
    """the last star, in ten pieces, and then not"""
    s = F.W.get('star'); s.reset(); g = t - MEND; r = np.random.default_rng(11); tr = []
    for i in range(10):
        a = i * math.pi / 5 + .31; w = V(math.sin(a) * (2.6 + 1.3 * r.random()), -1.5 + 3 * r.random(), math.cos(a) * (1.7 + 1.2 * r.random())); ax, sp = 'xyz'[i % 3], (r.random() - .5) * 9
        e = 1 - clamp((t - .15) / (MEND - .15)); k = e ** 1.7 if e > 0 else 0; sw = rot(k * 1.5, 'y'); s.m[i] = sw @ move(*(w * k)) @ move(*s.pivot[i]) @ rot(sp * k, ax) @ move(*-s.pivot[i])
        if g < 0: q = (sw @ V(*(w * k * 1.12), 1))[:3] + s.pivot[i] * .8; tr.append(specks(9, t + i, tuple(q - .22), tuple(q + .22), .014, (1, .75, .35), 1.6 * ramp(t, .1, .8), (0, 0, .2), i, .05))
    pu = clamp(g / .6) if g > 0 else 0; up = soft(clamp((g - .05) / .7)); sc = lerp(1., .62, up) * (1 + .16 * hit(g, 0, .35)); hgt = lerp(0, 1.02 if F.pc else 1.55, up); M = move(0, 0, hgt) @ rot(.45 * math.sin(max(0, g) * .8) + (2 * math.pi * out(clamp(g / 1.1)) if g > 0 else 0), 'z') @ size(sc); c = V(0, 0, hgt)
    eye = V(0, lerp(-5.4, -6.2, soft(clamp(t / 3))), 0) + shake(t, .05 * hit(g, 0, .5)); L = V(1.6, 1.15, .6)
    rays_ = []
    if g > 0:
        for k in range(14):
            a = k * 2 * math.pi / 14 + t * .10; n = 26; z = np.linspace(.4, 3.4 + .8 * math.sin(k * 5 + t), n); rays_.append(np.c_[c[0] + z * math.sin(a), np.full(n, .5), c[2] + z * math.cos(a), .10 + .10 * z, np.tile(V(1, .74, .36), (n, 1)), (.10 * clamp(g / .5) * np.exp(-z * .75))])
    return dict(cam=look(eye, V(0, 0, 0)), tan=(.80, .45) if F.pc else (.42, .7467), draw=[('star', dict(model=M, figure=True, day=1., tint=V(1, .92, .8) * lerp(.55, .95, pu), glow=lerp(.8, 1.0, pu) + 3 * hit(g, 0, .5), rim=V(1.6, 1.1, .5) * .8, rimD=(.3, .6, .8)))], lights=[(V(-1.5, -2.5, 2.), V(1.3, 1.1, .8) * 1.2, 4.)], back=V(.006, .010, .022) * (1 + 3 * hit(g, 0, .6)), stars=1.0, time=t, bloom=.7, vig=.55, exposure=1.05, fade=soft(clamp(t / .4)) * (1 - soft(ramp(t, d - .75, d - .1))), flash=V(1, .88, .65) * .75 * hit(g, 0, .3), grain=.015,
                dots=air(*tr, *rays_, halo(c, 1.8, (1, .7, .3), .5 * clamp(g / .3) if g > 0 else .0), burst(420, g, (0, 0, 0), 6, 2.0, .035, (1, .8, .45), 5, -.6, 4, .1), specks(200, t, (-5, -3, -3), (5, 3, 3), .012, (1, .8, .5), 1.1, (0, 0, .15), 8), disc((0, 0, 0), 1, 1, .01, (0, 0, 0), 0)))


# ================================================================== what it says
say(2.4, 4.7, 'Nine kingdoms.', px=(92, 92), y=(.84, .80)), say(5.7, 8.4, 'Everybody forgot them.', px=(92, 74), y=(.86, .84)), say(9.2, 11.3, 'That is not the same', px=(84, 78), y=(.84, .82)), say(12.0, 14.3, 'as gone.', px=(110, 110), y=(.80, .80))
say(17.2, 19.8, 'Raise them.', px=(170, 140), y=(.52, .30), how='hit', font='cinzel9', gold=True, out=.25)
for a, n, w, q, b in ((28, '39 skills', '', 'From mining to minstrelsy', 30), (30, '169 quests', '', 'And everybody has something to say', 32), (32, '9 kingdoms', '', 'Put back one stone at a time', 34), (34, '1 ship', '', 'She will not stop talking about it', 36), (36, 'Real fights', '', 'Swing, swap, eat, brace', 38), (38, '8 fair games', '', 'The goblins volunteered', 40), (40, 'Go to bed', '', 'It carries on while you sleep', 42), (42, 'Level 200', '', 'With a legend waiting for every skill', 44)):
    say(a, b, n, px=(150, 132), y=(.815, .80), how='hit', font='cinzel9', gold=True, out=.08), say(a + .25, b, q, px=(50, 50), y=(.925, .885), font='sans7', track=.02, out=.08, in_=.4)
say(44.1, 45, '112 creatures', px=(170, 128), y=.5, how='hit', font='cinzel9', gold=True, out=.06, shade=1.4), say(45, 46, '21 bosses', px=(200, 158), y=.5, how='hit', font='cinzel9', gold=True, out=.06, shade=1.4)
for a, b, n, q in ((46.25, 48.5, 'The Foreman', 'Level 60  ·  The Brasswork'), (48.9, 51, 'Old Fathom', 'Level 85  ·  The Sunken Reach'), (51.4, 53, 'Smoulderhorn', 'Level 90  ·  Cinderforge Caldera'), (53.3, 55.5, 'The Ashmother', 'Level 94  ·  Cinderforge Caldera'), (55.9, 57.9, 'Nul’Vareth', 'Level 118  ·  The Abyssal Rift')):
    say(a, b, n, px=(104, 104), y=(.83, .82), how='fade', in_=.45, font='cinzel9', out=.1), say(a + .2, b, q, px=(44, 46), y=(.915, .885), font='sans7', gold=True, track=.04, in_=.45, out=.1)
say(61.1, 62.95, 'The Gander', px=(104, 104), y=(.83, .82), how='fade', in_=.35, font='cinzel9', out=.1), say(61.45, 62.95, 'Level 6', px=(50, 52), y=(.915, .885), font='sans7', gold=True, track=.04, in_=.3, out=.1)
say(67.5, 69.25, 'Play for five minutes.', px=(92, 78), y=(.84, .84)), say(69.35, 70.9, 'Or five years.', px=(110, 104), y=(.84, .84), gold=True)
say(73.0, 79.6, 'Starmend', px=(230, 176), y=(.56, .50), how='hit', font='deco9', gold=True, out=.6, track=.02), say(73.6, 79.6, 'The Forgotten Kingdoms', px=(60, 58), y=(.70, .585), track=.12, out=.6)
say(75.4, 79.6, 'Coming to Steam', px=70, y=.815, font='cinzel7', gold=True, only='pc', out=.6), say(75.4, 79.6, 'Coming to iPhone and Android', px=60, y=.72, gold=True, only='phone', out=.6)
say(76.4, 79.6, 'Play free in your browser now', px=(48, 52), y=(.895, .77), font='sans7', track=.04, out=.6)


# ------------------------------------------------------------------ running it
def main():
    stage, work, shape, how = sys.argv[1:5]; F = Film(stage, work, shape, float(os.environ.get('SCALE', '1' if how == 'make' else '.35')))
    import film as me  # so that shots live in one place whoever is asking
    def frame(T):
        im = np.zeros((F.h, F.w, 3), 'u1')
        for a, b, fn, k in me.SHOTS:
            if a <= T < b: im = fn(F, T - a, b - a) if k.get('flat') else F.W.frame(lambda q: fn(F, q, b - a), T - a)
        return me.lay(np.array(im), F, T)
    if how == 'look':
        T = [float(x) for x in sys.argv[5].split(',')]; t0 = time.time(); im = [frame(x).copy() for x in T]; print('each', round((time.time() - t0) / len(T), 2), 's')
        for x, i in zip(T, im): cv2.putText(i, f'{x:.1f}', (8, 24), 0, .6, (255, 255, 255), 1, cv2.LINE_AA)
        n = 3 if F.pc else 6; im += [np.zeros_like(im[0])] * (-len(im) % n); cv2.imwrite(f'{work}/look-{shape}.jpg', np.vstack([np.hstack(im[i:i + n]) for i in range(0, len(im), n)]), [1, 88])
    else:
        a, b, out_ = float(sys.argv[5]), float(sys.argv[6]), sys.argv[7]; n0, n1 = round(a * FPS), round(b * FPS)
        p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{F.w}x{F.h}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', os.environ.get('CRF', '14'), '-pix_fmt', 'yuv420p', out_], stdin=subprocess.PIPE)
        t0 = time.time()
        for n in range(n0, n1): p.stdin.write(np.ascontiguousarray(frame(n / FPS)).tobytes())
        p.stdin.close(); p.wait(); print(f'{shape} {a}-{b}: {n1 - n0} frames, {(time.time() - t0) / (n1 - n0):.2f} s each')


if __name__ == '__main__': main()
