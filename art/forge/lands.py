"""Later places: three regions, three dungeons, ten voyages, nine kingdoms put back together, and the ship herself."""
from .places import *
from .places import noise2, land, clone, proto, scatter, pine, dead, broad, giant_trunk, tuft, cottage, spire, pillar, shroom, isle, sky_img, scene, world, cam, water, hall
from . import wares as V
from . import zoo as Z
from .legends import gold, dark, curl
from .arms import lit, glassy, cogwheel

at = lambda H, x, y: float(H(np.array([[x]]), np.array([[y]], dtype=float))[0, 0])
R = random.Random


def gulls(n, x, y, z, s=1.0, seed=1, c='#f4f4f4'):
    r = R(seed)
    m = mat(c, 0, .8)
    for q in range(n):
        a, b, k = x + r.uniform(-4, 4) * s, z + r.uniform(-1, 1) * s, r.uniform(.6, 1.2) * s
        tube(spline([(a - .5 * k, y, b + .12 * k), (a - .2 * k, y, b + .16 * k), (a, y, b), (a + .2 * k, y, b + .16 * k), (a + .5 * k, y, b + .1 * k)], 14), .035 * k, m, 5)


def boat(kind=1, hullc='#6a4a30', sailc='#d8ccb0', trim='#c8a050', lamp='#ffc860', glow_=None, sails=True, band=None):
    """the ship at each stage of her life; long axis is x, water line z = 0"""
    L, W_, D, masts = [(1.5, .5, .5, 0), (1.5, .5, .5, 0), (2.4, .8, .75, 1), (3.4, 1.15, 1.1, 1), (4.6, 1.25, 1.25, 2), (5.6, 1.4, 1.4, 3)][kind]
    wd = mat(hullc, 0, .75, tuple(x * .6 for x in srgb(hullc)[:3]), 3, stretch=(.12, 1, 1), bump=[('grain', 4, .7, (.1, 1, 1))], wear='#d8b088', **(dict(emit=glow_, emit_s=.12, runes=(glow_, 4, 5)) if glow_ else {}))
    dk = mat('#8a6a48', 0, .8, '#6a5038', 3, stretch=(.2, 1, 1), bump=[('grain', 5, .6, (.1, 1, 1))])
    V_, F = [], []
    nu, nv = 40, 12
    sheer = lambda u: .42 * D * abs(u) ** 2.4 + (.3 * D if u < -.6 and kind > 2 else 0) * min(1, (-u - .6) * 6 if u < -.6 else 0)
    for i in range(nu + 1):
        u = i / nu * 2 - 1
        w = W_ * max(0.02, (1 - abs(u) ** (2.6 if u < 0 else 1.9))) ** .62
        for j in range(nv + 1):
            a = math.pi * j / nv
            z = -D * .62 * math.sin(a) ** .7 * (1 - .55 * abs(u) ** 3)
            top = D * .5 + sheer(u)
            V_.append((u * L + (.16 * L * (top - z) / D * .35 if u > .2 else 0) * max(0, u), -w * math.cos(a) * (1.0), top + (z - 0) * (1 + top / D * .8)))
    for i in range(nu):
        for j in range(nv):
            q = i * (nv + 1) + j
            F.append((q, q + 1, q + nv + 2, q + nv + 1))
    o = obj(V_, F, wd, 50)
    o.modifiers.new('s', 'SOLIDIFY').thickness = .09
    for s in (-1, 1):  # rail and wale
        P = []
        for i in range(nu + 1):
            u = i / nu * 2 - 1
            w = W_ * max(.02, (1 - abs(u) ** (2.6 if u < 0 else 1.9))) ** .62
            P.append((u * L + .056 * L * max(0, u) * (u > .2), s * w, D * .5 + sheer(u) + .03))
        tube(P, .05 + .008 * kind, mat(trim, .6 if kind > 3 else 0, .4), 8)
        if kind > 1:
            tube([(x, y * .985, z - .26 * D) for x, y, z in P], .035, mat(band or trim, 0, .6), 6)
    if kind > 1:
        pl = [(-.93 * L, 0)] + [(L * u, W_ * .92 * max(.02, 1 - abs(u) ** 2.4) ** .6) for u in np.linspace(-.92, .92, 30)] + [(L * .93, 0)] + [(L * u, -W_ * .92 * max(.02, 1 - abs(u) ** 2.4) ** .6) for u in np.linspace(.92, -.92, 30)]
        plate([(x, z) for x, z in pl][::-1], .06, dk, .01, 1, loc=(0, 0, D * .34), rot=(-HALF, 0, 0))
        group([box((L * .34, W_ * 1.15, D * .6), wd, .05, loc=(-L * .62, 0, D * .72)), box((L * .37, W_ * 1.25, .07), dk, .02, loc=(-L * .62, 0, D * 1.04))] + [box((.05, .16, .2), lit(lamp, 4), .01, loc=(-L * .449, y, D * .74)) for y in (-.3 * W_, .3 * W_)])
        tube([(L * .9, 0, D * .8), (L * 1.32, 0, D * 1.25)], lambda t: .06 * (1 - .5 * t), dk, 8)
    else:
        for x in (-.5, .1, .7):
            box((.2, W_ * 1.7, .05), dk, .01, loc=(x, 0, D * .38))
        for s in (-1, 1):
            tube([(-.2, s * .3, .35), (.35, s * 1.05, -.05)], .03, dk, 6), plate([(-.06, 0), (.06, 0), (.08, .4), (-.08, .4)], .03, dk, .01, 1, loc=(.33, s * 1.0, -.03), rot=(s * -1.9, 0, 0))
    m_ = sorted([[], [], [(.1, 2.7)], [(.05, 3.9)], [(-.28, 3.7), (.36, 4.5)], [(-.5, 3.6), (.02, 5.6), (.5, 4.6)]][kind])
    for i, (u, h_) in enumerate(m_):
        x = u * L
        tube([(x, 0, 0), (x + .05, 0, D * .3 + h_)], lambda t: .085 * (1 - .45 * t), dk, 10)
        n = 1 if kind < 4 else 2
        if sails:
            sm = mat(sailc, 0, .85, tuple(x_ * .85 for x_ in srgb(sailc)[:3]), 3, bump=[('weave', 20, .4)], sss=.2, sss_col=sailc, **(dict(emit=glow_, emit_s=.35, fres=(glow_, .8)) if glow_ else {}))
            for q in range(n):
                z0, z1 = (D * .3 + h_ * (.24 + .4 * q), D * .3 + h_ * (.6 + .32 * q)) if n > 1 else (D * .3 + h_ * .26, D * .3 + h_ * .88)
                w = (z1 - z0) * (.62 if n == 1 else .95) * (1 - .22 * q)
                tube([(x, -w, z1), (x, w, z1)], .04, dk, 8)
                VV, FF = [], []
                k = 16
                for a in range(k + 1):
                    for b in range(k + 1):
                        s, t = a / k * 2 - 1, b / k
                        VV.append((x + .06 + .42 * w * math.sin(math.pi * t * .9) ** .8 * (1 - .4 * s * s), s * w * (.9 + .16 * (1 - t)), z0 + (z1 - z0) * t - .08 * w * (1 - s * s) * (1 - t) * -1))
                for a in range(k):
                    for b in range(k):
                        p = a * (k + 1) + b
                        FF.append((p, p + k + 1, p + k + 2, p + 1))
                so = obj(VV, FF, sm, 80)
                so.modifiers.new('s', 'SOLIDIFY').thickness = .02
        plate([(0, 0), (.5, .08), (.42, .16), (.5, .26), (0, .24)], .015, mat(band or '#b83a2c', 0, .8), .003, 1, loc=(x + .06, 0, D * .3 + h_ + .02))
        for s in (-1, 1):
            for dx in (-.25, 0, .25):
                tube([(x + dx * L * .5, s * W_ * .92, D * .55), (x + .04, 0, D * .3 + h_ * .92)], .012, dark(), 4)
    if kind > 1:
        put_(lambda: Q.charm(lamp, lamp, 'lantern'), (-L * .98, 0, D * 1.35), .3 + .04 * kind)
        point((-L * 1.0, -.3, D * 1.4), 8 + 4 * kind, lamp)
    if kind > 2:
        k = Clay((-.5, -.3, -.3), (.6, .3, .5), 50, .06)
        k.path([(-.3, 0, -.1), (0, 0, .1), (.22, 0, .3)], [.12, .11, .1], n=8).ball((.32, 0, .34), (.14, .1, .1)).limb((.36, 0, .33), (.5, 0, .28), .06, .02)
        group([k.mesh(mat(trim, .8, .3))], loc=(L * 1.0, 0, D * .72), scale=.9 + .15 * kind)


def put_(fn, loc, s, rot=(0, 0, 0)):
    return B.put(fn, loc, rot, s)


def keel():
    """ship_0: she has not been built yet"""
    wd, dk = mat('#a87848', 0, .8, '#7a5230', 3, bump=[('grain', 4, .8)]), mat('#6a4a30', 0, .8, bump=[('grain', 4, .8)])
    tube(spline([(-1.6, 0, .75), (-1.2, 0, .3), (0, 0, .2), (1.2, 0, .3), (1.75, 0, 1.0)], 40), .08, wd, 10)
    for q in range(7):
        x = -1.1 + q * .36
        w = .62 * math.sqrt(max(.05, 1 - (x / 1.5) ** 2))
        tube(spline([(x, -w, 1.0), (x, -w * .9, .55), (x, 0, .24), (x, w * .9, .55), (x, w, 1.0)], 24), .045, wd if q < 5 else dk, 8)
    for q, z in enumerate((.42, .55, .68)):
        tube(spline([(-1.2, -.3 - .02 * q, z), (-.3, -.55 - .03 * q, z - .03), (.3 + .1 * q, -.55, z)], 20), .06, dk, 6, flat=.35)
    for x in (-.9, .8):
        for s in (-1, 1):
            tube([(x + s * .3, 0, 0), (x - s * .1, 0, .36)], .05, dk, 8)
    for q in range(4):
        box((1.3, .2, .06), wd, .01, loc=(1.6, -.7 + .03 * q, .04 + q * .07), rot=(0, 0, .3 + .08 * q))
    B.put(G.hatchet if hasattr(G, 'hatchet') else (lambda: V.gears()), (-1.6, -.6, .25), (0, 0, 0), .3) if False else None


SHIPS = [('#6a4a30', '#d8ccb0', '#c8a050', None, None), ('#7a5a3c', '#d8ccb0', '#a88050', None, None), ('#5a6a72', '#c84a34', '#e8dcc0', None, '#e8dcc0'), ('#7a4a2c', '#ece4cc', '#d8a848', None, '#2f6a8a'), ('#2c4a5a', '#f4f0e4', '#e8c050', None, '#c84a34'), ('#2c2a5a', '#8a9af0', '#f0d880', '#90a8ff', '#c0d0ff')]


def ships():
    J = {'ships/ship_0': B.P_(keel, -.45, .22)}
    for i in range(1, 6):
        h, s, t, g, b = SHIPS[i]
        J[f'ships/ship_{i}'] = B.P_(lambda i=i, h=h, s=s, t=t, g=g, b=b: boat(i, h, s, t, '#ffc860' if i < 5 else '#e0f0ff', g, band=b), -.5, .1)
    return J


# ------------------------------------------------------------------ three regions
def chimney(h=9, r=.8, c='#5a4038', smoke='#8a7a78', seed=0):
    b = mat(c, 0, .9, '#3a2824', 1.2, bump=[('plates', 2.4, .8), ('noise', 8, .4)], wear='#a87860')
    lathe([(r * 1.5, 0), (r * 1.5, .5), (r * 1.1, .7), (r * .72, h * .92), (r * .92, h * .93), (r * .92, h), (r * .6, h)], b, 20, smooth=30)
    for q in range(3):
        ring(r * (1.05 - .1 * q), .05, mat('#b8863c', 1, .35), 40, 6, loc=(0, 0, h * (.3 + .2 * q)), rot=(HALF, 0, 0))
    if smoke:
        rr = R(seed)
        sm = mat(smoke, 0, 1, alpha=.5, dirt=0)
        for q in range(9):
            ball((.5 + .22 * q) * r, sm, 18, 12, loc=(q * .32 * r + rr.uniform(-.2, .2), rr.uniform(-.2, .2), h + .5 + q * .62 * r), scale=(1.2, 1, .8))


def works_hall(w=3, d=2.4, h=2.6, lit_='#ffb040', roof='#4a5a5a', wall='#6a4436', seed=0):
    b = mat(wall, 0, .9, '#4a2c24', 1.2, bump=[('plates', 2.2, .8), ('noise', 8, .4)], wear='#b88a70')
    box((w, d, h), b, .06, loc=(0, 0, h / 2))
    n = max(2, int(w / .9))
    r = R(seed)
    for q in range(n):  # sawtooth roof
        x = -w / 2 + w * (q + .5) / n
        plate([(-w / n / 2, 0), (w / n / 2, 0), (w / n / 2, .7)], d + .1, mat(roof, .4, .5, '#3a4444', 3), .02, 1, loc=(x, 0, h))
    for z in ((.55, .5) if h > 2 else (.5,)):
        for q in range(n):
            x = -w / 2 + w * (q + .5) / n
            on = r.random() > .2
            plate([(-.2, 0), (.2, 0), (.2, .45), (0, .62), (-.2, .45)], .06, lit(lit_, 3.5) if on else dark(), .01, 1, loc=(x, -d / 2 - .02, h * z - (.6 if z == .5 and h > 2 else 0)))


def regions():
    J = {}

    def add(k):
        def deco(f):
            J[k] = f
            return f
        return deco

    @add('brasswork')
    def _(w, h):
        set_fog(('#e08a40', 9, 60, .9))
        world('#a08070', .5)
        sun((1.1, 0, .75), 4.6, '#ffb060', .04)
        H = lambda X, Y: 6.5 * np.clip((np.abs(X) - 5.5 + 1.2 * noise2(X, Y, 3, 3, .3)) / 6, 0, 1.5) * noise2(X, Y, 7, 5, .1, True) * 1.7 + 8 * np.clip((Y - 26) / 16, 0, 1.2) * noise2(X, Y, 8, 5, .08, True) - .1
        land(H, mat('#6a5040', 0, .95, '#4a3630', .8, wear='#c89a70', bump=[('plates', 1.6, .8), ('noise', 5, .7)]), (-34, 34), (-5, 56), smooth=40)
        br = Z.BRASS()
        hs = [proto(works_hall, 3.4, 2.4, 2.8, seed=1), proto(works_hall, 2.4, 2.0, 3.6, '#ffc860', '#5a4a3a', '#7a5040', 2), proto(works_hall, 4.4, 2.6, 2.2, '#ff9030', '#46585a', '#5a3c34', 3)]
        for i, (x, y, r, s) in enumerate([(-4.4, 7.5, .5, 1.1), (4.8, 8.5, -.45, 1.15), (-5.2, 12.5, .3, 1.2), (5.6, 14, -.3, 1.25), (-3.6, 18, .1, 1.3), (3.8, 20, -.15, 1.35), (.3, 25, 0, 1.6), (-8, 20, .2, 1.4), (8.5, 24, -.2, 1.5)]):
            clone(hs[i % 3], (x, y, 0), r, s)
        ch = [proto(chimney, 8 + 2 * q, .75, ['#6a4438', '#5a4a48'][q % 2], '#a88a80', q) for q in range(3)]
        for i, (x, y, s) in enumerate([(-6.4, 9.6, .8), (7, 11, .85), (-2.4, 21, 1.0), (5.8, 23, 1.05), (-6.8, 25, 1.1), (1.8, 30, 1.2)]):
            clone(ch[i % 3], (x, y, 0), 0, s)
        big = proto(lambda: cogwheel(3.6, 26, br, .6))
        clone(big, (0, 24, 6.2), 0, 1.15), clone(big, (6.2, 25.6, 4.0), 0, .62), clone(big, (-5.6, 25.4, 9.0), 0, .55)
        clone(proto(lambda: (lathe([(0, 0), (1.5, 0), (1.5, .16), (0, .2)], mat('#fff4d8', 0, .4, emit='#ffd890', emit_s=1.0), 40, 'Y'), ring(1.55, .16, br, 60, 8), tube([(0, -.25, 0), (.0, -.25, 1.1)], .07, dark(), 6), tube([(0, -.25, 0), (.72, -.25, .3)], .08, dark(), 6), [box((.09, .08, .22), dark(), .01, loc=(1.28 * math.sin(a), -.22, 1.28 * math.cos(a)), rot=(0, a, 0)) for a in np.linspace(0, TAU, 12, endpoint=False)])), (.3, 23.0, 3.4), 0, 1.0)
        # the line: rails, a truck of shining things, workers of tin
        for s in (-1, 1):
            tube([(s * .5, -5, .06), (s * .5, 22, .06)], .05, br, 6)
        sl = proto(lambda: box((1.5, .2, .06), mat('#4a3426', 0, .9), .01))
        for q in range(34):
            clone(sl, (0, -4 + q * .75, .02))
        clone(proto(lambda: (box((1.2, 1.7, .7), mat('#5a3a30', .5, .5), .05, loc=(0, 0, .75)), [cogwheel(.3, 10, br, .1, loc=(.3 * math.sin(q * 2), -.5 + q * .22, 1.15), rot=(q, q * 2, 0)) for q in range(6)], [ring(.24, .06, br, 24, 8, loc=(s * .62, y, .3), rot=(0, 0, HALF)) for s in (-1, 1) for y in (-.5, .5)])), (0, 5.2, 0), 0, 1)
        S_ = proto(lambda: Z.tin_soldier())
        for x, y, r in ((-1.9, 4.2, .5), (1.9, 6.4, -.5), (-1.7, 9.4, .3), (1.8, 11.5, -.2)):
            clone(S_, (x, y, 0), r, .85)
        lp = proto(lambda: (tube([(0, 0, 0), (0, 0, 2.6)], .05, br, 8), tube([(0, 0, 2.6), (.4, 0, 2.75)], .04, br, 6), ball(.16, lit('#ffc060', 9), loc=(.44, 0, 2.56))))
        for q in range(5):
            for s in (-1, 1):
                clone(lp, (s * 2.7, 2.0 + q * 4.0, 0), 0 if s < 0 else math.pi)
                point((s * 2.3, 1.7 + q * 4.0, 2.5), 45, '#ffb050', .15)
        pp = [tube(spline([(-7, 10, 1.4), (-2.8, 10.6, 3.4), (2.8, 10.6, 3.6), (7, 11, 1.6)], 40), .17, br, 10), tube(spline([(-7, 16, 2.6), (-1, 17, 5.2), (7, 17, 3.2)], 40), .22, br, 10)]
        cam((.1, -4, 1.9), (0, 13, 3.1), 25)
        return sky_img(w, h, '#4a4a78', '#c07858', '#ffc070', ('#7a5a58', '#ffb880'), 19, .62, 3, disc=(.7, .5, .035, '#ffd080', 1.3)), dict(exposure=1.05, bloom=.6)

    @add('sunkenreach')
    def _(w, h):
        set_fog(('#2a90a0', 4, 34, .97))
        world('#50b0c0', .6)
        sun((.35, .1, .3), 5.0, '#b0fff0', .06)
        H = lambda X, Y: 1.1 * noise2(X, Y, 6, 5, .18) + 1.6 * np.clip((np.abs(X) - 5) / 4, 0, 1.4) * noise2(X, Y, 3, 4, .2) - .8
        land(H, mat('#b8a878', 0, .95, '#7a9a80', .8, wear='#f0e8c0', bump=[('noise', 4, .8)]), (-26, 26), (-5, 40))
        cs = [proto(cottage, '#7a5a52', '#a8b8a8', '#ffd870', seed=1, thatch=False), proto(cottage, '#4a6a78', '#c0c0a8', '#ffd870', w=1.9, seed=2, thatch=False), proto(cottage, '#8a5a4a', '#98b0a8', '#80ffe0', d=1.6, h=1.6, seed=3, thatch=False)]
        for i, (x, y, r, s, tl) in enumerate([(-3.6, 5.2, .5, 1.25, .05), (3.9, 6.0, -.4, 1.3, -.06), (-4.4, 9.5, .3, 1.3, .1), (4.6, 10.8, -.3, 1.35, .03), (-3.2, 14, .1, 1.3, -.05), (3.6, 15.5, -.15, 1.4, .08), (-6.4, 12.5, .5, 1.4, 0), (7, 14.5, -.5, 1.4, .05)]):
            clone(cs[i % 3], (x, y, at(H, x, y) - .15), r, s, (0, tl))
        clone(proto(lambda: (box((1.8, 1.8, 7), mat('#8a9a90', 0, .9, '#5a7a70', 2, bump=[('plates', 1.6, .8), ('noise', 6, .6)], wear='#e0f0d8'), .06, loc=(0, 0, 3.5)), [box((.34, .34, 2.0), mat('#8a9a90', 0, .9, '#5a7a70', 2), .04, loc=(sx * .72, sy * .72, 7.8)) for sx in (-1, 1) for sy in (-1, 1)], lathe([(1.5, 8.7), (0, 11.4)], mat('#3a5a68', .1, .6, bump=[('scales', 5, .6)]), 4, smooth=10), lathe(spline([(.74, 7.1), (.55, 7.3), (.42, 7.9), (.2, 8.2), (0, 8.24)], 26), mat('#c8a040', 1, .3, '#4a9a80', 4, wear='#fff0b0'), 30, smooth=60), [plate([(-.22, 0), (.22, 0), (.22, .7), (0, .95), (-.22, .7)], .05, lit('#80ffe8', 2), .01, 1, loc=(0, -.92, z)) for z in (1.0, 3.2, 5.2)])), (.4, 19, -.4), .2, 1.05, (0, .05))
        point((.4, 17, 7.6), 160, '#ffd890', .5)
        co = [proto(lambda q=q: V.coral(['#e85a44', '#f0a040', '#d86aa8', '#8a60d0'][q], ['#ffb090', '#ffe0a0', '#ffc0e8', '#c0a0ff'][q], None, q + 2)) for q in range(4)]
        scatter(co, 46, (-8, 8), (0, 16), H, 4, (.4, 1.1), keep=lambda x, y: abs(x) > 1.4, sink=-.5)
        kp = proto(lambda: [tube(spline([(q * .16 - .3, 0, 0), (q * .16 - .2 + .2 * math.sin(q), .1, 1.6), (q * .16 - .3, 0, 3.2), (q * .16 + .1, 0, 4.4 - .3 * q)], 26), lambda t: .1 * math.sin(math.pi * (.15 + .8 * t)), mat('#5a8a3a', 0, .4, '#2c5a3a', 3, coat=.6, sss=.3), 6, flat=.25) for q in range(5)])
        scatter([kp], 34, (-9, 9), (1, 18), H, 9, (.7, 1.3), keep=lambda x, y: abs(x) > 1.8, sink=.1)
        r = R(3)
        fm = [mat(c, .3, .3, emit=c, emit_s=.4) for c in ('#ffb040', '#ff7050', '#e0f0ff')]
        fish = [proto(lambda q=q: (ball(.16, fm[q], loc=(0, 0, 0), scale=(1.6, .4, .8)), plate([(0, 0), (.2, .14), (.2, -.14)], .02, fm[q], .004, 1, loc=(.2, 0, 0)))) for q in range(3)]
        for q in range(60):
            a = q * .4
            clone(fish[q % 3], (-2.6 + 2.6 * math.cos(a) * (1 + q / 90) + r.uniform(-.3, .3), 7 + 2.4 * math.sin(a) + r.uniform(-.3, .3), 3.2 + .03 * q + r.uniform(-.4, .4)), a + HALF, r.uniform(.6, 1.2))
        clone(proto(Z.lantern_ray), (3.4, 9, 4.2), .6, .9)
        for q in range(9):
            obj([(-6 + q * 1.5, 12, 15), (-5.3 + q * 1.5, 12, 15), (-6.6 + q * 1.5, 9, -1), (-8.2 + q * 1.5, 9, -1)], [(0, 1, 2, 3)], mat('#fff', 0, 1, emit='#c0fff0', emit_s=.09, alpha=.05, dirt=0))
        for q in range(50):
            ball(r.uniform(.02, .07), glassy('#d0ffff', .8), 8, 6, loc=(r.uniform(-5, 5), r.uniform(0, 12), r.uniform(.3, 6)))
        st = proto(lambda: box((1.5, .8, .12), mat('#a0a890', 0, .9, '#6a8a70', 2, bump=[('noise', 6, .6)]), .05))
        for q in range(16):
            clone(st, (.3 * math.sin(q), -2 + q * 1.1, -.42 + .02 * q), r.uniform(-.1, .1), 1, (r.uniform(-.08, .08), r.uniform(-.08, .08)))
        cam((0, -4, 1.7), (.2, 12, 3.4), 24)
        return sky_img(w, h, '#a0fff0', '#40b8c0', '#1c7888', horizon=.9), dict(exposure=1.0, bloom=.7)

    @add('farfall')
    def _(w, h):
        set_fog(('#5a6494', 12, 80, .85))
        world('#7a88c8', .5)
        sun((.9, 0, 2.4), 3.0, '#d0d8ff', .05)
        H = lambda X, Y: .9 * noise2(X, Y, 5, 4, .13) + .06 * noise2(X, Y, 8, 3, 1.4) - .55 + .5 * np.clip((X + 2) / 8, 0, 1.4) - 1.4 * np.clip((-X - 2.2 + .8 * np.sin(Y * .25)) / 5, 0, 1)
        land(H, mat('#8a8894', 0, .9, '#6a6878', .7, wear='#d8d8ec', bump=[('noise', 3, .5), ('grain', 3, .3, (1, .3, 1))]), (-40, 40), (-5, 70))
        water('#1a2048', y=(-10, 160), x=(-120, 60), z=-.45, rough=.04, rip=1.1)
        wd = mat('#7a6a60', 0, .85, '#5a4c46', 3, bump=[('grain', 4, .8)])

        def chair():
            for x in (-.22, .22):
                for y in (-.2, .2):
                    tube([(x, y, 0), (x, y, .5 if y < 0 else 1.2)], .035, wd, 6)
            box((.54, .5, .06), wd, .02, loc=(0, 0, .5))
            for z in (.75, .95, 1.15):
                box((.5, .04, .1), wd, .01, loc=(0, .2, z))
        ch = proto(chair)
        for x, y, r_, s, t in ((-.2, 5.2, 2.6, 1.0, 0), (2.8, 3.4, .5, 1.0, .35), (4.2, 8, 1.2, 1.1, 1.3), (1.8, 11, 3, 1.1, 0), (6.4, 12, 2, 1.2, .5)):
            clone(ch, (x, y, at(H, x, y)), r_, s, (t, 0))
        things = [proto(lambda: Q.charm('#ffe0a0', '#ffd070', 'lantern')), proto(lambda: V.clockheart(True)), proto(lambda: V.telescope(0)), proto(Q.key), proto(lambda: Z.pets()), proto(lambda: Q.charm('#8a3a44', '#ffd060', 'book'))] if False else [proto(lambda: Q.charm('#ffe0a0', '#ffd070', 'lantern')), proto(lambda: V.clockheart(True)), proto(lambda: Q.charm('#8a3a44', '#ffd060', 'book')), proto(lambda: V.teacup()), proto(lambda: Q.key('#d8b860', '#ffe080'))]
        for i, (x, y, s, r_, t) in enumerate([(1.2, 2.2, .34, .3, 0), (-.9, 3.4, .3, 1, .2), (2.2, 6.6, .32, 2, .4), (.4, 8.4, .3, .5, .1), (3.6, 5.4, .35, 1.4, .5), (-1.2, 7.6, .3, 2, .3), (5.2, 6.4, .4, .4, .3), (1.0, 13, .4, 1.1, .2), (3.0, 1.2, .26, 2.2, .3), (-.2, 1.4, .24, .2, .5)]):
            clone(things[i % 5], (x, y, at(H, x, y) + s * .55), r_, s, (t, t * .5))
        point((1.1, 1.9, .6), 12, '#ffd890', .1), point((4.9, 5.9, .8), 14, '#ffd890', .1)
        door = proto(lambda: (box((.14, .2, 2.3), wd, .02, loc=(-.55, 0, 1.15)), box((.14, .2, 2.3), wd, .02, loc=(.55, 0, 1.15)), box((1.3, .22, .16), wd, .02, loc=(0, 0, 2.36)), group([box((.94, .08, 2.2), mat('#3a5a8a', 0, .8, '#2c4468', 3, bump=[('grain', 4, .6)]), .02, loc=(.47, 0, 1.12)), ball(.05, gold(), loc=(.84, -.07, 1.1))], loc=(-.48, 0, 0), rot=(0, 0, -.7)), box((.9, .02, 2.2), mat('#fff', 0, 1, emit='#ffe0a0', emit_s=2.2), .001, loc=(0, .3, 1.12))))
        clone(door, (-.9, 13.5, at(H, -.9, 13.5) - .1), .1, 1.3)
        point((-1.1, 11.6, 1.4), 120, '#ffd890', .3)
        clone(proto(boat, 3, '#5a4a44', '#a8a098', '#8a8078', '#ffd890'), (8.5, 20, 1.2), .6, 1.5, (.35, .1))
        clone(proto(boat, 1, '#7a6a5a'), (-3.2, 9.5, -.35), 1.2, 1.0, (.1, .05))
        um = proto(lambda: (lathe(spline([(0, .5), (.5, .36), (.9, 0)], 14), mat('#a83a44', 0, .7, sheen=.4), 8, smooth=20), tube([(0, 0, -1.0), (0, 0, .5)], .025, wd, 6), curl([(0, 0, -1.0), (.08, 0, -1.12), (.16, 0, -1.0)], .03, wd)))
        clone(um, (4.6, 3.0, at(H, 4.6, 3.0) + .55), .5, .8, (1.9, .3)), clone(um, (-.4, 18, 1.0), 0, .9, (.2, 0))
        # stars that came down, still lit
        o = [(math.cos(a) * (.3 if i % 2 == 0 else .13), math.sin(a) * (.3 if i % 2 == 0 else .13)) for i, a in enumerate(np.linspace(HALF, HALF + TAU, 10, endpoint=False))]
        st = proto(lambda: plate(o, .12, mat('#fff0c0', 0, .3, emit='#ffe8a0', emit_s=5), .04, 2))
        r = R(6)
        for q in range(26):
            x, y = r.uniform(-1.5, 9), r.uniform(1.5, 26)
            clone(st, (x, y, at(H, x, y) + .08), r.uniform(0, 6), r.uniform(.4, 1.1), (r.uniform(.8, 2.2), r.uniform(-.5, .5)))
            if q % 4 == 0:
                point((x, y - .3, at(H, x, y) + .5), 8, '#ffe8b0', .05)
        P = proto(Z.pim)
        clone(P, (.9, 5.6, at(H, .9, 5.6)), -.5, .55)
        cam((.2, -4, 1.75), (.6, 14, 3.0), 25)
        sk = sky_img(w, h, '#060a24', '#1c2860', '#7a84c0', ('#141c48', '#6a78c0'), 31, .42, 3, 900, disc=(-.62, .25, .13, '#d8e0ff', .8), aurora=('#3050c0', '#7040b0'))
        return sk, dict(exposure=1.1, bloom=.8)
    return J


# ------------------------------------------------------------------ three dungeons
def halls():
    P = B.put
    J = {}
    J['nightshift'] = hall('#6a4a3a', '#4a3a34', '#ffa040', lambda y: (cogwheel(2.0, 20, Z.BRASS(), .4, loc=(0, y + .6, 2.9)), P(lambda: (lathe([(0, 0), (.7, 0), (.7, .1), (0, .1)], mat('#fff4d8', 0, .4, emit='#ffd890', emit_s=1.4), 40, 'Y'), tube([(0, -.12, 0), (.3, -.12, .34)], .04, dark(), 6), tube([(0, -.12, 0), (0, -.12, .6)], .03, dark(), 6)), (0, y + .2, 2.9)), [P(Z.tin_soldier, (s * 1.7, y - 1 - 3 * k, 0), (0, 0, -s * .3), .95) for k in range(3) for s in (-1, 1)], box((1.6, 14, .22), mat('#2c2828', 0, .7, bump=[('grain', 3, .6, (.1, 1, 1))]), .05, loc=(0, y - 7, .5)), [P(V.gears, (0, y - 2 - 2.2 * k, .85), (0, 0, k), .3) for k in range(5)]), '#3a1c10', 'flat', trim=('#b8863c', 1, .35), amb='#806048', ceil=5.6)
    J['belltower'] = hall('#4a7a80', '#3a6068', '#80ffe8', lambda y: (P(lambda: lathe(spline([(1.15, 0), (.9, .3), (.68, 1.1), (.5, 1.7), (.2, 2.0), (0, 2.05)], 40), mat('#c8a040', 1, .3, '#4a9a80', 4, wear='#fff0b0'), 50, smooth=60), (0, y, 1.5), (0, .12, 0), 1.0), tube([(.2, y, 3.6), (.2, y, 5.6)], .09, mat('#8a7a58', 0, .8), 8), [P(lambda q=q: V.coral(['#e85a44', '#d86aa8', '#f0a040'][q % 3], '#ffc0a0', None, q + 2), (s * 2.2, y - 1.6 - 2.6 * q, .6), (0, 0, q), .7) for q in range(4) for s in (-1, 1)], [ball(.03 + .02 * (q % 3), glassy('#d0ffff', .8), 8, 6, loc=(1.6 * math.sin(q * 2.3), y - .8 * q, .5 + .3 * q % 4)) for q in range(16)]), '#0c3a44', 'round', torch=False, trim=('#c8a040', 1, .3), amb='#408090', ceil=5.8)
    J['lastdark'] = hall('#2c3060', '#1c2048', '#c0ccff', lambda y: (P(lambda: Z.uncounted(), (0, y + .2, .2), (0, 0, 0), 1.35), [(tube([(s * 2.5, y - 2 - 2.4 * k, 2.6), (s * 1.7, y - 2 - 2.4 * k, 2.6)], .04, gold(), 6), P(lambda k=k: G.cape(['#5a6488', '#6a4a5a', '#4a6a5a', '#7a6a4a'][k % 4], '#c0c8e0', None, None, k), (s * 2.0, y - 2 - 2.4 * k, 1.75), (0, 0, s * 1.2), .72)) for k in range(5) for s in (-1, 1)], [ball(.03, lit('#fff0c0', 9), 8, 6, loc=(2.4 * math.sin(q * 2.1), y - .55 * q, 3.4 + math.cos(q * 1.3))) for q in range(26)]), '#0a0c28', 'point', torch=False, trim=('#c0c8e0', .9, .25), amb='#5060a0', ceil=5.4)
    return J


# ------------------------------------------------------------------ ten voyages
def sea(c='#2a7a94', z=0, rough=.1, rip=.8, em=None):
    water(c, y=(-14, 200), x=(-160, 160), z=z, rough=rough, rip=rip, em=em)


def voyages():
    J = {}

    def add(k):
        def deco(f):
            J[k] = f
            return f
        return deco

    @add('gull_rock')
    def _(w, h):
        set_fog(('#c8dce4', 16, 90, .8)), world('#a8c8e8', .6), sun((.9, 0, .8), 5, '#fff0d0', .03)
        sea('#1f7088')
        rk = mat('#7a7a74', 0, .95, '#4a5a50', 1.2, wear='#e8e8dc', bump=[('plates', 1.4, 1), ('noise', 5, .8)])
        rock(2.6, rk, 3, 4, .34, flat=(1.4, 1, 1.0), loc=(.6, 9, .2)), rock(1.0, rk, 5, 3, .4, loc=(-3.0, 8, -.2)), rock(.8, rk, 7, 3, .4, loc=(4.6, 7.4, -.3))
        B.put(lambda: Z.bird('#f8f8f4', '#8a96a4', '#f0b020', 'gull'), (.4, 8.4, 2.6), (0, 0, .4), 1.1)
        wd = mat('#8a6a4a', 0, .85, bump=[('grain', 4, .8)])
        tube([(2.2, 8.6, 1.2), (2.4, 8.6, 4.4)], .08, wd, 8), plate([(-.9, -.25), (.8, -.25), (1.05, 0), (.8, .25), (-.9, .25)], .08, wd, .02, 1, loc=(2.3, 8.45, 3.7), rot=(0, .14, 0))
        for q in range(6):
            tube([(1.7 + q * .2, 8.38, 3.6 + .02 * q), (1.78 + q * .2, 8.38, 3.84 + .02 * q)], .02, dark(), 4)
        B.put(lambda: Q.nest(), (2.4, 8.6, 4.5), (0, 0, 0), .5)
        clone(proto(boat, 1, '#7a5a3c'), (-3.0, 4.2, .05), .5, .9), gulls(7, 1, 16, 6.4, 1.3)
        cam((0, -4, 1.9), (.2, 9, 2.1), 28)
        return sky_img(w, h, '#3a80c0', '#a0cce4', '#f4f0dc', ('#a8b8c8', '#ffffff'), 3, .5, 3, disc=(.6, .3, .03, '#fff4d0', 1)), dict(exposure=1.0)

    @add('floating_market')
    def _(w, h):
        set_fog(('#f0a070', 10, 60, .85)), world('#a888b0', .5), sun((1.25, 0, -.7), 4.5, '#ffb070', .03)
        sea('#3a4a80', rip=1.2)
        cl = ['#c84a34', '#e8a83c', '#3f7a8a', '#8a4a8a', '#4a8a5a', '#d87a90']

        def stall(q):
            boat(1, ['#7a5a3c', '#5a4a44', '#8a6a4a'][q % 3])
            wd = mat('#6a4a30', 0, .85)
            for sx in (-.7, .7):
                for sy in (-.35, .35):
                    tube([(sx, sy, .2), (sx, sy, 1.7)], .035, wd, 6)
            V_ = [(x, y, 1.72 + .22 * math.cos(y * 3) - .05 * abs(math.sin(x * 9))) for x in np.linspace(-.95, .95, 24) for y in np.linspace(-.62, .62, 7)]
            o = obj(V_, [(i * 7 + j, i * 7 + j + 1, i * 7 + j + 8, i * 7 + j + 7) for i in range(23) for j in range(6)], mat(cl[q % 6], 0, .85, '#f4e8d0', 1, (.49, .51), stretch=(5, 0, 0)), 60)
            o.modifiers.new('s', 'SOLIDIFY').thickness = .03
            r = R(q)
            for k in range(14):
                ball(r.uniform(.07, .13), mat(r.choice(['#e04a30', '#f0b030', '#70a83c', '#d86a30', '#a04a90']), 0, .4, coat=.4), 12, 8, loc=(r.uniform(-.6, .6), r.uniform(-.25, .25), .45 + r.uniform(0, .12)))
            ball(.12, lit('#ffd070', 8), loc=(.7, -.42, 1.5))
        S_ = [proto(stall, q) for q in range(6)]
        r = R(4)
        for q in range(54):
            y = 2.5 + (q // 6) * 3.2 + r.uniform(-.6, .6)
            x = (q % 6 - 2.5) * 3.1 + r.uniform(-.5, .5)
            if abs(x) < 1.0 and y < 26:
                x += 1.9
            clone(S_[q % 6], (x, y, .02), r.uniform(-.7, .7) + (math.pi if q % 2 else 0), r.uniform(.85, 1.15))
        for q in range(9):
            tube(spline([(-8, 4 + q * 3, 3.6), (0, 4 + q * 3, 2.9), (8, 4 + q * 3, 3.6)], 24), .014, dark(), 4)
            for k in range(9):
                x = -7 + k * 1.75
                ball(.1, lit(['#ffc860', '#ff8a50', '#a0e0ff'][(q + k) % 3], 9), 10, 8, loc=(x, 4 + q * 3, 2.75 + .011 * x * x))
        for y in (4, 9, 15):
            point((0, y, 2.6), 90, '#ffb860', .4)
        cam((0, -4, 2.6), (0, 14, 1.2), 26)
        return sky_img(w, h, '#3a3a80', '#c07888', '#ffc078', ('#8a5a80', '#ffb890'), 9, .55, 3, disc=(-.5, .52, .04, '#ffd890', 1.5)), dict(exposure=1.05, bloom=.7)

    @add('st_nobody')
    def _(w, h):
        set_fog(('#2c4468', 10, 70, .85)), world('#5070a8', .45), sun((.8, 0, 2.2), 2.4, '#b0c8ff', .05)
        sea('#10283c', rip=1.0)
        rk = mat('#4a5058', 0, .95, '#2c3a3c', 1.2, wear='#a8b8c8', bump=[('plates', 1.4, 1), ('noise', 5, .8)])
        for q, (x, y, s) in enumerate(((0, 14, 3.4), (-3.4, 12, 1.4), (3.2, 12.6, 1.6), (-1.2, 10, .9), (5.4, 9, .6))):
            rock(s, rk, q + 3, 4, .34, flat=(1.4, 1, .62), loc=(x, y, -.1))
        ws = mat('#e8e4dc', 0, .8, '#a8a8a8', 2, bump=[('plates', 2.4, .5)])
        lathe([(1.25, 0), (.85, 6.4), (1.15, 6.5), (1.15, 6.7), (.7, 6.75)], ws, 28, loc=(.2, 14, 1.6), smooth=30)
        for z in (2.6, 4.4):
            lathe([(1.12 - (z - 1.6) * .06, 0), (1.06 - (z - 1.6) * .06, .8)], mat('#3a5a8a', 0, .8), 28, loc=(.2, 14, z), smooth=60)
        lathe([(.62, 0), (.62, 1.0)], lit('#fff0b0', 9), 16, loc=(.2, 14, 8.35)), lathe([(.86, 0), (.1, .9), (0, 1.3)], mat('#2c3a4a', .3, .5), 16, loc=(.2, 14, 9.35))
        for s in (-1, 1):
            o = [(.2, 13.9, 8.8), (.2 + s * 24, 9 if s < 0 else 20, 10.8 + s), (.2 + s * 24, 9 if s < 0 else 20, 7.2 + s)]
            obj(o, [(0, 1, 2)], mat('#fff', 0, 1, emit='#ffe8a0', emit_s=.7, alpha=.14, dirt=0))
        clone(proto(cottage, '#4a4a58', '#a8a49c', '#1c2030', thatch=False), (-2.4, 12.3, 1.05), .3, 1.1)
        for q in range(12):
            box((.8, .3, .12), rk, .02, loc=(-1.4 + q * .1, 10.6 + q * .22, .5 + q * .1))
        point((.2, 12.4, 9), 500, '#ffe0a0', .6)
        clone(proto(boat, 2, '#5a4a40', '#c8c0b0'), (-4.6, 7.6, .1), .6, .9)
        cam((-.2, -4, 1.8), (.1, 13, 4.2), 26)
        return sky_img(w, h, '#0a1430', '#24406a', '#6a88a8', ('#1c2c4a', '#5a7898'), 5, .5, 3, 500), dict(exposure=1.15, bloom=.8)

    @add('isle_of_bells')
    def _(w, h):
        set_fog(('#a8b8a8', 6, 46, .95)), world('#a0b0b0', .6), sun((.9, 0, -.8), 3.6, '#fff0c8', .06)
        sea('#4a6a70')
        H = lambda X, Y: 3.0 * np.exp(-((X / 8) ** 2 + ((Y - 16) / 9) ** 2)) + .5 * noise2(X, Y, 3, 4, .3) - .9
        land(H, mat('#6a7a4a', 0, .95, '#8a8a68', .8, wear='#c0c890', bump=[('noise', 4, .9)]), (-20, 20), (2, 40))
        wd = mat('#5a4a3a', 0, .9, bump=[('grain', 4, .8)])

        def bell(q):
            c = [('#c8a040', '#4a9a80'), ('#b0885a', '#5a7a6a'), ('#d8c080', '#6a8a70')][q]
            s = [1, .8, 1.25][q]
            for sx in (-1, 1):
                tube([(sx * .75 * s, 0, 0), (sx * .6 * s, 0, 2.2 * s)], .07, wd, 8)
            tube([(-.85 * s, 0, 2.2 * s), (.85 * s, 0, 2.2 * s)], .08, wd, 8)
            lathe(spline([(.46 * s, .75 * s), (.36 * s, .9 * s), (.28 * s, 1.4 * s), (.18 * s, 1.75 * s), (0, 1.8 * s)], 26), mat(c[0], 1, .3, c[1], 4, wear='#fff0b0'), 32, smooth=60)
            tube([(0, 0, 1.8 * s), (0, 0, 2.15 * s)], .03, dark(), 6), ball(.08 * s, dark(), loc=(0, 0, .72 * s))
        bs = [proto(bell, q) for q in range(3)]
        r = R(2)
        for q in range(46):
            x, y = r.uniform(-9, 9), r.uniform(4.5, 24)
            z = at(H, x, y)
            if z > -.1 and not (abs(x) < .8 and y < 13):
                clone(bs[q % 3], (x, y, z - .1), r.uniform(-.5, .5), r.uniform(.7, 1.15))
        clone(bs[2], (0, 15, at(H, 0, 15) - .1), 0, 2.1)
        clone(proto(lambda: (tube([(0, 0, 0), (0, 0, 1.9)], .06, wd, 8), tube([(0, 0, 1.9), (.6, 0, 1.9)], .05, wd, 6), curl([(.6, 0, 1.86), (.6, 0, 1.6), (.72, 0, 1.55)], .03, gold()))), (-1.8, 5.2, at(H, -1.8, 5.2)), .2, 1.1)
        scatter([proto(tuft, '#9aa868', 16, .5, q) for q in range(2)], 160, (-8, 8), (4, 18), H, 5, (.6, 1.3))
        cam((0, -4, 2.2), (0, 14, 2.4), 28)
        return sky_img(w, h, '#8aa0a8', '#c0ccc4', '#f0ead0', ('#a8b4b0', '#f4f4e8'), 13, .7, 3), dict(exposure=1.0)

    @add('whalefall')
    def _(w, h):
        set_fog(('#3a6a88', 8, 52, .9)), world('#6090b0', .5), sun((.7, .1, .6), 3.4, '#c0e8ff', .05)
        H = lambda X, Y: .7 * noise2(X, Y, 5, 4, .16) - .3 + .8 * np.clip((np.abs(X) - 6) / 5, 0, 1.4)
        land(H, mat('#a09a88', 0, .95, '#70786e', .8, wear='#e8e4d0', bump=[('noise', 4, .7)]), (-26, 26), (-5, 44))
        bn = mat('#e8e0c8', 0, .7, '#b0a488', 3, bump=[('noise', 6, .4)], wear='#ffffff')
        for q in range(9):
            y = 6 + q * 2.4
            s = 1.15 - .05 * abs(q - 3)
            for d in (-1, 1):
                tube(spline([(d * .3, y, 7.0 * s), (d * 3.4 * s, y + .1, 6.0 * s), (d * 4.4 * s, y, 3.0 * s), (d * 3.4 * s, y - .2, .0), (d * 2.8 * s, y - .2, -.4)], 40), lambda t: .3 * (1 - .55 * t), bn, 12)
        for q in range(12):
            box((1.0, 1.3, .8), bn, .2, loc=(0, 5 + q * 2.0, 7.4 + .3 * math.sin(q * .5)))
        cs = [proto(cottage, '#4a6a78', '#d0c8b0', seed=1, thatch=False), proto(cottage, '#8a5a4a', '#d8d0b8', seed=2), proto(cottage, '#6a7a58', '#c8c0a8', w=1.8, seed=3)]
        for i, (x, y, r_) in enumerate(((-2.6, 7, .6), (2.8, 8, -.6), (-2.9, 11.5, .4), (2.9, 13, -.4), (-2.4, 16, .2), (2.6, 18, -.2), (-1.2, 23, 0), (1.4, 24, 0))):
            clone(cs[i % 3], (x, y, at(H, x, y) - .1), r_, .95), point((x * .6, y - 1.2, 1.3), 26, '#ffc060', .2)
        k = Clay((-3.4, -3, -1.2), (3.4, 3, 3), 110, .3)
        k.ball((0, .8, .9), (2.0, 2.0, 1.4)).ball((0, -1.2, .4), (1.2, 1.8, .7))
        for s in (-1, 1):
            k.ball((s * 1.3, -.3, 1.0), (.5, .5, .45), sub=True, k=.1)
        k.box((0, -2, -.2), (.9, 1.6, .5), .2, sub=True)
        group([k.mesh(bn)], loc=(0, 30, 1.2), scale=2.0)
        ln = tube(spline([(-3.6, 9, 3.2), (0, 9, 2.7), (3.6, 9, 3.2)], 20), .015, dark(), 4)
        for q in range(8):
            plate([(-.18, 0), (.18, 0), (.16, -.5), (-.16, -.46)], .02, mat(['#e8e0d0', '#c84a34', '#3f7a8a', '#e8b040'][q % 4], 0, .9), .004, 1, loc=(-2.6 + q * .75, 9, 2.76 + .012 * (q - 3.5) ** 2))
        scatter([proto(lambda q=q: V.coral(['#e8705a', '#f0b060'][q], '#ffd0b0', None, q + 4)) for q in range(2)], 20, (-7, 7), (1, 16), H, 8, (.3, .6), keep=lambda x, y: abs(x) > 1.6, sink=-.3)
        cam((0, -4, 1.9), (0, 14, 3.4), 25)
        return sky_img(w, h, '#2c4a78', '#6a98b8', '#c8dce0', ('#5a7a98', '#d8e8f0'), 8, .55, 3), dict(exposure=1.05, bloom=.6)

    @add('glass_sea')
    def _(w, h):
        set_fog(('#f0b8c0', 14, 110, .8)), world('#c0a8e0', .6), sun((1.3, 0, .3), 4, '#ffd0b0', .03)
        obj([(-160, -14, 0), (160, -14, 0), (160, 200, 0), (-160, 200, 0)], [(0, 1, 2, 3)], mat('#8a9ad0', .9, .02, '#a8a0d8', .05, dirt=0))
        wd = mat('#5a4038', 0, .8, bump=[('grain', 4, .7)])
        e = []
        for x in (-.22, .22):
            for y in (-.2, .2):
                e.append(tube([(x, y, 0), (x, y, .5 if y < 0 else 1.25)], .035, wd, 6))
        e.append(box((.54, .5, .06), wd, .02, loc=(0, 0, .5)))
        for z in (.75, .95, 1.18):
            e.append(box((.5, .04, .1), wd, .01, loc=(0, .2, z)))
        group(e, loc=(1.4, 9, 0), rot=(0, 0, .5), scale=1.5)
        for q in range(26):
            r = R(q)
            x, y = r.uniform(-14, 14), r.uniform(12, 44)
            crystal(r.uniform(.15, .4), r.uniform(.6, 3.4), mat('#d0d8ff', .2, .05, trans=.4, coat=1, emit='#c0b0ff', emit_s=.25), 6, .4, q, loc=(x, y, -.1), rot=(r.uniform(-.2, .2), r.uniform(-.2, .2), 0))
        clone(proto(boat, 3, '#7a4a2c', '#f4e8e0', '#d8a848', band='#2f6a8a'), (-3.4, 12, .5), .5, 1.0)
        cam((0, -4, 1.6), (0, 12, 1.9), 28)
        return sky_img(w, h, '#4a5ab0', '#d090b8', '#ffd8b0', ('#a080b0', '#ffd0c8'), 6, .5, 3, 60, disc=(.35, .5, .05, '#fff0d0', 1.5)), dict(exposure=1.0, bloom=.6)

    @add('singing_ice')
    def _(w, h):
        set_fog(('#5a80a8', 10, 70, .85)), world('#6090c0', .5), sun((.9, 0, 2.3), 3, '#c0e0ff', .05)
        H = lambda X, Y: 1.4 * np.maximum(0, np.sin(Y * .55 + X * .18 + 2 * noise2(X, Y, 3, 3, .15))) ** 2.4 * (.5 + noise2(X, Y, 6, 3, .2)) * 1.6 + .2 * noise2(X, Y, 8, 4, .5) - .3
        land(H, mat('#b8dcf4', .05, .1, '#6aa8d8', .8, trans=.2, coat=1, wear='#ffffff', sss=.3, sss_col='#60b0ff', bump=[('noise', 4, .4)]), (-30, 30), (-5, 60))
        ic = mat('#a8d8f8', .05, .06, trans=.4, coat=1, emit='#60b8ff', emit_s=.25)
        r = R(5)
        for q in range(18):
            x, y = r.choice((-1, 1)) * r.uniform(3, 12), r.uniform(4, 30)
            tube(spline([(x, y, -.3), (x + .3, y, 1.6 + q % 3), (x + 1.1, y - .4, 2.6 + q % 3), (x + 1.8, y - .7, 2.1 + q % 3)], 24), lambda t: .8 * (1 - .85 * t), ic, 9)
        clone(proto(boat, 4, '#2c4a5a', '#f4f0e4', '#e8c050', band='#c84a34'), (-2.6, 12, .4), .35, .95, (.08, .05))
        B.put(lambda: B.beast(B.skin('#f0f0f4', '#c0c8d8'), 1.2, .85, 1.25, .2, 'bear', 'stub', '#201008', '#ffffff', hs=1.1), (2.6, 6.4, .3), (0, 0, 2.6), .9)
        for q in range(24):
            tube([(r.uniform(-3, 3), 8 + r.uniform(0, 4), 1 + r.uniform(0, 2))] * 1 + [(0, 0, 0)][:0] or [(0, 0, 0), (0, 0, .01)], .001, ic, 4) if False else None
        cam((0, -4, 1.8), (0, 12, 2.6), 26)
        return sky_img(w, h, '#061030', '#183468', '#5a88b0', None, 5, .5, 3, 700, aurora=('#30ff9a', '#40a0ff', '#a050e0')), dict(exposure=1.15, bloom=.7)

    @add('paper_isles')
    def _(w, h):
        set_fog(('#f4e8d8', 14, 80, .85)), world('#e0d8d0', .7), sun((.8, 0, .9), 4.5, '#fff0d8', .02)
        r = R(6)
        pc = [mat(c, 0, .95, dirt=.2, bump=[('noise', 9, .12)]) for c in ('#f8f4ec', '#f0c8b0', '#b0d0d8', '#f0dca0', '#d0c0e0', '#c0d8b0')]
        V_, F = [], []
        for i in range(50):
            for j in range(40):
                V_.append((-50 + i * 2, -12 + j * 2.6, .16 * ((i + j) % 2)))
        obj(V_, [(i * 40 + j, (i + 1) * 40 + j, (i + 1) * 40 + j + 1, i * 40 + j + 1) for i in range(49) for j in range(39)], mat('#9ac8d8', 0, .8, dirt=0), 1)

        def mount(q):
            n = 7
            top = (r.uniform(-.2, .2), r.uniform(-.2, .2), r.uniform(2.6, 4))
            b = [(1.9 * math.cos(TAU * i / n) * r.uniform(.7, 1.2), 1.4 * math.sin(TAU * i / n), 0) for i in range(n)]
            mid = [(x * .5 + r.uniform(-.2, .2), y * .5, r.uniform(1.0, 1.9)) for x, y, _ in b]
            obj(b + mid + [top], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [(n + i, n + (i + 1) % n, 2 * n) for i in range(n)], pc[q % 6], 1)
        ms = [proto(mount, q) for q in range(6)]
        for q, (x, y, s) in enumerate([(-4.5, 11, 1.2), (4.8, 12, 1.3), (-1.2, 17, 1.5), (7.8, 19, 1.7), (-8, 20, 1.8), (2.8, 24, 2.0), (-4, 28, 2.2), (11, 28, 2.2), (-13, 30, 2.2)]):
            clone(ms[q % 6], (x, y, 0), q, s)

        def tree():
            for k in range(3):
                obj([(.7 - k * .16, 0, k * .55 + .3), (0, .7 - k * .16, k * .55 + .3), (-.7 + k * .16, 0, k * .55 + .3), (0, -.7 + k * .16, k * .55 + .3), (0, 0, k * .55 + 1.2)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], pc[5], 1)
        tr = proto(tree)
        for q in range(30):
            clone(tr, (r.choice((-1, 1)) * r.uniform(2.4, 9), r.uniform(7, 20), .1), r.uniform(0, 6), r.uniform(.6, 1.1))

        def bird_():
            obj([(-.9, 0, .1), (.1, -.1, 0), (.1, .1, 0), (.2, -.9, .55), (.2, .9, .55), (.8, 0, -.05), (-.7, 0, .45)], [(0, 1, 2), (1, 5, 2), (1, 3, 5), (2, 5, 4), (0, 1, 6), (0, 6, 2)], pc[0], 1)
        bb = proto(bird_)
        for q in range(14):
            clone(bb, (r.uniform(-6, 6), r.uniform(8, 18), r.uniform(3.4, 7)), r.uniform(-.6, .6), r.uniform(.4, .9), (0, r.uniform(-.3, .3)))
        clone(proto(lambda: (obj([(-1.4, 0, .5), (1.4, 0, .5), (0, -.45, .1), (0, .45, .1), (-.7, -.4, .55), (.7, -.4, .55), (.7, .4, .55), (-.7, .4, .55), (0, 0, 1.5)], [(0, 4, 2), (4, 5, 2), (5, 1, 2), (0, 3, 7), (7, 3, 6), (6, 3, 1), (4, 5, 8), (5, 6, 8), (6, 7, 8), (7, 4, 8), (0, 2, 3), (1, 3, 2)], pc[0], 1))), (.4, 5.6, .1), .4, 1.1)
        cam((0, -4, 2.4), (0, 13, 2.7), 27)
        return sky_img(w, h, '#a8c8d8', '#e8e0d8', '#fff0d8', ('#e0d0c8', '#ffffff'), 4, .5, 2, disc=(.55, .28, .06, '#fff0c0', 1.0)), dict(exposure=.95, bloom=.3)

    @add('last_buoy')
    def _(w, h):
        set_fog(('#8a98a8', 14, 90, .88)), world('#90a0b8', .6), sun((.8, 0, -.4), 2.6, '#e8ecff', .1)
        sea('#2c3c50', rough=.04, rip=.5)
        rd = mat('#a83a30', .2, .5, '#7a4a3a', 4, wear='#e8b0a0', bump=[('noise', 8, .5)])
        lathe([(0, -.6), (.9, -.5), (1.0, -.1), (.9, .3), (.2, .5)], rd, 36, loc=(1.6, 8, .2), rot=(.05, .1, 0), smooth=40)
        for q in range(4):
            a = TAU * q / 4 + .4
            tube([(1.6 + .6 * math.cos(a), 8 + .6 * math.sin(a), .5), (1.72 + .16 * math.cos(a), 8 + .16 * math.sin(a), 2.6)], .05, rd, 8)
        lathe(spline([(.3, 0), (.22, .12), (.16, .4), (0, .52)], 20), gold(), 26, loc=(1.7, 8, 1.85), smooth=60)
        ball(.13, lit('#ffe0a0', 9), loc=(1.74, 8, 2.75)), point((1.6, 7, 2.8), 30, '#ffe0a0')
        wd = mat('#c8b890', 0, .85, bump=[('grain', 4, .6)])
        plate([(-.85, -.28), (.85, -.28), (.85, .28), (-.85, .28)], .07, wd, .03, 1, loc=(1.6, 7.36, 1.35), rot=(0, .1, 0))
        for q in range(3):
            tube([(1.05, 7.31, 1.5 - q * .14), (1.05 + [1.05, .8, .95][q], 7.31, 1.4 - q * .14)], .028, dark(), 5)
        # what lives past it
        k = mat('#1c2a3c', .1, .4, '#2c3c50', .5)
        ball(9, k, 60, 40, loc=(-7, 46, -7.2), scale=(1.5, .8, 1))
        ball(.5, lit('#ffe8b0', 4), loc=(-4.6, 38.6, -.0 + .4), scale=(1.6, .5, .8))
        clone(proto(boat, 5, '#2c2a5a', '#a8b4f0', '#f0d880', '#e0f0ff', None, band='#c0d0ff'), (-3.4, 11, .3), .4, .8)
        cam((0, -4, 1.7), (-.4, 12, 2.0), 27)
        return sky_img(w, h, '#5a6a80', '#98a4b0', '#d0d4d4', ('#788898', '#c8d0d8'), 14, .75, 3), dict(exposure=1.0, sat=.95)

    @add('home_early')
    def _(w, h):
        set_fog(('#c88a90', 12, 70, .85)), world('#9080b8', .5), sun((1.25, 0, -.9), 4.4, '#ffb880', .03)
        sea('#4a5a90', z=-.5)
        H = lambda X, Y: 3.4 * np.clip((Y - 9 + 1.5 * noise2(X, Y, 2, 3, .2)) / 14, 0, 1.2) + .5 * noise2(X, Y, 4, 4, .2) - .9
        land(H, mat('#6a8a4a', 0, .95, '#8a7a5a', .7, wear='#c8c878', bump=[('noise', 4, .7)]), (-30, 30), (5, 50))
        cs = [proto(cottage, '#8a5a3a', '#e0d0b0', '#ffc860', seed=q, thatch=q % 2 == 0) for q in range(3)]
        for i, (x, y, r_) in enumerate(((-6, 11, .3), (-3.2, 12.5, .1), (.4, 13, 0), (3.6, 12.4, -.1), (6.6, 11.5, -.3), (-4.6, 16, .2), (-1, 17, 0), (2.4, 16.8, -.1), (5.4, 17, -.2), (0, 21, 0))):
            clone(cs[i % 3], (x, y, at(H, x, y) - .1), r_, 1.15), point((x, y - 1.4, at(H, x, y) + .9), 22, '#ffc060', .2)
        wd = mat('#6a5038', 0, .85, bump=[('grain', 4, .9)])
        pl = proto(lambda: box((.3, 2.6, .08), wd, .01))
        for q in range(46):
            clone(pl, (-8 + q * .36, 8.4, .1))
        for q in range(9):
            tube([(-7.6 + q * 2, 7.3, -1.2), (-7.6 + q * 2, 7.3, .7)], .1, wd, 8)
        b = proto(boat, 5, '#2c2a5a', '#8a9af0', '#f0d880', '#ffe0a0', '#90a8ff', band='#c0d0ff')
        clone(b, (-4.4, 5.8, -.3), .1, .62), clone(b, (4.8, 5.0, -.35), math.pi - .15, .56)
        def folk(c):
            k = lathe([(.16, 0), (.12, .5), (.07, .62), (0, .64)], mat(c, 0, .85), 12), ball(.09, mat('#e0b890', 0, .6), loc=(0, 0, .72))
        fs = [proto(folk, c) for c in ('#c84a34', '#3f7a8a', '#e8b040', '#5a8a4a', '#8a4a8a')]
        r = R(3)
        for q in range(16):
            clone(fs[q % 5], (r.uniform(-4, 5), 8.2 + r.uniform(-.7, .7), .14), 0, r.uniform(.95, 1.25))
        gulls(5, 0, 20, 7.5)
        cam((0, -4.6, 2.4), (0, 12, 2.4), 27)
        return sky_img(w, h, '#3a3a80', '#b07898', '#ffc890', ('#7a5a88', '#ffb8a0'), 22, .55, 3, 80, disc=(-.7, .5, .04, '#ffe0a0', 1.4)), dict(exposure=1.05, bloom=.7)
    return J


# ------------------------------------------------------------------ nine kingdoms, put right
def folkset():
    def f(c, s=1):
        lathe([(.17, 0), (.13, .5), (.07, .62), (0, .64)], mat(c, 0, .85), 12), ball(.09, mat('#d8b08a', 0, .6), loc=(0, 0, .72))
    return [proto(f, c) for c in ('#c84a34', '#3f7a8a', '#e8b040', '#5a8a4a', '#8a4a8a', '#d8d0c0')]


def crowd(fs, n, xs, ys, H, seed=1, s=(.95, 1.25)):
    r = R(seed)
    for q in range(n):
        x, y = r.uniform(*xs), r.uniform(*ys)
        clone(fs[q % len(fs)], (x, y, at(H, x, y) if callable(H) else H), 0, r.uniform(*s))


def bunting(y, x0, x1, z, sag=.5, n=14, cs=('#c84a34', '#e8b040', '#3f7a8a', '#f4ecd8')):
    P = spline([(x0, y, z), ((x0 + x1) / 2, y, z - sag), (x1, y, z)], 40)
    tube(P, .016, dark(), 4)
    ms = [mat(c, 0, .85) for c in cs]
    for q in range(n):
        p = P[int((q + .5) / n * 39)]
        plate([(-.13, 0), (0, -.3), (.13, 0)], .015, ms[q % len(ms)], .003, 1, loc=(p[0], p[1], p[2]))


def kingdoms():
    J = {}

    def add(k):
        def deco(f):
            J[k] = f
            return f
        return deco

    @add('winnow')
    def _(w, h):
        set_fog(('#f4d098', 12, 70, .75)), world('#a8c4e8', .6), sun((1.1, 0, -.8), 5.4, '#ffd890', .02)
        H = lambda X, Y: .8 * noise2(X, Y, 1, 4, .08) - .4 + 6 * np.clip((Y - 28) / 26, 0, 1) ** 1.4 * noise2(X, Y, 5, 5, .05, True) * 1.6
        land(H, mat('#c8a848', 0, .9, '#7a9a3c', .35, (.45, .6), wear='#f0dc88', bump=[('noise', 3, .5)]), (-40, 40), (-5, 60))
        cs = [proto(cottage, c, wl, seed=q, thatch=q != 2, w=1.5 + .2 * (q % 2)) for q, (c, wl) in enumerate((('#b88a48', '#f0e4c8'), ('#a87838', '#e8d4b0'), ('#8a4a38', '#f4ecd8'), ('#c09850', '#d8e0d0')))]
        for i, (x, y, r_) in enumerate([(-4.4, 6, .5), (-6.8, 9.5, .4), (4.8, 6.5, -.5), (7.0, 10, -.4), (-4.2, 12, .2), (4.4, 13, -.2), (-7.4, 15, .3), (7.8, 16, -.3), (-2.4, 18, .1), (2.6, 18.6, -.1), (-5.4, 20, 0), (5.6, 21, 0)]):
            clone(cs[i % 4], (x, y, at(H, x, y) - .05), r_, 1.25)
        clone(proto(lambda: (lathe([(1.1, 0), (.78, 3.4), (.86, 3.5), (.5, 4.2), (0, 4.6)], mat('#f0e8d4', 0, .9, '#c8b898', 3), 16, smooth=20), group([plate([(-.04, 0), (.04, 0), (.04, 2.4), (.44, 2.4), (.44, .5), (.04, .5)], .03, mat('#f4e8d0', 0, .85, '#c84a34', 1, (.49, .51), stretch=(0, 0, 2)), .005, 1, loc=(0, -1.0, 3.4), rot=(0, a, 0)) for a in np.linspace(.3, .3 + TAU, 4, endpoint=False)]))), (0, 23, at(H, 0, 23)), 0, 1.5)
        clone(proto(lambda: (lathe([(.6, 0), (.6, .55), (.5, .6), (.5, 0)], mat('#a8a090', 0, .9, bump=[('plates', 3, .8)]), 20), [tube([(s * .5, 0, .5), (s * .5, 0, 1.6)], .05, mat('#6a4a30', 0, .8), 6) for s in (-1, 1)], lathe([(.85, 1.55), (0, 2.1)], mat('#a87838', 0, .9), 4, smooth=10))), (0, 7.4, at(H, 0, 7.4)), .4, 1.2)
        tb = mat('#8a5c38', 0, .8, bump=[('grain', 4, .6)])
        for x in (-1.9, 1.9):
            box((1.0, 4.6, .1), tb, .02, loc=(x, 11.5, .85 + at(H, x, 11.5)))
            for q in range(9):
                ball(.12, mat(['#d86a30', '#f0c040', '#a8342c'][q % 3], 0, .5), 10, 8, loc=(x + .2 * math.sin(q), 9.6 + q * .45, 1.0 + at(H, x, 11.5)))
        crowd(folkset(), 34, (-3.6, 3.6), (8.4, 16), H, 3, (1.2, 1.5))
        for y in (8, 12, 16):
            bunting(y, -4.6, 4.6, 3.4 + .1 * y, .7, 18)
        scatter([proto(broad, '#a8b040', 3.2, 4), proto(broad, '#e0a040', 3.0, 6), proto(broad, '#7a9a3a', 3.4, 8)], 40, (-26, 26), (12, 40), H, 5, keep=lambda x, y: abs(x) > 9 or y > 25)
        scatter([proto(tuft, '#e0c060', 18, .5, q) for q in range(3)], 420, (-10, 10), (-2, 7), H, 6, (.7, 1.5), keep=lambda x, y: abs(x) > 1.6)
        gulls(5, 2, 30, 10, 1.4, 4, '#4a4a58')
        cam((0, -4, 2.5), (0, 13, 2.4), 26)
        return sky_img(w, h, '#3a78c8', '#98c4e0', '#fff0c8', ('#c8b8b0', '#ffffff'), 4, .5, 2.6, disc=(.7, .4, .035, '#ffe8a8', 1.3)), dict(exposure=1.05)

    @add('copper_moot')
    def _(w, h):
        set_fog(('#f0a870', 12, 60, .8)), world('#c8a0a0', .5), sun((1.15, 0, .8), 5.4, '#ffc080', .03)
        H = lambda X, Y: 5.5 * np.clip((np.abs(X) - 6 + 1.5 * noise2(X, Y, 3, 3, .3)) / 6, 0, 1.6) * noise2(X, Y, 7, 5, .12, True) * 1.5 + 7 * np.clip((Y - 24) / 14, 0, 1.2) * noise2(X, Y, 8, 5, .1, True) - .1
        land(H, mat('#b07848', 0, .95, '#8a5a3c', .7, wear='#f0c090', bump=[('plates', 1.4, .8), ('noise', 5, .7)]), (-32, 32), (-5, 50), smooth=40)
        cp = mat('#c8703c', 1, .3, '#4a9a80', 3, (.55, .7), wear='#ffd8b0', bump=[('hammer', 6, .5)])
        wd = mat('#6a4428', 0, .85, bump=[('grain', 4, .8)])

        def hut(q):
            lathe([(1.1, 0), (1.2, 1.0), (1.0, 1.3)], mat('#a87850', 0, .95, bump=[('plates', 2, .7)]), 12, smooth=30)
            lathe(spline([(1.45, 1.1), (1.0, 1.7), (.3, 2.3), (0, 3.0)], 20), cp, 14, smooth=30)
            plate([(-.34, 0), (.34, 0), (.34, .8), (0, 1.05), (-.34, .8)], .06, lit('#ffb850', 2.5), .01, 1, loc=(0, -1.16, .02))
            for s in (-1, 1):
                curl([(s * .1, 0, 2.6), (s * .5, 0, 2.9), (s * .44, 0, 3.3)], .09, mat('#e8dcc0', 0, .5))
        hs = [proto(hut, q) for q in range(2)]
        for i, (x, y, s) in enumerate([(-4.8, 6.5, 1.2), (5.0, 7, 1.25), (-5.4, 11, 1.35), (5.8, 12, 1.4), (-4, 16, 1.5), (4.4, 17.5, 1.6)]):
            clone(hs[i % 2], (x, y, at(H, x, y) - .1), -.4 if x > 0 else .4, s)
        # the hall of forks
        clone(proto(lambda: (lathe([(2.6, 0), (2.6, 2.6), (2.3, 2.8)], mat('#b88458', 0, .95, bump=[('plates', 1.6, .8)]), 16, smooth=30), lathe(spline([(3.1, 2.5), (2.2, 3.8), (.8, 4.9), (0, 6.4)], 24), cp, 18, smooth=30), plate([(-.8, 0), (.8, 0), (.8, 1.6), (0, 2.2), (-.8, 1.6)], .1, lit('#ffc060', 3), .02, 1, loc=(0, -2.6, .05)), [tube([(q * .3 - .45, 0, 6.6), (q * .3 - .45, 0, 7.8)], .07, gold(), 6) for q in range(4)], tube([(-.45, 0, 6.6), (.45, 0, 6.6)], .08, gold(), 6), tube([(0, 0, 5.8), (0, 0, 6.6)], .09, gold(), 6))), (0, 21, at(H, 0, 21) - .1), 0, 1.4)
        gb = [proto(lambda c=c: B.goblin(c)) for c in ()] if True else None
        fs = [proto(lambda c=c, c2=c2: (lathe([(.2, 0), (.15, .42), (.08, .5), (0, .52)], mat(c, 0, .85), 12), ball(.13, mat(c2, 0, .6), loc=(0, 0, .6)), [cone(.05, 0, .24, mat(c2, 0, .6), 6, loc=(s * .12, 0, .62), rot=(0, s * 1.3, 0)) for s in (-1, 1)])) for c, c2 in (('#c84a34', '#7a9a3c'), ('#e8b040', '#8aa848'), ('#3f7a8a', '#6a8a34'), ('#8a4a8a', '#98b050'))]
        crowd(fs, 40, (-3.4, 3.4), (5, 17), H, 5, (1.2, 1.6))
        clone(proto(lambda: (Q.pie() if hasattr(Q, 'pie') else None)), (0, 6, .9), 0, .5) if False else None
        for y in (7, 11, 15):
            bunting(y, -5.2, 5.2, 3.6 + .06 * y, .8, 16, ('#c84a34', '#c8c8d0', '#e8b040', '#5a8a4a'))
        for x in (-2.6, 2.6):
            B.put(lambda: B.flames((0, 0, 0), 1.0, .3, '#ffa040', '#fff0c0', 9, 2, 7), (x, 8.6, .5), (0, 0, 0), 1), point((x, 8, 1.4), 60, '#ff9a40', .2), clone(proto(lambda: lathe([(.2, 0), (.35, .5), (.45, .55)], cp, 14)), (x, 8.6, 0))
        cam((0, -4, 2.2), (0, 14, 3.0), 26)
        return sky_img(w, h, '#4a5aa8', '#e8a080', '#ffd898', ('#9a6a70', '#ffd0a0'), 9, .5, 3, disc=(-.8, .42, .04, '#ffe0a0', 1.5)), dict(exposure=1.0)

    @add('low_bells')
    def _(w, h):
        set_fog(('#b8d4e0', 14, 80, .8)), world('#a0c4e8', .6), sun((.95, 0, .75), 5, '#fff0d0', .03)
        sea('#1f7a94', z=-.7)
        H = lambda X, Y: 5.5 * np.clip((Y - 13) / 14, 0, 1.2) + .6 * noise2(X, Y, 4, 4, .2) - .5 - 4 * np.clip((9.5 - Y) / 2, 0, 1)
        land(H, mat('#8a8a6a', 0, .95, '#6a8a4a', .5, wear='#d8d8b0', bump=[('noise', 4, .7)]), (-34, 34), (6, 60))
        cs = [proto(cottage, c, wl, seed=q, thatch=False, h=1.5) for q, (c, wl) in enumerate((('#3a5a78', '#f4f0e8'), ('#a84a3a', '#e8f0f0'), ('#4a6a58', '#f8e8c8'), ('#5a4a68', '#d8e8f0')))]
        r = R(8)
        i = 0
        for row, (y, n, s) in enumerate(((11.6, 8, 1.2), (14.4, 9, 1.2), (17.6, 9, 1.25), (21, 8, 1.3))):
            for q in range(n):
                x = (q - (n - 1) / 2) * 2.7 + (row % 2) * .8
                if abs(x) > .9 or row:
                    clone(cs[i % 4], (x, y + r.uniform(-.3, .3), at(H, x, y) - .1), r.uniform(-.15, .15), s)
                i += 1
        clone(proto(lambda: (box((2.0, 2.0, 6), mat('#e8e0d0', 0, .9, '#b8b0a0', 2, bump=[('plates', 2, .6)]), .06, loc=(0, 0, 3)), [box((.3, .3, 1.8), mat('#e8e0d0', 0, .9), .03, loc=(sx * .8, sy * .8, 6.8)) for sx in (-1, 1) for sy in (-1, 1)], lathe([(1.6, 7.6), (0, 10.4)], mat('#3a6a78', .1, .5, bump=[('scales', 6, .5)]), 4, smooth=10), lathe(spline([(.7, 6.1), (.5, 6.3), (.36, 6.9), (0, 7.2)], 20), gold(), 26))), (0, 24, at(H, 0, 24) - .2), .78, 1.2)
        wd = mat('#7a5a3c', 0, .85, bump=[('grain', 4, .8)])
        pl = proto(lambda: box((.34, 2.2, .1), wd, .01))
        for q in range(60):
            clone(pl, (-11 + q * .37, 9.4, .1))
        for x in (-5.4, 1.0, 6.6):
            for q in range(14):
                clone(proto(lambda: box((1.4, .3, .08), wd, .01)) if q == 0 and x == -5.4 else pl, (x, 8.2 - q * .38, .08), HALF if q or x != -5.4 else 0, .62)
        bs = [proto(boat, k, h_, s_, '#e8c050', band=b_) for k, h_, s_, b_ in ((2, '#5a6a72', '#c84a34', '#e8dcc0'), (3, '#7a4a2c', '#ece4cc', '#2f6a8a'), (2, '#3a5a4a', '#e8b040', '#f4ecd8'), (4, '#2c4a5a', '#f4f0e4', '#c84a34'))]
        for i, (x, y, r_, s) in enumerate(((-3.2, 5.6, .5, .8), (4.2, 5.2, 2.6, .75), (-7.8, 5, .3, .9), (8.6, 6.4, 2.8, .7), (-1.2, 2.4, .8, .55))):
            clone(bs[i % 4], (x, y, -.55), r_, s)
        crowd(folkset(), 30, (-7, 7), (8.8, 10), .16, 4, (1.1, 1.35))
        bunting(10, -8, 8, 3.8, .8, 30), gulls(9, 0, 18, 8, 1.4)
        cam((0, -4.4, 2.6), (0, 14, 3.1), 26)
        return sky_img(w, h, '#3a88c8', '#a0d0e8', '#f8f4e0', ('#b0c0d0', '#ffffff'), 12, .5, 3, disc=(.6, .3, .03, '#fff4d0', 1)), dict(exposure=1.0)

    @add('the_forty')
    def _(w, h):
        set_fog(('#a0c8b0', 8, 54, .85)), world('#90b8b0', .55), sun((.95, 0, -.9), 4.2, '#fff0c8', .04)
        H = lambda X, Y: 1.8 * np.clip((np.abs(X) - 2.8) / 4, 0, 1) + .5 * noise2(X, Y, 3, 4, .3) - .3 + 4 * np.clip((Y - 26) / 14, 0, 1)
        land(H, mat('#5a8a3c', 0, .95, '#3f6a34', .8, wear='#b0c878', bump=[('noise', 4, .8)]), (-28, 28), (-5, 50))
        st = mat('#a8b0a0', 0, .9, '#6a8a60', 2, wear='#f0f4e0', bump=[('noise', 6, .7)])

        def king(q):
            box((1.0, 1.0, .7), st, .05, loc=(0, 0, .35))
            k = Clay((-.8, -.7, .5), (.8, .7, 3.4), 60, .1)
            k.limb((0, 0, .8), (0, 0, 2.1), .42, .3).ball((0, 0, 2.65), (.2, .2, .24)).limb((-.3, 0, 2.1), (-.2, -.36, 1.6), .13, .1).limb((.3, 0, 2.1), (.2, -.36, 1.6), .13, .1)
            k.mesh(st)
            B.put(lambda: G.crown('ancient', 7, .7), (0, 0, 2.95), (0, 0, 0), .3), tube([(0, -.42, .7), (0, -.42, 2.2)], .045, gold(), 6)
        ks = [proto(king, q) for q in range(2)]
        cd = proto(lambda: (candle_(), ))
        for q in range(12):
            for s in (-1, 1):
                y = 3 + q * 2.0
                clone(ks[q % 2], (s * 2.7, y, at(H, s * 2.7, y) - .1), -s * HALF * .72, .95)
                clone(cd, (s * 1.75, y - .5, at(H, s * 1.75, y - .5)), 0, .5)
                if q < 6:
                    point((s * 1.6, y - .6, 1.0), 14, '#ffd080', .1)
        clone(proto(lambda: (box((6, 2, 3), st, .1, loc=(0, 0, 1.5)), [lathe([(.3, 0), (.24, .2), (.22, 2.8), (.32, 3.0)], st, 16, loc=(-2.4 + q * 1.2, -1.4, 0)) for q in range(5)], plate([(-3.4, 0), (3.4, 0), (0, 1.5)], 3.4, st, .05, 1, loc=(0, -.5, 3.0)), plate([(-.7, 0), (.7, 0), (.7, 2.0), (-.7, 2.0)], .1, lit('#ffe0a0', 2.4), .01, 1, loc=(0, -1.0, 0)))), (0, 29, at(H, 0, 29) - .1), 0, 1.4)
        p_ = proto(lambda: plate([(-.5, 0), (.5, 0), (.5, .9), (-.5, .9)], .08, mat('#c8c0a8', 0, .9, bump=[('plates', 2, .6)]), .02, 1, rot=(-HALF, 0, 0)))
        for q in range(26):
            clone(p_, (.0, -3 + q * 1.1, at(H, 0, -3 + q * 1.1) + .06), 0, 1.6)
        fl = [proto(lambda c=c: Q.flower((0, 0, 0), c, 1.0)) for c in ('#f4f0f8', '#c8a0e8', '#ffd060')]
        scatter(fl, 140, (-7, 7), (-1, 16), H, 7, (.14, .26), keep=lambda x, y: abs(x) > 1.2, sink=-.12)
        scatter([proto(broad, '#6a9a4a', 3.6, 4), proto(broad, '#8ab060', 3.4, 7)], 26, (-20, 20), (4, 36), H, 5, keep=lambda x, y: abs(x) > 6)
        crowd(folkset(), 14, (-1.1, 1.1), (6, 20), H, 4, (1.2, 1.4))
        cam((0, -4, 2.0), (0, 14, 2.6), 26)
        return sky_img(w, h, '#6aa8c0', '#c0dcc8', '#fff4d0', ('#b8c8b8', '#ffffff'), 6, .5, 3, disc=(.0, .42, .05, '#fff0c0', 1.2)), dict(exposure=1.05)

    @add('sun_kings')
    def _(w, h):
        set_fog(('#f8d090', 14, 70, .8)), world('#c8c0e0', .55), sun((.75, 0, .9), 6, '#ffe0a0', .02)
        H = lambda X, Y: .5 * noise2(X, Y, 3, 4, .12) - .3 + 2.5 * np.clip((Y - 34) / 20, 0, 1)
        land(H, mat('#e0b870', 0, .9, '#c89a50', .6, wear='#fff0c0', bump=[('noise', 3, .3), ('grain', 3, .3, (1, .3, 1))]), (-40, 40), (-5, 70))
        ss, bl = mat('#f0d8a0', 0, .85, '#d0a868', 1.5, bump=[('plates', 1.4, .6)], wear='#fffae0'), mat('#2f7ab0', .1, .3, coat=.6)
        water('#3aa8b8', y=(3.4, 20), x=(-1.3, 1.3), z=.12, rough=.03, rip=1.4)
        for s in (-1, 1):
            box((.4, 17, .4), ss, .05, loc=(s * 1.5, 11.6, .2))
        ob = proto(lambda: (lathe([(.62, 0), (.44, 4.6), (0, 5.5)], ss, 4, smooth=10), lathe([(.46, 4.6), (0, 5.52)], gold(), 4, smooth=10)))
        pm = proto(lambda: (tube(spline([(0, 0, 0), (.2, 0, 1.6), (.1, 0, 3.2)], 14), lambda t: .15 * (1 - .4 * t), mat('#8a6a40', 0, .9, bump=[('scales', 8, .8)]), 8), [plate(spline([(0, 0), (.6, .3), (1.5, -.2), (.7, .1)], 20, True), .02, mat('#5a9a3c', 0, .6, sss=.2), .004, 1, loc=(.1, 0, 3.2), rot=(0, 0, a)) for a in np.linspace(0, TAU, 9, endpoint=False)]))
        for q in range(6):
            for s in (-1, 1):
                clone(ob if q % 2 else pm, (s * 3.0, 4.6 + q * 2.8, at(H, s * 3.0, 4.6 + q * 2.8)), q, 1.0 if q % 2 else 1.1)
        for i, (x, y, s) in enumerate(((0, 34, 11), (-13, 44, 9), (14, 46, 8))):
            lathe([(s, 0), (0, s * .95)], ss, 4, loc=(x, y, -.4), rot=(0, 0, math.pi / 4), smooth=10), lathe([(s * .17, s * .79), (0, s * .955)], gold(), 4, loc=(x, y, -.38), rot=(0, 0, math.pi / 4), smooth=10)
        clone(proto(lambda: (lathe([(0, 0), (2.0, 0), (2.0, .3), (0, .34)], ss, 60, 'Y'), ring(2.05, .16, gold(), 80, 8), [ball(.12, bl, loc=(1.6 * math.sin(a), -.1, 1.6 * math.cos(a))) for a in np.linspace(0, TAU, 12, endpoint=False)], tube([(0, -.2, 0), (0, -.2, 1.4)], .08, gold(), 6), tube([(0, -.2, 0), (.8, -.2, .5)], .09, gold(), 6))), (0, 23, 4.4), 0, 1.2)
        hs = proto(lambda: (box((2, 1.8, 1.6), ss, .06, loc=(0, 0, .8)), box((2.2, 2.0, .16), ss, .04, loc=(0, 0, 1.66)), plate([(-.25, 0), (.25, 0), (.25, .9), (-.25, .9)], .06, bl, .01, 1, loc=(0, -.92, 0)), box((1.6, 1.0, .06), mat('#c84a34', 0, .85, '#f4ecd0', 1, (.49, .51), stretch=(4, 0, 0)), .01, loc=(0, -1.3, 1.5), rot=(.2, 0, 0))))
        for i, (x, y, r_) in enumerate(((-6, 8, .4), (6.2, 9, -.4), (-7.4, 13, .3), (7.6, 14, -.3), (-6.4, 18, .2), (6.6, 19, -.2))):
            clone(hs, (x, y, at(H, x, y) - .05), r_, 1.3)
        crowd(folkset(), 26, (-5, -2), (5, 18), H, 3, (1.2, 1.4)), crowd(folkset(), 22, (2, 5), (5, 18), H, 5, (1.2, 1.4))
        cam((0, -4, 2.3), (0, 16, 4.2), 26)
        return sky_img(w, h, '#2a80c8', '#90ccdc', '#fff0c0', ('#e0d0b0', '#ffffff'), 3, .32, 3, disc=(.0, .22, .05, '#fff8d8', 1.6)), dict(exposure=1.0)

    @add('hushwinter')
    def _(w, h):
        set_fog(('#a8c0e0', 12, 64, .8)), world('#88a8d8', .5), sun((1.15, 0, -.8), 3.6, '#ffd0b0', .04)
        H = lambda X, Y: .7 * noise2(X, Y, 3, 4, .16) - .3 + 9 * np.clip((Y - 24) / 20, 0, 1.2) * noise2(X, Y, 8, 5, .07, True) * 1.3
        land(H, mat('#e8f0fc', 0, .7, '#a8c0e0', .8, wear='#ffffff', sss=.3, sss_col='#90b8ff', bump=[('noise', 4, .4)]), (-34, 34), (-5, 56))
        wd, sn = mat('#6a4428', 0, .85, '#4a2c1c', 3, bump=[('grain', 4, .8)]), mat('#f4f8ff', 0, .7, sss=.3, sss_col='#a0c0ff')

        def longhall(L=5):
            box((2.6, L, 1.5), wd, .05, loc=(0, 0, .75))
            for s in (-1, 1):
                obj([(0, -L / 2 - .4, 3.6), (0, L / 2 + .4, 3.6), (s * 1.9, L / 2 + .4, 1.1), (s * 1.9, -L / 2 - .4, 1.1)], [(0, 1, 2, 3)], sn).modifiers.new('s', 'SOLIDIFY').thickness = .22
                tube([(s * -.3, -L / 2 - .45, 3.3), (s * .5, -L / 2 - .45, 4.3)], .09, wd, 8)
            plate([(-1.3, 1.5), (1.3, 1.5), (0, 3.3)], .1, wd, .02, 1, loc=(0, -L / 2, 0))
            plate([(-.42, 0), (.42, 0), (.42, 1.1), (0, 1.4), (-.42, 1.1)], .08, lit('#ffb850', 3.5), .01, 1, loc=(0, -L / 2 - .06, .05)), ball(.2, lit('#ffc870', 3), loc=(0, -L / 2 - .05, 2.3), scale=(1, .3, 1))
        lh = proto(longhall)
        for i, (x, y, r_, s) in enumerate(((-5, 8, .7, 1.0), (5.2, 9, -.7, 1.0), (-6, 14, .5, 1.1), (6.2, 15, -.5, 1.1), (0, 20, 0, 1.6))):
            clone(lh, (x, y, at(H, x, y) - .1), r_, s), point((x * .72, y - 3.2 * s, 1.6), 60, '#ffb050', .3)
        B.put(lambda: B.flames((0, 0, .2), 2.4, .6, '#ff9a30', '#fff0c0', 14, 2, 7), (0, 9.4, 0), (0, 0, 0), 1), point((0, 8.6, 1.8), 260, '#ffa040', .4)
        for q in range(7):
            tube([(.9 * math.cos(q), 9.4 + .9 * math.sin(q), .1), (0, 9.4, 1.0)], .1, wd, 8)
        fs = folkset()
        r = R(4)
        for q in range(30):
            a = r.uniform(0, TAU)
            d_ = r.uniform(2.0, 3.6)
            clone(fs[q % 6], (d_ * math.cos(a), 9.4 + d_ * math.sin(a) * .8, .1), 0, r.uniform(1.2, 1.5))
        scatter([proto(pine, '#4a6a5a', '#2c4438', 4.2, '#f4f8ff', q) for q in range(3)], 90, (-24, 24), (9, 34), H, 7, keep=lambda x, y: abs(x) > 8 or y > 25)
        # Ymirra, asleep on her right side
        dr = mat('#e0ecf8', .1, .3, '#a0c0e0', 3, bump=[('scales', 5, .6)], coat=.5)
        tube(spline([(-9, 30, 7), (-4, 29, 9.6), (2, 29, 9.8), (8, 30, 8.6), (12, 29, 6)], 50), lambda t: 1.5 * math.sin(math.pi * (.1 + .85 * t)) + .1, dr, 16), ball(1.2, dr, loc=(-9.6, 29, 6.6), scale=(1.5, 1, .8))
        cam((0, -4, 2.1), (0, 13, 3.0), 26)
        return sky_img(w, h, '#1c2c68', '#7a80b8', '#ffc8a8', ('#6a6a98', '#ffc0b0'), 5, .5, 3, 260, aurora=('#30d090', '#5090ff')), dict(exposure=1.1, bloom=.7)

    @add('undermarch')
    def _(w, h):
        set_fog(('#6a3a2c', 10, 60, .85)), world('#806068', .45), sun((.6, .2, .4), 1.6, '#ffc0a0', .1)
        rk = mat('#4a4048', 0, .9, '#342c34', 1.2, wear='#a08a98', bump=[('plates', 1.2, 1), ('noise', 5, .7)])
        H = lambda X, Y: 4 * np.clip((np.abs(X) - 5.5 + noise2(X, Y, 3, 3, .3)) / 4, 0, 2) + .3 * noise2(X, Y, 5, 4, .4) - .2
        land(H, rk, (-24, 24), (-5, 50), smooth=40)
        land(lambda X, Y: 15 - 5 * noise2(X, Y, 7, 5, .16, True) - 5 * np.clip((np.abs(X) - 5) / 8, 0, 1), rk, (-24, 24), (-5, 50), smooth=40)
        col = proto(lambda: (box((1.8, 1.8, .7), rk, .08, loc=(0, 0, .35)), lathe([(.75, .7), (.65, 1.0), (.62, 8), (.85, 8.5), (1.1, 11)], rk, 8, smooth=20), [ring(.7, .08, gold(), 30, 8, loc=(0, 0, z), rot=(HALF, 0, 0)) for z in (1.4, 4.4, 7.6)], [plate([(-.12, 0), (.12, 0), (.12, .5), (-.12, .5)], .05, lit('#ffb040', 5), .01, 1, loc=(0, -.68, z)) for z in (2.4, 3.2, 5.4)]))
        for q in range(6):
            for s in (-1, 1):
                clone(col, (s * 4.0, 4 + q * 4.4, 0), 0, 1), point((s * 3.0, 3 + q * 4.4, 3), 80, '#ffa850', .2)
        lv = mat('#ff7a20', 0, .4, '#ffc040', 1, emit='#ff6a10', emit_s=4, dirt=0)
        for s in (-1, 1):
            obj([(s * 1.9, -5, .06), (s * 2.7, -5, .06), (s * 2.7, 30, .06), (s * 1.9, 30, .06)], [(0, 1, 2, 3)] if s > 0 else [(3, 2, 1, 0)], lv)
        for q in range(6):
            point((0, 2 + q * 4, .6), 60, '#ff8030', .5)
        gt = proto(lambda: (box((9, 2, 10), rk, .1, loc=(0, 0, 5)), plate([(-2, 0), (2, 0), (2, 4), (0, 6), (-2, 4)], .3, lit('#ffd080', 2), .03, 1, loc=(0, -1.0, 0)), [plate([(-.5, 0), (.5, 0), (0, 1.0)], .2, gold(), .02, 1, loc=(q * 1.7 - 3.4, -1.05, 7.4)) for q in range(5)], cogwheel(1.1, 16, gold(), .3, loc=(0, -1.15, 7.2))))
        clone(gt, (0, 32, 0), 0, 1.2)
        an = proto(lambda: (box((1.3, .6, .4), mat('#5a5660', 1, .35, wear='#e0d8e8'), .06, loc=(0, 0, 1.0)), box((.6, .5, .8), mat('#5a5660', 1, .4), .05, loc=(0, 0, .4)), box((.5, .16, .1), lit('#ffa030', 5), .02, loc=(0, 0, 1.25))))
        fs = [proto(lambda c=c: (lathe([(.24, 0), (.2, .42), (.1, .52), (0, .54)], mat(c, 0, .85), 12), ball(.12, mat('#d8a880', 0, .6), loc=(0, 0, .62)), lathe([(.1, 0), (.02, -.3), (0, -.3)], mat('#c86a30', 0, .9), 8, loc=(0, -.1, .58)))) for c in ('#8a3a2c', '#4a5a7a', '#a8782c', '#5a4a3a')]
        crowd(fs, 34, (-1.5, 1.5), (3.5, 26), .05, 4, (1.3, 1.7))
        for x, y in ((-3.0, 6.2), (3.0, 8.4), (-3.0, 12)):
            clone(an, (x, y, 0), .4, 1.0)
        for q in range(4):
            tube([(-3.8, 7 + q * 5, 9.4), (3.8, 7 + q * 5, 9.4)], .05, gold(), 6), ball(.34, lit('#ffc870', 6), loc=(0, 7 + q * 5, 8.0)), tube([(0, 7 + q * 5, 8.2), (0, 7 + q * 5, 9.4)], .03, gold(), 6)
        cam((0, -4, 2.1), (0, 14, 4.0), 25)
        return None, dict(exposure=1.35, bloom=.5)

    @add('skyreach')
    def _(w, h):
        set_fog(('#e8c8f0', 14, 90, .75)), world('#c0b8f0', .6), sun((1.0, 0, .8), 5, '#ffe8d0', .03)
        gr, rk = mat('#8ac068', 0, .95, '#6aa058', 1, wear='#e0f0a0', bump=[('noise', 4, .7)]), mat('#a8a0b8', 0, .9, '#7a7090', 1.4, wear='#f0e8ff', bump=[('plates', 1.4, .9), ('noise', 5, .6)])
        iss = [proto(isle, gr, rk, 3, q, 1.3) for q in range(3)]
        P_ = [(0, 13, 0, 1.6), (-7, 11, 1.2, .9), (7.4, 12, .6, 1.0), (-4.4, 21, 3.6, 1.1), (5.4, 23, 4.2, 1.3), (-12, 22, 2.4, 1.3), (12.6, 26, 5, 1.4), (0, 32, 7, 1.5)]
        for i, (x, y, z, s) in enumerate(P_):
            clone(iss[i % 3], (x, y, z), i, s)
        wh, bl = mat('#f8f4fc', 0, .6, '#d8d0e8', 2, bump=[('plates', 2, .4)]), mat('#5a70c0', .2, .35, coat=.5)
        dm = proto(lambda: (lathe([(1.3, 0), (1.3, 2.0), (1.45, 2.1)], wh, 24, smooth=30), lathe(spline([(1.4, 2.1), (1.2, 2.9), (.6, 3.5), (0, 3.7)], 26), bl, 30, smooth=60), tube([(0, 0, 3.6), (0, 0, 4.4)], .05, gold(), 6), ball(.14, lit('#fff0b0', 5), loc=(0, 0, 4.5)), [plate([(-.2, 0), (.2, 0), (.2, .8), (0, 1.05), (-.2, .8)], .05, lit('#ffe0a0', 2.5), .01, 1, loc=(1.3 * math.sin(a), -1.3 * math.cos(a), .4), rot=(0, 0, a)) for a in np.linspace(-1.2, 1.2, 4)]))
        tw = proto(lambda: (lathe([(.7, 0), (.55, 4.6), (.8, 4.8), (.8, 5.1)], wh, 20, smooth=30), lathe([(.9, 5.1), (0, 7.2)], bl, 20, smooth=40), ball(.1, gold(), loc=(0, 0, 7.3)), [plate([(-.14, 0), (.14, 0), (.14, .5), (0, .7), (-.14, .5)], .05, lit('#ffe0a0', 3), .01, 1, loc=(0, -.62, z)) for z in (1.2, 2.6, 4.0)]))
        for x, y, z, s, o in ((0, 13, .1, 1.3, dm), (-2.6, 13.6, .1, 1.0, tw), (2.8, 13.2, .1, .9, tw), (-7, 11, 1.3, .8, dm), (7.4, 12, .7, 1.0, tw), (-4.4, 21, 3.7, 1.1, tw), (5.4, 23, 4.3, 1.1, dm), (12.6, 26, 5.1, 1.2, tw), (0, 32, 7.1, 1.6, dm)):
            clone(o, (x, y, z), 0, s)
        for a, b in (((2.4, 12.4, .2), (5.6, 11.8, .7)), ((-2.6, 12, .2), (-5.4, 11, 1.3)), ((-2.0, 15.5, .3), (-3.8, 19.4, 3.6)), ((2.4, 15.6, .3), (4.6, 21, 4.2))):
            mid = tuple((p + q) / 2 + (.9 if i == 2 else 0) for i, (p, q) in enumerate(zip(a, b)))
            tube(spline([a, mid, b], 30), .24, wh, 8, flat=.5)
        crowd(folkset(), 20, (-2.6, 2.6), (9.8, 11.4), .14, 3, (1.1, 1.3))
        for q in range(4):
            clone(proto(boat, 2, '#8a6a9a', '#f4f0ff', '#f0d880', '#fff0c0', '#b0b0ff', band='#c0d0ff') if q == 0 else iss[0], (-5.6, 6.4, 1.0) if q == 0 else (20 + q * 6, 50, 4), .4, .6)
        cam((0, -4, 2.6), (0, 14, 3.0), 25)
        return sky_img(w, h, '#4a70d0', '#c0a8e8', '#ffe0d0', ('#c8b0e0', '#ffffff'), 22, .62, 3, 60, disc=(.7, .34, .04, '#fff0d0', 1.3), horizon=.95), dict(exposure=1.0, bloom=.6)

    @add('aurelion')
    def _(w, h):
        set_fog(('#ffe0a8', 16, 90, .75)), world('#b8b8e8', .55), sun((.7, 0, .0), 5.6, '#fff0c8', .02)
        ms, gd, rf = mat('#f4ecdc', 0, .7, '#d8c8b0', 1.6, bump=[('plates', 1.8, .5)], wear='#ffffff'), gold(), mat('#3a6a9a', .3, .35, '#2c4a7a', 3, coat=.4)
        obj([(-60, -8, 0), (60, -8, 0), (60, 90, 0), (-60, 90, 0)], [(0, 1, 2, 3)], mat('#e8dcc4', 0, .6, '#c8b898', 1, bump=[('plates', .8, .5)], coat=.3))

        def tower(H_=8, r_=.9):
            lathe([(r_ * 1.2, 0), (r_ * 1.2, .5), (r_, .7), (r_ * .85, H_), (r_ * 1.15, H_ + .3), (r_ * 1.15, H_ + .8)], ms, 20, smooth=30), lathe([(r_ * 1.25, H_ + .8), (r_ * .5, H_ + 2.6), (0, H_ + 4.4)], rf, 20, smooth=40), ball(.16, gd, loc=(0, 0, H_ + 4.5)), ring(r_ * 1.18, .06, gd, 40, 8, loc=(0, 0, H_ + .8), rot=(HALF, 0, 0))
            for q in range(int(H_ / 1.8)):
                for a in (-.7, 0, .7):
                    plate([(-.14, 0), (.14, 0), (.14, .5), (0, .7), (-.14, .5)], .05, lit('#ffd890', 2.5), .01, 1, loc=(r_ * .98 * math.sin(a), -r_ * .98 * math.cos(a), 1.2 + q * 1.7), rot=(0, 0, a))
        ts = [proto(tower, 7, .9), proto(tower, 11, 1.1), proto(tower, 15, 1.3)]
        for i, (x, y, k) in enumerate(((-6, 13, 0), (6, 13, 0), (-8.4, 19, 1), (8.4, 19, 1), (-4.6, 26, 1), (4.6, 26, 1), (-12, 26, 0), (12, 26, 0), (0, 36, 2), (-9, 34, 1), (9, 34, 1), (-16, 36, 2), (16, 38, 2))):
            clone(ts[k], (x, y, 0), i, 1.1)

        def town(q):
            box((2.6, 2.2, 3.2), ms, .05, loc=(0, 0, 1.6)), plate([(-1.5, 0), (1.5, 0), (0, 1.4)], 2.5, rf if q % 2 else mat('#a8503a', 0, .8, bump=[('scales', 6, .5)]), .04, 1, loc=(0, 0, 3.2))
            for x in (-.8, 0, .8):
                for z in (.6, 1.9):
                    plate([(-.22, 0), (.22, 0), (.22, .6), (0, .8), (-.22, .6)], .05, lit('#ffd890', 2), .01, 1, loc=(x, -1.12, z))
        hs = [proto(town, q) for q in range(2)]
        for q in range(8):
            for s in (-1, 1):
                clone(hs[(q + (s > 0)) % 2], (s * 4.4, 4 + q * 2.9, 0), -s * .9, 1.0)
        fn = proto(lambda: (lathe([(1.4, 0), (1.5, .5), (1.3, .5), (1.25, .2), (0, .2)], ms, 40, smooth=40), lathe([(0, .3), (1.25, .3)], mat('#4ab0c8', 0, .03, coat=1, dirt=0), 40), lathe([(.2, 0), (.14, 1.4), (.6, 1.6), (.5, 1.7), (0, 1.6)], ms, 24, smooth=40), [tube(spline([(0, 0, 1.7), (.4 * math.cos(a), .4 * math.sin(a), 2.3), (1.0 * math.cos(a), 1.0 * math.sin(a), .4)], 14), .03, mat('#e0f8ff', 0, .1, emit='#c0f0ff', emit_s=.7), 5) for a in np.linspace(0, TAU, 10, endpoint=False)]))
        clone(fn, (0, 9.5, 0), 0, 1.15)
        # the great clock, a minute past
        clone(proto(lambda: (lathe([(0, 0), (2.2, 0), (2.2, .3), (0, .3)], mat('#fffaf0', 0, .4, emit='#fff0d0', emit_s=.5), 60, 'Y'), ring(2.25, .2, gd, 80, 8), tube([(0, -.3, 0), (0, -.3, 1.2)], .11, dark(), 6), tube([(0, -.3, 0), (.12, -.3, 1.8)], .07, dark(), 6), [box((.09, .08, .34), dark(), .01, loc=(1.85 * math.sin(a), -.26, 1.85 * math.cos(a)), rot=(0, a, 0)) for a in np.linspace(0, TAU, 12, endpoint=False)])), (0, 33.6, 9.2), 0, 1.15)
        crowd(folkset(), 60, (-3, 3), (3, 26), .02, 3, (1.15, 1.4))
        for y in (6, 11, 16, 21):
            bunting(y, -4, 4, 4.6, .8, 20, ('#f0d060', '#3a6a9a', '#f4ecdc', '#c84a34'))
        r = R(8)
        for q in range(12):
            clone(proto(lambda: (tube([(0, 0, 0), (0, 0, 2.4)], .05, gd, 6), ball(.18, lit('#ffe0a0', 6), loc=(0, 0, 2.55)))) if q == 0 else ts[0], (2.4, 5, 0) if q == 0 else (r.choice((-1, 1)) * r.uniform(18, 34), r.uniform(20, 60), 0), 0, 1)
        gulls(8, 0, 30, 14, 2, 5, '#ffffff')
        cam((0, -4, 2.2), (0, 16, 4.8), 25)
        return sky_img(w, h, '#3a80d8', '#a8d0f0', '#fff4d0', ('#d0c8d0', '#ffffff'), 7, .45, 3, disc=(.0, .12, .04, '#fffce0', 1.6)), dict(exposure=.98, bloom=.5)
    return J


def candle_():
    lathe([(0, 0), (.22, 0), (.22, .9), (0, .92)], mat('#f4ecd8', 0, .6, sss=.5, sss_col='#ffb060'), 16)
    lathe(spline([(0, 0), (.09, .1), (.05, .28), (0, .44)], 14), lit('#ffc050', 6), 12, loc=(0, 0, .95))


def clan_hall():
    """the room a clan builds: one long table, one big fire, and a banner for everybody"""
    P = B.put
    wd = lambda c='#7a5232': mat(c, 0, .7, tuple(x * .6 for x in srgb(c)[:3]), 3, bump=[('noise', 5, .25)], wear='#d8b080', coat=.15)

    def props(y):
        st = mat('#6a6058', 0, .9, '#4a423c', 2, bump=[('plates', 2.4, .9)], wear='#c8b8a0')
        box((4.2, 1.2, .5), st, .08, loc=(0, y + .7, .25)), box((.7, 1.1, 2.4), st, .08, loc=(-1.75, y + .8, 1.4)), box((.7, 1.1, 2.4), st, .08, loc=(1.75, y + .8, 1.4))
        box((4.6, 1.3, .5), wd('#5a3a24'), .06, loc=(0, y + .7, 2.75)), box((3.2, 1.0, 2.4), st, .1, loc=(0, y + .9, 4.1))
        box((3.0, .2, 2.2), mat('#1c1210', 0, 1), .02, loc=(0, y + 1.2, 1.5))
        for q in range(4):
            tube([(-.95 + q * .1, y + .4, .62 + .12 * q), (.85 + q * .05, y + .5, .66 + .13 * (3 - q))], .12, wd('#4a2c1c'), 9)
        P(lambda: B.flames((0, 0, 0), 1.2, .6, '#ff8420', '#ffe490', 22, 3, 2.2), (0, y + .35, .8))
        point((0, y - .6, 1.4), 260, '#ffb060', .5)
        # the table, laid for twenty
        box((1.7, 12.5, .14), wd('#8a5a34'), .04, loc=(0, y - 8, .92))
        r = R(5)
        for k in range(6):
            for s in (-1, 1):
                box((.14, .14, .86), wd('#5a3a24'), .03, loc=(s * .66, y - 2.6 - 2.1 * k, .43))
        for s in (-1, 1):
            box((.42, 12.3, .1), wd('#6a4428'), .03, loc=(s * 1.42, y - 8, .52))
            for k in range(7):
                box((.36, .12, .5), wd('#5a3a24'), .03, loc=(s * 1.42, y - 2.4 - 1.9 * k, .25))
            for k in range(9):
                yy = y - 2.2 - 1.32 * k
                lathe([(0, 0), (.2, 0), (.24, .03), (0, .02)], mat('#c8ccd4', 1, .3, wear='#ffffff'), 22, loc=(s * .52, yy, 1.0))
                lathe([(.07, 0), (.09, .02), (.085, .2), (.07, .2), (.07, .03), (0, .03)], gold() if k % 3 else mat('#8a5228', 1, .4, wear='#ffcf94'), 18, loc=(s * .3, yy + .22, 1.0))
                ball(.09 + .03 * (k % 2), mat(['#c87a30', '#a83a28', '#d8a850'][k % 3], 0, .5, bump=[('noise', 12, .4)]), 14, 8, loc=(s * .52, yy, 1.07), scale=(1.2, 1, .7))
        for k in range(5):
            tube([(0, y - 2.9 - 2.4 * k, 1.0), (0, y - 2.9 - 2.4 * k, 1.22)], .045, mat('#f4ead0', 0, .5, sss=.3), 10)
            ball(.035, mat('#fff', 0, 1, emit='#ffd070', emit_s=30, dirt=0), 8, 6, loc=(0, y - 2.9 - 2.4 * k, 1.28), scale=(.7, .7, 1.6))
            point((0, y - 2.9 - 2.4 * k, 1.5), 26, '#ffc060', .1)
        # everybody's colours
        cs = ['#a8323a', '#2c5a9a', '#3a7a4a', '#c8902c', '#6a3a8a', '#2c8088']
        for k in range(6):
            for s in (-1, 1):
                yy, c = y - 1.4 - 2.3 * k, cs[(k + (3 if s > 0 else 0)) % 6]
                tube([(s * 2.9, yy, 4.55), (s * 1.75, yy, 4.55)], .035, gold(), 7)
                plate([(-.46, 0), (.46, 0), (.46, -1.45), (0, -1.85), (-.46, -1.45)], .03, mat(c, 0, .9, bump=[('weave', 14, .5)], sheen=.3), .008, 1, loc=(s * 2.3, yy, 4.5))
                lathe([(0, -.02), (.2, -.02), (.2, .02), (0, .02)], mat('#f4e0a8', 0, .6), 26, 'Y', loc=(s * 2.3, yy - .03, 3.75))
        P(lambda: G.shield('runic'), (0, y + .32, 4.15), (0, 0, 0), .62)
        for s in (-1, 1):
            P(lambda: G.sword('runic'), (s * .72, y + .34, 4.15), (0, s * .8, 0), .62)
            P(G.crown, (s * 1.6, y + .05, 3.18), (0, 0, 0), .26, 'sun', 7, .7)
        P(lambda: B.beast(B.skin('#8a6a44', '#6a4a2c'), .8, .55, .95, .16, 'hound', 'whip', '#201008', '#a8845a', hs=1.2, es=.3), (1.0, y - .9, 0), (0, 0, .5), .72)
    inside = hall('#a89a88', '#7a6450', '#ffdcae', props, '#5a4434', 'point', torch=True, trim=('#c89a48', .8, .35), amb='#c8bcb0', ceil=5.8, width=3.3)

    def build(w, h):
        bg, opt = inside(w, h)
        for x in (-1.1, 1.1):
            for q in range(4):
                point((x, .5 + 3.2 * q, 4.4), 55, '#ffe8c8', .6).visible_glossy = False
        return bg, dict(opt, exposure=1.25, bloom=.3)
    return build


def scenes():
    J = {'halls/clan': scene(clan_hall(), (1024, 576), 22)}
    for k, f in regions().items():
        J['regions/' + k] = scene(f)
    for k, f in halls().items():
        J['dungeons/' + k] = scene(f, (1024, 576), 22)
    for k, f in voyages().items():
        J['voyages/' + k] = scene(f, (768, 432), 18)
    for k, f in kingdoms().items():
        J['kingdoms/' + k] = scene(f, (1024, 576), 18)
    return J
