"""What a hero can wear: six paths, plain and grand, and thirteen outfits earned by playing. Always hooded, helmed, masked or worse, so that anyone can be behind them."""
from .core import *
from . import gear as G
from . import goods as Q
from . import beasts as B
from . import wares as V
from . import zoo as Z
from . import keepsakes as K
from .arms import glassy, lit
from .beasts import P_, put, hold, cloak, loin, skin, glow, body, fingers, robe, cowl, plates, helm_on, bracer, greave, eyes, hair
from .gear import tier, wood, leather
from .legends import gold, dark, feather
from .callers import badge, cloth, star

HALF, TAU = math.pi / 2, math.tau
at = lambda A, s=0, v=(0, -.12, .12): tuple(A['hand'][s] + Vector(v))
top = lambda A, v=(0, 0, 0): tuple(A['top'] + Vector(v))
wear = lambda A, t: (bracer(A, tier(t)['m'], tier(t)['t']), greave(A, tier(t)['m'], tier(t)['t']))


def robed(c, hood, eye, trim, props, w=1.0, b=1.0):
    A = body(skin('#b8a898'), w, b, pose='cast', thin=True)
    fingers(A, skin('#b8a898'), .022, .09)
    robe(A, c, trim)
    if hood:
        cowl(A, hood, eye, .36, trim)
    props(A)
    return A


def clad(under, props, w=1.0, b=1.0, pose='ready', c2=None):
    A = body(mat(under, 0, .85, c2, 7, bump=[('weave', 30, .3)], sheen=.3), w, b, pose=pose)
    props(A)
    return A


jerkin = lambda A, hide, s=.47: put(G.tunic, (0, 0, 1.3), (0, 0, 0), (s, s * .98, .43), G.hide_mats(hide)[0], 1)
gaze = lambda A, c, x=.09, y=-.26, z=.18, r=.02: eyes(x, A['top'].y + y, A['top'].z + z, r, c, 5, False)


def shield_on(A, tn, style=None, s=.5, v=(-.06, -.2, .02), rot=(.1, .06, -.35)):
    put(lambda: G.shield(tn, style), at(A, 0, v), rot, s)


def quiver(A, c='#6a4426', fl='#d8e8c0', glow_=None):
    p = A['chest'] + Vector((.26, .34, .18))
    def q():
        lathe([(0, -.8), (.2, -.8), (.24, .4), (.2, .42), (0, .3)], leather(c, '#b88a50'), 30)
        ring(.24, .04, gold(), 40, 8, loc=(0, 0, .36), rot=(HALF, 0, 0)), ring(.215, .03, gold(), 40, 8, loc=(0, 0, -.5), rot=(HALF, 0, 0))
        for i in range(6):
            a = TAU * i / 6
            x, y = .11 * math.cos(a), .11 * math.sin(a)
            tube([(x, y, .2), (x * 1.5, y * 1.5, .86)], .018, wood('oak'), 6)
            for k in range(3):
                plate([(0, 0), (.09, .06), (.09, .26), (0, .3)], .01, glow(glow_, 2) if glow_ else mat(fl, 0, .8), .003, 1, loc=(x * 1.4, y * 1.4, .58), rot=(0, 0, a + k * TAU / 3))
    put(q, tuple(p), (.15, .5, 0), .55)


def bee(p, s=.06, rot=0, queen=False):
    def b():
        ball(1, mat('#f0b020', 0, .5, '#241408', 1, (.46, .54), stretch=(3.2, 0, 0), sheen=.4), 24, 14, scale=(1.5, 1, 1))
        ball(.6, mat('#2c1a10', 0, .6, sheen=.4), 20, 12, loc=(-1.6, 0, .1))
        for s_ in (-1, 1):
            plate(spline([(0, 0), (.6, .7), (.2, 1.9), (-.5, .9)], 18, True), .04, mat('#f4fbff', 0, .08, trans=.55, dirt=0, emit='#c0e8ff', emit_s=.25), .01, 1, loc=(0, 0, .8), rot=(s_ * .7, .3, 0))
            ball(.13, mat('#fff', 0, .1), 10, 8, loc=(-2.05, s_ * .3, .3))
        if queen:
            put(lambda: G.crown('sun', 5, .9), (-1.65, 0, .75), (0, 0, 0), .5)
    put(b, p, (0, 0, rot), s)


def candle(p, s=.1, h=1.0, c='#f8ecd0', e='#ffb040'):
    def f():
        lathe([(0, -h), (.3, -h), (.32, -h + .1), (.28, .3), (.2, .38), (0, .34)], mat(c, 0, .45, sss=.5, sss_col='#ffb040'), 24)
        tube(spline([(.27, 0, .25), (.31, 0, -.1), (.29, 0, -.34)], 10), .06, mat(c, 0, .4, sss=.5), 8)
        ball(.17, glow(e, 7), 18, 12, loc=(0, 0, .72), scale=(.85, .85, 2.0)), ball(.09, glow('#fff8e0', 12), 12, 8, loc=(0, 0, .64), scale=(1, 1, 1.8))
    put(f, p, (0, 0, 0), s)


def bolt(p, s=.3, rot=0, c='#a0d8ff', e=4):
    put(lambda: plate([(.1, .9), (-.36, -.02), (-.04, .02), (-.2, -.9), (.36, .14), (.06, .1), (.34, .9)], .1, glow(c, e), .02, 1), p, (0, rot, 0), s)


def strap(A, c='#4a2c1a', y=-.03):
    p = A['chest']
    tube(spline([tuple(p + Vector((-.3, .0, .16))), tuple(p + Vector((-.08, -.1 + y, .06))), tuple(p + Vector((.16, -.1 + y, -.14))), tuple(p + Vector((.3, .06, -.3)))], 24), .035, leather(c), 8, flat=.5)


# ------------------------------------------------------------------ the six paths
def knight(grand=False):
    t, u = ('celestial', '#38507a') if grand else ('mithril', '#3a4458')
    def p(A):
        plates(A, t, 3 if grand else 2), wear(A, t), helm_on(A, t, 3 if grand else 1, .36)
        cloak(A, '#f0ead8' if grand else '#2c5a9a', 1.4, 0, 3), loin(A, '#c8982c' if grand else '#2c5a9a', .55)
        shield_on(A, 'celestial' if grand else 'steel', 2 if not grand else 8, .62 if grand else .6)
        put(lambda: plate(star(.42), .1, gold(), .03, 2), at(A, 0, (-.06, -.42, .06)), (.1, .06, -.35), .5)
        hold(A, G.sword, 1, (-.5, .35, 0), .62 if grand else .56, (0, 0, .12), t)
        gaze(A, '#ffe8a0' if grand else '#a0d8ff')
        if grand:
            for s in (-1, 1):  # two small banners, because one would have been modest
                b = A['sh'][0 if s < 0 else 1]
                tube([tuple(b + Vector((s * .02, .2, -.1))), tuple(b + Vector((s * .16, .3, .86)))], .016, gold(), 8)
                plate([(0, 0), (.3 * s, -.04), (.26 * s, -.22), (.3 * s, -.4), (0, -.36)][::s], .015, cloth('#c8982c'), .004, 1, loc=tuple(b + Vector((s * .155, .29, .82))), rot=(0, 0, .2 * s))
                ball(.035, gold(), loc=tuple(b + Vector((s * .165, .3, .88))))
    return lambda: clad(u, p, 1.12, 1.1)


def ranger(grand=False):
    def p(A):
        jerkin(A, 'dragonhide' if grand else 'leather')
        cowl(A, '#c8d8b8' if grand else '#4a6a3c', '#ffe070' if grand else '#d8ff90', .37, '#e0b850' if grand else '#a08848')
        cloak(A, '#8aa878' if grand else '#3c5a30', 1.35, .35, 4), loin(A, '#5a3c22', .5), strap(A)
        wear(A, 'ancient' if grand else 'bronze')
        quiver(A, '#7a5a2a' if grand else '#6a4426', '#d8e8c0', '#ffe070' if grand else None)
        hold(A, G.bow, 1, (0, .1, 0), .72, (0, 0, .1), 'world' if grand else 'yew', True)
        for q in range(3):
            put(lambda q=q: feather(mat(('#d8402c', '#f0e0c0', '#6a9a50')[q], 0, .7, sheen=.4), .9, .13), top(A, (.16, .06, .34)), (.3, .5 + q * .28, .2), .5 if grand else .42)
        if grand:
            for q in range(9):
                a = TAU * q / 9
                put(lambda: plate(spline([(0, -.5), (.24, 0), (0, .5), (-.24, 0)], 20, True), .05, mat('#d8e070', 0, .5, emit='#ffe060', emit_s=1.4), .01, 1), (.95 * math.cos(a), .1 + .3 * math.sin(a), 1.0 + .75 * math.sin(a * 1.7)), (0, a, .4), .1)
    return lambda: clad('#4a4a38', p)


def mage(grand=False):
    def p(A):
        H = dict(m=mat('#1c2a5c' if grand else '#3c5a8a', 0, .8, '#0c1230' if grand else '#26406a', 3, bump=[('weave', 40, .2)], sheen=.5), l=gold(), t=gold(), g=glow('#90e0ff', 3))
        put(lambda: G.wizard_hat(H, 0), top(A, (0, -.02, .42)), (-.1, 0, .2), .42)
        cloak(A, '#141c40' if grand else '#26406a', 1.35, .5 if grand else .15, 6)
        hold(A, lambda: G.staff(tier('celestial' if grand else 'steel'), 'willow', 3 if grand else 1), 1, (-.06, .06, 0), .74, (0, 0, .1))
        # a small storm, kept on a short lead
        c = mat('#8a9ab8' if not grand else '#5a6a98', 0, .95, sss=.4, sheen=.3)
        o = A['hand'][0] + Vector((-.02, -.16, .34))
        r = random.Random(3)
        for q in range(12):
            a = TAU * q / 12
            ball(r.uniform(.07, .13), c, 18, 12, loc=tuple(o + Vector((.17 * math.cos(a), .09 * math.sin(a), .05 * math.sin(a * 2) + .03))))
        bolt(tuple(o + Vector((.02, -.05, -.22))), .19, .15), bolt(tuple(o + Vector((-.13, -.02, -.17))), .13, -.2)
        if grand:
            for q in range(6):
                a = TAU * q / 6 + .3
                bolt((1.02 * math.cos(a), .15 + .35 * math.sin(a), 1.15 + .55 * math.sin(a * 1.0 + .8)), .17 + .05 * (q % 2), a, '#c0e4ff', 5)
    return lambda: robed('#223470' if grand else '#4a6a9a', '#1c2a5c' if grand else '#3c5a8a', '#c0f0ff' if grand else '#a0e0ff', '#d8c070', p)


def bearer(grand=False):
    def p(A):
        cloak(A, '#fbf3e0' if grand else '#a8502c', 1.35, .1, 5)
        for s in (0, 1):
            b = A['sh'][s]
            for q in range(3):
                candle(tuple(b + Vector(((q - 1) * .1 * (1 if s else -1) + (.02 if s else -.02), .02 + .05 * (q % 2), .22 + .06 * (q == 1)))), .085, 1.0 + .5 * (q == 1))
        n = 9 if grand else 5
        for q in range(n):  # a ring of them on the hood, burning steadily whatever the weather
            a = TAU * q / n + HALF
            candle(top(A, (.2 * math.cos(a), .2 * math.sin(a) + .02, .5 + (.04 if math.sin(a) < 0 else 0))), .07, .7)
        ring(.21, .025, gold(), 60, 8, loc=top(A, (0, .02, .44)), rot=(HALF, 0, 0))
        put(lambda: V.candle(), at(A, 0, (0, -.14, .2)), (0, 0, .3), .24)
        hold(A, lambda: (tube([(0, 0, -1.6), (0, 0, 1.0)], .05, wood('oak' if not grand else 'maple'), 10), lathe([(0, 1.0), (.12, 1.0), (.4, 1.16), (.42, 1.22), (.1, 1.12), (0, 1.12)], gold(), 40), candle((0, 0, 1.52), .3, 1.0), *[candle((.32 * math.cos(a), .32 * math.sin(a), 1.4), .16, 1.0) for a in np.linspace(0, TAU, 6, endpoint=False)]), 1, (-.06, .06, 0), .68, (0, 0, .1))
        if grand:
            ring(.5, .022, glow('#ffe8a0', 4), 90, 8, loc=top(A, (0, .24, .28)), rot=(0, 0, 0)), ring(.6, .012, gold(), 90, 8, loc=top(A, (0, .25, .28)))
            for q in range(8):
                a = TAU * q / 8 + .2
                candle((1.0 * math.cos(a), .2 + .3 * math.sin(a), 1.2 + .5 * math.sin(a * 2 + .4)), .075, .8)
    return lambda: robed('#fbf6ea' if grand else '#e8d8b8', '#fff8e8' if grand else '#c87040', '#fff0b0' if grand else '#ffd070', '#f0c050', p)


def magpie(grand=False):
    def p(A):
        jerkin(A, 'voidhide' if grand else 'wolfhide')
        cowl(A, '#16181f', '#ffffff' if not grand else '#ffe060', .37, '#e8eaf2' if not grand else '#f0c850')
        cloak(A, '#14161e', 1.35, .6, 7), cloak(A, '#f0f0f4' if not grand else '#2a3a8a', .8, .5, 9), loin(A, '#20222c', .5)
        # a beak to the hood, and tail feathers that catch the light
        tube(spline([top(A, (0, -.28, .22)), top(A, (0, -.46, .2)), top(A, (0, -.6, .09))], 14), lambda t: .075 * (1 - .92 * t), mat('#1c1a24', .3, .25, coat=.8), 12)
        for q in range(7):
            plate(spline([(0, 0), (.09, -.3), (.05, -.95), (-.05, -.95), (-.09, -.3)], 24, True), .02, mat('#1a2a5a' if q % 2 else '#0f3a3a', .5, .22, '#3a1a5a', 3, coat=.7), .006, 1, loc=((q - 3) * .09, .3, .98), rot=(-.35, (q - 3) * -.13, 0))
        strap(A, '#3a2a20'), wear(A, 'ancient' if grand else 'iron')
        for q, f in enumerate((lambda: Q.coin(), lambda: Q.key('#e8b030', '#ffb030'), lambda: K.spoon(), lambda: G.ringitem(gold(), None, 0), lambda: K.thimble())):  # nothing here was stolen. It was all found
            put(f, tuple(A['chest'] + Vector((-.26 + q * .13, -.26 + .02 * abs(q - 2), -.1 - .09 * q))), (0, .2 * (q - 2), 0), .085 if q != 2 else .1)
        hold(A, G.dagger, 1, (-.6, .5, 0), .42, (0, 0, .05), 'ancient' if grand else 'steel')
        put(lambda: Q.coin(), at(A, 0, (0, -.12, .16)), (0, .3, .2), .16)
        if grand:
            put(lambda: G.crown('sun', 9, .8), top(A, (.02, -.02, .44)), (.1, .22, 0), .3)
            for q in range(9):
                a = TAU * q / 9
                put([lambda: Q.coin(), lambda: gem(.5, .5, glassy('#ff5070', 1.2)), lambda: gem(.5, .5, glassy('#50c8ff', 1.2))][q % 3], (.98 * math.cos(a), .15 + .3 * math.sin(a), 1.15 + .6 * math.sin(a + .9)), (0, a, .3), .085)
    return lambda: clad('#23252e', p)


def keeper(grand=False):
    def p(A):
        y = A['chest'].y
        if grand:
            plates(A, 'ancient', 2), wear(A, 'ancient'), cloak(A, '#241a10', 1.3, 0, 2), loin(A, '#e8a820', .5)
            for s in (-1, 1):  # wings, folded
                for q in range(2):
                    plate(spline([(0, 0), (.5, .3), (.95, .05), (.8, -.35), (.2, -.3)], 40, True), .012, mat('#fff4d8', 0, .06, trans=.55, coat=1, emit='#ffd070', emit_s=.12, dirt=0), .003, 1, loc=(s * .16, .34 + q * .04, 1.42 - q * .3), rot=(0, (-.55 + q * .7) if s > 0 else math.pi + (.55 - q * .7), 0), scale=(1, 1, 1 if s > 0 else -1))
        else:
            loin(A, '#e8d8b0', .62), wear(A, 'bronze')
            put(V.apron, (0, y - .04, 1.02), (0, 0, 0), (.4, .42, .42))
        put(V.veil, top(A, (0, -.01, .3)), (0, 0, 0), .4 if not grand else .42)
        ball(.17, skin('#6a5040'), loc=top(A, (0, .02, .12)), scale=(1, 1, 1.15))
        gaze(A, '#ffd060', .07, -.17, .14, .022)
        if grand:
            put(lambda: G.crown('sun', 7, .9), top(A, (0, -.01, .5)), (0, 0, 0), .19)
        put(lambda: V.smoker('bronze' if not grand else 'ancient'), at(A, 1, (.04, -.12, .06)), (0, 0, .25), .27)
        def comb():
            fr = wood('maple')
            for x in (-.62, .62):
                box((.1, .16, 1.1), fr, .02, loc=(x, 0, 0))
            box((1.5, .16, .12), fr, .02, loc=(0, 0, .55)), box((1.3, .16, .1), fr, .02, loc=(0, 0, -.52))
            h = mat('#f0a820', 0, .2, '#d88410', 5, trans=.2, coat=1, emit='#ffa010', emit_s=.35)
            for i in range(6):
                for j in range(5):
                    lathe([(0, -.05), (.1, -.05), (.115, .05), (.08, .05), (.07, -.02), (0, -.02)], h, 6, 'Y', loc=(-.48 + i * .19 + (.095 if j % 2 else 0) * .9, 0, -.36 + j * .18), smooth=10)
        put(comb, at(A, 0, (-.04, -.16, .1)), (0, 0, -.25), .34)
        r = random.Random(8)
        for q in range(9 if not grand else 13):
            a = TAU * q / (9 if not grand else 13) + r.uniform(-.2, .2)
            bee((r.uniform(.72, 1.0) * math.cos(a), -.1 + .35 * math.sin(a), 1.15 + .7 * math.sin(a * 1.0) + r.uniform(-.1, .1)), .042 + (.012 if grand else 0), a + r.uniform(-1, 1))
        if grand:
            bee(top(A, (.62, -.2, .42)), .085, .4, True)
    return lambda: clad('#2c2016' if grand else '#efe6d0', p, 1.05 if grand else 1.0, 1.05 if grand else 1.0, c2=None if grand else '#e0d4b8')


# ------------------------------------------------------------------ earned by playing
def straw(p, n=14, l=.2, sp=.09, seed=0, down=True):
    r = random.Random(seed)
    m = mat('#e8c050', 0, .8, '#c8983a', 6)
    for q in range(n):
        a = TAU * r.random()
        d = Vector((math.cos(a) * sp, math.sin(a) * sp, -l if down else l)) * r.uniform(.7, 1.3)
        tube([p, tuple(Vector(p) + d)], .009, m, 5)


def scarecrow():
    def p(A):
        jerkin(A, 'boarhide'), loin(A, '#6a5030', .5), strap(A, '#c8a868')
        for (v, c) in (((-.2, -.27, -.06), '#c84a3a'), ((.18, -.28, .06), '#4a7ab0'), ((.1, -.27, -.24), '#e0b040')):
            plate([(-.09, -.08), (.08, -.1), (.1, .08), (-.08, .1)], .02, cloth(c), .005, 1, loc=tuple(A['chest'] + Vector(v)), rot=(.05, .1, 0))
        sack = mat('#d0b078', 0, .95, '#b08c54', 6, bump=[('weave', 24, 1)])
        k = Clay((-.5, -.5, -.4), (.5, .5, .6), 90, .05)
        k.ball((0, 0, .12), (.24, .24, .27)).limb((0, 0, -.1), (0, 0, -.2), .12, .17)
        put(lambda: (k.mesh(sack), ring(.13, .035, wood('oak'), 30, 8, loc=(0, 0, -.1), rot=(HALF, 0, 0)), [ball(.045, dark(), loc=(s * .09, -.21, .15), scale=(1, .4, 1.2)) for s in (-1, 1)], [ball(.016, glow('#ffb040', 7), loc=(s * .09, -.235, .15)) for s in (-1, 1)],
                     tube(spline([(-.14, -.2, .02), (-.06, -.235, -.02), (.06, -.235, -.02), (.14, -.2, .02)], 20), .012, dark(), 6), [tube([(x, -.25, .02), (x, -.24, -.05)], .008, dark(), 5) for x in (-.08, 0, .08)]), top(A, (0, 0, .06)), (0, .06, 0), 1.12)
        hm = mat('#d8b050', 0, .85, '#a87a30', 8, bump=[('weave', 20, 1)])
        put(lambda: (lathe(spline([(0, .62), (.2, .56), (.34, .2), (.4, .02), (.86, -.06), (.9, -.1), (.4, -.05)], 30), hm, 50, smooth=60), ring(.385, .05, cloth('#a83a2c'), 50, 8, loc=(0, 0, .06), rot=(HALF, 0, 0), flat=1.5)), top(A, (0, 0, .33)), (.1, .12, 0), .56)
        for i in (0, 1):
            straw(tuple(A['hand'][i]), 16, .2, .1, i), straw(tuple(A['foot'][i] + Vector((0, 0, .2))), 14, .16, .1, i + 4)
        straw(top(A, (0, -.02, -.08)), 26, .16, .2, 9)
        hold(A, lambda: (tube([(0, 0, -1.6), (0, 0, .9)], .05, wood('oak'), 10), [tube(spline([(0, 0, .85), (x, 0, .95), (x, 0, 1.6)], 16), .035, tier('iron')['m'], 8) for x in (-.24, 0, .24)]), 1, (-.06, .1, 0), .66, (0, 0, .1))
        put(lambda: Z.bird('#1c1a24', '#2a2834', '#e0a030', 'hen'), tuple(A['sh'][0] + Vector((-.04, 0, .1))), (0, 0, -.4), .2)
    return clad('#7a5a34', p)


def chicken():
    """nobody has ever explained why, and nobody has ever asked twice"""
    w, r_, y = mat('#fbf4e4', 0, .85, '#efe0c0', 4, sheen=.6), mat('#d8302c', 0, .5, sheen=.3), mat('#f0a020', 0, .4, coat=.4)
    A = body(mat('#e8b050', 0, .7), 1.0, 1.0, pose='ready')
    c = Clay((-.9, -.9, .35), (.9, .95, 1.85), 100, .08)
    c.ball((0, .02, 1.12), (.5, .46, .5)).ball((0, -.04, 1.5), (.3, .28, .3)).limb((0, .3, 1.1), (0, .66, 1.4), .24, .1)
    hair(c.mesh(w), '#fbf4e4', .1, 9000, 1, (0, .1, -.05), '#f0e0c0', .018)
    p = A['top']
    k = Clay((-.5, -.6, -.4), (.5, .5, .6), 90, .05)
    k.ball((0, 0, .14), (.27, .27, .3)).ball((0, -.24, .08), (.15, .1, .17), sub=True, k=.03)
    put(lambda: (hair(k.mesh(w), '#fbf4e4', .05, 6000, 1, (0, .1, -.03), '#f0e0c0', .012), [ball(.1 - .012 * abs(q - 1), r_, loc=(0, -.12 + q * .12, .46 - .03 * abs(q - 1)), scale=(.5, 1, 1.1)) for q in range(4)],
                 [ball(.075, mat('#fff', 0, .2, coat=1), loc=(s * .16, -.2, .28)) for s in (-1, 1)], [ball(.035, dark(), loc=(s * .165, -.265, .285)) for s in (-1, 1)],
                 cone(.1, .0, .26, y, 10, loc=(0, -.36, .24), rot=(HALF + .15, 0, 0)), [ball(.07, r_, loc=(s * .05, -.29, -.09), scale=(.7, .5, 1.3)) for s in (-1, 1)], ball(.13, mat('#14101a', 0, .9), loc=(0, -.17, .07), scale=(1, .4, 1.15)), [ball(.02, glow('#ffd070', 6), loc=(s * .055, -.235, .09)) for s in (-1, 1)]), tuple(p + Vector((0, -.02, .1))), (0, 0, 0), 1.15)
    for s in (0, 1):
        for q in range(6):
            t = q / 6
            e = A['sh'][s].lerp(A['elbow'][s], t * 1.6) if t < .6 else A['elbow'][s].lerp(A['hand'][s], (t - .6) * 2.2)
            plate(spline([(0, .05), (.11, -.12), (.03, -.4), (-.06, -.38), (-.1, -.1)], 20, True), .03, w, .01, 1, loc=tuple(e), rot=(0, (.35 if s else -.35), .2 * q))
        f = A['foot'][s]
        for a in (-.5, 0, .5):
            tube([tuple(f + Vector((0, 0, .02))), tuple(f + Vector((.24 * math.sin(a), -.26 * math.cos(a), -.05)))], lambda t: .04 * (1 - .5 * t), y, 8)
    for q in range(7):
        plate(spline([(0, 0), (.1, .3), (.02, .7), (-.09, .3)], 20, True), .03, w, .008, 1, loc=(0, .55, 1.32), rot=(-.6, (q - 3) * .2, 0))
    put(lambda: V.egg('#f4e0c0'), tuple(A['hand'][0] + Vector((-.02, -.14, .1))), (0, 0, 0), .2)


def ghost():
    """a bedsheet. It is very clearly a bedsheet"""
    s_ = mat('#f0f2fa', 0, .85, '#dde2f2', 3, bump=[('weave', 44, .12), ('noise', 3, .5, (4, 4, .5))], sheen=.5)
    c = Clay((-1.1, -.9, -.05), (1.1, .9, 2.25), 120, .1)
    c.ball((0, 0, 1.78), (.27, .28, .31)).limb((0, 0, 1.5), (0, .02, .1), .27, .5)
    # there is nobody in particular under here, so in a fight the sheet is told where its hands are
    from .stances import now
    arms, hands = now.get('arms'), []
    for s in (-1, 1):
        e, h = (Vector((s * .49, -.13, 1.47)), Vector((s * .78, -.26, 1.5))) if not arms else (Vector((s * .24, 0, 1.45)) + Vector(v) * 1.12 for v in arms[(s + 1) // 2])
        hands.append(h)
        c.limb((s * .2, 0, 1.45), tuple(e), .16, .14).limb(tuple(e), tuple(h), .14, .11)
        m = e.lerp(h, .3) if arms else Vector((s * .5, -.12, 1.38))
        c.limb(tuple(m), (m.x + s * .1, m.y - .02, max(.5, m.z - .56)), .12, .05, k=.16)
    if arms:
        now['A'] = {'hand': hands, 'top': Vector((0, 0, 1.95)), 'chest': Vector((0, -.2, 1.35)), 'foot': [Vector((-.19, -.2, .07)), Vector((.19, -.2, .07))], 'sh': [Vector((-.24, 0, 1.45)), Vector((.24, 0, 1.45))]}
    a = np.arctan2(c.Y, c.X)
    c.d = c.d + .035 * np.sin(a * 11 + .8 * np.sin(c.Z * 3)) * np.clip(1.35 - c.Z, 0, 1)
    c.d = np.maximum(c.d, .1 + .07 * np.sin(a * 9) - c.Z)
    c.mesh(s_)
    for s in (-1, 1):
        ball(.075, mat('#0a0810', 0, .95), loc=(s * .11, -.262, 1.8), scale=(1, .35, 1.35)), ball(.018, glow('#c0d8ff', 7), loc=(s * .11, -.3, 1.8))
        ball(.12, leather('#5a3018'), loc=(s * .19, -.2, .07), scale=(1, 1.5, .6))
    plate([(-.11, -.1), (.1, -.12), (.12, .1), (-.09, .11)], .015, cloth('#8ab0e0', '#5a80b8'), .004, 1, loc=(.27, -.38, .86), rot=(.25, .2, 0)), [tube([(.16 + q * .06, -.42 + .012 * q, .97), (.17 + q * .06, -.41 + .012 * q, 1.02)], .008, dark(), 5) for q in range(4)]
    if not arms:
        put(lambda: Q.charm('#a0c8ff', '#80b0ff', 'lantern'), (.86, -.36, 1.2), (0, 0, 0), .26)


def nightshift():
    st = mat('#e8ecf8', 0, .9, '#5a7ac0', 1.6, (.47, .53), stretch=(5.5, 0, 0), sheen=.4)
    A = body(st, 1.0, 1.05, pose='ready', belly=.25)
    p = A['top']
    c = Clay((-.9, -.6, .5), (.9, .6, 1.6), 100, .07)
    c.ball((0, .0, 1.32), (.38, .28, .3)).limb((0, 0, 1.2), (0, 0, .82), .33, .37)
    c.mesh(st)
    [ball(.03, gold(), loc=(0, -.35 + .03 * abs(q - 1), 1.36 - q * .17)) for q in range(3)]
    ball(.2, skin('#8a7060'), loc=tuple(p + Vector((0, 0, .13))), scale=(1, 1, 1.15))
    # an eye mask with better eyes drawn on it
    plate(spline([(-.2, .06), (0, .05), (.2, .06), (.21, -.05), (.05, -.05), (0, -.01), (-.05, -.05), (-.21, -.05)], 40, True), .05, cloth('#3a3a7a'), .015, 1, loc=tuple(p + Vector((0, -.2, .18))))
    for s in (-1, 1):
        ball(.045, mat('#fff', 0, .4), loc=tuple(p + Vector((s * .1, -.235, .185))), scale=(1, .3, 1)), ball(.02, dark(), loc=tuple(p + Vector((s * .1 + .008, -.25, .18))))
    cp = mat('#e8ecf8', 0, .9, '#5a7ac0', 1.6, (.47, .53), stretch=(0, 0, 5.5), sheen=.4)
    tube(spline([tuple(p + Vector(v)) for v in ((0, .02, .22), (.0, .04, .5), (.14, .06, .74), (.36, .02, .72), (.46, -.02, .5))], 40), lambda t: .25 * (1 - t) ** .75 + .025, cp, 26), ring(.225, .05, cloth('#f8f8ff'), 40, 8, loc=tuple(p + Vector((0, .02, .27))), rot=(HALF, 0, 0)), ball(.085, cloth('#f8f8ff'), loc=tuple(p + Vector((.47, -.03, .44))))
    put(lambda: V.candle(), at(A, 1, (.02, -.1, .16)), (0, 0, .4), .24)
    def bear():
        f = mat('#a87848', 0, .95, '#8a5c34', 5, sheen=.5)
        ball(.34, f, scale=(1, .8, 1.1)), ball(.27, f, loc=(0, -.02, .5)), [ball(.1, f, loc=(s * .2, 0, .72)) for s in (-1, 1)], [ball(.12, f, loc=(s * .32, -.12, .08), scale=(1, 1, 1.5), rot=(0, s * .6, 0)) for s in (-1, 1)], [ball(.14, f, loc=(s * .2, -.2, -.36)) for s in (-1, 1)]
        ball(.11, mat('#e0c098', 0, .9), loc=(0, -.23, .45), scale=(1, .8, .8)), ball(.035, dark(), loc=(0, -.33, .48)), [ball(.03, dark(), loc=(s * .1, -.25, .56)) for s in (-1, 1)]
    put(bear, at(A, 0, (.06, -.16, .08)), (0, .3, .3), .42)
    for s in (0, 1):
        f = A['foot'][s]
        ball(.13, cloth('#c85a7a', '#a83a5c'), loc=tuple(f + Vector((0, -.08, .02))), scale=(1, 1.6, .7)), ball(.06, cloth('#ffe8f0'), loc=tuple(f + Vector((0, -.22, .1))))


def captain():
    def p(A):
        jerkin(A, 'leather'), cloak(A, '#1c3a6a', 1.35, 0, 3), loin(A, '#f0e8d8', .5), wear(A, 'bronze'), strap(A, '#c8a050')
        ball(.2, mat('#141018', 0, .9), loc=top(A, (0, .0, .14)), scale=(1, 1, 1.15)), gaze(A, '#90e0ff', .075, -.2, .16, .022)
        # a scarf up to the nose and a hat down to it
        tube(spline([top(A, (-.22, -.08, .04)), top(A, (0, -.24, .02)), top(A, (.22, -.08, .04)), top(A, (0, .16, .06)), top(A, (-.22, -.08, .04))], 40), .085, cloth('#c83a34'), 10)
        h = mat('#16264a', 0, .7, sheen=.5)
        o = spline([(-1.0, .02), (-.6, .42), (0, .5), (.6, .42), (1.0, .02), (.5, -.08), (0, -.02), (-.5, -.08)], 60, True)
        put(lambda: (plate(o, .1, h, .03, 2, loc=(0, -.3, .06), rot=(.15, 0, 0)), plate(o, .1, h, .03, 2, loc=(0, .26, .06), rot=(-.15, 0, 0)), ball(.5, h, loc=(0, 0, .0), scale=(1.1, .7, .75)), tube([(x[0], -.38, x[1] + .06) for x in o[:32]], .035, gold(), 8), plate(star(.2), .06, gold(), .015, 1, loc=(0, -.42, .26))), top(A, (0, 0, .33)), (0, 0, .1), .44)
        for s in (0, 1):
            b = A['sh'][s]
            lathe([(0, .05), (.13, .04), (.16, 0), (0, -.02)], gold(), 30, loc=tuple(b + Vector((0, 0, .1)))), [tube([tuple(b + Vector((.14 * math.cos(a), .14 * math.sin(a), .1))), tuple(b + Vector((.17 * math.cos(a), .17 * math.sin(a), -.02)))], .012, gold(), 5) for a in np.linspace(0, TAU, 16, endpoint=False)]
        [ball(.028, gold(), loc=tuple(A['chest'] + Vector((s * .11, -.27, .1 - q * .13)))) for s in (-1, 1) for q in range(3)]
        hold(A, G.scimitar, 1, (-.5, .4, 0), .52, (0, 0, .05), 'steel')
        put(lambda: V.telescope(1), at(A, 0, (0, -.12, .1)), (0, -.8, .2), .34)
    return clad('#2c3a5a', p)


def diver():
    def p(A):
        put(lambda: V.diver('helm'), top(A, (0, 0, .15)), (0, 0, 0), .42)
        lt = leather('#5a3a20', '#a87840')
        ring(.3, .05, lt, 50, 8, loc=(0, .0, .98), rot=(HALF, 0, 0), flat=1.6), strap(A, '#5a3a20')
        for i in (0, 1):
            ring(.1, .035, tier('bronze')['m'], 30, 8, loc=tuple(A['elbow'][i].lerp(A['hand'][i], .75)), rot=(HALF, 0, 0))
            f = A['foot'][i]
            box((.22, .42, .1), tier('iron')['m'], .03, loc=tuple(f + Vector((0, -.08, -.04)))), ring(.1, .04, lt, 26, 8, loc=tuple(f + Vector((0, 0, .1))), rot=(HALF, 0, 0))
        tube(spline([top(A, (0, .3, .3)), top(A, (.3, .5, .6)), top(A, (.7, .35, .5)), top(A, (.85, .2, 1.0))], 50), .045, mat('#3a2a24', 0, .6, bump=[('weave', 14, 1)]), 10)
        for q in range(7):
            ball(.03 + .013 * q, glassy('#c0ecff', .5, .8), loc=top(A, (-.5 + .05 * math.sin(q * 2), -.1, .1 + q * .13)))
        put(lambda: V.shell_pearl(), at(A, 0, (0, -.14, .1)), (0, 0, 0), .26)
        hold(A, lambda: (tube([(0, 0, -1.4), (0, 0, 1.0)], .045, wood('oak'), 10), cone(.1, 0, .5, tier('bronze')['m'], 8, loc=(0, 0, 1.25)), [plate([(0, 0), (.16, -.1), (0, -.26)][::s], .03, tier('bronze')['m'], .006, 1, loc=(s * .06, 0, 1.2)) for s in (-1, 1)]), 1, (-.1, .15, 0), .62, (0, 0, .1))
    return clad('#c8a868', p, 1.05, 1.1, c2='#a8844a')


def baker():
    def p(A):
        w = mat('#fbf8f0', 0, .85, sheen=.4, bump=[('weave', 36, .2)])
        put(V.apron, (0, A['chest'].y - .02, 1.02), (0, 0, 0), (.42, .44, .42)), loin(A, '#f4f0e6', .5)
        ball(.2, skin('#c89a74'), loc=top(A, (0, 0, .13)), scale=(1, 1, 1.15))
        # flour, mostly
        plate(spline([(-.17, .0), (-.1, .06), (0, .03), (.1, .06), (.17, .0), (.09, -.03), (0, .0), (-.09, -.03)], 40, True), .05, mat('#f4e8d0', 0, .9, sheen=.3), .015, 1, loc=top(A, (0, -.22, .06))), gaze(A, '#1a1008', .075, -.19, .17, .022)
        k = Clay((-.7, -.7, -.3), (.7, .7, .9), 90, .08)
        k.limb((0, 0, 0), (0, 0, .3), .29, .3)
        for q in range(7):
            a = TAU * q / 7
            k.ball((.24 * math.cos(a), .24 * math.sin(a), .5), (.2, .2, .2))
        k.ball((0, 0, .6), (.28, .28, .16)).box((0, 0, -.2), (1, 1, .2), sub=True)
        put(lambda: (k.mesh(w), ring(.3, .05, w, 40, 8, loc=(0, 0, .04), rot=(HALF, 0, 0), flat=1.7)), top(A, (0, .01, .32)), (.04, .1, 0), .86)
        hold(A, lambda: (lathe([(0, -.62), (.2, -.6), (.22, 0), (.2, .6), (0, .62)], wood('maple'), 30), [tube([(0, 0, s * .6), (0, 0, s * .95)], .07, wood('oak'), 10) for s in (-1, 1)]), 1, (-.3, .5, 0), .5, (0, 0, .15))
        put(lambda: (lathe([(0, -.05), (.95, -.05), (1.0, .02), (0, .0)], wood('oak'), 40), put(lambda: Q.pie(), (0, 0, .42), (-.5, 0, 0), .7)), at(A, 0, (-.05, -.18, .1)), (0, 0, 0), .32)
        r = random.Random(1)
        [ball(r.uniform(.012, .03), mat('#fff', 0, .9), 8, 6, loc=tuple(A['chest'] + Vector((r.uniform(-.3, .3), -.27 + r.uniform(-.02, .02), r.uniform(-.4, .15))))) for _ in range(16)]
    return clad('#8ab0c8', p, 1.12, 1.2)


def miner():
    def p(A):
        jerkin(A, 'boarhide', .5), loin(A, '#4a3424', .45), wear(A, 'iron'), strap(A)
        ball(.2, skin('#a88468'), loc=top(A, (0, 0, .13)), scale=(1, 1, 1.12)), gaze(A, '#fff0c0', .075, -.2, .15, .02)
        k = Clay((-.5, -.5, -.6), (.5, .5, .3), 90, .05)  # a beard that could be mined itself
        k.ball((0, -.1, -.02), (.2, .13, .14)).limb((0, -.14, -.1), (0, -.2, -.42), .17, .05)
        put(lambda: hair(k.mesh(mat('#b05a28', 0, .9)), '#b05a28', .12, 6000, 1, (0, -.03, -.1), '#e08a40', .014), top(A, (0, -.04, .08)), (0, 0, 0), 1)
        m = tier('iron')
        put(lambda: (lathe(spline([(0, .42), (.26, .36), (.4, .1), (.41, 0), (.52, -.03), (.52, -.06), (.36, -.03)], 30), m['m'], 50, smooth=60), tube(spline([(0, .42, .02), (0, .2, .38), (0, -.2, .4), (0, -.42, .06)], 24), .04, m['t'], 8), lathe([(0, -.02), (.15, -.02), (.17, .1), (.13, .12), (0, .06)], gold(), 28, 'Y', loc=(0, -.46, .2), rot=(math.pi, 0, 0)), ball(.1, glow('#fff0b0', 14), loc=(0, -.56, .2), scale=(1, .5, 1))), top(A, (0, 0, .27)), (.03, 0, 0), .62)
        spot = point(top(A, (0, -.8, .4)), 24, '#ffe0a0')
        hold(A, G.pickaxe, 1, (-.3, .3, 0), .62, (0, 0, .1), 'steel')
        put(lambda: (rock(.42, mat('#5a5660', 0, .8), 3), [gem(.14, .16, glassy(c, 1.0), loc=v, rot=r_) for c, v, r_ in (('#50d8ff', (.1, -.36, .16), (1.2, .2, 0)), ('#ff6080', (-.24, -.3, .02), (1.3, -.5, 0)), ('#80ff90', (.2, -.3, -.18), (1.4, .5, 0)))]), at(A, 0, (0, -.14, .1)), (0, 0, 0), .42)
    return clad('#5a4a3a', p, 1.15, 1.2)


def champion():
    def p(A):
        jerkin(A, 'leather'), cloak(A, '#a81c34', 1.35, 0, 2), loin(A, '#a81c34', .5), wear(A, 'ancient')
        ball(.2, mat('#f4f0e8', 0, .35, coat=.5), loc=top(A, (0, .0, .14)), scale=(1, 1, 1.18))
        # a white mask with a painted smile, and a hat with somebody in it
        [plate(spline([(-.055, 0), (0, .05), (.055, 0), (0, -.02)], 20, True), .03, dark(), .005, 1, loc=top(A, (s * .085, -.2, .19)), rot=(0, 0, s * .3)) for s in (-1, 1)], [ball(.014, glow('#ffd060', 8), loc=top(A, (s * .085, -.225, .195))) for s in (-1, 1)]
        tube(spline([top(A, (-.11, -.185, .07)), top(A, (0, -.215, .025)), top(A, (.11, -.185, .07))], 20), .014, mat('#d8203c', 0, .4), 6), [ball(.03, mat('#f08a9a', 0, .7), loc=top(A, (s * .14, -.165, .1)), scale=(1, .4, 1)) for s in (-1, 1)]
        put(lambda: V.hat('ringmaster'), top(A, (0, 0, .36)), (.06, .14, 0), .36)
        [ball(.03, gold(), loc=tuple(A['chest'] + Vector((s * .1, -.27, .1 - q * .13)))) for s in (-1, 1) for q in range(3)]
        def rib():
            c = cloth('#f0c040', '#d89a20')
            for q in range(14):
                a = TAU * q / 14
                plate(spline([(0, 0), (.15, .2), (0, .5), (-.15, .2)], 14, True), .05, c, .01, 1, rot=(0, a, 0))
            [plate([(-.12, 0), (.12, 0), (.16, -.9), (0, -.75), (-.1, -.9)], .03, c, .008, 1, loc=(s * .14, .03, -.2), rot=(0, s * -.2, 0)) for s in (-1, 1)]
            lathe([(0, .08), (.26, .06), (.28, 0), (0, -.02)], mat('#fff8e8', 0, .5), 36, 'Y', rot=(math.pi, 0, 0)), plate(star(.17), .05, gold(), .01, 1, loc=(0, -.1, 0))
        put(rib, tuple(A['chest'] + Vector((-.2, -.3, .02))), (0, 0, -.2), .28)
        hold(A, lambda: (tube([(0, 0, -.9), (0, 0, .9)], .05, dark(), 10), ball(.14, gold(), loc=(0, 0, .98)), [lathe([(.052, 0), (.062, 0), (.062, .12), (.052, .12)], gold(), 16, loc=(0, 0, z)) for z in (-.6, .7)]), 1, (-.3, .3, 0), .5, (0, 0, .1))
        put(lambda: Z.bird('#ffd850', '#f0b830', '#f08020', 'hen'), at(A, 0, (0, -.12, .06)), (0, 0, -.5), .2)
    return clad('#241c28', p)


def monarch():
    def p(A):
        m = mat('#a81838', 0, .75, '#7a0c24', 3, sheen=.7, bump=[('weave', 40, .15)])
        cloak(A, '#9a1430', 1.5, 0, 8)
        er = mat('#fbf6ec', 0, .95, sheen=.6)
        c = Clay((-.9, -.7, .7), (.9, .7, 1.8), 100, .08)
        y = A['chest'].y + .2
        c.ball((0, y, 1.42), (.42, .3, .16)).limb((-.2, y - .24, 1.4), (-.13, y - .3, .85), .09, .07).limb((.2, y - .24, 1.4), (.13, y - .3, .85), .09, .07)
        hair(c.mesh(er), '#fbf6ec', .06, 6000, 1, (0, 0, -.05), '#fff', .014)
        r = random.Random(4)
        for q in range(13):
            a = -math.pi * (q + .5) / 13
            put(lambda: plate(spline([(0, .5), (.16, 0), (.05, -.5), (-.05, -.5), (-.16, 0)], 14, True), .1, dark(), .02, 1), (.4 * math.cos(a), y + .3 * math.sin(a) - .02, 1.42 + r.uniform(-.05, .05)), (0, 0, a + HALF), .07)
        put(lambda: G.crown('sun', 9, .95), top(A, (0, -.02, .42)), (.06, 0, 0), .33), ball(.17, m, loc=top(A, (0, -.0, .42)), scale=(1, 1, .8))
        hold(A, lambda: (tube([(0, 0, -1.0), (0, 0, .9)], .05, gold(), 12), ring(.13, .03, gold(), 30, 8, loc=(0, 0, 1.05)), gem(.14, .2, glassy('#60d0ff', 2), loc=(0, 0, 1.2)), [ball(.05, gold(), loc=(0, 0, z)) for z in (-1.0, -.4, .3, .85)]), 1, (-.1, .2, 0), .6, (0, 0, .1))
        put(lambda: (ball(.5, mat('#3a7ab8', .2, .2, '#4a9a50', 2.4, (.48, .54), coat=1)), ring(.52, .06, gold(), 60, 10, rot=(HALF, 0, 0)), tube([(0, 0, .5), (0, 0, .8)], .04, gold(), 8), tube([(-.12, 0, .68), (.12, 0, .68)], .04, gold(), 8)), at(A, 0, (0, -.14, .16)), (0, .1, 0), .3)
    return robed('#c89a3c', '#f4e8d0', '#ffe090', '#f0c850', p, 1.05, 1.05)


def beast():
    def p(A):
        jerkin(A, 'wolfhide', .5), loin(A, '#5a4634', .5), wear(A, 'bronze'), cloak(A, '#5a4030', 1.35, .8, 11)
        f = lambda c: mat(c, 0, .9, sheen=.4)
        k = Clay((-.8, -.6, 1.2), (.8, .7, 1.8), 90, .08)
        k.ball((0, .06, 1.52), (.46, .3, .14))
        hair(k.mesh(f('#6a5040')), '#6a5040', .2, 9000, 1, (0, .06, -.1), '#c8a880', .022)
        ball(.19, mat('#141018', 0, .9), loc=top(A, (0, 0, .12)), scale=(1, 1, 1.15)), gaze(A, '#ff9040', .075, -.19, .13, .024)
        put(lambda: Q.skull(mat('#e8dcc0', 0, .5, '#b8a070', 4, wear='#fff', bump=[('noise', 9, .3)]), 'dragon'), top(A, (0, -.06, .36)), (.25, 0, 0), .33)
        [put(lambda s=s: tube(spline([(0, 0, 0), (s * .3, .05, .2), (s * .55, .0, .6), (s * .4, -.1, 1.0)], 26), lambda t: .1 * (1 - t) + .012, mat('#d8c8a0', 0, .45, '#8a7450', 4, coat=.4), 12), top(A, (s * .12, .02, .4)), (0, 0, 0), .55) for s in (-1, 1)]
        for q in range(7):
            cone(.03, 0, .14, mat('#f4ead0', 0, .4), 8, loc=tuple(A['chest'] + Vector(((q - 3) * .07, -.28 + .01 * abs(q - 3), .12 - .03 * (3 - abs(q - 3))))), rot=(math.pi, 0, 0))
        hold(A, G.battleaxe, 1, (-.4, .32, 0), .6, (0, 0, .1), 'ancient')
    return clad('#6a5444', p, 1.15, 1.15)


def stargazer():
    def p(A):
        cloak(A, '#10143a', 1.5, .1, 4)
        r = random.Random(12)
        for q in range(60):
            a = r.uniform(0, TAU)
            z = r.uniform(.12, 1.3)
            e = .43 - .2 * z + .012
            ball(r.choice((.008, .012, .018)), glow(('#fff0c0', '#c0d0ff', '#ffd0f0')[q % 3], 7), 8, 6, loc=(e * math.cos(a), e * math.sin(a), z))
        P = [(-.24, 1.02), (-.1, .8), (.06, .86), (.18, .62), (.08, .4), (-.12, .46)]
        pts = [(x, -(.44 - .2 * z) - .015, z) for x, z in P]
        tube(pts, .005, glow('#a0b8ff', 3), 5), [put(lambda: plate(star(.5, .38), .1, glow('#fff0b0', 6), .02, 1), q, (0, 0, 0), .06) for q in pts]
        ring(.42, .02, gold(), 80, 8, loc=top(A, (0, .2, .26)), rot=(0, .3, 0)), [put(lambda: plate(star(.5), .1, glow('#ffe080', 5), .02, 1), top(A, (.42 * math.cos(a), .2, .26 + .42 * math.sin(a))), (0, 0, 0), .11) for a in np.linspace(.3, TAU + .3, 7, endpoint=False)]
        put(lambda: V.telescope(1), at(A, 1, (0, -.1, .14)), (0, -.9, .2), .36)
        put(lambda: (plate(star(.7), .22, mat('#ffe890', .3, .15, emit='#ffc840', emit_s=2.4), .06, 3), ball(.95, glassy('#a0c0ff', .15, .93))), at(A, 0, (0, -.16, .2)), (0, .2, 0), .17)
    return robed('#1a2058', '#141a48', '#fff0b0', '#c8d0ff', p)


def sheep():
    def p(A):
        w = mat('#f6f0e2', 0, .95, '#e4d8bc', 5, sheen=.6)
        r = random.Random(6)
        ps = []
        for q in range(150):
            z = r.uniform(.72, 1.58)
            a = r.uniform(0, TAU)
            e = .36 + .06 * math.sin((z - .72) * 3.4)
            ps.append((e * math.cos(a), .02 + e * .8 * math.sin(a), z))
        for i in (0, 1):
            for t in np.linspace(.1, 1.3, 9):
                v = A['sh'][i].lerp(A['elbow'][i], min(t, 1)) if t <= 1 else A['elbow'][i].lerp(A['hand'][i], t - .9)
                ps += [tuple(v + Vector((r.uniform(-.07, .07), r.uniform(-.07, .07), r.uniform(-.06, .06)))) for _ in range(3)]
        [ball(r.uniform(.075, .115), w, 14, 10, loc=v) for v in ps]
        for q in range(46):  # the hood
            a, b = r.uniform(0, TAU), r.uniform(-.3, 1.4)
            v = Vector((.23 * math.cos(a) * math.cos(b), .23 * math.sin(a) * math.cos(b) + .03, .18 + .26 * math.sin(b)))
            if not (v.y < -.08 and v.z < .3):
                ball(r.uniform(.07, .1), w, 14, 10, loc=top(A, v))
        ball(.19, mat('#2c2422', 0, .85, sheen=.4), loc=top(A, (0, -.03, .14)), scale=(1, 1, 1.15)), gaze(A, '#ffe0a0', .075, -.21, .16, .024)
        for s in (-1, 1):
            put(lambda s=s: plate(spline([(0, 0), (s * .3, .08), (s * .42, -.06), (s * .26, -.12)][::s], 20, True), .07, mat('#2c2422', 0, .85), .02, 1), top(A, (s * .2, -.03, .24)), (0, s * .25, 0), .62)
        put(lambda: K.bell_small(), top(A, (0, -.3, -.1)), (0, 0, 0), .17), ring(.22, .025, leather('#a83a2c'), 40, 8, loc=top(A, (0, -.04, -.03)), rot=(HALF, 0, 0))
        hold(A, lambda: tube(spline([(0, 0, -1.6), (0, 0, .9), (.06, 0, 1.25), (.34, 0, 1.4), (.5, 0, 1.15), (.4, 0, .95)], 50), .05, wood('willow'), 10), 1, (-.06, .06, 0), .66, (0, 0, .1))
    return clad('#3a302c', p)


# ------------------------------------------------------------------ in the order the game numbers them, after the first twelve heroes
PATHS = [knight, ranger, mage, bearer, magpie, keeper]
DEEDS = [scarecrow, chicken, ghost, nightshift, captain, diver, baker, miner, champion, monarch, beast, stargazer, sheep,
         lambda: __import__(__package__ + '.tower', fromlist=['tower']).bellhop(), lambda: __import__(__package__ + '.tower', fromlist=['tower']).summit()]


def outfits():
    D, n = {}, 13
    for g in (False, True):
        for f in PATHS:
            D[f'hero_{n}'] = P_(f(g), .26, .04)
            n += 1
    for f in DEEDS:
        D[f'hero_{n}'] = P_(f, .24, .04)
        n += 1
    return D


# ------------------------------------------------------------------ badges for the paths, the parts people play in a raid, and every move
def emblems():
    J = {}
    F = lambda fn, s=.62, v=(0, -.3, 0), rot=(0, 0, 0): lambda: put(fn, v, rot, s)
    flame = lambda k=1.0: (lambda: B.flames((0, 0, 0), 1.0, .3, '#ff7a18', '#ffe490', 13, 3, 3.4))
    drop = lambda c, e: lathe(spline([(0, .78), (.12, .5), (.4, .02), (.42, -.28), (.24, -.52), (0, -.58)], 40), mat(c, 0, .06, trans=.3, coat=1, emit=e, emit_s=.45), 50, smooth=80, scale=(1, .5, 1))
    J['knight'] = ('#1c3a6a', F(lambda: G.shield('steel', 2), .56))
    J['ranger'] = ('#2c4a22', F(lambda: G.bow('yew', True), .56, rot=(0, .6, 0)))
    J['mage'] = ('#1c2460', lambda: bolt((.0, -.3, 0), .74, .1, '#a0d8ff', 3))
    J['candle'] = ('#6a3418', F(V.candle, .62, (0, -.3, -.02)))
    J['magpie'] = ('#17181f', lambda: [put(lambda: feather(mat(c, .3, .3, coat=.6, sheen=.4), 1.4, .24), (x, -.26, -.5), (0, r, 0), .8) for c, x, r in (('#f0f0f6', -.1, -.4), ('#2a4a9a', .0, 0), ('#4a4e60', .1, .4))])
    J['bees'] = ('#7a4c10', lambda: bee((.0, -.3, -.12), .25, .35))
    # knight
    J['bash'] = ('#23467a', lambda: (put(lambda: G.shield('steel', 1), (-.12, -.3, -.02), (0, -.3, 0), .5), [plate([(0, 0), (.07, .3), (-.07, .3)], .05, glow('#ffe080', 4), .01, 1, loc=(.42 + .06 * math.cos(a), -.3, .32 + .06 * math.sin(a)), rot=(0, HALF - a, 0)) for a in np.linspace(-1.2, 2.6, 6)]))
    J['hold'] = ('#23467a', F(lambda: G.shield('mithril', 4), .54))
    J['nottoday'] = ('#23467a', lambda: (put(lambda: Q.skull(mat('#e8e0d0', 0, .5), 'man'), (0, -.24, 0), (0, 0, .3), .5), tube([(-.56, -.52, .56), (.56, -.52, -.56)], .075, mat('#e03030', 0, .3, emit='#ff2020', emit_s=.7), 10), ring(.76, .065, mat('#e03030', 0, .3, emit='#ff2020', emit_s=.7), 60, 10, loc=(0, -.34, 0))))
    # ranger
    ar = lambda x, r, s=.6: put(lambda: G.arrow('steel', 1), (x, -.3, 0), (0, r, 0), s)
    J['two'] = ('#3c5a26', lambda: (ar(-.16, .5), ar(.16, .5)))
    J['breath'] = ('#3c5a26', lambda: (ring(.52, .05, gold(), 60, 8, loc=(0, -.24, 0)), ring(.26, .04, gold(), 50, 8, loc=(0, -.24, 0)), ball(.1, glow('#ff5030', 6), loc=(0, -.3, 0)), [tube([(x * .4, -.24, z * .4), (x * .72, -.24, z * .72)], .04, gold(), 8) for x, z in ((1, 0), (-1, 0), (0, 1), (0, -1))]))
    J['everything'] = ('#3c5a26', lambda: [ar(math.sin(a) * .22, a, .52) for a in np.linspace(-.9, .9, 5)])
    # mage
    J['loose'] = ('#26307c', lambda: (bolt((-.22, -.3, .05), .52, .1), bolt((.24, -.3, -.05), .44, -.15, '#d0e8ff')))
    J['slow'] = ('#26307c', lambda: (put(lambda: (lathe(spline([(0, .8), (.46, .78), (.44, .5), (.07, .05), (.07, -.05), (.44, -.5), (.46, -.78), (0, -.8)], 50), glassy('#c0e8ff', .3, .85), 44, smooth=70), [lathe([(0, z - .06), (.56, z - .06), (.56, z + .06), (0, z + .06)], gold(), 40) for z in (-.82, .82)], ball(.3, mat('#f0c860', 0, .8), loc=(0, 0, -.6), scale=(1, 1, .5))), (0, -.32, 0), (0, .25, 0), .62)))
    J['fallingstar'] = ('#26307c', lambda: (plate(star(.4), .16, mat('#ffe060', .4, .2, emit='#ffb830', emit_s=1.4), .05, 3, loc=(-.2, -.3, -.2)), [tube(spline([(-.06 + q * .1, -.24, .02 + .1 * (2 - q)), (.3 + q * .1, -.2, .4 + .1 * (2 - q)), (.5 + q * .06, -.16, .62 + .06 * (2 - q))], 14), lambda t: .05 * (1 - t) + .008, glow(('#ffd060', '#fff0c0', '#ff9030')[q], 3), 8) for q in range(3)]))
    # candlebearer
    J['warm'] = ('#8a4a1c', lambda: (put(lambda: plate(spline([(0, -.72), (-.72, .06), (-.62, .56), (-.22, .6), (0, .3), (.22, .6), (.62, .56), (.72, .06)], 60, True), .26, mat('#ff8a50', 0, .2, coat=.8, emit='#ff5a20', emit_s=.7, wear='#ffe0c0'), .1, 3), (0, -.26, -.02), (0, 0, 0), .72), candle((0, -.5, .02), .2, .9)))
    J['oil'] = ('#8a4a1c', lambda: put(flame(), (0, -.26, -.5), (0, 0, 0), .95))
    J['dawn'] = ('#8a4a1c', lambda: (lathe([(0, -.03), (.36, -.03), (.36, .03), (0, .03)], glow('#ffe070', 3), 50, 'Y', loc=(0, -.26, -.12)), [tube([(.46 * math.cos(a), -.24, -.12 + .46 * math.sin(a)), (.72 * math.cos(a), -.24, -.12 + .72 * math.sin(a))], .045, glow('#ffc040', 3), 8) for a in np.linspace(0, math.pi, 7)], box((1.3, .1, .12), gold(), .03, loc=(0, -.32, -.2)), box((.9, .1, .1), gold(), .03, loc=(0, -.32, -.42))))
    # magpie
    J['sand'] = ('#2a2c3a', lambda: (put(lambda: (ball(.5, mat('#f8f4ea', 0, .2, coat=1), scale=(1.4, .5, .8)), ball(.24, mat('#4a8ad0', 0, .1, coat=1), loc=(0, -.2, 0), scale=(1, .4, 1)), ball(.11, dark(), loc=(0, -.29, 0), scale=(1, .4, 1))), (0, -.24, .04), (0, 0, 0), .8), [ball(.035, mat('#e8c878', 0, .9), 10, 8, loc=(random.Random(q).uniform(-.6, .6), -.52, random.Random(q + 90).uniform(-.5, .5))) for q in range(34)]))
    J['fingers'] = ('#2a2c3a', F(lambda: Q.coin(), .72, (0, -.3, .14)))
    J['notthere'] = ('#2a2c3a', lambda: (plate(spline([(0, .7), (.4, .4), (.44, -.6), (.24, -.44), (0, -.62), (-.24, -.44), (-.44, -.6), (-.4, .4)], 50, True), .1, mat('#a8b8e0', 0, .3, trans=.7, coat=.5, emit='#8090e0', emit_s=.35), .04, 2, loc=(0, -.26, 0)), [ball(.05, glow('#fff', 6), loc=(s * .14, -.34, .24)) for s in (-1, 1)]))
    # beekeeper
    J['girls'] = ('#8a5a14', lambda: [bee(v, s, r) for v, s, r in (((-.26, -.3, .26), .12, .3), ((.28, -.34, .1), .13, -.2), ((-.12, -.36, -.18), .15, .5), ((.3, -.3, -.4), .1, .1), ((.06, -.26, .5), .09, 2.8))])
    J['honey'] = ('#8a5a14', lambda: put(lambda: drop('#f8a818', '#ff9010'), (0, -.3, -.04), (0, 0, 0), .9))
    J['queen'] = ('#8a5a14', lambda: bee((0, -.3, -.16), .25, .35, True))
    # the four parts in a raid
    J['guard'] = ('#2a4a8a', F(lambda: G.shield('ancient', 1), .56))
    J['striker'] = ('#8a2020', lambda: (put(lambda: G.sword('steel'), (0, -.28, -.08), (0, .72, 0), .5), put(lambda: G.sword('steel'), (0, -.34, -.08), (0, -.72, 0), .5)))
    J['mender'] = ('#1f6a4a', lambda: (box((1.0, .2, .32), mat('#f8fff4', 0, .3, coat=.6, emit='#a0ffc0', emit_s=.3), .07, loc=(0, -.28, 0)), box((.32, .2, 1.0), mat('#f8fff4', 0, .3, coat=.6, emit='#a0ffc0', emit_s=.3), .07, loc=(0, -.28, 0))))
    J['helper'] = ('#6a4a9a', lambda: put(V.gears, (0, -.3, 0), (0, 0, 0), .62))
    return J


def icons(K_):
    for k, (c, f) in emblems().items():
        K_('paths/' + k, lambda c=c, f=f: badge(c, f), bloom=.4)
