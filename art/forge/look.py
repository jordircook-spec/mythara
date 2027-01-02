"""The look of the game itself: an emblem for every page, each in colours of its own, and the big painted pictures the pages stand in."""
from .core import *
from . import gear as G
from . import goods as Q
from . import beasts as B
from .gear import tier, leather, wood, HALF
from .beasts import put, glow
from .legends import dark

R_ = random.Random
DIAG = (0, math.radians(45), 0)
# the painted pictures are gold and violet; an emblem is whatever colour the thing it is a picture of would be, so that no two look alike in a row
_own = []
_or = lambda i, f: lambda *a: _own[i](*a) if len(_own) > i else f(*a)
GOLD = lambda *_: mat('#e8ae3c', 1, .24, '#c07a1c', 2.2, wear='#fff2b8', bump=[('noise', 12, .07)])
AU = _or(0, GOLD)
AU2 = _or(1, lambda: mat('#b06e1c', 1, .32, '#7c4610', 2.2, wear='#ffd880', bump=[('noise', 12, .07)]))
VI = _or(2, lambda e=.35: mat('#5a28b8', .1, .18, '#3c1690', 2, coat=1, emit='#7a38ff', emit_s=e, wear='#c8a0ff'))
C4, C5 = _or(3, GOLD), _or(4, GOLD)


def shade(c, k):
    """a colour a step darker (below nothing) or nearer white (above it)"""
    v = [int(c[i:i + 2], 16) for i in (1, 3, 5)]
    return '#' + ''.join(f'{round(x * (1 + k) if k < 0 else x + (255 - x) * k):02x}' for x in v)


def paint(c, e=.12):
    """smooth and bright, like a toy"""
    return lambda *_: mat(c, 0, .3, shade(c, -.1 if min(int(c[i:i + 2], 16) for i in (1, 3, 5)) > 150 else -.28), 2, coat=.8, wear=shade(c, .45), emit=c, emit_s=e, bump=[('noise', 10, .04)])


def steel(c='#b4c4d8'):
    return lambda *_: mat(c, 1, .24, shade(c, -.3), 2.2, wear=shade(c, .7), bump=[('noise', 12, .06)])


lit = lambda c, e=2.5: lambda *_: glow(c, e)
STAR = lambda R=.62, r=.26, n=4: [(math.cos(a) * (R if i % 2 == 0 else r), math.sin(a) * (R if i % 2 == 0 else r)) for i, a in enumerate(np.linspace(HALF, HALF + TAU, n * 2, endpoint=False))]
pl = lambda o, t=.16, m=None, b=.04, **k: plate(o, t, m or AU(), b, 2, **k)
arc = lambda r, a, b, n=20, cx=0, cz=0: [(cx + r * math.cos(t), cz + r * math.sin(t)) for t in np.linspace(a, b, n)]


def home():
    pl([(-.66, -.8), (.66, -.8), (.66, .12), (-.66, .12)], .3)
    pl([(-1.0, .02), (0, .98), (1.0, .02), (.8, -.1), (0, .66), (-.8, -.1)], .44, AU2())
    pl([(.4, .5), (.66, .5), (.66, .95), (.4, .95)], .26, C4())
    pl([(-.2, -.8), (.2, -.8), (.2, -.28)] + arc(.2, 0, math.pi, 12, 0, -.28) + [(-.2, -.28)], .36, VI())


def skills():
    for s in (-1, 1):
        def one():
            tube([(0, 0, -1.05), (0, 0, .7)], .085, AU2(), 12), ball(.12, AU(), loc=(0, 0, -1.08))
            if s < 0:
                box((.84, .34, .42), AU(), .07, loc=(0, 0, .72)), box((.16, .38, .5), AU2(), .04, loc=(0, 0, .72))
            else:
                o = [(-.9, .36), (-.4, .74), (0, .84), (.4, .74), (.9, .36), (.42, .5), (0, .58), (-.42, .5)]
                pl(o, .26, C4())
        put(one, (0, .2 * s, 0), (0, s * .72, 0), 1.0)


def combat():
    put(lambda: (G.blade(G.edge_rows(1.75, .2, 'taper', tip=.3), AU(), .07, .45), tube([(-.42, 0, 0), (.42, 0, 0)], .085, AU2(), 10), tube([(0, 0, 0), (0, 0, -.42)], .085, VI(.2), 10), ball(.14, AU2(), loc=(0, 0, -.5))), (-.42, 0, -.42), (0, .78, 0), 1.0)


def crossed():
    for s in (-1, 1):
        put(lambda: (G.blade(G.edge_rows(1.75, .17, 'taper', tip=.3), AU(), .06, .45), tube([(-.36, 0, 0), (.36, 0, 0)], .08, AU2(), 10), tube([(0, 0, 0), (0, 0, -.36)], .075, VI(.2), 10), ball(.12, AU2(), loc=(0, 0, -.44))), (s * -.62, .1 * s, -.62), (0, s * .78, 0), .98)


def bank():
    pl([(-.95, -.62), (.95, -.62), (.95, .1), (-.95, .1)], .7)
    lathe([(0, -.95), (.42, -.95), (.42, .95), (0, .95)], AU(), 30, 'X', loc=(0, 0, .12), smooth=30)
    for x in (-.62, .62):
        box((.2, .84, .76), AU2(), .03, loc=(x, 0, -.26)), lathe([(0, -.1), (.46, -.1), (.46, .1), (0, .1)], AU2(), 30, 'X', loc=(x, 0, .12), smooth=30)
    box((1.98, .9, .1), AU2(), .02, loc=(0, 0, .12))
    pl([(-.2, -.24), (.2, -.24), (.2, .18), (-.2, .18)], .12, VI(), loc=(0, -.44, 0))


def more():
    for x, m in ((-.72, AU), (0, AU2), (.72, VI)):
        ball(.25, m(), loc=(x, 0, 0))


def satchel():
    pl(spline([(-.8, -.7), (-.86, .1), (-.6, .42), (.6, .42), (.86, .1), (.8, -.7), (.5, -.86), (-.5, -.86)], 60, True), .5)
    pl(spline([(-.86, .4), (.86, .4), (.84, -.02), (.4, -.28), (-.4, -.28), (-.84, -.02)], 50, True), .14, AU2(), loc=(0, -.3, 0))
    pl([(-.13, -.14), (.13, -.14), (.13, .14), (-.13, .14)], .12, VI(), loc=(0, -.4, -.26))
    tube(spline([(-.6, .1, .4), (-.5, .1, .9), (0, .1, 1.08), (.5, .1, .9), (.6, .1, .4)], 30), .085, AU2(), 10)


def helm():
    k = Clay((-1.0, -1.0, -1.0), (1.0, 1.0, 1.2), 110, .05)
    k.ball((0, 0, .15), (.66, .72, .78)).box((0, 0, -.45), (.58, .64, .4), .2)
    k.box((0, 0, -.98), (1.5, 1.5, .18), sub=True)
    k.box((0, -.8, .06), (.52, .5, .075), .02, sub=True).box((0, -.8, -.4), (.055, .5, .5), .02, sub=True)
    k.mesh(AU(), 60)
    ball(.5, mat('#0c0e1c', 0, .6, emit='#60b0ff', emit_s=.5), loc=(0, -.02, -.1))
    tube(spline([(0, -.74, .2), (0, -.7, .7), (0, 0, 1.02), (0, .7, .7), (0, .78, 0)], 30), lambda t: .09 + .05 * math.sin(math.pi * t), VI(.3), 12, flat=.8)


def sigil():
    ring(.86, .1, AU(), 60, 12), ring(.6, .05, AU2(), 50, 10)
    gem(.42, .34, VI(.6), 8)
    for q in range(8):
        a = TAU * q / 8
        ball(.1, AU(), loc=(.86 * math.cos(a), -.05, .86 * math.sin(a))) if q % 2 == 0 else None


def socketed(o=None, a=None, b=None, c=None):
    """three little lights, set in a ring"""
    m = (o or AU)()
    ring(.78, .17, m, 70, 14), ring(.78, .1, mat('#15101f', .2, .4), 70, 10, loc=(0, -.1, 0))
    for q, (l, h) in enumerate(((a, '#ffb030'), (b, '#46b4ff'), (c, '#7cf05a'))):
        t = HALF + q * TAU / 3
        x, z = .78 * math.cos(t), .78 * math.sin(t)
        ring(.33, .075, m, 40, 10, loc=(x, -.16, z)), ball(.29, (l or (lambda h=h: glow(h, 1.5)))(), loc=(x, -.2, z), scale=(1, .6, 1)), ball(.07, glow('#ffffff', 2), 12, 8, loc=(x - .1, -.4, z + .1))


def coins():
    def pile(x, n, y=0):
        for q in range(n):
            lathe([(0, -.09), (.44, -.09), (.48, 0), (.44, .09), (0, .09)], AU() if q % 2 else AU2(), 40, loc=(x + .03 * math.sin(q * 3), y, -.74 + q * .2))
    pile(-.5, 4, .2), pile(.5, 6, .2)
    put(lambda: (lathe([(0, -.08), (.44, -.08), (.5, 0), (.44, .08), (0, .08)], AU(), 44, 'Y'), pl(STAR(.3, .12), .1, VI(), .02, loc=(0, -.08, 0))), (-.08, -.5, -.42), (-.1, 0, .15), 1.0)


def scroll():
    pl([(-.52, -.7), (.52, -.7), (.52, .7), (-.52, .7)], .12)
    for s in (-1, 1):
        lathe([(0, -.72), (.19, -.72), (.19, .72), (0, .72)], C4(), 26, 'X', loc=(0, 0, s * .76), smooth=30), [ball(.13, AU2(), loc=(x, 0, s * .76)) for x in (-.8, .8)]
    for q in range(3):
        box((.66 - .2 * (q == 2), .1, .09), VI(.3), .02, loc=(-.1 * (q == 2), -.1, .34 - q * .26))
    pl(STAR(.16, .07), .06, AU2(), .01, loc=(.34, -.08, -.4))


def daily():
    pl([(-.8, -.82), (.8, -.82), (.8, .7), (-.8, .7)], .26)
    pl([(-.68, -.7), (.68, -.7), (.68, .26), (-.68, .26)], .1, C4(), .02, loc=(0, -.14, 0))
    for x in (-.4, .4):
        tube([(x, -.06, .5), (x, -.06, .98)], .08, AU2(), 10)
    tube([(-.38, -.24, -.24), (-.1, -.24, -.52), (.42, -.24, .08)], .1, VI(.3), 10)


def trophy():
    lathe(spline([(0, -.5), (.1, -.48), (.12, -.3), (.34, -.12), (.56, .3), (.62, .84), (.54, .86), (0, .7)], 50), AU(), 50, smooth=60)
    lathe([(0, -.9), (.5, -.9), (.5, -.72), (.3, -.66), (.2, -.48), (0, -.48)], AU2(), 40)
    for s in (-1, 1):
        tube(spline([(s * .58, 0, .68), (s * .98, 0, .64), (s * .92, 0, .2), (s * .44, 0, .02)], 24), .07, AU(), 10)
    pl(STAR(.3, .13, 5), .1, VI(.5), .02, loc=(0, -.56, .36))


def book():
    for s in (-1, 1):
        pl([(0, -.66), (s * .95, -.52), (s * .95, .68), (0, .54)] if s > 0 else [(0, .54), (-.95, .68), (-.95, -.52), (0, -.66)], .14, AU2(), loc=(0, .1, 0))
        pl([(s * .03, -.54), (s * .84, -.42), (s * .84, .64), (s * .03, .52)] if s > 0 else [(-.03, .52), (-.84, .64), (-.84, -.42), (-.03, -.54)], .12, loc=(0, -.03, 0))
        for q in range(3):
            tube([(s * .2, -.12, .34 - .24 * q), (s * .68, -.12, .41 - .24 * q)], .045, VI(.3), 8)
    tube([(0, -.1, -.64), (0, -.1, .56)], .075, AU2(), 10)


def paw(claw=False):
    pl(spline([(-.5, -.62), (-.56, -.2), (-.2, .1), (.2, .1), (.56, -.2), (.5, -.62), (.2, -.66), (0, -.56), (-.2, -.66)], 50, True), .24, AU(), .1)
    for x, z, r in ((-.72, .2, .2), (-.28, .6, .22), (.28, .6, .22), (.72, .2, .2)):
        ball(r, AU(), loc=(x, 0, z), scale=(.85, .6, 1.25))
        if claw:
            cone(.1, .004, .34, VI(.5), 8, loc=(x * 1.1, -.02, z + .42), rot=(0, x * .3, 0))


def globe():
    ball(.68, VI(.25), loc=(0, 0, .1))
    for o in ([(-.4, .5), (-.05, .58), (.05, .25), (-.2, .0), (-.45, .2)], [(.1, .0), (.5, .1), (.5, -.3), (.15, -.45)], [(-.45, -.15), (-.12, -.2), (-.25, -.5)]):
        put(lambda: pl(spline([(x, z) for x, z in o], 30, True), .1, AU(), .03), (0, -.56, .1), (0, 0, 0), 1.0)
    ring(.86, .07, C4(), 60, 10, loc=(0, 0, .1), rot=(0, .4, 0)), tube([(-.34, 0, .9), (-.42, 0, 1.06)], .08, AU2(), 8), tube([(.34, 0, -.7), (.42, 0, -.88)], .08, AU2(), 8)
    lathe([(0, -1.0), (.5, -1.0), (.46, -.9), (0, -.84)], AU2(), 40)


def castle():
    for x, h in ((-.66, .55), (.66, .55), (0, 1.0)):
        w = .25 if x else .34
        pl([(x - w, -.84), (x + w, -.84), (x + w, h - .25), (x - w, h - .25)], .4, loc=(0, .1 if x else -.05, 0))
        pl([(x - w * 1.25, h - .3), (x + w * 1.25, h - .3)] + [p for q in range(3) for p in ((x + w * 1.25 - q * w, h), (x + w * 1.25 - q * w - w * .5, h), (x + w * 1.25 - q * w - w * .5, h - .12), (x + w * 1.25 - q * w - w * .99, h - .12))][:-2], .46, AU2(), .02, loc=(0, .1 if x else -.05, 0))
    pl([(-.17, -.84), (.17, -.84), (.17, -.42)] + arc(.17, 0, math.pi, 12, 0, -.42) + [(-.17, -.42)], .5, VI(.5), .02)
    pl([(-.07, .2), (.07, .2), (.07, .46), (-.07, .46)], .5, VI(.6), .02)


def ship():
    pl(spline([(-.95, -.3), (-.66, -.72), (.6, -.72), (1.0, -.18), (.3, -.34), (-.5, -.34)], 50, True), .4)
    tube([(-.05, 0, -.4), (-.05, 0, 1.0)], .06, AU2(), 8)
    pl(spline([(.04, .88), (.5, .4), (.66, -.12), (.04, -.12)], 40, True), .07, C4(), loc=(0, -.04, 0)), pl(spline([(-.16, .7), (-.5, .3), (-.68, -.12), (-.16, -.12)], 40, True), .07, C5(), loc=(0, -.04, 0))
    for q in range(3):
        tube(spline([(-1.0 + q * .7, -.1, -.86), (-.82 + q * .7, -.1, -.78), (-.64 + q * .7, -.1, -.86), (-.46 + q * .7, -.1, -.78), (-.3 + q * .7, -.1, -.86)], 14), .05, VI(.5), 8)


def banner(o=None, m=None):
    tube([(-.8, 0, .86), (.8, 0, .86)], .07, AU2(), 10), [ball(.12, AU(), loc=(s * .84, 0, .86)) for s in (-1, 1)]
    pl([(-.62, .82), (.62, .82), (.62, -.66), (0, -.96), (-.62, -.66)], .12, VI(.25), .03)
    tube([(-.56, -.08, .74), (-.56, -.08, -.6), (0, -.08, -.86), (.56, -.08, -.6), (.56, -.08, .74)], .05, AU(), 8)
    (o or (lambda: pl(STAR(.38, .14), .12, C4(), .03)))() if o is None else put(o, (0, -.12, .06), (0, 0, 0), .5)


def tent():
    for q in range(5):
        x0, x1 = -.9 + q * .36, -.54 + q * .36
        pl([(x0, -.8), (x1, -.8), (x1 * .78, .02), (x0 * .78, .02)], .2, AU() if q % 2 == 0 else VI(.3), .02)
    for q in range(5):
        x0, x1 = (-.95 + q * .38), (-.57 + q * .38)
        pl([(x0, .04), (x1, .04), (x1 * .1, .78), (x0 * .1, .78)], .3, VI(.3) if q % 2 == 0 else AU(), .02, loc=(0, -.06, 0))
    for q in range(5):
        pl(spline([(-.95 + q * .38, .08), (-.57 + q * .38, .08), (-.62 + q * .38, -.1), (-.76 + q * .38, -.16), (-.9 + q * .38, -.1)], 20, True), .36, AU2(), .02, loc=(0, -.08, 0))
    tube([(0, 0, .7), (0, 0, 1.12)], .04, AU2(), 8), pl([(0, 1.1), (.4, .98), (0, .86)], .05, C4(), .01)


def star():
    pl(STAR(1.02, .3), .3, AU(), .1)
    pl(STAR(.5, .17), .2, VI(.8), .05, loc=(0, -.16, 0), rot=(0, math.pi / 4, 0))


def event():
    pl(STAR(.95, .42, 5), .3, AU(), .1), ball(.2, VI(.8), loc=(0, -.16, 0), scale=(1, .5, 1))


def sunmoon():
    for q in range(12):
        a = TAU * q / 12
        pl([(-.09, .6), (.09, .6), (0, .98 if q % 2 == 0 else .84)], .1, AU(), .02, rot=(0, a, 0))
    lathe([(0, -.1), (.56, -.1), (.6, 0), (.56, .1), (0, .1)], AU2(), 50, 'Y')
    pl(arc(.44, HALF + .5, HALF + .5 + TAU * .62, 34) + arc(.34, HALF + .3 + TAU * .6, HALF + .75, 30, .16, .1), .14, VI(.5), .02, loc=(0, -.1, 0))


def bust():
    h = Clay((-.6, -.6, -.7), (.6, .6, 1.1), 90, .08)
    h.ball((0, 0, .42), (.38, .38, .46)).limb((0, 0, 0), (0, 0, -.4), .18, .2)
    h.mesh(AU2(), 60)
    k = Clay((-1.1, -.8, -1.1), (1.1, .8, .1), 110, .08)
    k.ball((0, 0, -.8), (.86, .44, .5))
    k.box((0, 0, -1.1), (2, 2, .18), sub=True)
    k.mesh(AU(), 60)
    pl(STAR(.24, .1), .1, VI(.6), .02, loc=(0, -.44, -.58))


def compass():
    ring(.84, .1, AU(), 60, 12), lathe([(0, -.03), (.8, -.03), (.8, .03), (0, .03)], C4(), 50, 'Y', loc=(0, .06, 0))
    for a, L, m in ((0, .7, VI), (HALF, .46, AU2), (math.pi, .7, C5), (-HALF, .46, AU2)):
        pl([(-.15, 0), (0, L), (.15, 0)], .12, m(), .02, rot=(0, a + .5, 0))
    ball(.11, AU(), loc=(0, -.1, 0))


def rosette(n='1'):
    for s in (-1, 1):
        pl([(-.2, 0), (.2, 0), (.26, -.86), (0, -.66), (-.26, -.86)], .07, VI(.3), .02, loc=(s * .24, .08, -.1), rot=(0, -s * .26, 0))
    for q in range(14):
        a = TAU * q / 14
        ball(.17, AU(), loc=(.56 * math.cos(a), 0, .28 + .56 * math.sin(a)), scale=(1, .5, 1))
    lathe([(0, -.1), (.46, -.1), (.52, 0), (.46, .1), (0, .1)], AU2(), 44, 'Y', loc=(0, -.06, .28)), pl(STAR(.3, .13, 5), .1, C4(), .03, loc=(0, -.18, .28))


def door():
    pl([(-.68, -.92), (.68, -.92), (.68, .3)] + arc(.68, 0, math.pi, 24, 0, .3) + [(-.68, .3)], .2, AU2())
    pl([(-.52, -.86), (.52, -.86), (.52, .3)] + arc(.52, 0, math.pi, 24, 0, .3) + [(-.52, .3)], .22, VI(.15), .03, loc=(0, -.06, 0))
    for z in (-.45, .3):
        box((.8, .1, .12), AU(), .02, loc=(-.1, -.2, z))
    ring(.15, .05, AU(), 26, 8, loc=(.28, -.26, -.14)), ball(.07, AU(), loc=(.28, -.24, .0))


def shield():
    o = G.SHIELDS['heater']
    pl([(x * 1.02, z * .98) for x, z in o], .16, AU(), .05), plate([(x * .82, z * .8) for x, z in o], .16, VI(.25), .02, 1, dome=.1, loc=(0, -.05, .01))
    pl(STAR(.5, .19), .14, AU(), .04, loc=(0, -.22, .08))


def flags():
    for s in (-1, 1):
        def f():
            tube([(0, 0, -1.1), (0, 0, .96)], .06, AU2(), 8), ball(.1, AU(), loc=(0, 0, 1.0))
            for i in range(4):
                for j in range(3):
                    x = .04 + i * .21
                    pl([(s * x, .22 + j * .22), (s * (x + .21), .22 + j * .22), (s * (x + .21), .44 + j * .22), (s * x, .44 + j * .22)][::s], .07, C4() if (i + j) % 2 else VI(.25), .005)
        put(f, (s * .05, .1 * s, 0), (0, s * .36, 0), .95)


def podium():
    for x, h in ((-.64, -.16), (0, .22), (.64, -.36)):
        pl([(x - .31, -.86), (x + .31, -.86), (x + .31, h), (x - .31, h)], .5, AU() if x == 0 else C4() if x < 0 else AU2())
    pl(STAR(.42, .18, 5), .18, C5(), .05, loc=(0, 0, .72)), ball(.1, VI(.9), loc=(0, -.12, .72), scale=(1, .5, 1))
    pl(STAR(.16, .07), .06, VI(.5), .01, loc=(0, -.28, -.2))


def horn():
    P = spline([(-.9, 0, .5), (-.5, 0, .1), (0, 0, -.3), (.5, 0, -.2), (.82, 0, .4)], 60)
    tube(P, lambda t: .07 + .3 * t ** 1.6, AU(), 20), ring(.38, .07, AU2(), 40, 10, loc=(.83, 0, .42), rot=(HALF - .2, .45, 0))
    for t in (14, 30, 44):
        ring(.1 + .3 * (t / 59) ** 1.6, .045, VI(.4), 30, 8, loc=tuple(P[t]), rot=(0, HALF + [.7, .2, -.7][(14, 30, 44).index(t)], 0))
    tube(spline([(-.8, 0, .44), (-.4, .1, .9), (.3, .1, .9), (.7, 0, .3)], 24), .035, AU2(), 7)


def gate():
    pl([(-.84, -.9), (.84, -.9), (.84, .2)] + arc(.84, 0, math.pi, 26, 0, .2) + [(-.84, .2)], .24, AU())
    pl([(-.58, -.9), (.58, -.9), (.58, .2)] + arc(.58, 0, math.pi, 26, 0, .2) + [(-.58, .2)], .28, C4(), .02, loc=(0, -.02, 0))
    for x in (-.38, -.13, .13, .38):
        tube([(x, -.22, -.72), (x, -.22, .2 + math.sqrt(max(0, .33 - x * x)))], .055, AU2(), 8), cone(.075, 0, .2, AU2(), 8, loc=(x, -.22, -.8), rot=(math.pi, 0, 0))
    for z in (-.3, .2):
        tube([(-.56, -.22, z), (.56, -.22, z)], .05, AU2(), 8)


def antlers():
    pl(spline([(-.34, .1), (0, .22), (.34, .1), (.3, -.3), (.14, -.82), (0, -.92), (-.14, -.82), (-.3, -.3)], 50, True), .24, AU(), .09)
    for s in (-1, 1):
        ball(.085, VI(1.2), loc=(s * .15, -.15, -.18))
        tube(spline([(s * .2, 0, .14), (s * .6, 0, .3), (s * .86, 0, .7), (s * .76, 0, 1.06)], 26), lambda t: .09 * (1 - .6 * t), AU2(), 9)
        for a, b in (((s * .56, 0, .27), (s * .48, -.05, .7)), ((s * .8, 0, .52), (s * 1.06, -.05, .72))):
            tube([a, b], lambda t: .065 * (1 - .8 * t), AU2(), 8)


def cog():
    n = 8
    o = []
    for q in range(n):
        a = TAU * q / n
        for d, r in ((-.27, .68), (-.17, .95), (.17, .95), (.27, .68)):
            o.append((r * math.cos(a + d), r * math.sin(a + d)))
    pl(o, .3, AU(), .05), ring(.4, .1, AU2(), 40, 10, loc=(0, -.16, 0)), ball(.28, VI(.5), loc=(0, -.08, 0), scale=(1, .6, 1))


def lantern():
    for z, r in ((-.66, .5), (.44, .5)):
        lathe([(0, -.07), (r, -.07), (r * 1.08, 0), (r, .07), (0, .07)], AU(), 6, loc=(0, 0, z), smooth=20)
    lathe([(.5, .5), (.14, .86), (0, .88)], AU(), 6, smooth=20), ring(.18, .05, AU2(), 30, 8, loc=(0, 0, 1.0))
    for q in range(6):
        a = TAU * q / 6
        tube([(.46 * math.cos(a), .46 * math.sin(a), -.66), (.46 * math.cos(a), .46 * math.sin(a), .44)], .05, AU2(), 8)
    ball(.3, glow('#ffdf90', 3.5), loc=(0, 0, -.14), scale=(.8, .8, 1.3))


def query():
    tube(spline([(-.5, 0, .5), (-.3, 0, .9), (.2, 0, .94), (.5, 0, .6), (.34, 0, .2), (.02, 0, -.06), (0, 0, -.38)], 50), .17, AU(), 14), ball(.2, AU(), loc=(0, 0, -.82))


def tower():
    for q in range(5):
        r = .62 - q * .095
        lathe([(0, 0), (r, 0), (r * .94, .3), (0, .3)], AU() if q % 2 == 0 else AU2(), 8, loc=(0, 0, -.96 + q * .33), smooth=20), lathe([(r * 1.02, 0), (r * 1.1, .03), (r * 1.02, .07)], C4(), 8, loc=(0, 0, -.68 + q * .33), smooth=20)
        box((.11, .1, .17), VI(1.2), .02, loc=(0, -r * .93, -.81 + q * .33))
    lathe([(.24, 0), (0, .4)], C4(), 8, loc=(0, 0, .68), smooth=20), put(lambda: pl(STAR(.2, .07), .06, glow('#e0c0ff', 2.5), .01), (0, 0, 1.2))


def friends():
    for x, s, y, m in ((-.56, .72, .2, AU2), (.56, .72, .2, VI), (0, 1.0, -.1, AU)):
        def f():
            ball(1, C4(), loc=(0, 0, .36), scale=(.3, .3, .34))
            k = Clay((-.8, -.6, -1.0), (.8, .6, .2), 80, .06)
            k.ball((0, 0, -.58), (.58, .34, .42))
            k.box((0, 0, -.9), (2, 2, .22), sub=True)
            k.mesh(m(), 60)
        put(f, (x, y, -.1 * (x != 0)), (0, 0, 0), s)
    pl(STAR(.2, .08), .08, C5(), .02, loc=(0, -.46, -.42))


def orb_(c='#60c8ff'):
    ring(.86, .09, AU(), 60, 12), ball(.66, mat('#3a78d0', 0, .1, '#2a50a8', 2, coat=1, emit='#60a8ff', emit_s=.5))
    pl(spline([(0, .5), (.3, .05), (.24, -.3), (0, -.42), (-.24, -.3), (-.3, .05)], 30, True), .1, AU(), .02, loc=(0, -.64, 0))


def wheel():
    for q in range(8):
        a0, a1 = TAU * q / 8, TAU * (q + 1) / 8
        pl([(0, 0)] + arc(.76, a0, a1, 8), .14, paint(('#e8403a', '#f59a2c', '#f6d83c', '#58c444', '#2cb8b0', '#3a86e8', '#8a50e0', '#ea5aa8')[q])(), .01)
    ring(.8, .1, AU(), 60, 12), ball(.18, AU(), loc=(0, -.12, 0))
    pl([(-.15, 1.06), (.15, 1.06), (0, .68)], .16, VI(), .03, loc=(0, -.12, 0))


def tree():
    for a, b in (((0, -.9), (0, -.1)), ((0, -.1), (-.6, .3)), ((0, -.1), (.6, .3)), ((0, -.1), (0, .6)), ((-.6, .3), (-.72, .8)), ((.6, .3), (.72, .8))):
        tube([(a[0], 0, a[1]), (b[0], 0, b[1])], .06, AU2(), 8)
    for q, (x, z) in enumerate(((0, -.9), (0, -.1), (-.6, .3), (.6, .3), (0, .66), (-.72, .86), (.72, .86))):
        ball(.2, (AU, VI, C4)[q % 3](), loc=(x, -.04, z), scale=(1, .7, 1))


NAV = {'home': (home, {}), 'skills': (skills, {}), 'combat': (combat, {}), 'bank': (bank, dict(rot=(0, 0, .35), tilt=.25)), 'more': (more, {}), 'inventory': (satchel, {}), 'equipment': (helm, dict(rot=(0, 0, .4), tilt=.08)), 'table': (sigil, {}), 'glims': (socketed, {}), 'shops': (coins, dict(tilt=.3)),
       'quests': (scroll, dict(rot=(0, .12, .1))), 'season': (daily, {}), 'achievements': (trophy, dict(tilt=.1)), 'collections': (book, dict(tilt=.1)), 'bestiary': (lambda: paw(True), {}), 'world': (globe, {}), 'kingdoms': (castle, dict(rot=(0, 0, .15), tilt=.1)),
       'harbour': (ship, {}), 'guilds': (banner, {}), 'fair': (tent, {}), 'sky': (star, {}), 'event': (event, {}), 'almanac': (sunmoon, {}), 'character': (bust, dict(rot=(0, 0, .25))), 'path': (compass, {}), 'pets': (paw, {}), 'arena': (rosette, {}), 'door': (door, dict(rot=(0, 0, .2))),
       'clan': (shield, {}), 'races': (flags, {}), 'scores': (podium, dict(rot=(0, 0, .15), tilt=.12)), 'raids': (horn, {}), 'dungeons': (gate, dict(rot=(0, 0, .1))), 'hunt': (antlers, {}), 'options': (cog, {}), 'lamp': (lantern, {}), 'help': (query, {}), 'trials': (tower, {}),
       'friends': (friends, {}), 'boss': (crossed, {}), 'spin': (wheel, {}), 'builds': (tree, {}), 'ascend': (orb_, {})}


# what colour each is: the main part, the second, the small bright bit, and up to two more
WOOD, IVORY, INK, SKIN = paint('#8a5226', .04), paint('#f6ecd0', .1), paint('#2a2c48', .1), paint('#f2b48a', .1)
HUES = {
    'glims': (GOLD, paint('#ff8a2c', .9), paint('#2f9cff', .9), paint('#58dc3c', .8)),
    'home': (paint('#f4dcae'), paint('#e2432f'), paint('#3a9ae0'), paint('#a8553a')), 'skills': (steel('#f08a3a'), WOOD, GOLD, steel('#62b8e8')), 'combat': (steel('#d4e4f6'), GOLD, paint('#e03a36')), 'bank': (paint('#b06a2c'), GOLD, paint('#e23a3a', .5)),
    'more': (paint('#f0524a'), paint('#f6bc34'), paint('#3ca8f0')), 'inventory': (paint('#4e9a50'), paint('#c88a4a'), GOLD), 'equipment': (steel('#4c86e4'), GOLD, paint('#f6c83a', .3)), 'table': (steel('#a070f0'), steel('#6a48c0'), paint('#ff4cc4', .9)),
    'shops': (GOLD, steel('#f0a428'), paint('#22b468', .5)), 'quests': (paint('#f4e2b4'), paint('#d83a34'), paint('#7a5230', .05), WOOD), 'season': (paint('#e4483c'), steel('#c0ccdc'), paint('#2eb858', .4), paint('#fbf7ec')), 'achievements': (GOLD, paint('#7c3a22'), paint('#3a78f0', .5)),
    'collections': (IVORY, paint('#1f9a80'), paint('#1a6a5c')), 'bestiary': (paint('#5cb83c'), None, IVORY), 'world': (paint('#58c04c'), WOOD, paint('#2f8af0', .25), steel('#e8a848')), 'kingdoms': (paint('#c8ccd8'), paint('#5a6cc8'), paint('#ffb040', 1.2)),
    'harbour': (paint('#a85a2a'), WOOD, paint('#30b4e8', .5), paint('#fbf7ec'), paint('#f0584a')), 'guilds': (GOLD, WOOD, paint('#12a09a'), paint('#fff0c0', .3)), 'fair': (paint('#fbf7ec'), paint('#f6bc34'), paint('#e83c50'), paint('#3ca8f0')), 'sky': (paint('#a8e4ff', .5), None, paint('#fff2b0', 1.2)),
    'event': (paint('#ff7a2c', .35), None, paint('#ffe070', 1)), 'almanac': (paint('#ffa028', .35), paint('#ffd23c', .35), paint('#2c56c8', .3)), 'character': (paint('#16a8b8'), SKIN, GOLD), 'path': (steel('#e08a4c'), paint('#a08a68'), paint('#e8322e', .3), IVORY, INK),
    'pets': (paint('#ff86b0', .2),), 'arena': (paint('#5ab0ff', .15), paint('#1d4fb0'), paint('#2a6ae0'), GOLD), 'door': (steel('#c8d0dc'), paint('#687084'), paint('#e07c28')), 'clan': (GOLD, None, paint('#cc2436')), 'races': (GOLD, paint('#e8702a'), paint('#1e2030', .02), paint('#fbf7ec')),
    'scores': (GOLD, paint('#b8683a'), paint('#fff2b0', .6), steel('#c8d2e0'), paint('#ffd23c', .5)), 'raids': (paint('#d8283c'), GOLD, GOLD), 'dungeons': (paint('#98a0b0'), steel('#4a5060'), None, lit('#ff7020', 1.6)), 'hunt': (IVORY, paint('#a4683a'), paint('#e8201c', .6)),
    'options': (steel('#9ab0c4'), steel('#5c7088'), paint('#ff9a30', .5)), 'lamp': (steel('#3aa890'), steel('#287868')), 'help': (paint('#3c9cf4', .25),), 'trials': (paint('#7a4ae0'), paint('#5a30b8'), lit('#ffe080', 2), paint('#d8c8ff')),
    'friends': (paint('#f0b02c'), paint('#e0483c'), paint('#3c8cf0'), SKIN, paint('#fbf7ec')), 'boss': (steel('#a8b0c8'), paint('#a81c2c'), paint('#e83040', .5)), 'spin': (GOLD, None, paint('#e8322e', .3)), 'builds': (paint('#5cc84c', .25), WOOD, paint('#f6c83a', .35), paint('#34a8e0', .3)), 'ascend': (GOLD,)}


def icons(I):
    for k, (f, kw) in NAV.items():
        def one(f=f, k=k):
            _own[:] = [m or GOLD for m in HUES[k]]
            try:
                return f()
            finally:
                _own.clear()
        I('nav/' + k, one, **{'bloom': .35, **kw})
