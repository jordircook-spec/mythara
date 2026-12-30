"""Beasts that come when they are called, spirits that do not need to, and the four giants a clan wears down together."""
from .core import *
from . import gear as G
from . import goods as Q
from . import wares as V
from . import beasts as B
from .gear import tier, leather, wood, HALF
from .legends import gold, dark, curl, shine, motes
from .arms import lit, glassy
from .beasts import P_, put, glow, skin, hair, eyes, body, fingers, hold, loin, plates, robe, cloak, beast, facing, serpent, wing, horns, made, flames
from .zoo import bird, feathers

HORN = lambda: mat('#e4d4b0', 0, .4, '#a88c60', 4, wear='#fffaf0', bump=[('noise', 10, .4)])


# ------------------------------------------------------------------ what they leave you
def tuft():
    """a tuft of soft fur, tied with thread"""
    def fluff():  # fur only grows above the floor, so it is grown high up and brought down
        k = Clay((-.9, -.8, .3), (.9, .8, 2.1), 80, .12)
        k.ball((0, 0, 1.36), (.46, .4, .42)).ball((0, 0, .8), (.2, .18, .2))
        hair(k.mesh(mat('#e0b880', 0, .95, '#c09060', 3)), '#f4d8ac', .34, 21000, 3, (.02, -.01, .06), '#cc9c62', .014, 1.0)
    put(fluff, (0, 0, -1.2), (0, 0, 0))
    red = mat('#c03a30', 0, .6, sheen=.4)
    for q in range(4):
        tube([((.34 + .01 * q) * math.cos(b), (.32 + .01 * q) * math.sin(b), -.34 + q * .055 + .012 * math.sin(b)) for b in np.linspace(0, TAU, 50)], .036, red, 7, closed=True)
    for s in (-1, 1):
        tube(spline([(0, -.38, -.25), (s * .26, -.56, -.05), (s * .5, -.52, -.24), (s * .26, -.5, -.34), (0, -.4, -.26)], 26), .036, red, 7)
        tube(spline([(0, -.4, -.26), (s * .16, -.56, -.55), (s * .32, -.52, -.86)], 14), .034, red, 7)


def plume(c='#3a3460', c2='#8a80c0', e='#c0b8ff', bars=6):
    """one long feather with bars of light across it"""
    m, m2 = mat(c, 0, .7, bump=[('grain', 14, .6)], sheen=.5), mat(c2, 0, .6, bump=[('grain', 14, .6)], sheen=.5, **(dict(emit=e, emit_s=.35) if e else {}))
    for q in range(26):
        t = q / 25
        L = .5 * math.sin(math.pi * (.12 + .84 * t)) ** .7
        for s in (-1, 1):
            plate(spline([(0, 0), (s * L * .5, .1), (s * L, .3), (s * L * .92, .36), (s * L * .4, .2), (0, .1)], 22, True)[::s], .02, m2 if (q // 2) % (26 // bars // 2 + 1) == 0 else m, .005, 1, loc=(.12 * math.sin(t * 2.4), .012 * (q % 3), -.7 + 1.5 * t), rot=(0, .12, 0))
    tube([(.12 * math.sin(t * 2.4), -.03, -1.15 + 2.1 * t) for t in np.linspace(0, 1, 30)], lambda t: .04 * (1 - .85 * t), mat('#e8e0d0', 0, .4), 8)


def antler():
    put(lambda: [tube(spline([(0, 0, -.9), (.3, 0, -.3), (.1, 0, .35), (.42, 0, 1.0)], 40), lambda t: .13 * (1 - .8 * t), HORN(), 12)] + [tube(spline([a, tuple(Vector(a) + Vector(b) * .6 + Vector((0, 0, -.05))), tuple(Vector(a) + Vector(b))], 16), lambda t: .075 * (1 - .88 * t), HORN(), 10) for a, b in (((.2, 0, -.55), (-.42, -.1, .42)), ((.28, 0, -.2), (.5, .1, .4)), ((.14, 0, .3), (-.46, 0, .46)), ((.2, 0, .62), (.52, 0, .3)))], (0, 0, 0), (0, 0, 0), 1)
    lathe([(0, -.08), (.2, -.07), (.22, .02), (.14, .09), (0, .09)], HORN(), 24, loc=(0, 0, -.92), rot=(0, .5, 0))
    for q in range(7):
        a = q * 2.4
        ball(.03, HORN(), 8, 6, loc=(.19 * math.cos(a), .16 * math.sin(a), -.92))


def pebble():
    """grey, smooth, with a white band all the way round. Two lesser stones came in second and third"""
    def one(c, w, sx, sy, sz, tilt=0.0, band=True):
        k = Clay((-1.0, -.9, -.7), (1.0, .9, .7), 100, .05)
        k.ball((0, 0, 0), (sx, sy, sz)).rough(.012, 2, 3)
        k.mesh(mat(c, 0, .2, tuple(x * .7 for x in srgb(c)[:3]), 3, coat=1, bump=[('noise', 14, .08)]))
        if band:
            tube([(math.cos(a) * sx * .985, math.sin(a) * sy * .985, math.cos(a) * tilt) for a in np.linspace(0, TAU, 80)], .05, mat(w, 0, .22, coat=1), 10, flat=.8, closed=True)
    put(lambda: one('#5c7084', '#f8f8f2', .8, .62, .5), (0, 0, 0), (.25, .3, .2))
    put(lambda: one('#8a6a58', '#e8d8c0', .8, .62, .5, band=False), (.72, -.42, -.42), (0, -.1, .3), .42)
    put(lambda: one('#4a6a60', '#d0e8dc', .8, .62, .5), (-.72, -.5, -.44), (0, .1, -.4), .36)
    for x, y, z, r in ((-.35, -.52, .2, .07), (.3, -.5, .3, .05), (.05, -.6, -.12, .06), (.45, -.45, -.02, .035)):
        ball(r, glassy('#d8f4ff', .25), loc=(x, y, z), scale=(1, .6, 1.1))


def warmscale():
    Q.scale_item('#d85a18', '#ff9020')


def whisker():
    """three long white whiskers held with a clip of ice"""
    w = mat('#ffffff', 0, .3, emit='#d0e8ff', emit_s=.5)
    for q in range(4):
        tube(spline([(-.1 + q * .06, 0, -.6), (-.2 + q * .16, -.05, .1), (-.55 + q * .42, 0, .95 - .08 * abs(q - 1.5))], 30), lambda t: .042 * (1 - .92 * t), w, 8)
    crystal(.24, .6, mat('#a0dcff', 0, .08, trans=.4, coat=1, emit='#70c0ff', emit_s=.5), 6, .4, 2, loc=(0, 0, -.72))
    for s in (-1, 1):
        crystal(.13, .42, mat('#c8ecff', 0, .08, trans=.4, coat=1, emit='#70c0ff', emit_s=.5), 6, .4, 3, loc=(s * .18, -.02, -.74), rot=(0, s * .5, 0))
    motes(shine('#d0ecff', 3), [(-.6, .2), (.55, .1), (.2, .7)], .03)


def bluntclaw():
    """a bear's claw with the point filed off, on a cord"""
    m = mat('#2c2420', .1, .25, '#5a463a', 3, coat=.8, wear='#d8c0a0')
    p = spline([(-.5, 0, .55), (-.1, 0, .75), (.45, 0, .4), (.55, 0, -.3), (.42, 0, -.62)], 50)
    tube(p, lambda t: .27 * (1 - .42 * t), m, 18, flat=.7)
    ball(.155, mat('#e8d8b8', 0, .5), loc=(.415, 0, -.63), scale=(1, .7, .35), rot=(0, .3, 0))
    lathe([(.29, -.1), (.33, 0), (.29, .1)], gold(), 30, loc=(-.45, 0, .58), rot=(0, -1.1, 0), scale=(1, .8, 1))
    tube(spline([(-.6, 0, .6), (-.95, 0, .9), (-.5, .1, 1.3), (.3, .1, 1.25), (.1, 0, .85)], 40), .035, leather('#5a3a24', '#8a6a4a'), 8)
    ball(.08, mat('#3aa0a0', 0, .3, coat=.8), loc=(-.92, 0, .92)), ball(.07, gold(), loc=(-.72, .05, 1.17))


def stormquill():
    plume('#2c4a8a', '#a0d0ff', '#80c8ff', 4)
    e = lit('#d8f4ff', 6)
    for s, z in ((1, .5), (-1, .1), (1, -.4)):
        p = [(s * .1, -.12, z), (s * .34, -.14, z + .14), (s * .3, -.14, z - .02), (s * .62, -.14, z + .16)]
        tube(p, lambda t: .03 * (1 - .8 * t), e, 6)


def starmane():
    """a braid of mane with the night in it"""
    r = random.Random(4)
    cs = [mat(c, 0, .5, c2, 5, sheen=.6, stretch=(4, 4, .4), emit=c2, emit_s=.35, bump=[('grain', 16, .6)]) for c, c2 in (('#2c2c6a', '#8a90ff'), ('#4a3a8a', '#c0a0ff'), ('#1c3a6a', '#80d0ff'))]
    for k in range(3):
        tube([(.17 * math.sin(t * 13 + k * TAU / 3) + .16 * math.sin(t * 3), .11 * math.sin(2 * (t * 13 + k * TAU / 3)), .95 - 1.55 * t) for t in np.linspace(0, 1, 100)], lambda t: .16 * (1 - .25 * t), cs[k], 12)
    lathe([(0, -.1), (.24, -.08), (.24, .08), (0, .1)], gold(), 30, loc=(0, 0, .98)), lathe([(0, -.08), (.17, -.07), (.17, .07), (0, .08)], gold(), 30, loc=(.05, 0, -.62))
    for q in range(9):
        a = (q - 4) * .13
        tube(spline([(.05, 0, -.64), (.05 + a * .7, -.03, -.9), (.05 + a * 1.4, 0, -1.2)], 12), lambda t: .045 * (1 - .9 * t), cs[q % 3], 7)
    for q in range(10):
        ball(r.uniform(.016, .032), lit('#ffffff', 6), 8, 6, loc=(r.uniform(-.24, .3), -.24, .85 - 1.4 * q / 9))
    motes(shine('#e0e4ff', 4), [(-.55, .5), (.6, .2), (-.5, -.5), (.55, -.6)], .03)


# ------------------------------------------------------------------ the caller's trade
def calling(deep=False):
    """a stone with a hole worn through it, and a paw print where nobody pressed"""
    c, e = ('#6a7a9a', '#70d0ff') if not deep else ('#4a3a78', '#d090ff')
    k = Clay((-1.1, -.6, -1.1), (1.1, .6, 1.1), 110, .06)
    k.ball((0, 0, 0), (.82, .32, .86)).ball((.2, 0, -.2), (.7, .3, .66))
    k.d = np.maximum(k.d, .2 - np.sqrt((k.X + .02) ** 2 + (k.Z - .46) ** 2)).astype('f')
    k.rough(.012, 6, 3)
    k.mesh(mat(c, 0, .6, tuple(x * .55 for x in srgb(c)[:3]), 4, bump=[('noise', 9, .5)], wear='#d8e4f0', wear_r=.05))
    g = lit(e, 5)
    ball(.2, g, 24, 14, loc=(.02, -.31, -.36), scale=(1.15, .3, .9))
    for x, z in ((-.27, -.12), (-.09, .0), (.13, .0), (.31, -.12)):
        ball(.085, g, 18, 10, loc=(x, -.315, z), scale=(.85, .35, 1.2))
    cord = leather('#7a2c34', '#b86a5a') if not deep else gold()
    tube(spline([(-.02, -.2, .4), (-.3, -.34, .9), (0, -.1, 1.25), (.32, .1, .9), (-.02, .2, .45)], 50), .045, cord, 8)
    if deep:
        for q in range(9):
            a = TAU * q / 9
            ball(.028, lit('#f0d8ff', 5), 8, 6, loc=(.98 * math.cos(a), -.1, .95 * math.sin(a)))
        ring(.96, .012, lit(e, 3), 80, 6, loc=(0, -.08, 0))


def whistle(kind):
    if kind == 'reed':
        for q in range(5):
            L = 1.25 - q * .19
            m = mat(['#c8a858', '#b89848'][q % 2], 0, .6, '#8a9a4a', 3, bump=[('grain', 6, .4)])
            lathe([(.06, .7), (.115, .7), (.125, .66), (.12, .7 - L), (0, .68 - L)], m, 20, loc=(-.5 + q * .25, 0, 0))
        for z in (.4, .22):
            box((1.3, .3, .07), leather('#7a3a24', '#b87a5a'), .03, loc=(0, 0, z))
    elif kind == 'horn':
        m = HORN()
        p = spline([(-.85, 0, .5), (-.4, 0, .1), (.2, 0, 0), (.75, 0, .35)], 40)
        tube(p, lambda t: .09 + .24 * t ** 1.4, m, 20)
        lathe([(.24, -.06), (.35, -.05), (.37, .05), (.27, .06)], gold(), 36, loc=(.73, 0, .33), rot=(0, 1.0, 0))
        lathe([(0, .05), (.25, .05), (.25, .06), (0, .06)], dark(), 30, loc=(.74, 0, .34), rot=(0, 1.0, 0))
        lathe([(.0, -.14), (.07, -.14), (.12, .06), (0, .06)], gold(), 24, loc=(-.86, 0, .5), rot=(0, 2.2, 0))
        for t in (.35, .6):
            q = p[int(t * 39)]
            lathe([(.13 + .13 * t, -.04), (.17 + .15 * t, 0), (.13 + .13 * t, .04)], tier('steel')['t'], 30, loc=tuple(q), rot=(0, 1.45 if t < .5 else 1.35, 0))
        tube(spline([(-.6, 0, .28), (-.4, -.1, 1.0), (.3, 0, 1.05), (.45, 0, .22)], 40), .035, leather('#5a2430', '#a85a60'), 8)
    else:
        m = mat('#e8ecff', .3, .1, '#a0a8ff', 2, coat=1, emit='#a0b0ff', emit_s=.35, runes=('#ffffff', 4, 6))
        o = [(math.cos(a) * (.62 if i % 2 == 0 else .3), math.sin(a) * (.62 if i % 2 == 0 else .3)) for i, a in enumerate(np.linspace(HALF, HALF + TAU, 10, endpoint=False))]
        plate(o, .3, m, .07, 2, loc=(.3, 0, -.1))
        tube([(-1.15, 0, .28), (.1, 0, 0)], .14, gold(), 22)
        lathe([(0, -.03), (.13, -.03), (.13, .02), (0, .02)], dark(), 24, 'Y', loc=(.3, -.17, -.08))
        ring(.14, .03, gold(), 30, 8, loc=(.3, -.17, -.08))
        box((.2, .1, .07), dark(), .02, loc=(-.62, -.03, .28), rot=(0, .22, 0))
        ring(.13, .03, gold(), 26, 8, loc=(.95, 0, -.02))
        motes(shine('#fff4c0', 5), [(-.3, .6), (.75, .6), (.9, -.7), (-.2, -.5), (.2, .85)], .035)


def gloves():
    l = leather('#7a4a2c', '#b8845a')
    G.gauntlets(dict(tier('bronze'), m=l, t=mat('#d8b070', 0, .8, sheen=.5, bump=[('grain', 12, .6)]), l=l), 0, True)


def mantle():
    """a short cape of night feathers with a collar of leopard fur"""
    r = random.Random(2)
    ms = [mat(c, 0, .6, c2, 4, sheen=.5, bump=[('grain', 12, .5)]) for c, c2 in (('#2c2850', '#5a4a9a'), ('#3a3468', '#7a6ac0'), ('#4a4a8a', '#a0a0f0'))]
    for row in range(6):
        n = 9 + row * 2
        for q in range(n):
            a = math.pi * (1.08 + .84 * q / (n - 1))
            R = .42 + .1 * row
            plate(spline([(0, .05), (.11, -.12), (.08, -.36), (0, -.46), (-.08, -.36), (-.11, -.12)], 22, True), .018, ms[(q + row) % 3], .005, 1, dome=.03, loc=(R * math.cos(a), R * .62 * math.sin(a), .62 - row * .24), rot=(-.16, 0, a + HALF))
    k = Clay((-.9, -.7, .3), (.9, .7, 1.2), 70, .08)
    for q in range(16):
        a = TAU * q / 16
        k.ball((.4 * math.cos(a), .28 * math.sin(a), .72 + .05 * math.sin(a)), (.17, .15, .15))
    hair(k.mesh(mat('#eceef6', 0, .9)), '#ffffff', .1, 9000, 1, (0, 0, .02), '#8a8a9a', .012)
    lathe([(0, -.05), (.13, -.05), (.15, 0), (.1, .05), (0, .05)], gold(), 30, 'Y', loc=(0, -.44, .62))
    ball(.08, lit('#80d8ff', 4), loc=(0, -.5, .62))


# ------------------------------------------------------------------ level 200
def moonherd():
    """taming: a crook with the moon caught in it"""
    w = mat('#e8e0d0', 0, .4, '#b0a088', 3, stretch=(1, 1, .2), wear='#ffffff', bump=[('grain', 5, .4)])
    p = spline([(0, 0, -1.9), (.03, 0, -.6), (-.02, 0, .6), (-.05, 0, 1.15), (.1, 0, 1.68), (.55, 0, 1.85), (.9, 0, 1.5), (.78, 0, 1.08), (.5, 0, 1.02)], 90)
    tube(p, lambda t: .085 * (1 - .35 * t), w, 14)
    g = gold()
    for z in (-1.8, -.5, .5, 1.0):
        lathe([(.07, -.05), (.115, -.03), (.115, .03), (.07, .05)], g, 26, loc=(0, 0, z))
    ball(.27, mat('#fff8e0', 0, .5, '#d8d0b8', 3, emit='#fff0c0', emit_s=1.1, bump=[('cells', 5, .5)]), loc=(.45, 0, 1.45))
    ring(.36, .012, lit('#fff4d0', 4), 70, 6, loc=(.45, 0, 1.45), rot=(.3, .3, 0))
    for q, (x, z, s) in enumerate(((-.42, 1.15, .13), (-.62, .55, .11), (-.38, -.05, .1), (.42, .35, .12), (.55, -.3, .1))):  # the herd
        m = mat('#c0d4ff', 0, .3, emit='#90b0ff', emit_s=1.5, dirt=0)
        ball(s, m, 16, 10, loc=(x, -.05, z), scale=(1.5, .6, .9)), ball(s * .55, m, 12, 8, loc=(x - s * 1.6, -.05, z + s * .7))
        for d in (-1, 1):
            tube([(x + d * s * .8, -.05, z - s * .5), (x + d * s * 1.0, -.05, z - s * 1.7)], s * .2, m, 6)
    tube(spline([(.02, -.1, .95), (.2, -.2, .7), (.1, -.18, .35)], 14), .03, mat('#5a6ac0', 0, .6, sheen=.6), 6)
    motes(shine('#ffffff', 5), [(-.25, 1.6), (.95, .75), (-.7, -.4), (.35, .85)], .025)


def spirit(c='#70c8ff', e=None, s=.55, w='#ffffff'):
    return mat(c, 0, .75, sss=.3, sss_col=c, emit=e or c, emit_s=s * .45, fres=(e or c, 1.5), dirt=.6, spec=.2, grad=('X', .0, 1.0, tuple(x * .45 + .03 for x in srgb(c)[:3])))


def wisps(c, n=9, seed=1, x0=-.5, x1=1.2, w=.09, up=.0):
    """light coming off the back of them, the way breath does"""
    r = random.Random(seed)
    m, m2 = lit(c, 2.2), lit('#ffffff', 3)
    for q in range(n):
        z, y = r.uniform(.05, .55) + up, r.uniform(-.3, .3)
        x = r.uniform(x1 * .25, x1 * .75)
        a = r.uniform(.25, .5)
        tube(spline([(x, y, z), (x + a, y * 1.3, z + .05), (x + a * 1.9, y, z + r.uniform(.12, .4)), (x + a * 1.7, y * .8, z + r.uniform(.4, .62))], 26), lambda t: w * .36 * math.sin(math.pi * (.06 + .92 * t)), m, 7)
    for q in range(n):
        ball(r.uniform(.012, .028), m2 if q % 2 else m, 8, 6, loc=(r.uniform(x0, x1 + .5), r.uniform(-.5, .4), r.uniform(.05, 1.0) + up))


def whole_pack():
    """summoning: a bow made of two wolves, leaping away from each other"""
    H, D = 1.5, .5
    m, g = spirit('#5ab8f0', None, .8), gold()
    p = spline([(-.2, 0, H), (.05, 0, H * .82), (.46, 0, H * .4), (D, 0, 0), (.46, 0, -H * .4), (.05, 0, -H * .82), (-.2, 0, -H)], 80)
    tube(p, lambda t: .035 + .055 * math.sin(math.pi * t) ** .7, mat('#24305a', .4, .25, '#4a6ab0', 3, wear='#c0e0ff', runes=('#a0e0ff', 5, 9)), 12)
    tube([(p[0][0], 0, H), (p[-1][0], 0, -H)], .012, lit('#c0f0ff', 5), 6)
    for s in (-1, 1):
        put(lambda: beast(m, 1.0, .85, .8, .32, 'wolf', 'bush', '#ffffff', None, None, hs=1.1, es=8), (.42, -.02, s * .82) if s > 0 else (.42, -.02, -.82), (0, -HALF * .62 if s > 0 else HALF * .62, 0), .42) if s > 0 else put(lambda: beast(m, 1.0, .85, .8, .32, 'wolf', 'bush', '#ffffff', None, None, hs=1.1, es=8), (.3, -.02, -.72), (math.pi, HALF * .62, 0), .42)
        ring(.1, .026, g, 24, 8, loc=(D, 0, s * .2), rot=(HALF, 0, 0)), ball(.055, g, loc=p[0] if s > 0 else p[-1])
    tube([(D, 0, -.18), (D + .02, 0, 0), (D, 0, .18)], .1, leather('#2a2448', '#7a70b0'), 14, flat=.8)
    tube([(-.2, 0, 0), (1.05, 0, 0)], .018, lit('#ffffff', 5), 8)
    plate([(0, .24), (.1, -.04), (0, .02), (-.1, -.04)], .05, lit('#ffffff', 4), .01, 1, loc=(1.05, 0, 0), rot=(0, HALF, 0))
    motes(shine('#c0ecff', 5), [(1.0, .8), (1.15, -.7), (.95, 1.35), (.9, -1.3)], .028)


# ------------------------------------------------------------------ the beasts themselves
def horse(m, mane, eye='#201008', es=.3, L=1.02, H=1.0, star=None):
    def ex(P, S, feet):
        r = random.Random(3)
        for q in range(13):  # mane
            t = q / 12
            a = P + Vector((.1 + .05 * t, 0, .16)) + Vector((.42 * t, 0, -.5 * t))
            for s in (-1, 1):
                tube(spline([a, a + Vector((.12, s * .12, .02)), a + Vector((.2 + .06 * math.sin(q), s * .2, -.24 - .06 * (q % 3)))], 14), lambda u: .045 * (1 - .85 * u), mane, 7)
        tube(spline([P + Vector((-.06, 0, .16)), P + Vector((-.18, -.03, .1)), P + Vector((-.26, -.05, -.06))], 12), lambda u: .045 * (1 - .8 * u), mane, 7)
        for q in range(11):  # tail
            y = (q - 5) * .035
            tube(spline([(.74 * L, y * .4, H + .12), (1.05 * L, y, H + .06), (1.16 * L + .03 * (q % 3), y * 1.6, H - .4), (1.05 * L + .06 * math.sin(q), y * 1.8, H - .74)], 20), lambda u: .05 * (1 - .8 * u), mane, 7)
        if star:
            for q in range(16):
                ball(r.uniform(.014, .03), lit('#ffffff', 6), 8, 6, loc=(r.uniform(-.7, 1.2), r.choice((-.42, .42)), r.uniform(.4, 1.7)))
    beast(m, L, H, .92, .52, 'stag', 'none', eye, None, None, hs=1.42, leg=.86, es=es, claw='#2a2420', extra=ex)


def stormbird(c='#2c4a90', c2='#8ac0ff', e='#60b8ff', m=None, fm=None, flash=True):
    m = m or mat(c, 0, .45, c2, 4, emit=e, emit_s=.18, bump=[('scales', 11, .6)], sheen=.4)
    fm = fm or mat(c2, 0, .5, c, 3, emit=e, emit_s=.3, bump=[('grain', 12, .4)])
    k = Clay((-.7, -.9, -.9), (.7, .9, 1.3), 95, .1)
    k.ball((0, 0, 0), (.32, .34, .46)).path([(0, -.05, .3), (0, -.16, .56), (0, -.2, .8)], [.22, .17, .19], n=8)
    k.mesh(m)
    for s in (-1, 1):
        wing(s, None, m, 1.4, 1.1, .15, .1, feathers=fm)
        ball(.036, glow('#fff0a0', 6), loc=(s * .1, -.33, .86))
        tube([(s * .04, -.35, .95), (s * .17, -.3, .99)], .022, m, 6)
        for q in range(3):
            tube(spline([(s * .12, -.1, -.4), (s * (.14 + .05 * (q - 1)), -.26, -.6), (s * (.14 + .08 * (q - 1)), -.34, -.76)], 10), lambda t: .036 * (1 - .75 * t), mat('#e8c040', 0, .4), 7)
    tube(spline([(0, -.32, .82), (0, -.5, .82), (0, -.56, .7)], 14), lambda t: .075 * (1 - .9 * t), mat('#f0c040', .2, .3, coat=.6), 10)
    for q in range(5):
        tube(spline([(0, -.08, .95), (.06 * (q - 2), .06, 1.12), (.13 * (q - 2), .16, 1.24)], 10), lambda t: .035 * (1 - .85 * t), fm, 6)
    for q in range(7):
        plate(spline([(0, 0), (.09, -.3), (.05, -.78), (0, -.86), (-.05, -.78), (-.09, -.3)], 22, True), .02, fm if q % 2 else m, .006, 1, loc=(0, .2, -.32), rot=(.25, (q - 3) * .2, 0))
    if flash:
        for s in (-1, 1):
            z = [(s * .95, .0, 1.0), (s * 1.2, -.1, .55), (s * 1.05, -.1, .5), (s * 1.42, -.15, -.05), (s * 1.24, -.15, -.08), (s * 1.5, -.2, -.7)]
            tube(z, lambda t: .035 * (1 - .8 * t), lit('#e0f6ff', 6), 6)


def hedgehog():
    k = Clay((-1.0, -.7, -.05), (.9, .7, 1.1), 100, .07)
    k.ball((.1, 0, .42), (.5, .4, .38)).limb((-.3, 0, .36), (-.66, 0, .24), .2, .06).ball((-.34, 0, .4), (.22, .22, .22))
    k.mesh(mat('#c8a078', 0, .9, '#a07850', 4, sheen=.4))
    sp = [mat(c, 0, .5) for c in ('#5a4030', '#8a6a4a', '#e8d8b8')]
    r = random.Random(6)
    for q in range(330):
        a, b = r.uniform(0, TAU), r.uniform(-.25, 1)
        s = math.sqrt(1 - b * b)
        v = Vector((s * math.cos(a), s * math.sin(a), b))
        if v.x < -.72 or (v.x < -.35 and v.z < .1):
            continue
        d = (v + Vector((.45, 0, .1))).normalized()
        o = cone(.018, .0, r.uniform(.2, .3), sp[q % 3], 5, loc=(.12 + .5 * v.x, .4 * v.y, .44 + .38 * v.z))
        o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    ball(.05, dark(), loc=(-.72, 0, .26))
    for s in (-1, 1):
        ball(.045, mat('#100c0a', 0, .04, coat=1), loc=(-.5, s * .14, .42)), ball(.075, mat('#b88a60', 0, .9), loc=(-.3, s * .2, .56), scale=(.5, 1, 1))
        for x in (-.2, .32):
            ball(.08, mat('#b88a60', 0, .9), loc=(x, s * .22, .07), scale=(1.3, .9, .7))
    for q in range(2):  # she has collected things
        plate(spline([(0, 0), (.1, .14), (0, .3), (-.1, .14)], 18, True), .015, mat(['#d08028', '#a83a24'][q], 0, .6, sss=.3), .004, 1, loc=(.1 + q * .28, -.24 + q * .3, .84), rot=(-1.1, q * 1.3, .4))


def pets():
    S = {}
    b = lambda m, *a, **k: facing(lambda: beast(m(), *a, **k), .9)
    f = lambda fn, a=.9: facing(fn, a)
    S['wild_cats'] = P_(b(lambda: mat('#d08a3c', 0, .85, '#8a4a1c', 7, (.5, .56), stretch=(3, .6, .6), sheen=.4), .56, .42, .8, .16, 'cat', 'whip', '#80d040', '#d89a50', hs=1.05, leg=.62, es=1.4, fl=.035, fangs=False), 0)
    S['wild_badgers'] = P_(b(lambda: skin('#6a6864', '#3a3836'), .72, .36, 1.35, .06, 'bear', 'stub', '#201008', '#8a8884', hs=.95, leg=.9, es=.3, fl=.05, extra=lambda P, S_, ft: tube(spline([P + Vector((-.36, 0, -.02)), P + Vector((-.16, 0, .16)), P + Vector((.06, 0, .2))], 16), .055, mat('#f4f0e8', 0, .85), 8, flat=.5)), 0)
    S['wild_owls'] = P_(lambda: B.owl('#7a6248', '#e0ccaa', '#ffb020'), .25)
    S['wild_stags'] = P_(b(lambda: skin('#a86a3c', '#8a5028'), .95, 1.0, .85, .5, 'stag', 'stub', '#201008', '#b07a48', hs=1.1, leg=.75, es=.3, fl=.04, extra=lambda P, S_, ft: group(made(horns, 'antler', HORN(), 0, .06, .85), tuple(P + Vector((.02, 0, .1))), (0, 0, -HALF))), 0)

    def otter():
        beast(skin('#7a5238', '#5a3a26'), .92, .34, .95, .1, 'bear', 'bush', '#201008', '#8a6248', hs=.8, leg=.75, es=.3, fl=.03, extra=lambda P, S_, ft: ([tube([P + Vector((-.28, s * .05, -.08)), P + Vector((-.32, s * (.26 + .02 * q), -.02 - q * .06))], .006, mat('#fff', 0, .5), 4) for s in (-1, 1) for q in range(3)], put(pebble, (-.98, -.02, .12), (0, .2, 0), .16)))
        for q in range(3):
            ring(.5 + .3 * q, .014, mat('#a0d8f0', 0, .1, emit='#80c0e0', emit_s=.35, dirt=0), 70, 6, loc=(-.1, 0, .02), rot=(HALF, 0, 0), scale=(1.4, 1, 1))
    S['wild_otters'] = P_(f(otter), 0)

    def salamander():
        beast(mat('#e0541c', 0, .3, '#2c1410', 5, (.5, .56), coat=.8, emit='#ff4a08', emit_s=.12), 1.0, .3, .9, .02, 'lizard', 'whip', '#ffe060', None, None, hs=1.1, leg=.8, es=6, extra=lambda P, S_, ft: [flames((-.2 + .17 * q, 0, .52), .3 - .02 * abs(q - 2), .06, '#ff8a20', '#ffe080', 4, q, 4) for q in range(6)])
    S['wild_salamanders'] = P_(f(salamander), 0)
    S['wild_leopards'] = P_(b(lambda: mat('#eceef4', 0, .8, '#6a6a78', 8, (.62, .66), sheen=.5), .92, .66, .95, .2, 'cat', 'bush', '#80d0ff', '#f0f2f8', hs=1.05, leg=.95, es=2.5, fl=.055), 0)
    S['wild_bears'] = P_(b(lambda: skin('#5a3c28', '#3a2418'), 1.0, .78, 1.45, .14, 'bear', 'stub', '#201008', '#6a4a30', hs=1.25, leg=1.25, es=.3, fl=.09), 0)
    S['wild_thunderbirds'] = P_(stormbird, .2)
    S['wild_horses'] = P_(f(lambda: horse(mat('#2a2c62', .1, .35, '#5a4a9a', 2, (.45, .7), runes=('#ffffff', 5, 6), sheen=.4), mat('#c0c8ff', 0, .5, '#8a80ff', 3, emit='#a0a8ff', emit_s=.7), '#ffffff', 5, star=True)), 0)
    S['pet_hedgehog'] = P_(f(hedgehog), 0)

    def fetch():
        beast(spirit('#80d0ff', None, .6), .6, .5, .95, .16, 'hound', 'whip', '#ffffff', None, None, hs=1.35, leg=1.0, es=7, extra=lambda P, S_, ft: (tube([P + Vector((-.36, -.42, -.14)), P + Vector((-.36, .42, -.1))], .045, wood('oak'), 9), [ball(.09, mat('#80d0ff', 0, .3, emit='#80d0ff', emit_s=.6), loc=tuple(P + Vector((.0, s * .2, .0))), scale=(.6, .35, 1.6)) for s in (-1, 1)]))
        wisps('#80d0ff', 8, 3, -.3, .9, .06)
    S['pet_fetch'] = P_(f(fetch), 0)
    return S


def spirits():
    """the same twelve, made of light"""
    S = {}
    f = lambda fn, a=.9, **k: P_(facing(fn, a), 0, **k)

    def b(c, *a, w='#ffffff', s=.55, seed=1, up=0, extra=None, **k):
        def g():
            beast(spirit(c, None, s, w), *a, None, None, es=8, extra=extra, **k)
            wisps(c, 10, seed, -.5, 1.3, .08, up)
        return f(g)
    S['spirit_cat'] = b('#ffb060', .56, .42, .8, .16, 'cat', 'whip', '#ffffff', hs=1.05, leg=.62, fangs=False)
    S['spirit_badger'] = b('#a0b0c8', .72, .36, 1.35, .06, 'bear', 'stub', '#ffffff', hs=.95, leg=.9, seed=2)

    def owl():
        k = Clay((-.8, -.7, -.9), (.8, .9, 1.0), 95, .1)
        m = spirit('#b090ff', None, .5)
        k.ball((0, 0, -.1), (.42, .36, .56)).ball((0, -.06, .55), (.33, .3, .3))
        k.mesh(m)
        for s in (-1, 1):
            ball(.09, glow('#ffffff', 7), loc=(s * .135, -.32, .58), scale=(1, .5, 1)), plate([(-.05, 0), (.08, 0), (.08, .26)], .05, m, .01, 1, loc=(s * .18, -.05, .78), rot=(0, 0, 0 if s > 0 else math.pi))
            for q in range(9):
                plate(spline([(0, 0), (.1, -.25), (0, -.62), (-.1, -.25)], 20, True), .02, spirit('#c8b0ff' if q % 2 else '#9070f0', None, .5), .005, 1, dome=.03, loc=(s * (.36 + .02 * q), -.18 + q * .06, .2 - .03 * q), rot=(.12, s * (.12 + .05 * q), s * .9))
        cone(.05, 0, .16, lit('#ffffff', 3), 8, loc=(0, -.32, .5), rot=(HALF + .6, 0, 0))
        wisps('#b090ff', 9, 4, -.7, .7, .08, -.9)
    S['spirit_owl'] = P_(owl, .25)
    S['spirit_fox'] = b('#ff7a50', .74, .56, .8, .22, 'fox', 'bush', '#ffffff', hs=1.0, leg=.72, seed=5)
    S['spirit_stag'] = b('#70e0a0', .95, 1.0, .85, .5, 'stag', 'stub', '#ffffff', hs=1.1, leg=.75, seed=6, extra=lambda P, S_, ft: group(made(horns, 'antler', spirit('#b0ffd0', None, 1.0), 0, .06, .9), tuple(P + Vector((.02, 0, .1))), (0, 0, -HALF)))
    S['spirit_otter'] = b('#50d0e0', .92, .34, .95, .1, 'bear', 'bush', '#ffffff', hs=.8, leg=.75, seed=7)
    S['spirit_salamander'] = b('#ff5a20', 1.0, .3, .9, .02, 'lizard', 'whip', '#ffffff', hs=1.1, leg=.8, s=.8, w='#ffe080', seed=8, extra=lambda P, S_, ft: [flames((-.2 + .17 * q, 0, .52), .3, .06, '#ffb040', '#fff0a0', 4, q, 5) for q in range(6)])
    S['spirit_leopard'] = b('#b8e4ff', .92, .66, .95, .2, 'cat', 'whip', '#ffffff', hs=1.05, leg=.95, seed=9, fangs=False)
    S['spirit_bear'] = b('#5a90ff', 1.0, .78, 1.45, .14, 'bear', 'stub', '#ffffff', hs=1.25, leg=1.25, seed=10)
    S['spirit_thunderbird'] = P_(lambda: stormbird(m=spirit('#ffe060', None, .5), fm=spirit('#fff0a0', '#ffd040', .7)), .2)

    def drake():
        m = spirit('#ff5080', None, .5, '#ffe0f0')
        B.dragon(m, spirit('#ffb0c8', None, .7), mat('#ff80a0', 0, .4, sss=.4, sss_col='#ff80a0', emit='#ff4070', emit_s=.45, dirt=.2), '#ffffff', '#ffffff', span=1.4, headh='up')
    S['spirit_drake'] = P_(drake, .3)
    S['spirit_ninth'] = f(lambda: (horse(spirit('#d0d4ff', None, .55), mat('#ffffff', 0, .5, emit='#c0d0ff', emit_s=1.4, dirt=0), '#ffffff', 8, star=True), wisps('#c0c8ff', 14, 12, -.6, 1.5, .1)))
    return S


# ------------------------------------------------------------------ people
def npcs(person, animal, mask):
    D = {}
    at = lambda A, s=0, v=(0, -.12, .12): tuple(A['hand'][s] + Vector(v))

    def bracken(A):
        cloak(A, '#4a5a34', 1.2, .3, 3)
        group(made(horns, 'antler', HORN(), 0, .07, .5), tuple(A['top'] + Vector((0, .02, .3))), (-.1, 0, .1))
        hold(A, lambda: whistle('horn'), 1, (0, 0, 0), .24, (0, -.12, .06))
        put(lambda: beast(mat('#d08a3c', 0, .85, '#8a4a1c', 7, (.5, .56), sheen=.4), .56, .42, .8, .16, 'cat', 'whip', '#80d040', None, None, hs=1.05, leg=.62, es=1.0, fangs=False), tuple(A['sh'][0] + Vector((-.06, .02, .02))), (0, 0, .7), .42)
        put(hedgehog, at(A, 0, (0, -.1, .02)), (0, 0, .7), .24)
    D['bracken'] = P_(lambda: person('#6a5a34', None, animal('hare', '#b08a5a', 1.02, '#e0c89a'), trim='#c8b060', props=bracken), .22)

    def yarrow(A):
        cloak(A, '#3a2c5a', 1.4, .5, 5)
        hold(A, lambda: (tube(spline([(0, 0, -1.6), (.05, 0, .4), (0, 0, 1.0), (.3, 0, 1.35), (.5, 0, 1.15)], 40), .05, wood('yew'), 10), put(lambda: Q.charm('#a0e0ff', '#70d0ff', 'lantern'), (.5, 0, .72), (0, 0, 0), .34)), 1, (-.06, .06, 0), .66, (0, 0, .1))
        put(lambda: calling(True), at(A, 0, (0, -.12, .14)), (0, .1, .1), .2)
        for q, (x, y, z, c) in enumerate(((-.85, -.3, 1.95, '#80d8ff'), (.95, -.1, 2.2, '#ffb0e0'), (-.6, .2, 2.5, '#b0ffb0'), (.55, -.5, .8, '#ffe080'))):
            ball(.06, glow(c, 5), loc=(x, y, z)), tube(spline([(x, y, z), (x + .12, y + .05, z - .12), (x + .1, y + .1, z - .3)], 12), lambda t: .05 * (1 - .95 * t), mat(c, 0, 1, alpha=.4, emit=c, emit_s=1.2, dirt=0), 8)
    D['yarrow'] = P_(lambda: person('#54407a', None, animal('raven', '#e4e0ec', 1.02, '#b0a8c8'), trim='#a0e0ff', props=yarrow), .24)
    return D


# ------------------------------------------------------------------ giants
def mossback():
    """a tortoise old enough to have a village"""
    sh = mat('#5a6a3a', 0, .8, '#3a4a28', 3, bump=[('cells', 4, 1.0), ('noise', 9, .5)], wear='#b8c880', wear_r=.06)
    sk = mat('#7a7a5a', 0, .7, '#5a5a44', 4, bump=[('cells', 9, .6)], wear='#c8c8a0')
    k = Clay((-1.7, -1.5, -.05), (1.7, 1.6, 2.2), 140, .1)
    k.ball((0, .15, .72), (1.25, 1.2, .95))
    k.box((0, 0, 0), (3, 3, .5), sub=True)
    k.rough(.03, 3, 4)
    k.mesh(sh)
    for q in range(16):  # rim
        a = TAU * q / 16
        ball(.2, sh, 14, 8, loc=(1.22 * math.cos(a), .15 + 1.16 * math.sin(a), .56), scale=(1, 1, .6))
    h = Clay((-.8, -2.0, .1), (.8, -.6, 1.5), 100, .1)
    h.limb((0, -.85, .62), (0, -1.3, .84), .3, .25).ball((0, -1.45, .9), (.32, .32, .27)).limb((0, -1.5, .84), (0, -1.78, .76), .2, .14)
    h.mesh(sk)
    for s in (-1, 1):
        ball(.075, mat('#f0c050', 0, .05, coat=1, emit='#ffb030', emit_s=1.2), loc=(s * .24, -1.62, 1.0)), ball(.035, dark(), loc=(s * .27, -1.685, 1.0), scale=(.6, .6, 1.3))
        tube([(s * .12, -1.7, 1.12), (s * .34, -1.56, 1.1)], .045, sk, 8)
        for q in range(5):
            tube(spline([(s * .05 * q, -1.7, .68), (s * .07 * q, -1.74, .5), (s * .06 * q, -1.7, .32 + .04 * q)], 8), lambda t: .04 * (1 - .8 * t), mat('#7a9a4a', 0, .8), 6)
        for x, y in ((.9, -.75), (.95, .95)):
            lathe([(0, 0), (.36, 0), (.34, .16), (.28, .5), (.3, .7), (0, .7)], sk, 22, loc=(s * x, y, 0), smooth=60)
            for q in range(3):
                ball(.09, mat('#d8d0b0', 0, .5), loc=(s * (x + (q - 1) * .18), y - .32, .06), scale=(1, .8, .8))
    tube(spline([(-.2, -1.88, .78), (0, -1.93, .73), (.2, -1.88, .78)], 10), .02, dark(), 6)
    r = random.Random(7)
    gr = [mat(c, 0, .85, c2, 5, bump=[('noise', 12, .8)], sheen=.3) for c, c2 in (('#5a8a34', '#3a6a24'), ('#7a9a3c', '#4a7a2c'), ('#3a6a3a', '#285028'))]
    for q in range(34):  # a wood
        a, d = r.uniform(0, TAU), r.uniform(.25, .98)
        x, y = 1.05 * d * math.cos(a), .15 + 1.0 * d * math.sin(a)
        if y < -.35 and abs(x) < .55:
            continue
        z = .7 + .92 * math.sqrt(max(0, 1 - (x / 1.27) ** 2 - ((y - .15) / 1.22) ** 2))
        s = r.uniform(.7, 1.2)
        tube([(x, y, z - .05), (x, y, z + .2 * s)], .03, wood('oak'), 6)
        if q % 3:
            for c_ in range(3):
                cone(.17 * s * (1 - .22 * c_), 0, .24 * s, gr[q % 3], 9, loc=(x, y, z + .12 * s + c_ * .13 * s))
        else:
            ball(.18 * s, gr[q % 3], 14, 10, loc=(x, y, z + .32 * s), scale=(1, 1, .9))
    wl, rf = mat('#e8dcc0', 0, .8, wear='#fff'), mat('#b0482c', 0, .7, '#7a2c1c', 6, bump=[('grain', 8, .6)])
    for x, y, a in ((-.3, -.66, .2), (.12, -.72, -.1), (.42, -.5, -.5), (-.05, -.35, .3)):  # and who lives there
        z = .74 + .92 * math.sqrt(max(0, 1 - (x / 1.27) ** 2 - ((y - .15) / 1.22) ** 2))
        group([box((.22, .2, .2), wl, .015, loc=(0, 0, .06)), plate([(-.15, 0), (.15, 0), (0, .15)], .26, rf, .01, 1, loc=(0, 0, .16)), box((.06, .02, .07), lit('#ffd060', 6), .004, loc=(-.04, -.105, .07)), box((.05, .02, .1), wood('oak'), .004, loc=(.055, -.105, .02)), tube([(.06, .05, .2), (.06, .05, .36)], .022, mat('#6a5a50', 0, .8), 6)], loc=(x, y, z), rot=(0, 0, a))
        for c_ in range(3):
            ball(.035 + .015 * c_, mat('#e0dcd8', 0, 1, alpha=.45, dirt=0), 10, 8, loc=(x + .06 + .04 * c_, y + .05, z + .42 + .09 * c_))


def toll():
    """a giant with a bell for a body"""
    st = mat('#7a7468', 0, .85, '#5a564c', 3, bump=[('noise', 5, .8), ('cells', 6, .5)], wear='#c8c0a8', wear_r=.05)
    br = mat('#c08a34', 1, .28, '#6a7a5a', 3, (.55, .75), wear='#fff0b0', bump=[('noise', 7, .2)], runes=('#ffd060', 3, 4))
    lathe(spline([(1.02, .62), (.9, .72), (.74, 1.0), (.62, 1.5), (.5, 1.86), (.24, 2.02), (0, 2.04)], 50), br, 70, smooth=70)
    lathe([(1.02, .62), (.98, .6), (.7, .98), (0, 1.0)], dark(), 60, smooth=60)
    for z, R in ((.7, .97), (1.02, .74), (1.6, .6)):
        ring(R, .035, gold(), 90, 8, loc=(0, 0, z))
    tube([(0, 0, 1.0), (.1, -.1, .46)], .06, tier('steel')['m'], 10), ball(.19, tier('steel')['m'], loc=(.12, -.12, .36))
    for q in range(12):
        a = TAU * q / 12
        ball(.045, gold(), 12, 8, loc=(.93 * math.cos(a), .93 * math.sin(a), .8))
    r = random.Random(3)
    for s in (-1, 1):
        P = [Vector((s * .62, 0, 1.78)), Vector((s * 1.18, -.1, 1.42)), Vector((s * 1.32, -.42, .82)), Vector((s * 1.28, -.6, .42))]
        for i in range(3):
            for q in range(3):
                p = P[i].lerp(P[i + 1], (q + .5) / 3)
                rock(.27 + .05 * i, st, seed=q + i * 3 + (9 if s > 0 else 0), detail=2, loc=tuple(p), rot=(q, i, q * 2))
        for q in range(4):
            rock(.13, st, seed=20 + q, detail=2, loc=tuple(P[3] + Vector((s * (q - 1.5) * .13, -.12, -.18))), rot=(q, q, 0))
        rock(.34, st, seed=31, detail=2, loc=(s * .72, .05, 1.86), rot=(.4, s, 0))
        for q in range(3):
            rock(.3, st, seed=40 + q, detail=2, loc=(s * (.5 + .03 * q), .12, .52 - .2 * q), rot=(q, s * q, 0))
        rock(.34, st, seed=50, detail=2, loc=(s * .56, -.1, .12), flat=(1, 1.3, .6))
    # a belfry for a head
    for x in (-1, 1):
        for y in (-1, 1):
            box((.11, .11, .5), st, .03, loc=(x * .24, y * .22 - .05, 2.3))
    box((.66, .62, .12), st, .04, loc=(0, -.05, 2.08)), box((.68, .64, .1), st, .04, loc=(0, -.05, 2.58))
    lathe([(0, .62), (.44, .02), (.46, -.02), (0, -.02)], mat('#4a5a6a', .2, .5, '#3a4a58', 5, bump=[('scales', 9, .7)]), 4, loc=(0, -.05, 2.62), rot=(0, 0, math.pi / 4), smooth=20)
    for s in (-1, 1):
        ball(.075, glow('#ffd060', 8), loc=(s * .12, -.2, 2.36))
    ball(.04, gold(), loc=(0, -.05, 3.27)), tube([(0, -.05, 3.2), (0, -.05, 3.5)], .018, gold(), 6)
    for q in range(9):  # ivy
        x = r.uniform(-.7, .7)
        tube(spline([(x, -.72, 1.4 + r.uniform(0, .5)), (x + .1, -.86, 1.1), (x + r.uniform(-.1, .1), -1.0, .75)], 14), .02, mat('#4a6a34', 0, .7), 5)
    for q in range(4):  # the note
        ring(1.25 + .17 * q, .012, lit('#ffe0a0', 2.4), 90, 6, loc=(0, .1, 1.2), rot=(.1, 0, 0))
    point((0, -1.6, 2.2), 14, '#ffd070')


def squall():
    m = mat('#3a5080', .1, .28, '#22304e', 3, coat=.8, bump=[('scales', 9, .6)], runes=('#a0e0ff', 3, 8))
    serpent(m, mat('#b0c8e8', 0, .4, '#8098c0', 4), None, '#fff0a0', False)
    H = Vector((0, -.42, 2.15))
    fn = mat('#80b0e8', 0, .4, '#4a70b8', 3, sss=.4, sss_col='#80c0ff', emit='#4080e0', emit_s=.25)
    for s in (-1, 1):
        for q in range(5):
            plate(spline([(0, 0), (s * .24, .1), (s * (.62 - .07 * q), .3 - .14 * q), (s * .22, -.05)], 22, True)[::s], .03, fn, .008, 1, loc=(s * .12, -.28 + .05 * q, 2.16 - .05 * q), rot=(.1, 0, s * .3))
        tube(spline([H + Vector((s * .08, 0, .08)), H + Vector((s * .22, .25, .34)), H + Vector((s * .16, .5, .62))], 20), lambda t: .05 * (1 - .92 * t), mat('#e8e0c8', 0, .3), 9)
        tube(spline([H + Vector((s * .06, -.28, -.03)), H + Vector((s * .4, -.4, -.12)), H + Vector((s * .62, -.3, -.42))], 22), lambda t: .024 * (1 - .8 * t), fn, 6)
    r = random.Random(9)
    cl = [mat(c, 0, 1, sss=.3, sss_col='#a0b0d0', dirt=.6) for c in ('#5a6680', '#7a86a0', '#48526a')]
    for q in range(70):
        a = r.uniform(0, TAU)
        d = r.uniform(.5, 1.55)
        ball(r.uniform(.14, .34), cl[q % 3], 16, 10, loc=(d * math.cos(a), .9 * d * math.sin(a) + .1, r.uniform(-.08, .16)), scale=(1.2, 1, .7))
    for q in range(26):
        a = r.uniform(-.2, math.pi + .2)
        ball(r.uniform(.14, .3), cl[q % 3], 16, 10, loc=(1.55 * math.cos(a), .85, 1.5 + .95 * math.sin(a)), scale=(1.3, .8, .75))
    e = lit('#f0faff', 7)
    for x, z, s in ((-1.3, 1.9, 1), (1.25, 2.1, -1), (1.0, 1.0, 1), (-.95, .95, -1)):
        tube([(x, .1, z), (x + s * .16, .02, z - .3), (x + s * .02, .0, z - .33), (x + s * .24, -.08, z - .72), (x + s * .12, -.1, z - .75), (x + s * .3, -.15, z - 1.05)], lambda t: .035 * (1 - .8 * t), e, 6)
    for q in range(60):
        x, z = r.uniform(-1.6, 1.6), r.uniform(.2, 2.6)
        tube([(x, -.7, z), (x - .04, -.7, z - .16)], .005, mat('#c0dcff', 0, .2, alpha=.6, emit='#a0c8ff', emit_s=.5, dirt=0), 4)
    point((0, -1.6, 2.2), 22, '#c0e4ff')


def gloam():
    """a moth the size of an evening"""
    k = Clay((-.6, -.7, -1.1), (.6, .7, 1.0), 95, .08)
    k.limb((0, 0, .15), (0, .08, -.8), .27, .1).ball((0, -.08, .42), (.25, .24, .23)).ball((0, .02, .1), (.32, .28, .3))
    hair(k.mesh(mat('#4a3a5a', 0, .9)), '#9a80b0', .13, 12000, 1, (0, .02, -.05), '#3a2a4a', .012)
    mw = mat('#3a2a58', 0, .6, '#8a5a88', 1.6, (.42, .62), sheen=.7, bump=[('grain', 10, .5)], emit='#6a3a90', emit_s=.12)
    ed = mat('#d8a070', 0, .6, '#8a5a6a', 5, sheen=.5, emit='#e09060', emit_s=.18)
    for s in (-1, 1):
        up = [(0, .05), (.4, .75), (1.1, 1.35), (1.75, 1.3), (1.62, .72), (1.3, .3), (.6, -.05)]
        dn = [(0, 0), (.6, .05), (1.2, -.2), (1.3, -.8), (.95, -1.25), (.62, -1.0), (.2, -.5)]
        for o, y in ((up, .1), (dn, .16)):
            oo = [(s * x, z) for x, z in spline(o, 50, True)]
            big = [(s * (x * 1.045 + .0), z * 1.045 + (.0)) for x, z in spline(o, 50, True)]
            plate(big[::s], .02, ed, .006, 1, dome=.1, loc=(s * .08, y + .03, .1)), plate(oo[::s], .025, mw, .008, 1, dome=.12, loc=(s * .08, y, .1))
        for (x, z, R) in ((1.12, .92, .27), (.86, -.55, .2)):  # it is looking at you with its wings
            for rr, c, y in ((R * 1.3, dark(), 0), (R, mat('#e8b060', 0, .4, emit='#ffb040', emit_s=1.2), -.02), (R * .62, dark(), -.035), (R * .2, glow('#ffffff', 5), -.05)):
                lathe([(0, -.012), (rr, -.012), (rr, .012), (0, .012)], c, 40, 'Y', loc=(s * x, -.06 + y, z + .1))
        ball(.105, mat('#ffc850', 0, .04, coat=1, emit='#ffa020', emit_s=1.6), loc=(s * .13, -.29, .47))
        for q in range(12):
            b = Vector((s * (.08 + .055 * q), -.16, .62 + .075 * q - .0025 * q * q))
            for d in (-1, 1):
                tube([b, b + Vector((s * .05 + d * .07, -.02, .05 - d * .06))], .012, mat('#d8b890', 0, .7), 5)
        tube(spline([(s * .06, -.14, .6), (s * .4, -.18, 1.08), (s * .78, -.16, 1.34)], 20), .02, mat('#d8b890', 0, .7), 6)
        for q in range(3):
            tube(spline([(s * .18, -.16, .05 - q * .16), (s * .46, -.4, -.05 - q * .2), (s * .4, -.5, -.42 - q * .2)], 16), lambda t: .036 * (1 - .8 * t), mat('#2c2038', 0, .5), 7)
    r = random.Random(8)
    for q in range(60):
        ball(r.uniform(.008, .026), lit(['#ffc070', '#ff90b0', '#b090ff'][q % 3], 4), 8, 6, loc=(r.uniform(-1.7, 1.7), r.uniform(-.7, .2), r.uniform(-1.4, 1.5)))
    for q in range(5):  # lamps it has eaten
        ball(.05, lit('#ffd880', 7), loc=(0, -.22 + .02 * q, -.12 - .14 * q))
    point((0, -1.4, .4), 12, '#ffc080')


def titans():
    return {'mossback': P_(mossback, .32, .12), 'toll': P_(toll, .2, .03), 'squall': P_(squall, .15, .06), 'gloam': P_(gloam, .12, .02)}


def icons(I, A):
    I('soft_tuft', tuft, rot=(0, .2, 0), pad=1.42)
    I('night_plume', plume, rot=(0, .5, 0))
    I('shed_antler', antler, rot=(0, .5, 0))
    I('otter_pebble', pebble, tilt=.35)
    I('warm_scale', warmscale)
    I('snow_whisker', whisker)
    I('blunt_claw', bluntclaw, rot=(0, 0, .2))
    I('storm_quill', stormquill, rot=(0, .5, 0))
    I('star_mane', starmane, rot=(0, .35, 0))
    I('calling_stone', calling, rot=(0, 0, .3), tilt=.1)
    I('singing_stone', lambda: calling(True), rot=(0, 0, .3), tilt=.1)
    I('reed_whistle', lambda: whistle('reed'), rot=(0, .3, .3), tilt=.15)
    I('horn_whistle', lambda: whistle('horn'), rot=(0, 0, .25), tilt=.15)
    I('star_whistle', lambda: whistle('star'), rot=(0, .15, .2), tilt=.12)
    I('tamers_gloves', gloves, tilt=.1)
    I('callers_mantle', mantle, rot=(0, 0, .2), tilt=.12)
    I('moonherd', moonherd, rot=(0, math.radians(24), 0))
    I('whole_pack', whole_pack, rot=(0, math.radians(-14), 0))
