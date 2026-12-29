"""What the twelve later trades take, make and wear."""
from .core import *
from . import gear as G
from . import goods as Q
from .gear import tier, leather, wood, HALF
from .legends import curl, shine, collar, gold, dark
from .arms import lit, glassy, cogwheel


def woolly(c, c2=None, e=None):
    return mat(c, 0, .95, c2 or tuple(x * .75 for x in srgb(c)[:3]), 5, sheen=.7, bump=[('noise', 16, 1), ('hammer', 12, .7)], **(dict(emit=e, emit_s=.3) if e else {}))


# ------------------------------------------------------------------ bees
def jar(c, e, cloth, big=.35):
    """a honey jar with a cloth lid and a dipper"""
    P = [(0, -.8), (.5, -.8), (.62, -.68), (.66, -.2), (.6, .22), (.42, .36), (.42, .46), (.48, .48)]
    lathe(P, mat('#f0f6ff', 0, .02, trans=1.0, ior=1.15, dirt=0, spec=.8), 48, smooth=60, caps=False)
    lathe([(0, -.75), (.46, -.75), (.57, -.65), (.61, -.2), (.56, .16), (0, .18)], mat(c, 0, .12, tuple(min(1, x * 1.8 + .02) for x in srgb(c)[:3]), 2, coat=1, emit=e, emit_s=big, dirt=0), 48, smooth=60)
    m = mat(cloth, 0, .85, bump=[('weave', 30, .5)])
    v = [(0, .62), (.3, .62), (.46, .56), (.52, .44), (.62, .3)]
    o = lathe(v, m, 60, smooth=60)
    ring(.485, .035, mat('#d8b070', 0, .8), 50, 8, loc=(0, 0, .44), rot=(HALF, 0, 0))
    o2 = [(math.cos(a) * .22, math.sin(a) * .2) for a in np.linspace(HALF, HALF + TAU, 6, endpoint=False)]
    plate(o2, .05, mat('#f4e6c0', 0, .7), .015, 1, loc=(0, -.66, -.22))
    ring(.1, .02, mat(c, 0, .3, emit=e, emit_s=.5), 6, 6, loc=(0, -.7, -.22))
    pl = area((0, 3.2, .2), (0, 0, -.2), 2, 80)
    pl.visible_glossy = False


def beeswax():
    m = mat('#f0c050', 0, .35, '#d89a30', 4, sss=.35, sss_col='#ffb040', coat=.3)
    for q, (x, y, z, r) in enumerate(((-.3, .15, -.42, .1), (.36, -.05, -.42, -.2), (.02, .0, .04, .35))):
        obs = [box((.78, .52, .4), m, .07)]
        for i in range(3):
            obs.append(ring(.1, .018, mat('#c88a20', 0, .5), 6, 6, loc=((i - 1) * .2, -.27, 0)))
        group(obs, loc=(x, y, z), rot=(0, 0, r))


def pot(c, lid, e):
    """small stoppered jar for precious things"""
    lathe(spline([(0, -.6), (.42, -.6), (.6, -.3), (.55, .1), (.36, .28), (.36, .36)], 40), mat(c, 0, .25, coat=.8, bump=[('noise', 5, .1)]), 48, smooth=60, caps=False)
    lathe([(0, .5), (.3, .48), (.42, .4), (.42, .3), (0, .3)], lid, 40)
    ball(.09, lid, loc=(0, 0, .56))
    ring(.56, .03, lid, 60, 8, loc=(0, 0, .0), rot=(HALF, 0, 0))
    for q in range(3):
        ball(.075 - q * .012, mat('#fff0d8', 0, .05, trans=.4, coat=1, emit=e, emit_s=1), loc=(-.5 + q * .1, -.3, .24 - q * .2), scale=(.8, .8, 1.3))


def smoker(tn, fire=None):
    M = tier(tn)
    lathe([(0, -.7), (.36, -.7), (.38, -.66), (.38, .3), (.34, .36), (0, .36)], M['m'], 40, loc=(-.2, 0, 0), smooth=30)
    for z in (-.5, .2):
        ring(.39, .03, M['t'], 50, 8, loc=(-.2, 0, z), rot=(HALF, 0, 0))
    tube(spline([(-.2, 0, .34), (-.2, 0, .6), (-.42, 0, .86), (-.72, 0, .94)], 26), lambda t: .34 * (1 - t) ** 1.2 + .1, M['m'], 28)
    lt = leather('#5a2c1c', '#b87a50')
    for q in range(5):
        box((.1, .56 - .03 * (q % 2), .94 - .06 * (q % 2)), lt, .02, loc=(.3 + q * .085, 0, -.18))
    for x in (.24, .74):
        box((.05, .62, 1.0), wood('oak'), .02, loc=(x, 0, -.18))
    tube(spline([(-.58, -.05, .1), (-.85, -.05, -.1), (-.58, -.05, -.42)], 20), .035, M['t'], 8)
    sm = mat('#d8d4e0' if not fire else fire, 0, 1, alpha=.55, dirt=0, sss=.4, **(dict(emit=fire, emit_s=2.2) if fire else {}))
    for q in range(6):
        ball(.1 + .045 * q, sm, 20, 12, loc=(-.86 - .12 * q, 0, 1.04 + .16 * q + .05 * math.sin(q * 2)))
    if fire:
        lathe([(0, -.02), (.2, -.02), (.2, .02), (0, .02)], lit('#ff7a20', 4), 20, 'Y', loc=(-.2, -.38, -.2))
        for q in range(4):
            box((.42, .05, .03), M['t'], .01, loc=(-.2, -.41, -.32 + q * .08))


def veil():
    st = mat('#d8b868', 0, .8, '#a8843c', 9, bump=[('weave', 22, 1)])
    lathe([(0, .5), (.3, .48), (.38, .36), (.42, .14), (.9, .06), (1.0, .0), (.9, .02), (.4, .08)], st, 70, smooth=40)
    ring(.42, .06, mat('#7a3a20', 0, .7), 60, 8, loc=(0, 0, .16), rot=(HALF, 0, 0), flat=1.6)
    n = mat('#f4f0e4', 0, .9, alpha=.32, bump=[('weave', 14, 1)], dirt=0)
    lathe([(.86, .02), (.84, -.4), (.74, -.95), (.7, -1.0)], n, 60, smooth=60, caps=False)
    ring(.71, .035, mat('#d8ccb0', 0, .8), 60, 8, loc=(0, 0, -.99), rot=(HALF, 0, 0))
    b = mat('#2c1a10', 0, .4)
    for x, z in ((-.5, -.35), (.38, -.62), (.6, -.12)):
        ball(.05, mat('#e8a820', 0, .4, '#2c1a10', 1, (.49, .51), stretch=(8, 0, 0)), loc=(x, -.82, z), scale=(1.5, 1, 1))
        for s in (-1, 1):
            plate(spline([(0, 0), (.05, .06), (0, .13), (-.05, .06)], 14, True), .008, mat('#fff', 0, .1, trans=.6, dirt=0), .002, 1, loc=(x + .01, -.84, z + .03), rot=(0, s * .5, 0))


# ------------------------------------------------------------------ the farmyard
def egg(c, glow_=None, n=3, nest_=True, speck=None):
    m = mat(c, 0 if c != '#f0b830' else 1, .4 if c != '#f0b830' else .16, speck, 14, (.62, .66), coat=.3, wear='#fff', wear_amt=.1, **(dict(emit=glow_, emit_s=1.0) if glow_ else {}), **(dict(cracks=(3, glow_, 7, .05)) if glow_ and c != '#f0b830' else {}))
    pr = [(.42 * math.sin(a) * (1 + .12 * math.cos(a)), -.55 * math.cos(a)) for a in np.linspace(0, math.pi, 34)]
    for q, (x, y, r) in enumerate(((0, -.12, 0), (-.46, .2, .5), (.46, .22, -.45))[:n]):
        lathe(pr, m, 44, loc=(x, y, .1), rot=(-.12, r, 0), smooth=80)
    if nest_:
        r = random.Random(4)
        st = [mat(k, 0, .9) for k in ('#c8a050', '#a87c34', '#e0c070')]
        for q in range(70):
            a = r.uniform(0, TAU)
            R_ = r.uniform(.62, .95)
            b = a + r.uniform(.5, 1.1)
            tube([(R_ * math.cos(a), R_ * .75 * math.sin(a), -.42 + r.uniform(-.1, .2)), ((R_ + .06) * math.cos((a + b) / 2), (R_ + .06) * .75 * math.sin((a + b) / 2), -.36 + r.uniform(-.1, .24)), (R_ * math.cos(b), R_ * .75 * math.sin(b), -.42 + r.uniform(-.1, .2))], .022, st[q % 3], 5)


def milk():
    m = mat('#c8d0d8', 1, .28, wear='#fff', bump=[('hammer', 9, .12)])
    lathe(spline([(0, -.9), (.52, -.9), (.58, -.6), (.56, .1), (.3, .46), (.3, .66), (.4, .74)], 44), m, 50, smooth=60, caps=False)
    lathe([(0, .7), (.34, .7)], mat('#fffdf4', 0, .2, sss=.4, coat=.6), 40)
    for z in (-.7, .06):
        ring(.585 if z < 0 else .575, .03, tier('steel')['t'], 60, 8, loc=(0, 0, z), rot=(HALF, 0, 0))
    for s in (-1, 1):
        tube(spline([(s * .5, 0, .2), (s * .78, 0, .2), (s * .7, 0, -.15), (s * .56, 0, -.2)], 20), .04, m, 8)
    ball(.26, mat('#fffdf4', 0, .15, sss=.4, coat=1), loc=(.62, -.3, -.88), scale=(1.4, 1, .2))
    for q in range(3):
        ball(.05, mat('#fffdf4', 0, .15, sss=.4, coat=1), loc=(.33 + .02 * q, -.36, .5 - q * .26), scale=(1, .6, 1.6))


def fleece(c, c2=None, e=None):
    r = random.Random(7)
    k = Clay((-1.2, -.8, -.9), (1.2, .8, .9), 120, .07)
    for q in range(46):
        a, b = r.uniform(0, TAU), r.uniform(-1, 1)
        s = math.sqrt(1 - b * b)
        k.ball((.72 * s * math.cos(a), .42 * s * math.sin(a), .5 * b), r.uniform(.2, .3))
    k.ball((0, 0, 0), (.7, .42, .5))
    k.rough(.02, 12, 2)
    k.mesh(woolly(c, c2, e))
    for q in range(10):
        a = r.uniform(0, TAU)
        x, z = .86 * math.cos(a), .62 * math.sin(a)
        tube([(x + .1 * b * math.cos(b * 1.6), -.25, z + .1 * b * math.sin(b * 1.6)) for b in np.linspace(.3, 3.4, 20)], lambda t: .04 * (1 - .6 * t), woolly(c, c2, e), 7)
    tube(spline([(-.95, -.1, .1), (0, -.68, .02), (.95, -.1, .12)], 24), .04, mat('#8a5a30', 0, .8), 8)


def shears(tn):
    M = tier(tn)
    for s in (-1, 1):
        o = [(0, 0), (.28, .1), (.2, .8), (.02, 1.3), (-.04, .8)]
        plate([(s * x + s * .03, z) for x, z in (o if s > 0 else o[::-1])], .07, M['m'], .03, 1, loc=(0, -.03 * s, .1), rot=(0, s * .16, 0), smooth=20)
    tube(spline([(-.16, 0, .2), (-.42, 0, -.3), (-.34, 0, -.85), (0, 0, -1.08), (.34, 0, -.85), (.42, 0, -.3), (.16, 0, .2)], 50), .075, M['m'], 12, flat=1.3)
    for s in (-1, 1):
        tube(spline([(s * .4, 0, -.24), (s * .39, 0, -.5), (s * .33, 0, -.82)], 14), .1, M['l'], 12)
    ball(.1, M['t'], loc=(0, 0, -1.08))


# ------------------------------------------------------------------ the sea
def kelp():
    r = random.Random(2)
    m = mat('#5a6a28', 0, .3, '#3a4a1c', 3, coat=.8, sss=.25, sss_col='#a0c040')
    for q in range(6):
        a = (q - 2.5) * .24
        P = spline([(a * .4, .04 * q, -1.0), (a * 1.4 + .1, .02, -.3), (a * 1.1 - .12, 0, .3), (a * 2.2, -.04, 1.0 - .12 * abs(q - 2.5))], 40)
        tube(P, lambda t: .13 * math.sin(math.pi * (.12 + .85 * t)) ** .7 + .01, m, 8, flat=.18)
        for i in range(8, 38, 7):
            ball(.055, m, loc=tuple(P[i] + Vector((.09 * (1 if i % 2 else -1), -.03, 0))), scale=(.8, .8, 1.3))
    ring(.2, .05, mat('#8a7a50', 0, .8), 20, 8, loc=(0, 0, -.88), rot=(HALF, 0, 0))


def shell_pearl(c='#fff4f8', e='#ffe8f0', black=False):
    sh = mat('#8a7a8a' if not black else '#4a4a5c', 0, .35, '#c8b0a8' if not black else '#7a7a9a', 5, bump=[('noise', 7, .5)], coat=.5)
    inn = mat('#f4e4ec' if not black else '#6a7090', .15, .12, '#c8d8f0' if not black else '#a090c0', 2, coat=1, dirt=.2)
    for s, rx in ((0, 0), (1, -1.15)):
        obs = []
        o = [(math.cos(a) * (.92 + .05 * math.cos(a * 9)), .85 * math.sin(a) * (1 + .04 * math.cos(a * 9))) for a in np.linspace(0, TAU, 60, endpoint=False)]
        obs.append(plate(o, .12, sh, .04, 1, dome=-.18, loc=(0, 0, .85), rot=(0, 0, 0)))
        obs.append(plate([(x * .86, z * .86) for x, z in o], .1, inn, .04, 1, dome=-.14, loc=(0, -.05, .85)))
        group(obs, loc=(0, .1, -.55), rot=(HALF - .28 if not s else .05, 0, 0) if not s else (.12, 0, 0), scale=1)
    ball(.44, mat(c, .35, .08, '#c8d4ff' if not black else '#5a4a8a', 1.6, coat=1, emit=e, emit_s=.35 if not black else .5, dirt=.1), loc=(0, -.75, -.02))


def coral(c, c2, e=None, seed=3):
    m = mat(c, 0, .5, c2, 6, bump=[('noise', 18, .7)], sss=.2, sss_col=c2, **(dict(emit=e, emit_s=.5) if e else {}))
    r = random.Random(seed)

    def grow(p, a, L, w, d):
        q = p + Vector((math.sin(a) * L, r.uniform(-.12, .12), math.cos(a) * L))
        mid = p.lerp(q, .5) + Vector((r.uniform(-.05, .05), 0, 0))
        tube(spline([p, mid, q], 8), lambda t: w * (1 - .3 * t), m, 8)
        if d == 0:
            ball(w * .9, m, 12, 8, loc=tuple(q))
            if e:
                ball(w * .5, lit(e, 4), 8, 6, loc=tuple(q + Vector((0, -.03, w * .6))))
            return
        for s in (-1, 1):
            grow(q, a + s * r.uniform(.28, .55), L * r.uniform(.68, .85), w * .74, d - 1)
    grow(Vector((0, 0, -.8)), 0, .5, .13, 4)
    rock(.42, mat('#6a6a66', 0, .9, '#4a5048', 3, bump=[('noise', 8, .6)]), 3, 3, .3, flat=(1.3, 1, .5), loc=(0, 0, -.86))


def lump(c, c2, seed=4, coat=.6, e=None, sc=.8):
    rock(sc, mat(c, 0, .4, c2, 3, coat=coat, bump=[('noise', 9, .6)], sss=.3, sss_col=c2, **(dict(emit=e, emit_s=.4) if e else {})), seed, 4, .3, flat=(1.15, .9, .8), facets=False)


def truffle():
    m = mat('#2c2018', 0, .85, '#4a3424', 6, bump=[('hammer', 9, 1), ('noise', 14, .5)], wear='#8a6a4a')
    rock(.72, m, 4, 4, .14, facets=False, loc=(-.2, .1, 0))
    o = [(math.cos(a) * .4, math.sin(a) * .4) for a in np.linspace(0, TAU, 40, endpoint=False)]
    for q, (x, r_) in enumerate(((.42, .3), (.7, .5))):
        plate(o, .08, m, .02, 1, loc=(x, -.55, -.4 + q * .04), rot=(.5, 0, r_))
        plate([(a * .92, b * .92) for a, b in o], .1, mat('#8a6a50', 0, .7, '#e8d8c0', 9, (.52, .58), stretch=(3, 1, 1)), .01, 1, loc=(x, -.55, -.4 + q * .04), rot=(.5, 0, r_))


def heap(c, c2, e=None, grain=None, bowl_=True, seed=1):
    """something in fine grains, in a dish"""
    m = mat(c, 0, .8, c2, 12, bump=[('noise', 34, .8)], **(dict(emit=e, emit_s=.5) if e else {}))
    k = Clay((-1.1, -1.1, -.5), (1.1, 1.1, .9), 100, .12)
    k.ball((0, 0, -.2), (.78, .72, .34)).limb((0, 0, 0), (.03, 0, .36), .34, .08)
    k.box((0, 0, -.6), (2, 2, .4), sub=True)
    k.rough(.012, 9, seed)
    k.mesh(m)
    if bowl_:
        lathe([(0, -.52), (.5, -.52), (.92, -.14), (1.0, -.1), (.98, -.06), (.86, -.1), (.5, -.4), (0, -.42)], wood('oak') if not e else mat('#3a3a5a', .6, .3, wear='#c0c0ff'), 60, smooth=50)
    r = random.Random(seed)
    for q in range(26):
        a, d = r.uniform(0, TAU), r.uniform(.1, .85)
        z = -.06 + .44 * (1 - d) - .05
        ball(r.uniform(.014, .03), lit(grain, 4) if grain else m, 8, 6, loc=(d * math.cos(a) * .9, d * math.sin(a) * .85, z + .05))


def seaglass():
    r = random.Random(9)
    for q, c in enumerate(('#60c0a0', '#80d0e0', '#4a9a5a', '#d8f0f0', '#4070b0')):
        o = [(math.cos(a) * r.uniform(.26, .42), math.sin(a) * r.uniform(.24, .4)) for a in np.linspace(0, TAU, 6, endpoint=False)]
        plate(o, .2, mat(c, 0, .38, trans=.6, sss=.3, sss_col=c, emit=c, emit_s=.14, bump=[('noise', 20, .2)]), .09, 3, loc=((q % 3 - 1) * .52 + .1 * (q // 3), -.1 * q, -.3 + .55 * (q // 3)), rot=(r.uniform(-.4, .4), r.uniform(-.4, .4), r.uniform(-.4, .4)))


def driftwood():
    m = mat('#a89a88', 0, .8, '#6a6058', 4, stretch=(.3, 1, 1), bump=[('grain', 4, .9, (.12, 1, 1))], wear='#e0d8c8')
    for q, (z, y, r) in enumerate(((-.42, .1, .06), (-.1, -.12, -.1), (.22, .06, .16))):
        P = spline([(-1.0, y, z), (-.4, y + .05, z + .12), (.3, y, z - .05), (.98, y + .02, z + .1)], 34)
        o = tube(P, lambda t: .17 * (1 - .5 * abs(2 * t - 1) ** 3), m, 10)
        curl([tuple(P[20]), (P[20][0] + .12, y - .1, z + .34), (P[20][0] + .3, y - .1, z + .46)], .06, m)
    ball(.08, mat('#e8d8c0', 0, .4), loc=(.5, -.28, -.02), scale=(1, .5, 1))


def diver(kind):
    br, g = mat('#c8803c', 1, .26, '#6a9a80', 5, (.56, .7), wear='#ffe0a8', bump=[('hammer', 11, .12)]), glassy('#80c8e0', .15, .85)
    if kind == 'bell':
        lathe([(0, 1.0), (.2, .98), (.42, .82), (.5, .3), (.62, -.6), (.78, -.8), (.74, -.84), (.5, -.7), (0, -.6)], br, 50)
        ring(.14, .045, br, 30, 8, loc=(0, 0, 1.14))
        for z, r_ in ((.72, .47), (-.2, .575)):
            ring(r_, .035, tier('iron')['t'], 60, 8, loc=(0, 0, z), rot=(HALF, 0, 0))
        for a in (0, 1.0, -1.0):
            x, y = .54 * math.sin(a), -.54 * math.cos(a)
            obs = [ring(.17, .045, br, 36, 8), lathe([(0, -.02), (.16, -.02), (.16, .02), (0, .02)], g, 24, 'Y')]
            group(obs, loc=(x, y, .22), rot=(0, 0, a))
        return
    s_ = {'helm': 0, 'suit': 1}[kind]
    m = br if not s_ else mat('#4a6a88', 1, .26, '#2a3a50', 4, wear='#c0e8ff')
    tr = tier('iron')['t'] if not s_ else gold()
    ball(.7, m, loc=(0, 0, .2), scale=(1, 1, 1.05))
    lathe([(.5, -.3), (.56, -.42), (.92, -.62), (1.0, -.8), (.96, -.86), (.6, -.7)], m, 60, smooth=40)
    for q in range(12):
        a = TAU * q / 12
        ball(.05, tr, 12, 8, loc=(.86 * math.cos(a), .86 * math.sin(a), -.6))
    for a, r_ in ((0, .32), (1.35, .2), (-1.35, .2)):
        x, y = .66 * math.sin(a), -.66 * math.cos(a)
        obs = [ring(r_, .06, tr, 44, 10), lathe([(0, -.03), (r_, -.03), (r_, .02), (0, .02)], g if not s_ else glassy('#ffe080', 1.4), 30, 'Y')]
        for q in range(3):
            obs.append(tube([((q - 1) * r_ * .5, -.09, -r_ * .85), ((q - 1) * r_ * .5, -.09, r_ * .85)], .024, tr, 6))
        for q in range(8):
            b = TAU * q / 8
            obs.append(ball(.026, m, 8, 6, loc=(r_ * math.cos(b), -.065, r_ * math.sin(b))))
        group(obs, loc=(x, y, .26), rot=(0, 0, a))
    lathe([(.0, 0), (.13, 0), (.13, .12), (.18, .14), (.18, .2), (0, .2)], tr, 20, loc=(0, 0, .9))
    if s_:
        tube(spline([(0, .1, 1.05), (.5, .2, 1.4), (1.0, .2, .9), (.95, .2, -.1)], 30), .075, mat('#2c3038', 0, .6, bump=[('grain', 14, .8, (1, 1, 4))]), 10)
        point((0, -1.0, .3), 6, '#ffe080')


def fins():
    m = mat('#4a8a3c', 0, .45, '#2c5a28', 3, coat=.5, bump=[('noise', 9, .3)])
    for s in (-1, 1):
        obs = []
        k = Clay((-.6, -1.6, -.4), (.6, .7, .6), 90, .05)
        k.box((0, .1, .0), (.2, .34, .13), .1)
        k.ball((0, .22, .08), (.24, .26, .22)).ball((0, .22, .2), (.15, .18, .24), sub=True, k=.03)
        obs.append(k.mesh(m))
        o = [(-.18, 0), (.18, 0), (.46, 1.0), (.3, 1.06), (.16, .94), (0, 1.1), (-.16, .94), (-.3, 1.06), (-.46, 1.0)]
        obs.append(plate(o, .05, m, .015, 1, loc=(0, -.2, -.05), rot=(HALF, 0, 0)))
        for x in (-.36, -.16, .16, .36):
            obs.append(tube([(x * .4, -.22, .0), (x, -1.16, .0)], .03, tier('thorn')['t'], 6))
        group(obs, loc=(s * .52, 0, 0), rot=(.5, 0, s * .16))


# ------------------------------------------------------------------ charts, sails, telescopes
def chart(star=False):
    c = '#dcc890' if not star else '#1c2450'
    m = mat(c, 0, .7, tuple(x * .7 for x in srgb(c)[:3]), 3, bump=[('noise', 6, .2)])
    plate(spline([(-.98, .66), (0, .7), (.98, .66), (1.0, 0), (.98, -.66), (0, -.7), (-.98, -.66), (-1.0, 0)], 80, True), .03, m, .008, 1, dome=.08)
    for s in (-1, 1):
        lathe([(0, -.76), (.09, -.76), (.09, .76), (0, .76)], m, 20, 'Z', loc=(s * 1.0, -.02, 0))
        for e in (-1, 1):
            ball(.09, gold(), loc=(s * 1.0, -.02, e * .8))
    ink = mat('#3a4a6a', 0, .8, dirt=0) if not star else lit('#90b0ff', 1.6)
    hot = mat('#b02818', 0, .7, dirt=0) if not star else lit('#ffe080', 3)
    if star:
        pts = [(-.7, .3), (-.42, .05), (-.1, .26), (.12, -.1), (.46, .02), (.64, .36)]
        for a, b in zip(pts, pts[1:]):
            tube([(a[0], -.1, a[1]), (b[0], -.1, b[1])], .009, ink, 5)
        for q, (x, z) in enumerate(pts + [(-.5, -.4), (.3, -.45), (.7, -.3), (-.2, -.3)]):
            o = [(math.cos(a) * (.075 if i % 2 == 0 else .028), math.sin(a) * (.075 if i % 2 == 0 else .028)) for i, a in enumerate(np.linspace(HALF, HALF + TAU, 8, endpoint=False))]
            plate(o, .02, hot, .003, 1, loc=(x, -.1, z))
        ring(.3, .008, ink, 60, 5, loc=(0, -.095, 0)), ring(.55, .008, ink, 60, 5, loc=(0, -.095, 0))
    else:
        for q in range(3):
            tube([(-.85 + 1.7 * t, -.1, -.42 + q * .14 + .03 * math.sin(t * 26 + q)) for t in np.linspace(0, 1, 50)], .009, ink, 5)
        for x, z, s in ((-.55, .3, .2), (.5, .28, .16), (.1, .02, .1)):
            plate(spline([(-s, 0), (-.3 * s, .7 * s), (s, .3 * s), (.6 * s, -.6 * s), (-.4 * s, -.7 * s)], 26, True), .02, mat('#8a9a5a', 0, .8, dirt=0), .004, 1, loc=(x, -.1, z))
        P = [(x, z) for x, _, z in spline([(-.75, 0, -.5), (-.4, 0, -.1), (.1, 0, -.25), (.42, 0, .2)], 20)]
        for q in range(0, len(P) - 1, 2):
            tube([(P[q][0], -.11, P[q][1]), (P[q + 1][0], -.11, P[q + 1][1])], .016, hot, 5)
        for a in range(8):
            b = TAU * a / 8
            tube([(.68, -.1, -.4), (.68 + math.cos(b) * (.2 if a % 2 == 0 else .11), -.1, -.4 + math.sin(b) * (.2 if a % 2 == 0 else .11))], lambda t: .022 * (1 - t) + .003, hot, 5)


def telescope(k):
    M = [tier('bronze'), tier('steel'), tier('star')][k]
    body = [leather('#5a2c1c', '#b87a50'), wood('maple'), mat('#1c2450', .6, .22, '#3a2a6a', 3, wear='#a0b0ff', runes=('#c0d8ff', 5, 5))][k]
    z = -1.0
    for L, r in ((.62, .14), (.66, .19), (.76, .25)):
        lathe([(0, 0), (r, 0), (r, L), (0, L)], body, 36, loc=(0, 0, z), smooth=30)
        lathe([(r * .96, -.05), (r * 1.18, -.04), (r * 1.18, .06), (r * .96, .07)], M['t'] if k else gold(), 36, loc=(0, 0, z + L - .02))
        z += L
    lathe([(.24, 0), (.32, .03), (.34, .14), (.29, .16), (.26, .08), (0, .06)], gold(), 40, loc=(0, 0, z))
    ball(.26, mat('#90b8ff', 0, .03, trans=.6, coat=1, emit='#6090ff', emit_s=.5), loc=(0, 0, z + .06), scale=(1, 1, .35))
    if k:
        wd = gold() if k == 2 else wood('oak')
        for a in range(3):
            b = TAU * a / 3 + .5
            tube([(0, 0, -.1), (.95 * math.cos(b), .95 * math.sin(b), -1.5)], .045, wd, 8) if False else None
        ring(.34, .03, gold(), 50, 8, loc=(0, 0, .1), rot=(HALF, 0, 0))
        tube([(.28, 0, .1), (.28, 0, .7)], .06, gold(), 12)
    if k == 2:
        ring(.6, .022, gold(), 70, 8, loc=(0, 0, .2), rot=(.9, .3, 0))
        for q in range(4):
            a = q * 1.6
            v = Euler((.9, .3, 0)).to_matrix() @ Vector((.6 * math.cos(a), 0, .6 * math.sin(a)))
            ball(.05, shine('#ffe8a0', 4), loc=tuple(v + Vector((0, 0, .2))))


def sail(c, c2, patches=False, glow_=None):
    wd = wood('oak')
    tube([(0, .06, -1.15), (0, .06, 1.2)], .06, wd, 12)
    for z, w in ((.85, .8), (-.75, .95)):
        tube([(-w, .02, z), (w, .02, z)], .045, wd, 10)
    v, f = [], []
    n = 26
    for i in range(n + 1):
        for j in range(n + 1):
            u, t = i / n * 2 - 1, j / n
            w = .78 + .14 * (1 - t)
            v.append((u * w, -.42 * math.sin(math.pi * t) ** .8 * (1 - .35 * u * u), -.72 + 1.54 * t))
    for i in range(n):
        for j in range(n):
            f.append((i * (n + 1) + j, (i + 1) * (n + 1) + j, (i + 1) * (n + 1) + j + 1, i * (n + 1) + j + 1))
    kw = dict(emit=glow_, emit_s=.35, fres=(glow_, .8)) if glow_ else {}
    o = obj(v, f, mat(c, 0, .85, c2, 2.4, (.49, .51) if not patches else (.4, .62), stretch=(0, 0, 1.6) if not patches else None, bump=[('weave', 26, .5)], sheen=.2, **kw), 80)
    o.modifiers.new('s', 'SOLIDIFY').thickness = .02
    if patches:
        for q, (x, z, r_, k) in enumerate(((-.4, .3, .2, '#7a9a8a'), (.34, -.2, .1, '#b8864a'), (.1, .4, -.3, '#8a5a5a'), (-.24, -.36, .4, '#5a6a8a'))):
            plate([(-.17, -.14), (.17, -.16), (.18, .15), (-.16, .16)], .02, mat(k, 0, .9, bump=[('weave', 18, .6)]), .004, 1, loc=(x, -.45 + .16 * abs(z), z), rot=(-.5 * z, r_, x * .5))
    for s in (-1, 1):
        for z, w in ((.85, .75), (-.75, .9)):
            ring(.07, .022, mat('#d8c090', 0, .8), 16, 6, loc=(s * w, .02, z), rot=(0, 0, HALF))
    if glow_:
        r = random.Random(3)
        for q in range(12):
            ball(.022, lit('#ffffff', 5), 8, 6, loc=(r.uniform(-.7, .7), -.5, r.uniform(-.6, .7)))


# ------------------------------------------------------------------ the tailor
def bolt(c, trim=None, glow_=None):
    Q.cloth(c, trim, glow_)


def spool(c, e):
    w = wood('maple')
    for z in (-.8, .8):
        lathe([(0, -.08), (.52, -.08), (.56, 0), (.52, .08), (0, .08)], w, 44, loc=(0, 0, z), smooth=30)
    lathe([(0, -.74), (.14, -.74), (.14, .74), (0, .74)], w, 20)
    for q in range(22):
        ring(.36 + .04 * math.sin(q * 1.9), .045, mat(c if q % 3 else '#a0ffe0', 0, .4, emit=[e, '#a060ff', '#60ffb0'][q % 3], emit_s=.8), 50, 8, loc=(0, 0, -.68 + q * .0648), rot=(HALF + .05 * (-1) ** q, 0, 0))
    tube(spline([(.36, -.1, .3), (.7, -.3, .1), (.6, -.4, -.5), (.95, -.4, -.8)], 30), .026, lit(e, 2), 6)


def gloves(c, trim, e=None):
    S = dict(tier('steel'), m=mat(c, 0, .5, tuple(x * .7 for x in srgb(c)[:3]), 5, sheen=.6, bump=[('weave', 34, .15)], **(dict(emit=e, emit_s=.35, fres=(e, .8)) if e else {})), t=trim, l=trim)
    G.gauntlets(S, 0, True)


def feltboots():
    m = mat('#7a6a5a', 0, .95, '#5a4c40', 5, sheen=.7, bump=[('noise', 20, .6)])
    G.boots(dict(tier('bronze'), m=m, t=mat('#d8b070', 0, .9), l=woolly('#e8dcc4')), 0, True)


def cloak(c, trim, emblem=None, glow_=None, k=0, collar_=None):
    G.cape(c, trim, emblem, glow_, k)
    if collar_:
        r = random.Random(k)
        for q in range(22):
            a = math.pi * (q / 21)
            ball(.115, collar_, 14, 10, loc=(-.62 * math.cos(a), -.12 - .1 * math.sin(a) + r.uniform(-.03, .03), .92 - .1 * math.sin(a)))


def feather_cloak():
    G.cape('#7a6448', '#e0b050', None, None, 2)
    c = [mat(k, 0, .6, bump=[('grain', 9, .5, (2, 1, .3))]) for k in ('#a88858', '#c8a878', '#8a6a44', '#e8dcc0')]
    for r_ in range(6):
        n = 7 + r_ % 2
        for q in range(n):
            x = (q - (n - 1) / 2) * .19 * (1 + .05 * r_)
            plate(spline([(0, 0), (.1, -.14), (.03, -.44), (-.08, -.34), (-.1, -.12)], 24, True), .03, c[(q + r_ * 2) % 4], .008, 1, loc=(x, -.18 - .015 * (5 - r_), .72 - r_ * .27), rot=(.12, .12 * x, 0))


def hat(kind):
    if kind == 'minstrel':
        m = mat('#1f6a4a', 0, .85, '#144a34', 5, sheen=.6, bump=[('weave', 30, .3)])
        k = Clay((-1.1, -1.1, -.4), (1.1, 1.1, 1.0), 110, .1)
        k.ball((0, .05, .1), (.6, .66, .5)).limb((0, -.4, 0), (0, -.95, -.02), .3, .06, k=.2).ball((0, .5, .2), (.4, .3, .28))
        k.box((0, 0, -.5), (3, 3, .5), sub=True)
        k.mesh(m)
        o = tube(spline([(-.56, -.3, .0), (-.6, .3, .1), (0, .72, .22), (.6, .3, .1), (.56, -.3, .0)], 40), lambda t: .11, m, 10, flat=2.0)
        ring(.6, .05, gold(), 60, 8, loc=(0, .04, .02), rot=(HALF, 0, 0), scale=(1, 1, 1.08))
        P = spline([(.5, -.1, .15), (.75, .1, .7), (.5, .3, 1.15), (-.05, .4, 1.3)], 40)
        tube(P, .02, mat('#f4e8d0', 0, .5), 6)
        for q in range(34):
            p = P[5 + q]
            curl([tuple(p), (p[0] + .16, p[1], p[2] + .07 - .005 * q), (p[0] + .22 - .012 * q, p[1], p[2] - .1 + .004 * q)], .035, mat('#d8402c' if q % 3 else '#ff8a50', 0, .7), 10, flat=.3)
            curl([tuple(p), (p[0] - .13, p[1], p[2] - .02), (p[0] - .2, p[1], p[2] - .14)], .035, mat('#d8402c', 0, .7), 10, flat=.3)
        gem(.1, .08, mat('#60a0ff', 0, .05, coat=1, emit='#3070ff', emit_s=.8), loc=(.54, -.3, .1))
    else:  # the ringmaster's
        m, r_ = mat('#16141c', 0, .35, sheen=.5, coat=.4), mat('#c8202c', 0, .5, sheen=.4)
        lathe([(0, .92), (.55, .9), (.6, .84), (.5, .0), (.52, -.12), (.95, -.18), (1.02, -.1), (.96, -.08), (.5, -.02)], m, 70, smooth=40)
        lathe([(.515, .02), (.525, .02), (.535, .26), (.522, .26)], r_, 60, smooth=60)
        ring(.99, .03, gold(), 80, 8, loc=(0, 0, -.12), rot=(HALF, 0, 0))
        for s in (-1, 1):
            plate(spline([(0, 0), (.09, .3), (.03, .78), (-.07, .3)], 26, True), .06, mat('#f4f0f4', 0, .9, sheen=.5), .02, 1, loc=(s * .15 + .1, .05, .86), rot=(0, s * .14 + .05, 0))
            plate(spline([(0, .06), (.05, .3), (.02, .66), (-.04, .3)], 26, True), .064, mat('#f0b0b8', 0, .8), .01, 1, loc=(s * .15 + .1, .045, .86), rot=(0, s * .14 + .05, 0))
        for q in range(3):
            ball(.055, gold(), loc=((q - 1) * .3, -.54 + .06 * abs(q - 1), .14))


# ------------------------------------------------------------------ the brewer
def mug(c, foam, w='oak', e=None):
    m = wood(w)
    lathe([(0, -.75), (.56, -.75), (.6, -.7), (.56, .55), (.5, .55), (.52, -.6), (0, -.62)], m, 40, smooth=30)
    for q in range(12):
        a = TAU * q / 12
        tube([(.585 * math.cos(a), .585 * math.sin(a), -.7), (.55 * math.cos(a), .55 * math.sin(a), .53)], .012, dark(), 5)
    for z in (-.5, .3):
        ring(.6 - .02 * (z > 0), .045, tier('iron')['m'], 60, 8, loc=(0, 0, z), rot=(HALF, 0, 0), flat=1.6)
    tube(spline([(.56, 0, .32), (.98, 0, .3), (.98, 0, -.35), (.58, 0, -.4)], 30), .075, m, 10)
    lathe([(0, .5), (.51, .5)], mat(c, 0, .1, coat=1, **(dict(emit=e, emit_s=.8) if e else {})), 40)
    r = random.Random(5)
    if foam:
        fm = mat(foam, 0, .8, sss=.4, sss_col=foam, bump=[('noise', 14, .5)])
        k = Clay((-.9, -.9, .2), (.9, .9, 1.2), 80, .06)
        for q in range(20):
            a, d_ = r.uniform(0, TAU), r.uniform(0, .42)
            k.ball((d_ * math.cos(a), d_ * math.sin(a), .56 + .18 * (1 - d_)), r.uniform(.14, .22))
        k.limb((-.2, -.5, .56), (-.24, -.6, .2), .13, .1)
        k.mesh(fm)


def goblet(c, e, metal='#c8a048', fruit=None):
    M = mat(metal, 1, .22, wear='#fff4c8', bump=[('scratch', 13, .1)])
    lathe(spline([(0, -.95), (.46, -.95), (.44, -.86), (.12, -.74), (.09, -.4), (.14, -.24), (.44, -.05), (.54, .3), (.5, .62)], 60), M, 50, smooth=60, caps=False)
    lathe([(0, .5), (.5, .5)], mat(c, 0, .06, coat=1, emit=e, emit_s=.9), 44)
    ring(.5, .03, M, 60, 8, loc=(0, 0, .62), rot=(HALF, 0, 0))
    for q in range(6):
        a = TAU * q / 6
        gem(.075, .06, mat(e, 0, .06, coat=1, emit=e, emit_s=.7), 6, loc=(.52 * math.sin(a), -.52 * math.cos(a), .2), rot=(0, 0, a))
    if fruit:
        lathe([(0, -.03), (.2, -.03), (.2, .03), (0, .03)], mat(fruit, 0, .3, '#fff0c0', 8), 30, 'Y', loc=(.42, -.12, .72), rot=(0, 0, .5))
    for q in range(4):
        tube([(.1 * q - .16 + .05 * math.sin(t * 5 + q), 0, .62 + t * .55) for t in np.linspace(0, 1, 16)], lambda t: .03 * math.sin(math.pi * t) + .003, mat('#ffffff', 0, 1, alpha=.3, emit=e, emit_s=.7, dirt=0), 6)


def bottle(c=None, e=None, label='#e8d8b0', shape=0):
    P = [[(0, -1.0), (.4, -1.0), (.44, -.94), (.44, .1), (.34, .32), (.15, .48), (.14, .95), (.18, .97), (.18, 1.05), (.12, 1.06)],
         [(0, -.95), (.5, -.95), (.62, -.7), (.6, -.3), (.3, .1), (.14, .4), (.13, .9), (.18, .92), (.18, 1.0), (.12, 1.01)]][shape]
    gl = mat('#dff0e4' if not c else '#eaf4ff', 0, .02, trans=1.0, ior=1.2, dirt=0, spec=.8)
    lathe(P if shape == 0 else spline(P, 60), gl, 48, smooth=50, caps=False)
    if c:
        lathe([(0, P[0][1] + .04)] + [(max(.02, x - .045), z) for x, z in P[1:] if z < .3] + [(0, .3)], mat(c, 0, .12, tuple(min(1, x * 2 + .02) for x in srgb(c)[:3]), 2, coat=1, emit=e or c, emit_s=.9 if e else .3, dirt=0), 48, smooth=50)
        o = [(-.3, -.24), (.3, -.24), (.3, .2), (-.3, .2)]
        lathe([(.452, -.62), (.456, -.62), (.456, -.12), (.452, -.12)] if shape == 0 else [(.62, -.7), (.625, -.7), (.6, -.4), (.595, -.4)], mat(label, 0, .8, bump=[('noise', 9, .2)]), 48, smooth=50)
        lathe([(0, -.1), (.12, -.1), (.13, .1), (0, .12)], mat('#a87848', 0, .8, bump=[('noise', 16, .5)]), 16, loc=(0, 0, 1.06))
    pl = area((0, 3.2, .4), (0, 0, -.2), 2.2, 90)
    pl.visible_glossy = False


def teacup():
    ch, bl = mat('#f8f6f0', 0, .1, coat=1, sss=.1), mat('#2f5fb0', 0, .2, coat=1)
    lathe([(0, -.36), (.85, -.3), (.98, -.18), (.96, -.15), (.8, -.24), (0, -.3)], ch, 60, loc=(0, 0, -.2), smooth=60)
    lathe(spline([(0, -.36), (.26, -.36), (.5, -.1), (.62, .32), (.66, .36)], 40), ch, 60, smooth=60, caps=False)
    lathe([(0, .24), (.58, .24)], mat('#7a3410', 0, .05, coat=1, emit='#c05a18', emit_s=.25), 50)
    tube(spline([(.58, 0, .2), (.95, 0, .2), (.88, 0, -.12), (.5, 0, -.14)], 24), .045, ch, 10)
    for q in range(12):
        a = TAU * q / 12
        tube(spline([(.4 * math.sin(a), -.4 * math.cos(a), -.18), (.52 * math.sin(a + .12), -.52 * math.cos(a + .12), .02), (.605 * math.sin(a), -.605 * math.cos(a), .2)], 10), .02, bl, 6)
    ring(.97, .018, bl, 80, 6, loc=(0, 0, -.36), rot=(HALF, 0, 0))
    for q in range(4):
        tube([(.14 * q - .2 + .07 * math.sin(t * 5 + q), 0, .34 + t * .75) for t in np.linspace(0, 1, 18)], lambda t: .045 * math.sin(math.pi * t) + .003, mat('#ffffff', 0, 1, alpha=.35, dirt=0, emit='#ffffff', emit_s=.3), 6)


def tea():
    heap('#3a4a28', '#5a3a20', bowl_=True, seed=4)
    r = random.Random(6)
    for q in range(40):
        a, d_ = r.uniform(0, TAU), r.uniform(0, .7)
        curl([(d_ * math.cos(a), d_ * math.sin(a), .34 * (1 - d_)), (d_ * math.cos(a) + r.uniform(-.1, .1), d_ * math.sin(a) - .04, .34 * (1 - d_) + .1), (d_ * math.cos(a) + r.uniform(-.16, .16), d_ * math.sin(a), .34 * (1 - d_) + .06)], .024, mat(['#4a5a2c', '#2c3420', '#6a4a28'][q % 3], 0, .7), 8, flat=.4)


def hops():
    c = mat('#b0c850', 0, .75, '#8aa838', 5, sss=.3, sss_col='#e0ff80')
    for x, y, z, s in ((-.42, 0, -.1, 1.0), (.4, .1, -.25, .95), (.02, -.2, .3, 1.1)):
        obs = []
        for r_ in range(7):
            rr = .34 * math.sin(math.pi * (.16 + .8 * (r_ / 7)))
            for q in range(6):
                a = TAU * (q + .5 * (r_ % 2)) / 6
                obs.append(plate(spline([(0, 0), (.14, -.12), (0, -.34), (-.14, -.12)], 16, True), .03, c, .008, 1, loc=(rr * math.cos(a), rr * math.sin(a), .4 - r_ * .13), rot=(.34, 0, a + HALF)))
        obs.append(ball(.24, c, loc=(0, 0, 0), scale=(1, 1, 1.7)))
        group(obs, loc=(x, y, z), scale=s)
    for a in (-.9, .9):
        Q.leaf((0, .1, .6), (-.2, a, 0), '#5a8a34', .8, .7)
    tube(spline([(-.4, 0, .4), (0, 0, .82), (.42, .1, .3)], 20), .035, mat('#6a8a3a', 0, .7), 6)


def grapes():
    m = mat('#5a4a9a', 0, .12, '#8aa0d8', 3, coat=1, sss=.3, sss_col='#a080ff', emit='#6a60c0', emit_s=.12)
    r = random.Random(3)
    for row in range(7):
        n = max(1, 6 - row)
        for q in range(n):
            for y in (-1, 1) if n > 2 else (0,):
                ball(.18, m, 20, 14, loc=((q - (n - 1) / 2) * .27 + r.uniform(-.03, .03), y * .14, .42 - row * .22))
    tube(spline([(0, 0, .5), (.03, 0, .8), (-.12, 0, 1.02)], 10), .045, mat('#6a4a2c', 0, .8), 8)
    Q.leaf((.05, -.1, .7), (-.5, .9, 0), '#8ab0a0', .8, .9)
    Q.leaf((-.05, -.05, .72), (-.4, -.9, 0), '#6a9a70', .7, .8)
    fr = mat('#ffffff', 0, .3, emit='#c0e8ff', emit_s=.6)
    for q in range(20):
        ball(.018, fr, 6, 4, loc=(r.uniform(-.6, .6), -.33, r.uniform(-.5, .5)))


def apron():
    c = mat('#c8b48c', 0, .85, '#7a4a28', 2.2, (.56, .68), bump=[('weave', 28, .5)])
    k = Clay((-1.0, -.5, -1.4), (1.0, .5, 1.2), 110, .05)
    X = k.X / np.interp(k.Z, [-1.3, .3, .5, 1.0], [.86, .72, .42, .36])
    fold = .05 * np.sin(k.X * 13) * np.clip((.4 - k.Z), 0, 1)
    k.d = (np.maximum(np.maximum(np.abs(X) - 1, np.abs(k.Y - fold + .12 * (1 - k.X ** 2)) - .035), np.abs(k.Z + .15) - 1.12) * .6).astype('f')
    k.mesh(c, 180)
    st = leather('#5a3018', '#a87040')
    tube(spline([(-.36, -.1, .92), (-.3, .1, 1.3), (0, .16, 1.42), (.3, .1, 1.3), (.36, -.1, .92)], 30), .045, st, 8)
    for s in (-1, 1):
        tube(spline([(s * .7, -.05, .26), (s * .95, .1, .2), (s * 1.0, .1, -.3), (s * .9, .05, -.7)], 20), .035, st, 8)
    box((.62, .06, .36), mat('#b8a078', 0, .85, bump=[('weave', 28, .5)]), .02, loc=(0, -.2, -.35))
    group([lathe([(0, -.03), (.1, -.03), (.1, .03), (0, .03)], gold(), 20, 'Y', loc=(q * .24 - .24, -.24, .5)) for q in range(3)])


# ------------------------------------------------------------------ glass
def orb():
    ball(.72, glassy('#a0d8f0', .12, .92))
    ball(.3, mat('#fff', 0, .3, emit='#c0f0ff', emit_s=.35, alpha=.4, dirt=0), loc=(.1, .1, -.1))
    for q in range(7):
        ball(.03 + .012 * (q % 3), glassy('#ffffff', .5, .8), 12, 8, loc=(.3 * math.sin(q * 2.1), -.2, -.35 + .12 * q))
    lathe([(0, -.95), (.46, -.95), (.4, -.8), (.24, -.7), (.34, -.6), (.3, -.58), (0, -.62)], gold(), 44)
    pl = area((0, 3, .6), (0, 0, 0), 2.4, 120)
    pl.visible_glossy = False


def lens():
    lathe([(0, -.13), (.3, -.115), (.55, -.05), (.62, 0), (.55, .05), (.3, .115), (0, .13)], mat('#c0e4f8', 0, .02, trans=.75, coat=1, emit='#80c0ff', emit_s=.3, dirt=0), 60, 'Y', loc=(0, 0, .25))
    ring(.64, .07, gold(), 80, 10, loc=(0, 0, .25))
    tube([(0, 0, -.42), (0, 0, -1.15)], .085, wood('yew'), 14)
    lathe([(.09, -.05), (.13, 0), (.09, .05)], gold(), 24, loc=(0, 0, -.45))
    ball(.11, gold(), loc=(0, 0, -1.18))
    for x in (-.24, .1):
        tube([(x, -.15, .02), (x + .2, -.13, .5)], .022, lit('#ffffff', 1.4), 6)


def prism():
    o = [(-.66, -.5), (.66, -.5), (0, .66)]
    plate(o, .7, mat('#e8f4ff', 0, .02, trans=.8, ior=1.5, coat=1, emit='#a0d0ff', emit_s=.16, dirt=0), .06, 2)
    tube([(-1.3, -.42, -.12), (-.26, -.42, .08)], .03, lit('#ffffff', 5), 8)
    for q, c in enumerate(('#ff4040', '#ff9030', '#ffe040', '#50e060', '#40c0ff', '#5060ff', '#b050ff')):
        tube([(.26, -.42, .1 - q * .016), (1.3, -.42, .36 - q * .13)], lambda t: .016 + .044 * t, lit(c, 3), 8)


def glassrose():
    c = mat('#ff6a90', 0, .04, '#ffc0d0', 2, trans=.6, coat=1, emit='#ff4a78', emit_s=.35, dirt=.1)
    for r_ in range(4):
        n = 3 + r_ * 1
        for q in range(n):
            a = TAU * q / n + r_ * .7
            R_ = .1 + r_ * .12
            L = .42 + r_ * .1
            plate(spline([(-.1 - r_ * .04, 0), (-.26 - r_ * .05, L * .6), (0, L), (.26 + r_ * .05, L * .6), (.1 + r_ * .04, 0)], 24, True), .035, c, .012, 1, dome=-.08, loc=(R_ * math.cos(a), R_ * math.sin(a), .1 - r_ * .06), rot=(-.12 - r_ * .22, 0, a + HALF))
    g = glassy('#50c080', .35, .7)
    tube(spline([(0, 0, .15), (.06, 0, -.4), (-.04, 0, -1.1)], 24), .04, g, 10)
    for s, z in ((1, -.35), (-1, -.65)):
        plate(spline([(0, 0), (s * .2, .12), (s * .5, .1), (s * .22, -.06)], 24, True), .035, g, .01, 1, loc=(.0, 0, z), dome=.04)
    ring(.12, .03, gold(), 30, 8, loc=(0, 0, .06), rot=(HALF, 0, 0))


def starglass():
    c = glassy('#90a8ff', .4, .8)
    for q, (x, z, s, r_) in enumerate(((0, .25, .62, 0), (-.55, -.42, .36, .4), (.55, -.4, .42, -.3))):
        o = [(math.cos(a) * (s if i % 2 == 0 else s * .45), math.sin(a) * (s if i % 2 == 0 else s * .45)) for i, a in enumerate(np.linspace(HALF, HALF + TAU, 10, endpoint=False))]
        plate(o, .26, mat('#a0b4ff', 0, .03, '#e0c0ff', 2, trans=.6, coat=1, emit='#7090ff', emit_s=.5, dirt=.1), .08, 2, loc=(x, -.1 * q, z), rot=(0, r_, .2 * q - .2))
        ball(.07 * (s / .5), lit('#ffffff', 5), loc=(x, -.1 * q - .16, z))


# ------------------------------------------------------------------ tinkering
def gears():
    g = gold()
    cogwheel(.56, 14, g, .14, loc=(-.3, 0, -.1))
    cogwheel(.38, 10, mat('#c86a3c', 1, .28, wear='#ffd0a0'), .13, loc=(.5, -.05, .36), rot=(0, .15, 0))
    cogwheel(.26, 8, tier('steel')['m'], .12, loc=(.4, -.12, -.5), rot=(0, .3, 0))


def springs():
    for q, (x, r_, m) in enumerate(((-.42, .24, tier('steel')['m']), (.36, .3, gold()))):
        P = [(x + r_ * math.cos(a), r_ * math.sin(a) - .1 * q, -.75 + a * .038 + q * .05) for a in np.linspace(0, 38 - q * 4, 200)]
        tube(P, .045 + .01 * q, m, 8)
    P = [(.05 + .19 * math.cos(a), -.5, -.62 + .19 * math.sin(a)) for a in np.linspace(0, 1, 2)]
    tube([((.05 + .012 * a) * math.cos(a) - .05, -.5, (.05 + .012 * a) * math.sin(a) - .55) for a in np.linspace(0, 20, 120)], .022, mat('#80a0c8', 1, .2, wear='#fff'), 6)


def clockheart(box_=False):
    g = gold()
    if not box_:
        k = Clay((-1, -.6, -1.1), (1, .6, .9), 100, .1)
        for s in (-1, 1):
            k.ball((s * .32, 0, .26), (.42, .34, .4)).limb((s * .3, 0, .2), (0, 0, -.72), .4, .06)
        k.box((0, -.5, .05), (.4, .3, .36), .1, sub=True)
        k.mesh(mat('#c84a34', .8, .25, '#8a2a20', 3, wear='#ffc0a0', bump=[('hammer', 9, .15)]))
        cogwheel(.27, 12, g, .08, loc=(-.1, -.28, .08))
        cogwheel(.17, 9, tier('steel')['m'], .08, loc=(.22, -.32, -.12))
        ball(.08, shine('#ffd080', 4), loc=(-.1, -.36, .08))
        for s in (-1, 1):
            tube(spline([(s * .2, 0, .56), (s * .22, 0, .85), (s * .5, 0, .95)], 14), .08, g, 10)
        obs = [tube([(0, 0, 0), (.4, 0, 0)], .04, g, 8), ring(.13, .045, g, 24, 8, loc=(.52, 0, .12)), ring(.13, .045, g, 24, 8, loc=(.52, 0, -.12))]
        group(obs, loc=(.62, 0, .1))
    else:
        w = wood('yew')
        box((1.5, 1.0, .62), w, .06, loc=(0, 0, -.4))
        for z in (-.68, -.12):
            box((1.56, 1.06, .06), g, .02, loc=(0, 0, z))
        group([box((1.5, .08, 1.0), w, .04, loc=(0, 0, .5)), box((1.3, .1, .8), mat('#5a1c34', 0, .8, sheen=.6), .03, loc=(0, -.02, .5))], loc=(0, .5, -.1), rot=(-.32, 0, 0))
        lathe([(0, -.4), (.15, -.4), (.15, .4), (0, .4)], g, 26, 'X', loc=(0, 0, .0), smooth=30)
        r = random.Random(2)
        for q in range(26):
            a = r.uniform(-.4, math.pi + .4)
            ball(.022, tier('steel')['m'], 8, 6, loc=(r.uniform(-.36, .36), -.15 * math.cos(a), .15 * math.sin(a)))
        lathe([(0, 0), (.16, 0), (.16, .03), (0, .03)], g, 24, loc=(0, -.28, .0))
        tube([(0, -.28, .02), (0, -.28, .2)], .02, g, 6)
        k = Clay((-.3, -.6, .1), (.3, .1, .9), 60, .04)
        k.limb((0, -.28, .2), (0, -.28, .38), .13, .05).ball((0, -.28, .5), .07).limb((0, -.28, .4), (.14, -.28, .56), .025, .02).limb((0, -.28, .4), (-.14, -.28, .34), .025, .02)
        k.mesh(mat('#f4e0e8', 0, .2, coat=1))
        tube([(.8, 0, -.4), (1.0, 0, -.4), (1.0, 0, -.15)], .04, g, 8)
        ball(.07, g, loc=(1.0, 0, -.12))
        for q, (x, z) in enumerate(((-.6, .5), (-.35, .8), (.5, .65))):
            ball(.05, shine('#ffd880', 3), loc=(x, -.5, z)), tube([(x + .045, -.5, z), (x + .045, -.5, z + .24)], .014, shine('#ffd880', 3), 6)


def trap(k):
    if k == 'snare':
        w = mat('#b8bcc4', 1, .3, wear='#fff')
        tube(spline([(.0, 0, -.2), (-.6, 0, .1), (-.5, 0, .75), (0, 0, .95), (.5, 0, .75), (.6, 0, .1), (.05, -.05, -.2)], 60), .03, w, 8)
        tube(spline([(.03, 0, -.2), (.1, 0, -.5), (.4, .1, -.8)], 16), .03, w, 8)
        cone(.09, .0, .7, wood('oak'), 6, loc=(.42, .1, -.75), rot=(math.pi, 0, 0))
        for q in range(4):
            ring(.05, .022, w, 16, 6, loc=(.02, 0, -.14 - q * .06), rot=(HALF, 0, 0))
        r = random.Random(1)
        for q in range(16):
            curl([(r.uniform(-.8, .8), .1, -.95), (r.uniform(-.8, .8) * .9, .1, -.6), (r.uniform(-.9, .9), .1, -.45)], .03, mat('#7a9a44', 0, .8), 8, flat=.4)
    elif k == 'box':
        w = wood('oak')
        obs = []
        for q in range(5):
            for s in (-1, 1):
                obs.append(box((1.5, .05, .18), w, .015, loc=(0, s * .5, q * .2 - .4)))
        for q in range(6):
            obs.append(box((.22, 1.06, .05), w, .015, loc=(q * .25 - .625, 0, .52)))
        for s in (-1, 1):
            obs.append(box((.06, 1.0, 1.0), w, .015, loc=(s * .74, 0, 0)))
        group(obs, loc=(0, .1, .12), rot=(0, .34, 0))
        tube([(-.62, -.45, -.62), (-.56, -.45, .16)], .035, wood('pine'), 8)
        group([lathe(spline([(0, -.4), (.05, -.36), (.13, .1), (.1, .2), (0, .22)], 20), mat('#f08030', 0, .4, '#d86820', 6, coat=.4), 24, smooth=60)] + [curl([(0, 0, .2), ((q - 1) * .09, 0, .36), ((q - 1) * .2, 0, .5)], .03, mat('#5a9a3a', 0, .7)) for q in range(3)], loc=(-.12, -.62, -.52), rot=(.2, -1.1, 0))
    else:
        g = gold()
        lathe([(0, -.1), (.85, -.1), (.9, 0), (.85, .06), (0, .06)], tier('steel')['m'], 50, loc=(0, 0, -.5), smooth=30)
        for s in (-1, 1):
            pts = [(s * .0 + .8 * math.cos(a) * 1, .8 * math.sin(a)) for a in np.linspace(0, math.pi, 30)]
            obs = [tube([(x, 0, z) for x, z in pts], .06, g, 8)]
            for q in range(3, 28, 4):
                obs.append(cone(.05, 0, .2, tier('steel')['m'], 6, loc=(pts[q][0] * .97, 0, pts[q][1] * .97), rot=(0, math.atan2(-pts[q][0], -pts[q][1]), 0)))
            group(obs, loc=(0, 0, -.44), rot=(-s * .75, 0, 0))
        cogwheel(.26, 12, g, .1, loc=(0, -.2, -.28), rot=(HALF * .8, 0, 0))
        lathe([(0, 0), (.24, 0), (.26, .06), (0, .1)], mat('#c84a34', .6, .3), 30, loc=(0, 0, -.4))
        for q in range(4):
            tube([(.5 + q * .07, -.84, -.42), (.5 + q * .07, -.84, -.24)], .014, mat('#fff4d0', 0, .5), 5)


# ------------------------------------------------------------------ the desk
def inkpot(c, e=None):
    lathe([(0, -.7), (.62, -.7), (.7, -.6), (.66, -.1), (.3, .1), (.26, .24), (.36, .3), (.36, .38), (.24, .38)], mat('#26303c' if not e else '#1c2048', .1, .06, coat=1, trans=.3), 8 if not e else 40, smooth=20 if not e else 50, caps=False)
    lathe([(0, .28), (.25, .28)], mat(c, 0, .04, coat=1, **(dict(emit=e, emit_s=1.4) if e else {})), 30)
    ring(.31, .04, gold(), 40, 8, loc=(0, 0, .16), rot=(HALF, 0, 0))
    fe = mat('#f0ece4' if not e else '#4a50a0', 0, .7, bump=[('grain', 10, .5, (3, 1, .3))])
    P = spline([(.02, 0, .2), (.2, .05, .7), (.5, .1, 1.2), (.95, .1, 1.6)], 40)
    tube(P, .022, fe, 6)
    for q in range(28):
        p = P[10 + q]
        w = .24 * math.sin(math.pi * min(1, (q + 3) / 30)) ** .6
        for s in (-1, 1):
            curl([tuple(p), (p[0] - s * w * .6 + .06, p[1], p[2] + s * w * .5 + .06), (p[0] - s * w + .12, p[1], p[2] + s * w * .7 + .1)], .035, fe, 8, flat=.3)
    for q in range(4):
        ball(.07 - .012 * q, mat(c, 0, .04, coat=1, **(dict(emit=e, emit_s=1.4) if e else {})), 16, 10, loc=(-.5 - q * .13, -.5, -.68), scale=(1.4, 1.2, .3))
    if e:
        r = random.Random(3)
        for q in range(9):
            ball(.02, lit('#ffffff', 5), 8, 6, loc=(r.uniform(-.5, .5), -.68, r.uniform(-.6, -.1)))


def sheets(c, e=None):
    m = mat(c, 0, .8, tuple(x * .75 for x in srgb(c)[:3]), 4, bump=[('noise', 7, .25)], sss=.15, **(dict(emit=e, emit_s=.35) if e else {}))
    r = random.Random(5)
    for q in range(5):
        o = spline([(-.62, -.8), (0, -.83), (.62, -.8), (.64, 0), (.62, .8), (0, .82), (-.62, .8), (-.63, 0)], 60, True)
        plate(o, .022, m, .005, 1, dome=.03, loc=(q * .035 - .06, .05 * (4 - q), q * .02), rot=(0, .07 * (q - 2) + .04, 0))
    for q in range(8):
        tube([(-.42, -.06, .54 - q * .15), (.46, -.06, .56 - q * .15)], .007, mat('#8a6a4a' if not e else '#a0b0ff', 0, .8, dirt=0, **(dict(emit=e, emit_s=1.4) if e else {})), 5)
    tube(spline([(-.8, -.12, -.16), (0, -.17, -.2), (.82, -.12, -.12)], 20), .045, mat('#a8281c' if not e else '#d8e0ff', 0, .6, sheen=.5), 8, flat=.5)
    lathe([(0, -.03), (.13, -.03), (.15, 0), (0, .04)], mat('#a02018' if not e else '#8090ff', 0, .3, coat=.6), 20, 'Y', loc=(.05, -.2, -.18))


SIGILS = {  # shape of the plate, colour, glow and the strokes drawn on it
    'edge': ('blade', '#c83028', '#ff5040', [[(0, .75), (.12, -.2), (0, -.35), (-.12, -.2), (0, .75)], [(-.36, -.35), (.36, -.35)], [(0, -.35), (0, -.75)]]),
    'aim': ('blade', '#c8862c', '#ffc050', [[(-.7, 0), (-.3, .36), (.3, .36), (.7, 0), (.3, -.36), (-.3, -.36), (-.7, 0)], [(0, .24), (.2, 0), (0, -.24), (-.2, 0), (0, .24)], [(0, .5), (0, .8)], [(0, -.5), (0, -.8)]]),
    'ruin': ('blade', '#8a30b0', '#d060ff', [[(-.6, .6), (-.1, .1), (.1, .2), (.6, -.6)], [(.55, .65), (.1, .2)], [(-.1, .1), (-.55, -.6)], [(-.1, .7), (0, .45)], [(.7, .1), (.45, .0)]]),
    'blood': ('ward', '#a01c30', '#ff3050', [[(0, -.7), (-.62, .1), (-.5, .55), (-.18, .6), (0, .3), (.18, .6), (.5, .55), (.62, .1), (0, -.7)], [(-.3, .05), (-.1, .05), (0, .22), (.1, -.2), (.2, .05), (.34, .05)]]),
    'stone': ('ward', '#6a7078', '#c0d0e0', [[(-.7, -.5), (0, .7), (.7, -.5), (-.7, -.5)], [(-.44, -.06), (.44, -.06)], [(-.1, -.06), (-.1, -.5)], [(.0, .34), (0, -.06)]]),
    'thorn': ('ward', '#4a7a2c', '#a0f040', [[(0, -.8), (.1, -.2), (-.12, .3), (0, .8)], [(.06, -.4), (.5, -.2)], [(-.02, .0), (-.5, .1)], [(-.08, .4), (.4, .55)], [(.04, -.6), (-.35, -.6)]]),
    'wind': ('ward', '#4a8aa0', '#a0f0ff', [[(-.7, .3), (.3, .3), (.56, .55), (.2, .74), (.04, .52)], [(-.7, 0), (.6, 0), (.74, -.3), (.44, -.44), (.3, -.24)], [(-.5, -.34), (0, -.34), (.14, -.6), (-.1, -.72)]]),
    'root': ('craft', '#7a5a2c', '#ffd070', [[(0, .8), (0, .1)], [(0, .1), (-.2, -.3), (-.6, -.5), (-.7, -.8)], [(0, .1), (.2, -.3), (.6, -.5), (.7, -.8)], [(0, .1), (0, -.8)], [(0, .5), (.4, .7)], [(0, .35), (-.4, .55)]]),
    'hand': ('craft', '#a86a3c', '#ffb070', [[(-.42, -.7), (-.46, .1), (-.6, .35)], [(-.46, .1), (-.38, .7)], [(-.2, .15), (-.18, .85)], [(.02, .15), (.04, .88)], [(.24, .12), (.28, .8)], [(.44, .0), (.54, .58)], [(.42, -.7), (.44, .0), (.72, .24)]]),
    'mind': ('craft', '#3a5ac0', '#80b0ff', [[(.05, .05), (.2, -.05), (.12, -.3), (-.2, -.28), (-.36, .05), (-.16, .42), (.3, .44), (.62, .05), (.44, -.55), (-.1, -.72), (-.62, -.4), (-.75, .1)]]),
    'haste': ('craft', '#c8a020', '#fff070', [[(-.5, .75), (.5, .75), (-.5, -.75), (.5, -.75), (-.5, .75)], [(-.2, .5), (.2, .5)], [(0, 0), (0, -.45)], [(-.28, -.6), (.28, -.6)]]),
    'luck': ('craft', '#2c8a5a', '#60ffa0', [[(0, 0), (-.1, .5), (-.5, .6), (-.6, .2), (0, 0)], [(0, 0), (.5, .1), (.6, .5), (.2, .6), (0, 0)], [(0, 0), (.1, -.5), (.5, -.6), (.6, -.2), (0, 0)], [(0, 0), (-.5, -.1), (-.6, -.5), (-.2, -.6), (0, 0)], [(0, 0), (.3, -.85)]])}


def sigil(k):
    shape, c, g, strokes = SIGILS[k]
    o = {'blade': [(0, 1.0), (.62, .34), (.5, -.62), (0, -1.0), (-.5, -.62), (-.62, .34)], 'ward': spline([(0, .95), (.7, .78), (.72, .1), (.4, -.6), (0, -1.0), (-.4, -.6), (-.72, .1), (-.7, .78)], 50, True),
         'craft': [(.84 * math.cos(a), .84 * math.sin(a)) for a in np.linspace(math.pi / 8, TAU + math.pi / 8, 8, endpoint=False)]}[shape]
    plate(o, .2, mat('#2a2632', .3, .5, '#3a3444', 4, wear='#a098b0', bump=[('noise', 9, .4)]), .06, 2)
    plate([(x * .84, z * .84) for x, z in o], .24, mat(c, .2, .35, tuple(x * .5 for x in srgb(c)[:3]), 3, coat=.6, bump=[('noise', 7, .15)]), .03, 1)
    m = gold()
    p = [(x * .92, z * .92) for x, z in o]
    tube([(x, -.11, z) for x, z in p] + [(p[0][0], -.11, p[0][1])], .032, m, 8)
    s = .52 if shape != 'blade' else .5
    for st in strokes:
        q = spline([(x * s, z * s) for x, z in st], 30) if len(st) > 3 and k in ('mind', 'wind', 'luck', 'blood') else [(x * s, z * s) for x, z in st]
        tube([(a[0], -.135, a[1]) for a in q], .034, lit(g, 3.4), 8, flat=.6)
    for q in range(3 if shape == 'blade' else 4):
        a = TAU * q / (3 if shape == 'blade' else 4) + (HALF if shape == 'blade' else math.pi / 4)
        r = min(1.2, 1.0) * (.74 if shape != 'blade' else .72)
        ball(.055, lit(g, 2.5), 12, 8, loc=(r * math.cos(a) * (.8 if shape == 'blade' else .94), -.12, r * math.sin(a) * (1 if shape != 'ward' else .95)))


# ------------------------------------------------------------------ the bandstand
def lute():
    w, w2, g = wood('maple'), mat('#e0b070', 0, .3, '#b87a3c', 3, stretch=(1, 1, .2), coat=.6), gold()
    k = Clay((-.8, -.2, -1.3), (.8, .7, .5), 110, .08)
    k.ball((0, .1, -.5), (.62, .4, .66)).ball((0, .06, .05), (.3, .24, .42))
    k.cut((0, -1, 0), .05)
    k.mesh(w)
    o = spline([(0, -1.15), (.48, -.95), (.62, -.5), (.44, 0), (.14, .45), (-.14, .45), (-.44, 0), (-.62, -.5), (-.48, -.95)], 70, True)
    plate(o, .05, w2, .015, 1, loc=(0, -.06, 0))
    ring(.19, .03, g, 50, 8, loc=(0, -.09, -.38))
    lathe([(0, -.01), (.17, -.01), (.17, .01), (0, .01)], dark(), 30, 'Y', loc=(0, -.085, -.38))
    box((.17, .1, 1.0), wood('yew'), .03, loc=(0, -.03, .85))
    group([box((.24, .11, .5), w, .04, loc=(0, 0, .2))] + [tube([(s * .09, 0, .08 + q * .13), (s * .24, 0, .08 + q * .13)], .024, g, 8) for s in (-1, 1) for q in range(3)], loc=(0, -.02, 1.34), rot=(.6, 0, 0))
    for q in range(6):
        x = -.065 + q * .026
        tube([(x * 1.8, -.12, -.82), (x, -.1, 1.36)], .0075, mat('#f4ead0', .3, .3, dirt=0), 6)
    box((.34, .06, .05), wood('yew'), .015, loc=(0, -.11, -.82))


def flute():
    m = mat('#d8dee8', 1, .14, wear='#fff', bump=[('scratch', 13, .06)])
    tube([(0, 0, -1.3), (0, 0, 1.25)], .095, m, 24)
    for z in (-1.28, -.95, .55, .95, 1.25):
        lathe([(.09, -.05), (.125, -.03), (.125, .03), (.09, .05)], gold(), 28, loc=(0, 0, z))
    for q in range(6):
        lathe([(0, -.03), (.055, -.03), (.055, .02), (0, .02)], dark(), 16, 'Y', loc=(0, -.1, -.75 + q * .19))
        ring(.065, .014, gold(), 22, 6, loc=(0, -.105, -.75 + q * .19))
    lathe([(0, -.03), (.06, -.03), (.06, .02), (0, .02)], dark(), 20, 'Y', loc=(0, -.1, .76), scale=(1, 1, 1.5))
    tube(spline([(.08, -.05, -1.0), (.4, -.1, -1.1), (.42, -.1, -1.5)], 20), .026, mat('#a82840', 0, .6, sheen=.6), 6)
    for q in range(7):
        tube([(.42 + (q - 3) * .012, -.1 + .01 * (q % 3), -1.46), (.42 + (q - 3) * .03, -.1, -1.8)], .012, mat('#a82840', 0, .6), 5)


def harp():
    g = gold()
    tube(spline([(-.62, 0, -.95), (-.72, 0, .1), (-.55, 0, .95), (-.68, 0, 1.2)], 40), lambda t: .1 - .02 * t, g, 14)
    tube(spline([(-.64, 0, 1.1), (-.2, 0, .82), (.2, 0, .95), (.66, 0, .66)], 40), .085, g, 14)
    k = tube(spline([(-.6, 0, -.95), (.0, 0, -.5), (.68, 0, .66)], 40), lambda t: .19 - .1 * t, wood('world'), 16)
    for q in range(11):
        t = q / 10
        x = -.5 + 1.02 * t
        b, u = -.86 + 1.38 * t ** 1.05, 1.0 - .36 * t + .1 * math.sin(t * 6)
        tube([(x, 0, b), (x, 0, u)], .012, lit(['#80ffe0', '#a0c0ff', '#e0a0ff'][q % 3], 3.4), 6)
    o = [(math.cos(a) * (.2 if q % 2 == 0 else .08), math.sin(a) * (.2 if q % 2 == 0 else .08)) for q, a in enumerate(np.linspace(HALF, HALF + TAU, 10, endpoint=False))]
    plate(o, .09, shine('#ffe8a0', 2.6), .02, 1, loc=(-.7, -.03, 1.36))
    lathe([(0, -.08), (.34, -.08), (.38, 0), (.3, .06), (0, .08)], g, 40, loc=(-.5, 0, -1.08))
    for q in range(3):
        curl([(-.72, 0, .2 + q * .25), (-.95, 0, .3 + q * .25), (-.9, 0, .5 + q * .22)], .05, g)


# ------------------------------------------------------------------ uniques worn, tokens and keys
def mimiclid():
    w, m = wood('oak'), gold()
    k = Clay((-1.1, -.6, -.9), (1.1, .7, .9), 110, .04)
    k.d = np.maximum(np.maximum(np.abs(k.X) - .95, np.sqrt(((k.Z) / .72) ** 2 + ((k.Y + .3) / .62) ** 2) * .62 - .62), -(k.Y + .3)).astype('f') * .8 * -1 * -1
    k.mesh(w, 60)
    for x in (-.78, 0, .78):
        tube([(x, -.3 + .64 * math.sin(a) - .0, .74 * math.cos(a)) for a in np.linspace(0, math.pi, 30)], .07, m, 8, flat=.6)
    g = mat('#7a1c34', 0, .3, '#b04060', 3, coat=.8, bump=[('noise', 8, .4)])
    plate([(-.92, -.66), (.92, -.66), (.92, .66), (-.92, .66)], .06, g, .03, 1, loc=(0, -.34, 0))
    T = mat('#f4ecd0', 0, .25, '#c8b080', 5)
    for x in np.linspace(-.84, .84, 9):
        for s in (-1, 1):
            cone(.085, 0, .3, T, 8, loc=(x, -.36, s * .66), rot=(HALF * .35 * 0, 0 if s < 0 else math.pi, 0))
    tube(spline([(0, -.38, -.2), (.1, -.7, -.4), (.35, -.8, -.9), (.2, -.75, -1.15)], 24), lambda t: .19 * (1 - .75 * t), mat('#e06080', 0, .2, coat=1, sss=.3, sss_col='#ff4060'), 12, flat=.5)
    for s in (-1, 1):
        ball(.13, mat('#fff8e0', 0, .1, coat=1, emit='#ffd060', emit_s=.8), loc=(s * .42, -.4, .24))
        ball(.06, dark(), loc=(s * .42, -.52, .22), scale=(.7, .5, 1.3))


def bigscale():
    M = tier('ember')
    o = spline([(0, 1.0), (.55, .8), (.78, .2), (.6, -.5), (0, -1.1), (-.6, -.5), (-.78, .2), (-.55, .8)], 60, True)
    plate(o, .16, mat('#4a2a28', .3, .35, '#a03018', 3, cracks=(2.4, '#ff6a18', 9, .06), wear='#ffb080', bump=[('noise', 6, .4)]), .06, 2, dome=.24)
    for q in range(3):
        k = .8 - q * .2
        tube([(x * k, -.2 - q * .03, z * k + .08 * q) for x, z in o] + [(o[0][0] * k, -.2 - q * .03, o[0][1] * k + .08 * q)], .03, M['t'], 8)
    tube([(x, 0, z) for x, z in o] + [(o[0][0], 0, o[0][1])], .06, M['m'], 8)
    gem(.17, .12, mat('#ffb040', 0, .06, emit='#ff7a18', emit_s=2.2, coat=1), loc=(0, -.34, .18))


def punchcard():
    m = mat('#e8d8a8', 0, .8, '#c8b078', 3, bump=[('noise', 7, .2)])
    plate([(-.62, -.95), (.62, -.95), (.62, .75), (.42, .95), (-.62, .95)], .06, m, .015, 1)
    r = random.Random(11)
    dk = mat('#1a1410', 0, .9, dirt=0)
    n = 0
    for z in range(9):
        for x in range(6):
            full = not (z == 8 and x == 5)
            box((.1, .02, .07), dk if full else mat('#c84a34', 0, .8, dirt=0), .008, loc=(-.42 + x * .168, -.035, .5 - z * .155)) if full or True else None
    for q in range(2):
        tube([(-.48, -.036, .74 + q * .08 - .02), (.2, -.036, .74 + q * .08 - .02)], .011, dk, 5)
    ring(.09, .03, tier('ancient')['m'], 24, 8, loc=(-.46, -.02, .84))
    tube(spline([(-.46, -.02, .9), (-.7, -.1, 1.25), (-.3, -.1, 1.4), (.1, -.05, 1.2)], 24), .03, mat('#8a6a34', 0, .8), 6)


def longcount():
    """a tally stick in a glass case, one notch for each star"""
    g = gold()
    m = mat('#2a2c5a', .3, .3, '#4a3a8a', 3, wear='#c0c0ff', runes=('#ffffff', 7, 8))
    tube(spline([(0, 0, -1.0), (.04, 0, 0), (0, 0, 1.0)], 30), .13, m, 14)
    for q in range(16):
        z = -.85 + q * .112
        box((.2 if q % 5 else .3, .06, .022), lit('#ffe8a0' if q < 15 else '#80ffff', 4), .006, loc=(0, -.12, z))
    for z in (-1.0, 1.0):
        lathe([(.0, -.1), (.17, -.08), (.2, 0), (.17, .08), (0, .1)], g, 28, loc=(0, 0, z))
    ring(.19, .035, g, 30, 8, loc=(0, 0, 1.24))
    tube(spline([(0, 0, 1.4), (-.5, .05, 1.5), (-.62, .05, .8), (-.4, .05, .2)], 30), .025, mat('#e8d8b0', 0, .7), 6)
    ball(.08, shine('#80ffff', 3), loc=(-.4, .02, .1))


def ticket():
    m = mat('#e04a34', 0, .7, bump=[('noise', 9, .15)])
    cr = mat('#fff0c8', 0, .7)
    for q, (r_, y) in enumerate(((-.3, .15), (.12, 0))):
        o = [(-.92, -.42), (.92, -.42)] + [(.92 - .12 * math.sin(a), -.12 + .24 * (a / math.pi)) for a in np.linspace(0, math.pi, 10)] + [(.92, .42), (-.92, .42)] + [(-.92 + .12 * math.sin(a), .12 - .24 * (a / math.pi)) for a in np.linspace(0, math.pi, 10)]
        s = [(math.cos(a) * (.24 if i % 2 == 0 else .1), math.sin(a) * (.24 if i % 2 == 0 else .1)) for i, a in enumerate(np.linspace(HALF, HALF + TAU, 10, endpoint=False))]
        obs = [plate(o, .05, m if q else mat('#e8b030', 0, .7), .012, 1), plate([(x * .84, z * .78) for x, z in o], .056, cr, .004, 1), plate([(x * .8, z * .72) for x, z in o], .062, m if q else mat('#e8b030', 0, .7), .004, 1), plate(s, .08, cr, .008, 1)]
        for x in (-.5, .5):
            for k in range(3):
                obs.append(tube([(x - .14, -.035, .14 - k * .14), (x + .14, -.035, .14 - k * .14)], .018, cr, 5))
        group(obs, loc=(0, y, .1 - .2 * (1 - q)), rot=(0, r_, 0))


def seal():
    rd = mat('#a82030', 0, .25, '#7a1420', 4, coat=.8, sss=.1)
    for s in (-1, 1):
        plate([(-.16, 0), (.16, 0), (.2, -.95), (.0, -.78), (-.2, -.95)], .04, mat('#2f5f9a', 0, .7, sheen=.4, bump=[('weave', 28, .2)]), .01, 1, loc=(s * .22, .06, -.3), rot=(0, -s * .24, 0))
    r = random.Random(4)
    o = [(.72 * math.cos(a) * (1 + r.uniform(-.05, .07)), .72 * math.sin(a) * (1 + r.uniform(-.05, .07))) for a in np.linspace(0, TAU, 18, endpoint=False)]
    plate(spline(o, 70, True), .2, rd, .08, 3, loc=(0, 0, .2))
    ring(.52, .045, rd, 60, 8, loc=(0, -.12, .2))
    for q in range(4):
        a = TAU * q / 4 + math.pi / 4
        ball(.13, rd, loc=(.2 * math.cos(a), -.13, .2 + .2 * math.sin(a)), scale=(1, .5, 1))
    ball(.1, rd, loc=(0, -.17, .2), scale=(1, .5, 1))


def lure():
    G.ringitem(mat('#3f8f96', 1, .22, wear='#c8fff4'), None, 0)
    tube(spline([(0, 0, .7), (.1, -.1, 1.15), (-.1, -.3, 1.45), (-.32, -.42, 1.3)], 26), lambda t: .07 * (1 - .6 * t), mat('#3f8f96', 1, .22, wear='#c8fff4'), 10)
    ball(.17, mat('#ffffff', 0, .1, trans=.4, emit='#60ffe0', emit_s=3), loc=(-.34, -.46, 1.16))


def diadem():
    g = mat('#d8e0ec', 1, .16, wear='#fff')
    ring(.8, .055, g, 90, 10, rot=(HALF, 0, 0), flat=1.6)
    P = mat('#fff4f8', .25, .06, '#c8d4ff', 1.6, coat=1, emit='#ffe8f0', emit_s=.2)
    for q in range(9):
        a = math.pi + (q - 4) * .3
        x, y = -.8 * math.sin(a), .8 * math.cos(a)
        h = .5 - .09 * abs(q - 4)
        tube(spline([(x, y, .02), (x * 1.02 + .02, y * 1.02, h * .6), (x, y, h)], 12), lambda t: .04 * (1 - .5 * t), g, 8)
        ball(.075 + (.07 if q == 4 else 0) - .005 * abs(q - 4), P, loc=(x, y, h + .06))
    for q in range(8):
        a = math.pi + (q - 3.5) * .3
        x, y = -.8 * math.sin(a), .8 * math.cos(a)
        a2, a3 = a - .15, a + .15
        tube(spline([(-.8 * math.sin(a2), .8 * math.cos(a2), .06), (x * 1.05, y * 1.05, .22), (-.8 * math.sin(a3), .8 * math.cos(a3), .06)], 12), .02, g, 6)


def shroud():
    G.cape('#3a3a48', '#8a90a8', None, None, 5)
    r = random.Random(8)
    for q in range(34):
        x, z = r.uniform(-.55, .55), r.uniform(-1.0, .6)
        n = r.randint(3, 6)
        tube([(x + i * .035, -.2 - .02 * math.sin(x * 9), z + .02 * math.sin(i * 2.3 + q)) for i in range(n + 1)], .009, lit(['#d8e0ff', '#a8c0ff', '#ffe8c0'][q % 3], 2.4), 5)
    for q in range(12):
        o = [(math.cos(a) * (.04 if i % 2 == 0 else .015), math.sin(a) * (.04 if i % 2 == 0 else .015)) for i, a in enumerate(np.linspace(HALF, HALF + TAU, 8, endpoint=False))]
        plate(o, .015, lit('#ffffff', 4), .002, 1, loc=(r.uniform(-.6, .6), -.24, r.uniform(-1.0, .7)))


def drowned_star():
    o = [(math.cos(a) * (.78 if i % 2 == 0 else .36), math.sin(a) * (.78 if i % 2 == 0 else .36)) for i, a in enumerate(np.linspace(HALF, HALF + TAU, 10, endpoint=False))]
    plate(o, .4, mat('#a0f0e8', .1, .2, '#5ab8c0', 3, coat=1, emit='#70ffe8', emit_s=.9, bump=[('noise', 8, .3)]), .14, 3)
    ball(.16, lit('#ffffff', 5), loc=(0, -.24, 0))
    m = mat('#d8c8b0', 0, .7, '#a09078', 6, bump=[('noise', 14, .8)])
    for x, z, s in ((-.42, .2, .09), (-.3, .1, .06), (.34, -.36, .08), (.2, -.28, .05)):
        lathe([(s, -.05), (s * .5, .08), (s * .3, .08), (0, .02)], m, 12, 'Y', loc=(x, -.26, z), rot=(math.pi, 0, 0))
    curl([(.4, -.1, .1), (.75, -.3, -.1), (.6, -.35, -.6), (.8, -.3, -.95)], .05, mat('#4a7a3c', 0, .4, coat=.6), flat=.4)
    for q in range(6):
        ball(.03 + .012 * (q % 3), glassy('#c0ffff', .6), 12, 8, loc=(-.7 + .1 * math.sin(q * 2), -.2, .1 + q * .16))


def eclipse_shard():
    for q, (x, h, r_) in enumerate(((0, 1.7, 0), (-.36, 1.0, .4), (.36, 1.15, -.35))):
        crystal(.26 - .05 * (q > 0), h, mat('#0c0814', .3, .08, coat=1, fres=('#ffa040', 3.5), dirt=0), 6, .45, q + 2, loc=(x, 0, -.85), rot=(0, -r_, 0))
    ring(.86, .03, lit('#ffb040', 7), 90, 8, loc=(0, .1, .05))
    for q in range(16):
        a = TAU * q / 16
        cone(.024, 0, .16 if q % 2 else .09, lit('#ffd080', 5), 6, loc=(.88 * math.cos(a), .1, .05 + .88 * math.sin(a)), rot=(0, HALF - a, 0))


def fulgurite():
    m = mat('#c8d8e8', 0, .06, '#6a8ab0', 3, trans=.5, coat=1, emit='#90c0ff', emit_s=.35, bump=[('noise', 12, .5)])
    r = random.Random(12)

    def grow(p, a, L, w, d_):
        P = [p]
        for i in range(3):
            P.append(P[-1] + Vector((math.sin(a + r.uniform(-.5, .5)) * L / 3, r.uniform(-.05, .05), -math.cos(a + r.uniform(-.5, .5)) * L / 3)))
        tube(P, lambda t: w * (1 - .3 * t), m, 7, 20)
        tube([x + Vector((0, -w * .9, 0)) for x in P], w * .22, lit('#e0f0ff', 4), 5)
        if d_:
            for s in (-1, 1):
                grow(P[-1], a + s * r.uniform(.3, .7), L * .7, w * .68, d_ - 1)
    grow(Vector((0, 0, 1.1)), 0, .75, .16, 3)


def candle(moon=False):
    c = '#f0c868' if not moon else '#e4e8ff'
    m = mat(c, 0, .4, sss=.5, sss_col='#ffb040' if not moon else '#a0b0ff', coat=.3, **(dict(emit='#a0b0ff', emit_s=.25) if moon else {}))
    k = Clay((-.6, -.6, -1.0), (.6, .6, .8), 90, .04)
    k.limb((0, 0, -.8), (0, 0, .4), .26, .25)
    r = random.Random(2)
    for q in range(8):
        a = TAU * q / 8 + r.uniform(-.2, .2)
        k.limb((.25 * math.cos(a), .25 * math.sin(a), .48), (.27 * math.cos(a), .27 * math.sin(a), r.uniform(-.4, .25)), .05, .07)
    k.ball((0, 0, .62), (.2, .2, .1), sub=True)
    k.mesh(m)
    lathe([(0, -.95), (.62, -.95), (.7, -.82), (.66, -.8), (.36, -.86), (.34, -.6), (.3, -.6), (.28, -.84), (0, -.86)], gold() if not moon else mat('#c8d0e4', 1, .2, wear='#fff'), 50, smooth=40)
    tube(spline([(.64, 0, -.85), (.95, 0, -.8), (.92, 0, -.5), (.66, 0, -.62)], 20), .035, gold() if not moon else mat('#c8d0e4', 1, .2), 8)
    tube([(0, 0, .5), (.02, 0, .74)], .018, dark(), 6)
    for h, w, col, e in ((.55, .15, '#ff9a30' if not moon else '#b0c8ff', 3), (.36, .08, '#fff4c0' if not moon else '#ffffff', 7)):
        lathe(spline([(0, 0), (w, h * .28), (w * .5, h * .65), (0, h)], 24), lit(col, e), 20, loc=(.02, 0, .68), smooth=60)


HERD = {}


def icons(I):
    T = dict(rot=(0, 0, .3), tilt=.25)
    for k, c, e, cl in (('clover_honey', '#e8a020', '#ffb030', '#5a9a50'), ('heather_honey', '#8a4010', '#c86a20', '#8a5aa0'), ('moon_honey', '#c0c8f0', '#a0b8ff', '#3a4a80'), ('ember_honey', '#e04010', '#ff5a18', '#7a2418'), ('star_honey', '#f0d880', '#fff0a0', '#2c3470')):
        I(k, lambda c=c, e=e, cl=cl, k=k: jar(c, e, cl, 1.0 if k in ('moon_honey', 'ember_honey', 'star_honey') else .35), tilt=.2)
    I('beeswax', beeswax, tilt=.35)
    I('royal_jelly', lambda: pot('#f4e8d8', gold(), '#ffd890'), tilt=.2)
    I('bee_smoker', lambda: smoker('steel'), rot=(0, 0, .25), tilt=.12)
    I('brass_smoker', lambda: smoker('ancient'), rot=(0, 0, .25), tilt=.12)
    I('dragon_smoker', lambda: smoker('dragon', '#ff8a30'), rot=(0, 0, .25), tilt=.12)
    I('beekeepers_veil', veil, tilt=.18)
    I('hen_egg', lambda: egg('#e8c8a0', None, 3, True, '#b08058'), tilt=.4)
    I('ember_egg', lambda: egg('#7a2a18', '#ff7a20', 3, True), tilt=.4)
    I('golden_egg', lambda: egg('#f0b830', '#ffb020', 1, True), tilt=.35)
    I('milk', milk, tilt=.15)
    I('wool', lambda: fleece('#ece4d4', '#c8bca8'), tilt=.15)
    I('moonwool', lambda: fleece('#c0ccec', '#8a98d0', '#90a8ff'), tilt=.15)
    I('starwool', lambda: fleece('#5a5ab0', '#c0b0f0', '#a090ff'), tilt=.15)
    I('truffle', truffle, tilt=.35)
    I('griffin_feather', lambda: Q.feather('#c89a5c', '#5a3a1c', 2))
    for t, k in (('iron', 'iron_shears'), ('mithril', 'mithril_shears'), ('star', 'star_shears')):
        I(k, lambda t=t: shears(t), rot=(0, .7, 0))
    I('sea_salt', lambda: heap('#f4f6fa', '#d0dcec', None, '#ffffff'), tilt=.4)
    I('river_sand', lambda: heap('#d8b880', '#b89058', None, None, seed=3), tilt=.4)
    I('moondust', lambda: heap('#c8d0f0', '#90a0e0', '#a0b8ff', '#ffffff', seed=5), tilt=.4)
    I('stardust', lambda: heap('#f0d890', '#c890e0', '#ffd870', '#ffffff', seed=6), tilt=.4)
    I('spice', lambda: heap('#c8481c', '#e89030', None, '#ffb040', seed=8), tilt=.4)
    I('kelp', kelp)
    I('pearl', lambda: shell_pearl(), tilt=.35)
    I('black_pearl', lambda: shell_pearl('#2a2a3c', '#5a50a0', True), tilt=.35)
    I('coral', lambda: coral('#e0402c', '#ffa080'), tilt=.08)
    I('trench_coral', lambda: coral('#3a2a7a', '#7050d0', '#80a0ff', 8), tilt=.08)
    I('ambergris', lambda: lump('#a89880', '#5a5048'), tilt=.25)
    I('amber', lambda: (lump('#ffa020', '#ff7a10', 6, 1, '#ff9010', .7), ball(.06, dark(), loc=(.02, -.7, .1), scale=(1, .4, 1.6)), [curl([(.02, -.72, .12), (.02 + s * .1, -.74, .2), (.02 + s * .18, -.73, .1)], .014, dark(), 8) for s in (-1, 1)]), tilt=.2)
    I('sea_glass', seaglass, tilt=.25)
    I('driftwood', driftwood, rot=(0, .15, .2), tilt=.2)
    I('frog_fins', fins, tilt=.55)
    I('divers_helm', lambda: diver('helm'), rot=(0, 0, .3), tilt=.12)
    I('diving_bell', lambda: diver('bell'), rot=(0, 0, .25), tilt=.08)
    I('abyss_suit', lambda: diver('suit'), rot=(0, 0, .3), tilt=.12)
    I('drowned_star', drowned_star, rot=(0, .2, .2))
    I('comet_ice', lambda: Q.charm('#c0f0ff', '#90e0ff', 'shard'), rot=(0, .15, 0))
    I('eclipse_shard', eclipse_shard)
    I('stormglass', fulgurite)
    I('aurora_thread', lambda: spool('#60ffc0', '#60ffb0'), rot=(0, .3, 0), tilt=.25)
    I('sea_chart', lambda: chart(), rot=(0, .15, .1), tilt=.08)
    I('star_chart', lambda: chart(True), rot=(0, .15, .1), tilt=.08)
    for q, k in enumerate(('spyglass', 'long_telescope', 'great_telescope')):
        I(k, lambda q=q: telescope(q), rot=(0, math.radians(48), 0), tilt=.12)
    dark_ = dict(m=mat('#1c2450', 0, .8, '#2c3a7a', 4, sheen=.5, runes=('#c0d0ff', 6, 3)), t=gold(), l=gold(), g=mat('#a0c0ff', 0, .05, emit='#80a0ff', emit_s=2), glow='#a0c0ff')
    I('stargazers_hood', lambda: G.wizard_hat(dict(m=mat('#1c2450', 0, .8, '#3a3a8a', 3, sheen=.5, runes=('#d0dcff', 7, 4)), t=gold(), l=gold(), g=mat('#a0c0ff', 0, .05, emit='#80a0ff', emit_s=2), glow='#a0c0ff'), 2), rot=(0, 0, .4), tilt=.15)
    I('patched_sail', lambda: sail('#d8ccb0', '#b8a888', True), rot=(0, 0, .3), tilt=.05)
    I('storm_sail', lambda: sail('#e8e0d0', '#a83028'), rot=(0, 0, .3), tilt=.05)
    I('star_sail', lambda: sail('#2c3a8a', '#5a3aa0', False, '#80a0ff'), rot=(0, 0, .3), tilt=.05)
    I('sailcloth', lambda: bolt('#ece4cc', '#a83028'), rot=(0, 0, .5), tilt=.5)
    I('wool_cloth', lambda: bolt('#8a3a34', '#d8b070'), rot=(0, 0, .5), tilt=.5)
    I('moonweave', lambda: bolt('#a8b8f0', '#e8ecff', '#a0b8ff'), rot=(0, 0, .5), tilt=.5)
    C = dict(rot=(0, 0, .3), tilt=.05)
    wl = lambda c: woolly(c)
    leafy = lambda: [(.0, .34), (.16, .1), (.3, -.02), (.12, -.1), (0, -.36), (-.12, -.1), (-.3, -.02), (-.16, .1)]
    I('woollen_cloak', lambda: cloak('#8a4038', '#c8a060', None, None, 1, wl('#ece4d4')), **C)
    I('oilskin_cloak', lambda: cloak('#c89a2c', '#5a6068', None, None, 3), **C)
    I('moonwool_cloak', lambda: cloak('#8a9ad8', '#e0e8ff', [(.3 * math.cos(a), .3 * math.sin(a)) for a in np.linspace(.9, TAU - .9, 20)] + [(.2 * math.cos(a) + .1, .22 * math.sin(a)) for a in np.linspace(TAU - 1.2, 1.2, 16)], '#d0dcff', 2, wl('#d0d8f4')), **C)
    I('griffin_cloak', feather_cloak, **C)
    I('fleece_of_dawn', lambda: cloak('#e8b84a', '#fff0c0', [(.3 * math.cos(a) * (1 if j % 2 else .5), .3 * math.sin(a) * (1 if j % 2 else .5)) for j, a in enumerate([i * math.pi / 8 for i in range(16)])], '#ffe080', 4, woolly('#ffe090', '#e8b040', '#ffc040')), **C)
    I('aurora_cloak', lambda: cloak('#1c6a6a', '#c0ffe8', [(.32 * math.cos(a) * (1 if j % 2 else .3), .32 * math.sin(a) * (1 if j % 2 else .3)) for j, a in enumerate([i * math.pi / 4 for i in range(8)])], '#a0ffd8', 6), **C)
    I('dapple_cloak', lambda: cloak('#6a7a34', '#c8a050', leafy(), None, 2), **C)
    I('uncounted_shroud', shroud, **C)
    gr = dict(tilt=.1)
    I('silk_gloves', lambda: gloves('#e8e0f0', gold()), **gr)
    I('aurora_gloves', lambda: gloves('#30a090', mat('#c0ffe8', .6, .2, emit='#80ffc0', emit_s=.7), '#60ffc0'), **gr)
    I('felt_boots', feltboots, tilt=.3)
    I('minstrels_hat', lambda: hat('minstrel'), rot=(0, 0, .5), tilt=.18)
    I('ringmasters_hat', lambda: hat('ring'), rot=(0, 0, .3), tilt=.15)
    dk = dict(tilt=.18)
    I('small_beer', lambda: mug('#d8a030', '#fff8e4', 'pine'), **dk)
    I('heather_ale', lambda: mug('#a85a28', '#f8e8d0', 'oak'), **dk)
    I('miners_stout', lambda: mug('#1c100a', '#d8b890', 'yew'), **dk)
    I('truffle_porter', lambda: mug('#3a1c10', '#c8a078', 'maple'), **dk)
    I('hedge_cider', lambda: bottle('#c83a48', None, '#e8d8a8'), **dk)
    I('clover_mead', lambda: goblet('#f0b830', '#ffc040', '#b87a3c'), **dk)
    I('spiced_wine', lambda: goblet('#a01830', '#e03048', '#c8a048', '#f0903c'), **dk)
    I('ember_brandy', lambda: bottle('#d84a10', '#ff6a18', '#3a1c14', 1), **dk)
    I('moon_mead', lambda: goblet('#b0c0f8', '#a0b8ff', '#c8d0e4'), **dk)
    I('dragons_breath', lambda: (mug('#ff5a10', None, 'corrupted', '#ff5a10'), [curl([((q - 2) * .13, 0, .52), ((q - 2) * .18 + .08, 0, .9), ((q - 2) * .12, 0, 1.2 + .1 * (q % 2))], .09, lit(['#ff6a18', '#ffc050'][q % 2], 4), 12) for q in range(5)]), **dk)
    I('star_mead', lambda: goblet('#f0e0a0', '#ffe890', '#7a8ad8'), **dk)
    I('harbour_tea', teacup, tilt=.4)
    I('bottle', lambda: bottle(), rot=(0, .3, 0), bloom=.3)
    I('tea_leaves', tea, tilt=.4)
    I('hops', hops, tilt=.08)
    I('grapes', grapes, tilt=.08)
    I('hops_seed', lambda: Q.seeds('#9ab040'), tilt=.35)
    I('grapes_seed', lambda: Q.seeds('#6a5aa8'), tilt=.35)
    I('brewers_apron', apron, rot=(0, 0, .3), tilt=.05)
    I('glass_orb', orb, tilt=.1)
    I('lens', lens, rot=(0, .6, .25))
    I('prism', prism, rot=(.0, 0, .3), tilt=.15)
    I('glass_rose', glassrose, rot=(0, .25, 0), tilt=.3)
    I('star_glass', starglass, tilt=.05)
    I('gears', gears, rot=(0, 0, .3), tilt=.1)
    I('springs', springs, rot=(0, .2, 0), tilt=.15)
    I('clockwork', clockheart, rot=(0, 0, .25), tilt=.08)
    I('music_box', lambda: clockheart(True), rot=(0, 0, .4), tilt=.35)
    I('wire_snare', lambda: trap('snare'), rot=(0, 0, .25))
    I('box_trap', lambda: trap('box'), rot=(0, 0, .5), tilt=.25)
    I('clockwork_trap', lambda: trap('clock'), rot=(0, 0, .5), tilt=.35)
    I('ink', lambda: inkpot('#14101c'), tilt=.2)
    I('star_ink', lambda: inkpot('#5060d0', '#80a0ff'), tilt=.2)
    I('parchment', lambda: sheets('#e4d0a0'), rot=(-.5, 0, .3))
    I('vellum', lambda: sheets('#d0d8f4', '#a0b8ff'), rot=(-.5, 0, .3))
    for k, c, s, g in (('learning', '#e0c890', '#3a6ab0', None), ('plenty', '#e0d090', '#4a9a40', None), ('fortune', '#e8d088', '#c8981c', None), ('gathering', '#d0c890', '#5a7a2c', None), ('making', '#d8b888', '#b86a28', None), ('battle', '#d8b090', '#b02018', '#ff4020'), ('mastery', '#c8c0e0', '#6a4ab8', '#8060ff'), ('ninth', '#2c3468', '#c8a040', '#a0c0ff')):
        I('scroll_' + k, lambda c=c, s=s, g=g: Q.scroll(c, s, g), rot=(0, .15, .2))
    for k in SIGILS:
        I('sigil_' + k, lambda k=k: sigil(k), rot=(0, .12, .3), tilt=.05)
    I('candle', lambda: candle(), tilt=.2, bloom=.8)
    I('moon_candle', lambda: candle(True), tilt=.2, bloom=.8)
    I('maple_lute', lute, rot=(0, math.radians(38), .15))
    I('silver_flute', flute, rot=(0, math.radians(48), 0))
    I('star_harp', harp, rot=(0, .1, .3))
    I('mimic_lid', mimiclid, rot=(0, 0, .35), tilt=.05)
    I('ashmothers_scale', bigscale, rot=(0, 0, .35), tilt=.05)
    I('brass_knocker', lambda: (Q.skull(mat('#b8863c', 1, .3, '#7a8a5a', 5, (.55, .7), wear='#fff0a8'), 'horned'), ring(.5, .085, mat('#b8863c', 1, .26, wear='#fff0a8'), 60, 12, loc=(0, -.62, -.62)), ball(.13, gold(), loc=(0, -.62, -1.12))), rot=(0, 0, .3), tilt=.05)
    I('punch_card', punchcard, rot=(0, .15, .3), tilt=.05)
    I('pearl_diadem', diadem, tilt=.35)
    I('deep_lure', lure, rot=(0, 0, .4), tilt=.25)
    I('long_count', longcount, rot=(0, .6, .2))
    I('fair_ticket', ticket, rot=(0, .1, .25), tilt=.08)
    I('guild_seal', seal, rot=(0, .1, .25), tilt=.05)
    I('works_key', lambda: Q.key('#b8863c', '#ff9030'), rot=(0, math.radians(45), 0))
    I('bell_key', lambda: Q.key('#3f8f96', '#60ffe0'), rot=(0, math.radians(45), 0))
