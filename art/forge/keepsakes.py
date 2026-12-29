"""Keepsakes from voyages, keepsakes from the twelve festivals, and everything on the fairground's stalls."""
from .core import *
from . import gear as G
from . import goods as Q
from . import beasts as B
from . import wares as V
from . import zoo as Z
from .gear import tier, leather, wood, HALF
from .legends import curl, shine, gold, dark
from .arms import lit, glassy, cogwheel

star = lambda r, k=.45, n=5: [(math.cos(a) * (r if i % 2 == 0 else r * k), math.sin(a) * (r if i % 2 == 0 else r * k)) for i, a in enumerate(np.linspace(HALF, HALF + TAU, n * 2, endpoint=False))]
disc = lambda r, n=40, k=1.0: [(r * math.cos(a), r * k * math.sin(a)) for a in np.linspace(0, TAU, n, endpoint=False)]
paper = lambda c='#ece0c0': mat(c, 0, .85, tuple(x * .8 for x in srgb(c)[:3]), 3, bump=[('noise', 7, .3)])


def scales():
    g = gold()
    tube([(0, 0, -1.0), (0, 0, .9)], .06, g, 12), lathe([(0, -.1), (.5, -.1), (.4, 0), (.12, .08), (0, .1)], g, 40, loc=(0, 0, -1.0)), ball(.11, g, loc=(0, 0, .98))
    tube(spline([(-.95, 0, .52), (0, 0, .78), (.95, 0, .84)], 20), .05, g, 10)
    for x, z in ((-.95, .5), (.95, .82)):
        for s in (-1, 0, 1):
            tube([(x, 0, z), (x + s * .32, .2 * abs(s) - .1, z - .78)], .012, g, 4)
        lathe([(0, -.1), (.2, -.08), (.38, .02), (.36, .04), (.18, -.04), (0, -.06)], g, 36, loc=(x, 0, z - .78))
    for q in range(5):
        lathe([(0, -.03), (.12, -.03), (.12, .03), (0, .03)], mat('#f0b830', 1, .2, wear='#fff4c0'), 20, loc=(-.95 + .06 * math.sin(q * 3), 0, -.28 + q * .06))
    ball(.06, dark(), loc=(.95, 0, .06))


def match():
    tube([(.35, 0, -1.0), (-.12, 0, .35)], .07, wood('pine'), 6), ball(.12, dark(), loc=(-.14, 0, .4), scale=(1, 1, 1.3))
    for h, w, c, e in ((1.0, .3, '#ff8a20', 3), (.7, .19, '#ffc850', 5), (.36, .1, '#ffffff', 8)):
        lathe(spline([(0, 0), (w, h * .28), (w * .55, h * .62), (0, h)], 24), lit(c, e), 24, loc=(-.16, 0, .3), smooth=60)


def hook():
    m = mat('#4a4a52', 1, .35, wear='#d8d8e8', bump=[('noise', 8, .3)])
    box((.9, .16, .6), wood('oak'), .05, loc=(0, .1, .7)), [ball(.05, m, loc=(x, 0, .7)) for x in (-.33, .33)]
    tube(spline([(0, 0, .55), (0, -.05, .0), (0, -.1, -.5), (.3, -.1, -.85), (.62, -.1, -.5), (.6, -.1, -.3)], 40), lambda t: .1 * (1 - .6 * max(0, t - .7) / .3), m, 12)
    plate([(-.3, -.09), (.3, -.09), (.3, .09), (-.3, .09)], .03, gold(), .01, 1, loc=(0, -.0, .82))


def whalesong():
    put_shell = mat('#d8c8b0', 0, .4, '#8aa0b0', 3, coat=.6, bump=[('noise', 6, .3)])
    tube([(.62 * math.exp(-.14 * a) * math.cos(a), .2 - .06 * a, .62 * math.exp(-.14 * a) * math.sin(a)) for a in np.linspace(0, 14, 90)], lambda t: .34 * (1 - t) ** 1.1 + .02, put_shell, 16)
    for q in range(4):
        ring(.5 + .24 * q, .02, lit('#80c8ff', 3 - .5 * q), 50, 6, loc=(.62, -.1, -.1), rot=(0, 0, .9), scale=(1, 1, .8))


def reflection():
    ring(.72, .1, mat('#d8e0f0', 1, .15, wear='#fff'), 70, 12, scale=(1, 1, 1.25), loc=(0, 0, .2))
    plate(disc(.68, 50, 1.25), .04, mat('#a8b8f0', .95, .03, '#d0a8e0', .7, dirt=0), .01, 1, loc=(0, .02, .2))
    k = Clay((-.6, -.3, -.7), (.6, .3, .9), 70, .07)
    k.ball((.1, 0, .5), (.2, .1, .24)).limb((.1, 0, .2), (.1, 0, -.6), .28, .36)
    k.mesh(mat('#e8ecff', .2, .2, emit='#a0b0ff', emit_s=.7, alpha=.75, dirt=0))
    tube([(0, 0, -.72), (0, 0, -1.3)], .08, mat('#d8e0f0', 1, .15), 12)


def order():
    for q, (x, z, s) in enumerate(((0, 0, 1),)):
        k = Clay((-1.1, -.6, -.8), (1.1, .6, .8), 80, .1)
        k.box((0, 0, 0), (.8, .3, .52), .14).rough(.03, 5, 2)
        k.mesh(mat('#c0e8ff', 0, .05, trans=.6, coat=1, emit='#70c0ff', emit_s=.3, bump=[('noise', 7, .3)]))
    plate([(-.56, -.3), (.56, -.3), (.56, .32), (-.56, .3)], .03, paper(), .01, 1, loc=(0, -.12, 0), rot=(0, .1, 0))
    for q in range(4):
        tube([(-.4, -.34, .2 - q * .13), (.4 - .2 * (q == 3), -.34, .22 - q * .13)], .016, dark(), 4)
    for q in range(6):
        cone(.06, 0, .3 + .1 * (q % 3), mat('#d0f0ff', 0, .05, trans=.5, coat=1), 6, loc=(-.6 + q * .24, -.1, -.52), rot=(math.pi, 0, 0))


def story():
    m = [mat(c, 0, .9, bump=[('noise', 9, .1)]) for c in ('#f8f4e8', '#f0c8b0', '#b0d0d8', '#f0dca0')]
    plate([(-.95, -.05), (0, -.18), (.95, -.05), (.95, .05), (0, -.06), (-.95, .05)], 1.1, mat('#8a3a44', 0, .7), .02, 1, loc=(0, 0, -.6))
    for s in (-1, 1):
        plate([(0, 0), (s * .9, .1), (s * .9, .16), (0, .06)][::s], 1.0, m[0], .01, 1, loc=(0, 0, -.62))
    for q, (x, y, h) in enumerate(((-.45, .1, 1.0), (.4, .15, 1.2), (0, .3, 1.5), (-.15, -.25, .6), (.55, -.2, .55))):
        obj([(x - .3, y, -.45), (x + .3, y, -.45), (x, y - .26, -.45), (x, y + .26, -.45), (x, y, -.45 + h)], [(0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4)], m[q % 4], 1)
    obj([(-.5, -.1, 1.1), (.05, -.16, 1.0), (.05, -.04, 1.0), (.1, -.5, 1.35), (.1, .4, 1.35), (.45, -.1, .95)], [(0, 1, 2), (1, 3, 5), (2, 5, 4), (1, 5, 2)], m[0], 1)


def sign():
    wd = mat('#c8a878', 0, .85, '#9a7a50', 3, stretch=(.2, 1, 1), bump=[('grain', 4, .7, (.1, 1, 1))])
    plate([(-1.0, -.5), (1.0, -.46), (1.02, .5), (-.98, .46)], .12, wd, .04, 1)
    for q, (z, n) in enumerate(((.22, 4), (-.16, 6))):  # THAT / WILL DO, near enough
        for k in range(n):
            x = (k - (n - 1) / 2) * .26
            tube([(x - .06, -.08, z - .11), (x - .02, -.08, z + .13), (x + .07, -.08, z - .1)] if k % 2 else [(x - .07, -.08, z + .12), (x + .07, -.08, z + .12), (x, -.08, z + .12), (x, -.08, z - .12)], .026, mat('#3a1c14', 0, .8), 6)
    for s in (-1, 1):
        tube(spline([(s * .7, -.02, .48), (s * .4, 0, .9), (0, 0, 1.1)], 14), .03, mat('#d8c090', 0, .8), 6)
        for z in (-.36, .36):
            ball(.045, tier('iron')['m'], loc=(s * .88, -.08, z))
    ball(.08, tier('iron')['m'], loc=(0, 0, 1.12))


def supper():
    ch = mat('#f4f0e8', 0, .12, coat=1, sss=.1)
    lathe([(0, -.08), (.6, -.08), (1.0, .06), (1.0, .1), (.6, 0), (0, 0)], ch, 60, smooth=60), ring(.84, .015, mat('#2f5fb0', 0, .3), 60, 6, loc=(0, 0, .055), rot=(HALF, 0, 0))
    k = Clay((-1, -1, -.1), (1, 1, .8), 80, .06)
    k.ball((-.2, .1, .18), (.42, .32, .24)).ball((.3, .2, .12), (.2, .2, .18)).ball((.42, -.1, .1), (.18, .18, .15))
    k.mesh(mat('#c87a38', 0, .4, '#8a4a20', 5, coat=.5, bump=[('noise', 9, .4)]))
    for q in range(7):
        ball(.075, mat('#5a9a3a', 0, .3, coat=.5), loc=(-.1 + .1 * q - .02 * q * q, -.42 + .03 * (q % 2), .1))
    for q in range(3):
        tube([(.45 - .16 * q, -.25, .06), (.62 - .16 * q, -.52, .05)], lambda t: .06 * (1 - .5 * t), mat('#f08030', 0, .4), 8)
    plate([(-.42, -.2), (.42, -.2), (.42, .2), (-.42, .2)], .015, paper('#fffaf0'), .003, 1, loc=(.5, -.86, -.06), rot=(-HALF + .15, 0, .2))
    for q in range(4):
        tube([(.2 * q - .4 + .06 * math.sin(t * 5 + q), 0, .4 + t * .9) for t in np.linspace(0, 1, 18)], lambda t: .05 * math.sin(math.pi * t) + .003, mat('#ffffff', 0, 1, alpha=.35, dirt=0, emit='#ffffff', emit_s=.3), 6)


def gullfeather():
    Q.feather('#f8f8fa', '#c0c8d4', 1)


# ------------------------------------------------------------------ the almanac
def coal():
    rock(.62, mat('#1c1a20', 0, .25, '#34303a', 3, coat=.6, bump=[('plates', 3, .8)]), 5, 4, .3, flat=(1.1, .9, .8), loc=(0, 0, -.1))
    tube(spline([(-.66, -.05, -.1), (0, -.64, -.02), (.66, -.05, -.1)], 24), .07, mat('#c8202c', 0, .5, sheen=.6), 8, flat=.35)
    for s in (-1, 1):
        plate(spline([(0, 0), (s * .22, .24), (s * .46, .14), (s * .3, -.08)], 24, True)[::s], .06, mat('#c8202c', 0, .5, sheen=.6), .02, 1, loc=(0, -.68, .02))
    tube([(0, 0, .3), (.03, 0, .62)], .03, mat('#4a8a3a', 0, .7), 6), [plate(spline([(0, 0), (.12, .14), (0, .36), (-.12, .14)], 16, True), .03, mat('#3a7a34', 0, .5, coat=.4), .008, 1, loc=(.03, -.05, .5), rot=(-.3, a, 0)) for a in (-1.0, 1.0)], ball(.07, mat('#e02a30', 0, .2, coat=1), loc=(.03, -.12, .56))


def letter():
    m = paper('#f4e4d0')
    plate([(-.95, -.6), (.95, -.6), (.95, .6), (-.95, .6)], .06, m, .02, 1), plate([(-.95, .6), (0, -.12), (.95, .6)][::-1], .05, paper('#f8ecd8'), .01, 1, loc=(0, -.05, 0))
    h = spline([(0, -.24), (-.26, .02), (-.22, .2), (-.07, .23), (0, .12), (.07, .23), (.22, .2), (.26, .02)], 40, True)
    plate(h, .1, mat('#c02034', 0, .25, coat=.8), .035, 2, loc=(0, -.12, -.06))
    ring(.0001, .0001, m, 6, 4)


def bell_small():
    lathe(spline([(.52, -.6), (.46, -.45), (.38, .1), (.24, .42), (0, .5)], 30), gold(), 40, smooth=60), ball(.12, dark(), loc=(0, 0, -.62)), ring(.13, .04, gold(), 24, 8, loc=(0, 0, .62)), ring(.5, .04, gold(), 50, 8, loc=(0, 0, -.52), rot=(HALF, 0, 0))
    b = mat('#5a8ac8', 0, .6, sheen=.6)
    for s in (-1, 1):
        plate(spline([(0, 0), (s * .3, .24), (s * .62, .14), (s * .4, -.1)], 24, True)[::s], .06, b, .02, 1, loc=(0, -.1, .74)), plate([(-.08, 0), (.08, 0), (.1, -.62), (0, -.5), (-.1, -.62)], .04, b, .01, 1, loc=(s * .12, -.16, .72), rot=(0, -s * .4, 0))
    ball(.1, b, loc=(0, -.16, .74))


def spoon():
    m = wood('maple')
    tube(spline([(.0, 0, -1.2), (.05, 0, -.3), (-.02, 0, .25)], 24), lambda t: .1 - .02 * t, m, 12)
    k = Clay((-.7, -.4, .1), (.8, .4, 1.4), 80, .05)
    k.ball((-.1, 0, .68), (.42, .16, .5)).ball((-.1, -.16, .7), (.32, .16, .4), sub=True)
    k.mesh(m)
    for s in (0, 1, 2):
        ring(.115, .03, [mat('#c8202c', 0, .5), gold(), mat('#2f5fb0', 0, .5)][s], 24, 8, loc=(.02, 0, -.9 + s * .12), rot=(HALF, 0, 0))
    ball(.05, dark(), loc=(-.22, -.0, .78)), ball(.05, dark(), loc=(.02, -.0, .78)), tube(spline([(-.28, -.02, .58), (-.1, -.03, .5), (.08, -.02, .58)], 12), .025, dark(), 6)


def maycrown():
    tube([(.8 * math.cos(a), .8 * math.sin(a), .06 * math.sin(a * 5)) for a in np.linspace(0, TAU, 60)], .07, mat('#6a5030', 0, .8, bump=[('grain', 5, .6)]), 8)
    r = random.Random(4)
    for q in range(54):
        a = TAU * q / 54
        plate(spline([(0, 0), (.09, .13), (0, .34), (-.09, .13)], 14, True), .015, mat(['#6aa83c', '#8ac04a', '#4a8a34'][q % 3], 0, .5, sss=.25), .004, 1, loc=(.8 * math.cos(a), .8 * math.sin(a), .05), rot=(r.uniform(-1.2, 1.2), r.uniform(-.9, .9), a))
    for q in range(9):
        a = TAU * q / 9 + .2
        c = ['#fff4f8', '#f8a0b8', '#ffe070'][q % 3]
        B.put(lambda c=c: Q.flower((0, 0, 0), c, .9), (.86 * math.cos(a), .86 * math.sin(a), .16), (.9 * math.sin(a), 0, a + HALF), .2)


def jar(what):
    P = [(0, -.85), (.55, -.85), (.66, -.72), (.66, .3), (.46, .5), (.46, .66), (.52, .68)]
    lathe(P, mat('#f0f8ff', 0, .02, trans=1.0, ior=1.12, dirt=0, spec=.8), 48, smooth=50, caps=False)
    lathe([(0, .94), (.5, .92), (.54, .86), (.54, .68), (0, .68)], mat('#b87a3c', 1, .3, wear='#ffe0b0'), 44)
    if what == 'day':
        ball(.33, lit('#ffd060', 6), loc=(0, 0, -.2))
        for q in range(12):
            a = TAU * q / 12
            cone(.05, 0, .2 if q % 2 else .3, lit('#ffe090', 5), 6, loc=(.38 * math.cos(a), 0, -.2 + .38 * math.sin(a)), rot=(0, HALF - a, 0))
        lathe([(0, -.8), (.6, -.8), (.6, -.62), (0, -.58)], mat('#5aa03c', 0, .9), 30)
    else:
        plate(star(.42), .16, lit('#ffe8a0', 5), .05, 2, loc=(0, 0, -.15), rot=(0, .2, 0))
        r = random.Random(3)
        for q in range(16):
            ball(.02, lit('#ffffff', 8), 6, 5, loc=(r.uniform(-.45, .45), r.uniform(-.4, 0), r.uniform(-.7, .3)))
    pl = area((0, 3.2, .4), (0, 0, -.2), 2.2, 90)
    pl.visible_glossy = False


def thimble():
    lathe(spline([(.5, -.6), (.47, -.45), (.4, .3), (.28, .52), (0, .58)], 30), gold(), 44, smooth=60, caps=False), ring(.5, .06, gold(), 50, 10, loc=(0, 0, -.58), rot=(HALF, 0, 0))
    for r_ in range(6):
        for q in range(16):
            a = TAU * (q + .5 * (r_ % 2)) / 16
            z = -.3 + r_ * .13
            R_ = .46 - .012 * r_
            ball(.035, mat('#8a5a18', .8, .4), 8, 6, loc=(R_ * math.cos(a), R_ * math.sin(a), z))
    B.put(lambda: Z.pets()['pet_bee']['fn'](), (.1, -.1, .95), (0, 0, .5), .42)


def sheaf():
    r = random.Random(2)
    st, ea = mat('#d8b050', 0, .8), mat('#e8c060', 0, .7, '#b88830', 5)
    for q in range(46):
        a, d = r.uniform(0, TAU), math.sqrt(r.random())
        x, y = d * math.cos(a), d * math.sin(a)
        tube(spline([(x * .42, y * .3, -1.0), (x * .16, y * .14, -.12), (x * .62, y * .42, .85 + .15 * (1 - d))], 14), .022, st, 5)
        for k in range(6):
            ball(.048, ea, 8, 6, loc=(x * (.62 + .035 * k) + (.035 if k % 2 else -.035), y * (.42 + .03 * k), .82 + .15 * (1 - d) + k * .07), scale=(.8, .8, 1.5))
    ring(.2, .07, mat('#c84a34', 0, .6, sheen=.5), 40, 8, loc=(0, 0, -.12), rot=(HALF, 0, 0))
    for s in (-1, 1):
        plate(spline([(0, 0), (s * .2, .2), (s * .42, .1), (s * .28, -.08)], 24, True)[::s], .05, mat('#c84a34', 0, .6, sheen=.5), .015, 1, loc=(0, -.26, -.1))


def turnip():
    k = Clay((-1, -1, -1.2), (1, 1, 1), 110, .06)
    k.ball((0, 0, 0), (.72, .72, .62)).limb((0, 0, -.5), (.06, 0, -1.05), .2, .02)
    k.d = k.d + .02 * np.cos(np.arctan2(k.Y, k.X) * 9)
    for s in (-1, 1):
        k.box((s * .26, -.7, .14), (.12, .4, .1), .02, sub=True, k=.02)
    for q in range(5):
        k.box((-.32 + q * .16, -.7, -.2 + .05 * abs(q - 2)), (.055, .4, .06 + .05 * (q % 2)), .01, sub=True, k=.01)
    k.mesh(mat('#e8dcc8', 0, .6, '#a05a90', 1.1, (.5, .6), stretch=(.2, .2, 1), bump=[('noise', 7, .3)], coat=.3))
    ball(.5, lit('#ff9a30', 2.4), loc=(0, .02, .0), scale=(1, 1, .8)), point((0, -.9, 0), 4, '#ffa040')
    for q in range(5):
        curl([(0, 0, .56), ((q - 2) * .14, 0, .86), ((q - 2) * .3, 0, 1.05)], .06, mat('#5a8a34', 0, .6), flat=.5)


def stub():
    V.candle()


def sock():
    r_, w = mat('#c83a34', 0, .95, bump=[('weave', 14, 1)], sheen=.5), mat('#f4ecd8', 0, .95, bump=[('weave', 14, 1)], sheen=.5)
    k = Clay((-1.0, -.4, -1.2), (.7, .4, 1.0), 110, .1)
    k.limb((.15, 0, .7), (.15, 0, -.4), .3, .27).limb((.12, 0, -.55), (-.5, 0, -.72), .29, .24)
    k.mesh(r_)
    lathe([(.36, 0), (.38, .04), (.38, .34), (.3, .36), (.3, 0)], w, 34, loc=(.15, 0, .55), smooth=60)
    ball(.27, w, loc=(-.56, -.02, -.72), scale=(.75, 1.04, .98))
    for q, (x, z, c, a) in enumerate(((.12, -.02, '#3a7a9a', .2), (.2, -.62, '#e8b040', -.2))):
        plate([(-.15, -.14), (.16, -.13), (.14, .15), (-.14, .14)], .03, mat(c, 0, .95, bump=[('weave', 16, .8)]), .008, 1, loc=(x, -.3 if q == 0 else -.29, z), rot=(0, a, 0))
        for i in range(4):
            for s in (-1, 1):
                tube([(x - .12 + i * .08, -.335, z + s * .1), (x - .12 + i * .08, -.335, z + s * .19)], .012, w, 4)
    tube(spline([(.3, 0, .9), (.45, 0, 1.15), (.2, 0, 1.2), (.2, 0, .92)], 20), .03, w, 6)


# ------------------------------------------------------------------ the fairground
def f_bell():
    wd = mat('#c8202c', 0, .5, coat=.5)
    box((.5, .16, 3.4), mat('#f4e8c8', 0, .6), .04, loc=(0, 0, .2)), [box((.1, .2, 3.5), wd, .03, loc=(s * .28, 0, .2)) for s in (-1, 1)]
    for q in range(9):
        box((.3, .03, .05), [wd, gold(), mat('#2f5fb0', 0, .5)][q % 3], .01, loc=(0, -.1, -1.2 + q * .32))
    lathe(spline([(.42, -.36), (.34, -.2), (.24, .1), (0, .22)], 24), gold(), 40, loc=(0, -.05, 2.15), smooth=60), ball(.08, dark(), loc=(0, -.05, 1.76))
    lathe([(0, -.1), (.13, -.1), (.13, .1), (0, .1)], shine('#ffd060', 2), 20, 'Y', loc=(0, -.14, 1.2))
    lathe([(0, -1.7), (.62, -1.7), (.6, -1.5), (0, -1.46)], dark(), 40)
    group([tube([(0, 0, -.8), (0, 0, .8)], .06, wood('oak'), 10), lathe([(0, -.4), (.24, -.4), (.26, 0), (.24, .4), (0, .4)], wood('maple'), 26, 'X', loc=(0, 0, .85)), *[ring(.255, .03, gold(), 30, 8, loc=(s * .3, 0, .85), rot=(0, 0, HALF)) for s in (-1, 1)]], loc=(1.0, -.4, -.7), rot=(0, .5, 0), scale=1.0)
    plate(star(.24), .06, gold(), .02, 1, loc=(0, -.1, 2.62))


def duck(c='#f8c820', c2='#f08020', n=None, S=1.0):
    k = Clay((-1.1, -.7, -.5), (1.1, .7, 1.3), 110, .1)
    k.ball((.1, 0, 0), (.68, .48, .4)).limb((.5, 0, .1), (.85, 0, .34), .2, .06).ball((-.36, 0, .62), (.34, .32, .32)).limb((-.25, 0, .1), (-.34, 0, .5), .28, .2)
    k.mesh(mat(c, 0, .22, coat=1, sss=.2, sss_col=c))
    b = mat(c2, 0, .25, coat=.8)
    ball(.17, b, loc=(-.72, 0, .56), scale=(1.1, 1, .35)), ball(.14, b, loc=(-.7, 0, .5), scale=(1, 1, .3))
    for s in (-1, 1):
        ball(.055, dark(), loc=(-.56, s * .2, .7)), ball(.018, lit('#fff', 5), loc=(-.6, s * .225, .73))
        ball(.3, mat(c, 0, .22, coat=1), loc=(.2, s * .4, .06), scale=(1.1, .3, .7), rot=(0, -.3, 0))


def f_ducks():
    group([], loc=(0, 0, 0)) if False else None
    B.put(lambda: duck(), (0, 0, 0), (0, 0, .5), 1)
    lathe([(0, -.42), (1.35, -.42), (1.4, -.3), (1.3, -.24), (0, -.24)], mat('#3a90c8', 0, .05, coat=1, emit='#2070b0', emit_s=.15), 60)
    ring(1.38, .1, mat('#c8202c', 0, .5, '#f4e8d0', 1, (.49, .51), stretch=(6, 0, 0)), 80, 10, loc=(0, 0, -.32), rot=(HALF, 0, 0))
    tube([(1.5, -.2, 1.9), (-.2, -.1, 1.65)], .035, wood('oak'), 8), tube(spline([(-.2, -.1, 1.65), (-.24, -.1, 1.35), (-.3, -.12, 1.14), (-.2, -.12, 1.06), (-.14, -.12, 1.16)], 20), .022, tier('steel')['m'], 6)
    ring(.09, .025, gold(), 24, 8, loc=(-.16, -.02, 1.0))


def cup(c='#2f5fb0'):
    m = mat(c, .3, .2, coat=.8, wear='#c0d8ff')
    lathe([(.52, -.6), (.36, .5), (.3, .56), (0, .58)], m, 44, smooth=40, caps=False), ring(.52, .05, gold(), 50, 8, loc=(0, 0, -.58), rot=(HALF, 0, 0)), ring(.45, .03, gold(), 50, 8, loc=(0, 0, -.12), rot=(HALF, 0, 0)), ring(.38, .035, gold(), 40, 8, loc=(0, 0, .42), rot=(HALF, 0, 0))
    for q in range(5):
        a = -HALF + (q - 2) * .5
        plate(star(.085), .03, gold(), .008, 1, loc=(.42 * math.cos(a), .42 * math.sin(a), .14), rot=(0, 0, a + HALF))


def f_cups():
    for x, y in ((-.9, 0), (.9, 0)):
        B.put(cup, (x, y, 0), (0, 0, x), 1)
    B.put(cup, (.05, -.1, .55), (0, .45, 0), 1), ball(.2, mat('#e02a30', 0, .25, coat=1), loc=(-.1, -.5, -.42))
    lathe([(0, -.72), (1.7, -.72), (1.75, -.66), (0, -.62)], mat('#2c6a44', 0, .95, sheen=.6), 60)


def f_cards():
    bk, w = mat('#5a1c4a', 0, .5, '#7a2c64', 4), mat('#f8f2e4', 0, .6)
    for q in range(5):
        a = (q - 2) * .3
        obs = [plate([(-.42, -.62), (.42, -.62), (.42, .62), (-.42, .62)], .03, w if q in (1, 2, 4) else bk, .03, 2)]
        if q in (1, 2, 4):
            c = {1: '#c8202c', 2: '#e0a020', 4: '#2f5fb0'}[q]
            obs.append(plate(star(.26) if q == 2 else disc(.22) if q == 4 else spline([(0, -.26), (-.26, .04), (-.2, .22), (0, .12), (.2, .22), (.26, .04)], 30, True), .06, mat(c, .2, .3, coat=.6), .02, 1, loc=(0, -.02, 0)))
        else:
            obs += [plate(star(.2, .4, 8), .05, gold(), .01, 1, loc=(0, -.02, 0)), tube([(-.34, -.03, -.54), (.34, -.03, -.54), (.34, -.03, .54), (-.34, -.03, .54), (-.34, -.03, -.54)], .014, gold(), 4)]
        group(obs, loc=(1.15 * math.sin(a), .06 * (2 - q), 1.15 * math.cos(a) - 1.0), rot=(0, a, 0))


def f_tune():
    for q, (c, x) in enumerate((('#e04a3a', -.75), ('#f0b830', -.25), ('#4ab058', .25), ('#3f80d0', .75))):
        lathe(spline([(.27, -.3), (.22, -.16), (.17, .12), (0, .22)], 20), mat(c, .5, .2, coat=.8, wear='#fff'), 34, loc=(x, 0, -.1 - .04 * q), smooth=60, scale=(1.15 - .1 * q,) * 3), ball(.055, dark(), loc=(x, 0, -.42 - .02 * q)), tube([(x, 0, .1), (x, 0, .5)], .02, gold(), 6)
    tube([(-1.15, 0, .52), (1.15, 0, .52)], .06, wood('oak'), 10), [tube([(s * 1.1, 0, .52), (s * 1.2, 0, -.9)], .06, wood('oak'), 10) for s in (-1, 1)], [ball(.1, gold(), loc=(s * 1.17, 0, .52)) for s in (-1, 1)]
    for x, z in ((-.5, 1.05), (.1, 1.25), (.6, .98)):
        ball(.1, shine('#ffd870', 3), loc=(x, -.1, z), scale=(1.3, .7, 1)), tube([(x + .1, -.1, z), (x + .1, -.1, z + .42)], .024, shine('#ffd870', 3), 5)


def mallet():
    lathe([(0, -.5), (.32, -.5), (.35, -.3), (.35, .3), (.32, .5), (0, .5)], mat('#e8c8a0', 0, .7, '#c89a68', 4, bump=[('grain', 6, .4)]), 34, 'X', loc=(0, 0, .8), smooth=30), tube([(0, 0, -1.2), (0, 0, .6)], .08, wood('oak'), 10)
    for s in (-1, 1):
        ring(.35, .035, mat('#c8202c', 0, .5), 40, 8, loc=(s * .32, 0, .8), rot=(0, 0, HALF))


def gobhead(c='#7a9a3c'):
    m = B.skin(c)
    k = Clay((-1.4, -.8, -.7), (1.4, .8, .9), 120, .06)
    k.ball((0, 0, 0), (.52, .46, .5)).limb((0, -.4, -.04), (0, -.72, -.14), .12, .08)
    for s in (-1, 1):
        k.path([(s * .42, 0, .1), (s * .8, .05, .2), (s * 1.2, .05, .34)], [.17, .13, .02], n=10)
        k.ball((s * .2, -.42, .16), (.13, .14, .13), sub=True, k=.04)
    k.ball((0, -.44, -.28), (.24, .16, .07), sub=True, k=.04)
    k.mesh(m)
    for s in (-1, 1):
        ball(.12, mat('#fff8c0', 0, .08, coat=1, emit='#ffe060', emit_s=.3), loc=(s * .2, -.38, .16)), ball(.05, dark(), loc=(s * .18, -.485, .15))
        tube([(s * .08, -.46, .28), (s * .34, -.44, .36)], .035, m, 6)
    for x, h in ((-.1, .12), (.12, .09)):
        cone(.035, 0, h, mat('#fff4d8', 0, .3), 6, loc=(x, -.5, -.3))
    return m


def f_goblins():
    lathe([(0, -.9), (1.05, -.9), (1.05, -.5), (.8, -.42), (.74, -.6), (0, -.6)], mat('#8a5a34', 0, .85, bump=[('grain', 5, .6)]), 50)
    B.put(gobhead, (0, 0, .1), (0, 0, .15), .82), B.put(mallet, (.95, -.3, .95), (0, -.95, 0), .72)
    for q in range(5):
        a = -.6 + q * .5
        plate(star(.12, .4, 4), .03, lit('#ffe060', 3), .005, 1, loc=(.7 * math.cos(a + 1), -.5, .8 + .3 * math.sin(a * 2)))


def f_eggs():
    B.put(lambda: Z.bird('#f4ece0', '#d8c8b0', '#e0a030', 'hen'), (.1, .1, -.1), (0, 0, .3), .95)
    st = mat('#c8a050', 0, .9)
    for q in range(3):
        lathe([(.15 * math.sin(a) * (1 + .12 * math.cos(a)), -.2 * math.cos(a)) for a in np.linspace(0, math.pi, 24)], mat(['#f0d8b0', '#e8b880', '#f0b830'][q], 0 if q < 2 else 1, .35 if q < 2 else .15, coat=.4), 28, loc=(-.75 + q * .3, -.6, -.62 + .06 * (q % 2)), rot=(.2, .4 * (q - 1), 0), smooth=70)
    lathe([(0, -.95), (.62, -.95), (.8, -.6), (.74, -.58), (0, -.82)], mat('#b8863c', 0, .85, '#8a6028', 6, bump=[('weave', 8, 1)]), 50, loc=(-.45, -.5, 0))


def f_glass():
    cs = ['#e04a4a', '#f0b030', '#4ab060', '#3f80d8', '#a050d0', '#60c8d8']
    ring(1.0, .1, gold(), 90, 10)
    for q in range(6):
        a0, a1 = TAU * q / 6, TAU * (q + 1) / 6
        for r0, r1, k in ((.3, .62, 0), (.66, .96, 3)):
            o = [(r1 * math.cos(a), r1 * math.sin(a)) for a in np.linspace(a0 + .04, a1 - .04, 8)] + [(r0 * math.cos(a), r0 * math.sin(a)) for a in np.linspace(a1 - .06, a0 + .06, 8)]
            plate(o, .07, mat(cs[(q + k) % 6], 0, .05, trans=.3, coat=1, emit=cs[(q + k) % 6], emit_s=.55, dirt=0, bump=[('noise', 7, .3)]), .015, 1)
        tube([(.3 * math.cos(a0), -.03, .3 * math.sin(a0)), (.98 * math.cos(a0), -.03, .98 * math.sin(a0))], .032, dark(), 6)
    for r_ in (.28, .64):
        ring(r_, .032, dark(), 60, 6, loc=(0, -.02, 0))
    plate(disc(.26), .08, mat('#ffe8a0', 0, .05, trans=.3, coat=1, emit='#ffd860', emit_s=1.0, dirt=0), .02, 1)


def champion(place):
    """the cup for first, second or third, with a star on top and a wreath round the foot"""
    c, w = (('#f2b430', '#fff2b8'), ('#c4ccd8', '#ffffff'), ('#c0703a', '#ffd0a0'))[place - 1]
    m = mat(c, 1, .2, wear=w, coat=.4)
    lathe(spline([(0, -.32), (.12, -.3), (.4, -.12), (.56, .2), (.6, .62), (.66, .7)], 40) + [(.6, .7), (.5, .2), (0, 0)], m, 64, smooth=50)
    lathe([(0, -.98), (.42, -.98), (.42, -.9), (.3, -.84), (.1, -.62), (.08, -.44), (.16, -.36), (.1, -.3), (0, -.3)], m, 48, smooth=40)
    lathe([(0, -1.26), (.5, -1.26), (.5, -1.02), (.46, -.98), (0, -.98)], mat('#3a2418', 0, .4, coat=.6), 48)
    plate([(-.2, -.06), (.2, -.06), (.2, .06), (-.2, .06)], .02, m, .01, 1, loc=(0, -.505, -1.13))
    for s in (-1, 1):
        tube(spline([(s * .58, 0, .5), (s * .92, 0, .62), (s * .98, 0, .22), (s * .7, 0, -.06), (s * .46, 0, -.06)], 34), .055, m, 12)
    plate(star(.3), .12, lit(w, 1.2) if place == 1 else mat(w, 1, .15), .03, 2, loc=(0, -.6, .3))
    g = mat('#5aa040', 0, .45, sss=.2)
    for s in (-1, 1):
        P = spline([(s * .1, -.52, -1.24), (s * .74, -.5, -1.0), (s * 1.06, -.42, -.46), (s * 1.0, -.38, .06)], 9)
        tube(P, .025, mat('#4a7030', 0, .7), 6)
        for q, (x, y, z) in enumerate(P[1:]):
            for k in (-1, 1):
                plate(spline([(0, 0), (.09, .13), (0, .34), (-.09, .13)], 14, True), .02, g, .005, 1, loc=(x, y - .02 * k, z), rot=(.2 * k, s * (.95 - q * .12) + k * .62, 0))


def icons(K):
    """K(key, build, **kw) with the full key"""
    for k, f, kw in (('gull_rock', gullfeather, {}), ('floating_market', scales, dict(rot=(0, 0, .3), tilt=.1)), ('st_nobody', match, dict(bloom=.9)), ('isle_of_bells', hook, dict(rot=(0, 0, .35), tilt=.05)), ('whalefall', whalesong, dict(rot=(0, 0, .4), tilt=.1)),
                     ('glass_sea', reflection, dict(rot=(0, .15, .25))), ('singing_ice', order, dict(rot=(0, 0, .25), tilt=.12)), ('paper_isles', story, dict(rot=(0, 0, .4), tilt=.3)), ('last_buoy', sign, dict(rot=(0, .06, .25), tilt=.05)), ('home_early', supper, dict(tilt=.55))):
        K('curios/' + k, f, **kw)
    for k, f, kw in (('firstfoot', coal, dict(tilt=.2)), ('letters', letter, dict(rot=(0, .12, .25), tilt=.05)), ('lambing', bell_small, dict(tilt=.12)), ('fools_moon', spoon, dict(rot=(0, .5, .2))), ('green_crown', maycrown, dict(tilt=.55)), ('longest_day', lambda: jar('day'), dict(tilt=.15, bloom=.8)),
                     ('honeytide', thimble, dict(tilt=.2)), ('falling_stars', lambda: jar('star'), dict(tilt=.15, bloom=.8)), ('harvest_home', sheaf, dict(tilt=.08)), ('lantern_night', turnip, dict(rot=(0, 0, .15), tilt=.05)), ('the_quiet', stub, dict(tilt=.2, bloom=.8)), ('midwinter', sock, dict(rot=(0, 0, .3)))):
        K('almanac/' + k, f, **kw)
    for q in (1, 2, 3):
        K(f'season/cup_{q}', lambda q=q: champion(q), tilt=.12)
    big = dict(size=560, out=384)
    for k, f, kw in (('bell', f_bell, dict(rot=(0, 0, .25), tilt=.05)), ('ducks', f_ducks, dict(tilt=.35)), ('cups', f_cups, dict(tilt=.3)), ('cards', f_cards, dict(rot=(0, 0, .1))), ('tune', f_tune, dict(rot=(0, 0, .15), tilt=.05)), ('goblins', f_goblins, dict(tilt=.3)), ('eggs', f_eggs, dict(tilt=.15)), ('glass', f_glass, dict(rot=(0, 0, .2)))):
        K('fair/' + k, f, **big, **kw)
    sp = dict(size=360, out=224)
    for q, (c, c2) in enumerate((('#f8c820', '#f08020'), ('#f06a9a', '#f0b030'), ('#50a8e8', '#f0a030'), ('#4a4a5a', '#e04a3a'), ('#f0b830', '#ffffff'))):
        K(f'fair/s_duck{q}', lambda c=c, c2=c2: duck(c, c2), rot=(0, 0, .35), tilt=.12, **sp)
    K('fair/s_cup', cup, tilt=.12, **sp), K('fair/s_ball', lambda: ball(.4, mat('#e02a30', 0, .25, coat=1)), **sp), K('fair/s_mallet', mallet, rot=(0, .5, .2), **sp)
    K('fair/s_goblin', gobhead, tilt=.05, **sp), K('fair/s_goblin2', lambda: (gobhead('#b8863c'), B.put(G.crown, (0, 0, .55), (0, 0, 0), .42, 'scrap', 7, .8)), tilt=.05, **sp), K('fair/s_thistle', lambda: B.put(B.npcs()['thistle']['fn'], (0, 0, 0), (0, 0, 0), 1), tilt=.03, **sp)
    egg = lambda c, m=0: lathe([(.42 * math.sin(a) * (1 + .12 * math.cos(a)), -.55 * math.cos(a)) for a in np.linspace(0, math.pi, 34)], mat(c, m, .35 if not m else .15, coat=.4), 44, smooth=80)
    K('fair/s_egg', lambda: egg('#f0dcb8'), rot=(0, .2, 0), **sp), K('fair/s_eggold', lambda: egg('#f0b830', 1), rot=(0, .2, 0), **sp), K('fair/s_eggbad', lambda: egg('#8a9a5a'), rot=(0, .2, 0), **sp)
    K('fair/s_basket', lambda: (lathe([(0, -.5), (.7, -.5), (.98, .1), (.9, .12), (0, -.36)], mat('#b8863c', 0, .85, '#8a6028', 6, bump=[('weave', 8, 1)]), 60), ring(.95, .07, mat('#a87830', 0, .8, bump=[('grain', 9, .6)]), 60, 10, loc=(0, 0, .12), rot=(HALF, 0, 0)), [V.heap] and [tube([(.7 * math.cos(q) * .9, .7 * math.sin(q) * .9, .05), (.7 * math.cos(q + 1) * .7, .7 * math.sin(q + 1) * .7, .14)], .03, mat('#d8b860', 0, .9), 5) for q in np.linspace(0, TAU, 24)]), tilt=.25, **sp)
    for q, (c, s) in enumerate((('#c8202c', 'heart'), ('#e0a020', 'star'), ('#2f5fb0', 'moon'), ('#3a8a4a', 'leaf'), ('#7a4ab8', 'gem'), ('#d86a30', 'sun'), ('#30303c', 'cat'), ('#c84a8a', 'rose'))):
        K(f'fair/c_{s}', lambda c=c, s=s: token(c, s), rot=(0, 0, .15), size=300, out=160)


def token(c, s):
    m = mat(c, .25, .25, coat=.8, wear='#ffffff')
    o = {'heart': spline([(0, -.8), (-.8, .05), (-.7, .6), (-.25, .72), (0, .38), (.25, .72), (.7, .6), (.8, .05)], 60, True), 'star': star(.9), 'moon': [(.8 * math.cos(a), .8 * math.sin(a)) for a in np.linspace(.9, TAU - .9, 34)] + [(.3 + .62 * math.cos(a), .66 * math.sin(a)) for a in np.linspace(TAU - 1.3, 1.3, 26)],
         'leaf': spline([(0, -.9), (-.55, -.3), (-.5, .35), (0, .95), (.5, .35), (.55, -.3)], 50, True), 'gem': [(0, -.85), (-.8, .2), (-.45, .65), (.45, .65), (.8, .2)], 'sun': star(.95, .72, 12), 'cat': spline([(-.6, -.6), (-.75, .1), (-.7, .8), (-.32, .45), (.32, .45), (.7, .8), (.75, .1), (.6, -.6), (0, -.8)], 60, True), 'rose': disc(.8)}[s]
    plate(o, .3, m, .1, 3)
    if s == 'cat':
        [ball(.11, lit('#ffe060', 2), loc=(x, -.16, .05), scale=(1, .4, 1.2)) for x in (-.28, .28)], cone(.06, 0, .08, mat('#f0a0b0', 0, .5), 4, loc=(0, -.17, -.18), rot=(math.pi, 0, 0))
    if s == 'rose':
        tube([((.08 + .038 * a) * math.cos(a), -.17, (.08 + .038 * a) * math.sin(a)) for a in np.linspace(0, 16, 90)], .05, mat('#ffb0d0', .1, .3, coat=.6), 8)
    if s == 'leaf':
        tube([(0, -.17, -.8), (0, -.17, .75)], .035, mat('#b0f0a0', 0, .4), 6), [tube([(0, -.17, z), (x * .34, -.17, z + .26)], .024, mat('#b0f0a0', 0, .4), 5) for z in (-.4, -.05, .3) for x in (-1, 1)]
    if s == 'gem':
        [tube([(a, -.17, b), (c_, -.17, d)], .022, mat('#e0d0ff', 0, .3), 5) for a, b, c_, d in ((-.8, .2, .8, .2), (0, -.85, -.3, .2), (0, -.85, .3, .2), (-.3, .2, -.45, .65), (.3, .2, .45, .65), (-.3, .2, 0, .65), (.3, .2, 0, .65))]
    if s == 'sun':
        ball(.42, mat('#ffd060', .3, .3, coat=.8), loc=(0, -.1, 0), scale=(1, .4, 1))
