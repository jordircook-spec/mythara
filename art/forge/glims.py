"""Glims: twelve small lights, each the shape of whatever it came off, and five settings for them that get grander as they get brighter."""
from .core import *
from .gear import tier, HALF
from .legends import gold
from .beasts import P_, put, cloak, hair, skin

TAU = math.tau


def dim(c, k):
    return tuple(x * k for x in srgb(c)[:3])


def arc(r, a, b, n=24, x=0.0, z=0.0):
    return [(x + r * math.cos(t), z + r * math.sin(t)) for t in np.linspace(a, b, n)]


def star(n, r, q, turn=HALF):
    return [((r if i % 2 == 0 else q) * math.cos(turn + math.pi * i / n), (r if i % 2 == 0 else q) * math.sin(turn + math.pi * i / n)) for i in range(n * 2)]


FLAME = spline([(0, .95), (.2, .5), (.52, .12), (.5, -.42), (.2, -.72), (-.2, -.72), (-.5, -.42), (-.5, .02), (-.22, .42)], 60, True)
# the outline of each, and the smaller, brighter one that burns in the middle of it
SHAPES = {
    'candle': ('#ffc23c', '#fff6c0', [(FLAME, (1, 1, 0, 0)), (FLAME, (.5, .52, .01, -.26))]),
    'hearth': ('#ff5a1e', '#ffd070', [(spline([(-.1, .92), (.1, .5), (.42, .72), (.44, .3), (.78, .1), (.66, -.5), (.3, -.74), (-.3, -.74), (-.68, -.5), (-.74, .02), (-.42, .2), (-.4, .6)], 80, True), (1, 1, 0, 0)), (FLAME, (.62, .56, 0, -.26))]),
    'glowworm': ('#4fe03a', '#e6ffb0', [(None, None)]),
    'firefly': ('#c8f020', '#ffffd0', [(None, None)]),
    'moon': ('#9cb8ff', '#ffffff', [(arc(.86, math.radians(50), math.radians(310), 50) + arc(.68, math.radians(283), math.radians(77), 44, .38), (1, 1, .1, 0)), (arc(.86, math.radians(50), math.radians(310), 50) + arc(.68, math.radians(283), math.radians(77), 44, .38), (.66, .7, -.06, 0))]),
    'beacon': ('#ff5a4a', '#fff2b8', [(None, None)]),
    'foxfire': ('#14d8a4', '#d0fff0', [(None, None)]),
    'catseye': ('#ffa01e', '#fff0a0', [(arc(1.02, math.radians(32), math.radians(148), 30, 0, -.54) + arc(1.02, math.radians(212), math.radians(328), 30, 0, .54), (1, 1.18, 0, 0))]),
    'forge': ('#ff3a1e', '#ffe0a0', [(star(4, .98, .3), (1, 1, 0, 0)), (star(4, .98, .3, HALF + math.pi / 4), (.56, .56, 0, 0)), (star(4, .98, .36), (.5, .5, 0, 0))]),
    'deep': ('#1e8cff', '#c0f0ff', [(spline([(.02, .95), (.3, .4), (.6, -.06), (.54, -.52), (.16, -.78), (-.2, -.78), (-.56, -.52), (-.58, -.06), (-.26, .4)], 70, True), (1, 1, 0, 0))]),
    'storm': ('#9a68ff', '#f4ecff', [([(.3, .98), (-.52, .02), (-.06, .02), (-.34, -.96), (.54, .2), (.08, .2), (.52, .98)], (1, 1, 0, 0)), ([(.3, .98), (-.52, .02), (-.06, .02), (-.34, -.96), (.54, .2), (.08, .2), (.52, .98)], (.56, .6, 0, .02))]),
    'dawn': ('#ff78c4', '#ffe8b0', [(None, None)]),
}


def glass(c, e):
    return mat(c, 0, .1, dim(c, .5), 3, emit=c, emit_s=e, coat=1, dirt=0)


def body(k, e):
    c, h, parts = SHAPES[k]
    g, core = glass(c, .35 + e * .12), mat(h, 0, .3, emit=h, emit_s=1.0 + e * .25, dirt=0)
    for q, (o, t) in enumerate(parts):
        if o is None:
            continue
        sx, sz, x, z = t
        plate([(a * sx + x, b * sz + z) for a, b in o], .3 if q == 0 else .1, g if q == 0 else core, .09 if q == 0 else .02, 3 if q == 0 else 1, loc=(0, 0 if q == 0 else -.17 - .03 * q, 0))
    if k == 'glowworm':  # curled up, with a lamp at the end of it that she is rather proud of
        p = spline([(.52, 0, .5), (.1, 0, .72), (-.46, 0, .5), (-.56, 0, -.1), (-.22, 0, -.56), (.34, 0, -.5), (.5, 0, -.06), (.2, 0, .16)], 60)
        for q in range(0, 60, 5):
            f = q / 59
            ball(.25 - .1 * f, g if q > 14 else core, 20, 14, loc=(p[q][0], p[q][1] - .05 * f, p[q][2]))
        for s in (-1, 1):
            ball(.04, mat('#16240e', 0, .2), 12, 8, loc=(.14 + s * .07, -.3, .2))
    elif k == 'firefly':
        ball(.34, core, loc=(0, 0, -.42), scale=(1, .9, 1.35)), ball(.27, g, loc=(0, 0, .12)), ball(.2, mat('#4a5a14', 0, .3, coat=.6), loc=(0, -.02, .48))
        for s in (-1, 1):
            plate([(x * s, z) for x, z in spline([(.06, .22), (.5, .74), (.94, .62), (.84, .1), (.36, -.02)], 40, True)][::s], .05, mat('#f4ffc0', 0, .1, emit='#e8ff80', emit_s=.7, alpha=.75, dirt=0), .015, loc=(0, .08, 0))
            tube([(s * .06, 0, .62), (s * .18, -.02, .84), (s * .32, -.04, .9)], .022, g, 8)
    elif k == 'beacon':  # a lamp room, and the light going round
        for s in (-1, 1):
            plate([(s * .2, .12), (s * 1.05, .5), (s * 1.05, -.18), (s * .2, .0)][::s], .05, mat('#fff0a8', 0, .5, emit='#ffd860', emit_s=.45 + e * .08, alpha=.75, dirt=0), .01, loc=(0, .1, .1))
        lathe([(0, -.9), (.44, -.9), (.3, -.1), (.38, -.06), (.38, .02), (0, .02)], mat('#fff6e8', 0, .4, emit='#ffe8d0', emit_s=.35, dirt=0), 30), lathe([(0, .42), (.38, .42), (.02, .84), (0, .84)], g, 30)
        ball(.25, core, loc=(0, 0, .2)), ball(.06, core, loc=(0, 0, .88))
        for z in (-.66, -.36):
            lathe([(0, 0), (.475 - .175 * (z + .84), 0), (.44 - .175 * (z + .84), .2), (0, .2)], g, 30, loc=(0, 0, z - .06))
    elif k == 'foxfire':  # three of them, on a bit of old wood
        for x, z, r, h in ((0, .28, .5, .8), (-.5, -.22, .3, .44), (.46, -.14, .34, .5)):
            lathe([(0, 0), (r * .2, 0), (r * .15, h), (0, h)], mat('#c8fff0', 0, .4, emit='#70ffd8', emit_s=.7 + e * .2, dirt=0), 20, loc=(x, 0, z - h))
            lathe([(0, .02), (r * .3, -.04), (r, -.06), (r * .92, .12), (r * .5, .34), (0, .42)], g, 36, loc=(x, 0, z))
            for q in range(4):
                ball(r * .11, core, 12, 8, loc=(x + r * .5 * math.cos(q * 1.7 + .6), -r * .62, z + .16 + .1 * math.sin(q * 2.3)))
        tube(spline([(-.82, 0, -.66), (-.2, -.05, -.6), (.3, 0, -.68), (.84, 0, -.58)], 20), .13, mat('#5a4030', 0, .9, '#33241c', 5, bump=[('grain', 5, .6)]), 12)
    elif k == 'catseye':
        ball(.44, glass('#ffc83c', .9 + e * .3), loc=(0, -.06, 0), scale=(1, .5, 1))
        plate(spline([(0, .46), (.1, 0), (0, -.46), (-.1, 0)], 30, True), .08, mat('#1a0e06', 0, .1, coat=1), .015, loc=(0, -.3, 0)), ball(.07, core, 14, 10, loc=(.17, -.32, .17))
    elif k == 'deep':
        tube(spline([(-.3, -.2, .1), (-.14, -.24, .42), (.16, -.24, .3), (.14, -.24, .02)], 24), .03, mat('#0a2a5a', 0, .4), 8), ball(.2, core, loc=(.12, -.22, -.16))
        for x, z, r in ((-.28, -.4, .07), (.32, -.46, .05), (-.1, -.58, .04)):
            ball(r, mat('#e0f8ff', 0, .1, emit='#a0e0ff', emit_s=.8, dirt=0), 12, 8, loc=(x, -.2, z))
    elif k == 'dawn':  # the sun, with half of it still to come
        plate(arc(.52, 0, math.pi, 40, 0, -.2), .28, core, .05, 2)
        for q in range(7):
            a = math.pi * (q + .5) / 7
            plate([(math.cos(a + s * .1) * r, math.sin(a + s * .1 * (1 if r < .7 else .25)) * r - .2) for s, r in ((-1, .62), (-1, 1.06 if q % 2 else .94), (1, 1.06 if q % 2 else .94), (1, .62))][::-1], .14, g, .03)
        for z, w in ((-.34, .96), (-.54, .7), (-.72, .4)):
            box((w * 2, .2, .11), g, .05, loc=(0, 0, z))


def setting(r, c):
    """what it sits in: nothing at all, then bronze, then silver, then gold, and then something that is showing off"""
    if r == 1:
        return
    bz, sv, gd = mat('#a8683a', 1, .3, '#6a3c20', 5, wear='#f0c08c'), mat('#c8d0dc', 1, .2, '#8a94a8', 5, wear='#ffffff'), gold()
    m = {2: bz, 3: sv, 4: gd, 5: gd}[r]
    lathe([(0, .26), (1.1, .26), (1.1, .3), (0, .3)], mat(dim(c, .07), 0, .25, dim(c, .03), 2, emit=c, emit_s=.015 * r, dirt=0), 60, 'Y')
    ring(1.14, .07 if r < 4 else .085, m, 80, 12, loc=(0, .16, 0))
    if r == 2:
        for q in range(4):
            a = math.pi / 4 + q * HALF
            ball(.1, m, 16, 10, loc=(1.14 * math.cos(a), .12, 1.14 * math.sin(a)))
    if r >= 3:
        for q in range(4 if r == 3 else 8):
            a = (math.pi / 4 if r == 3 else 0) + q * TAU / (4 if r == 3 else 8)
            lo, hi, w = (1.0, 1.42, .15) if r == 3 else (1.14, 1.58 if q % 2 == 0 else 1.4, .13)
            u, v = (math.cos(a), math.sin(a)), (-math.sin(a), math.cos(a))
            plate([(u[0] * lo + v[0] * w, u[1] * lo + v[1] * w), (u[0] * hi, u[1] * hi), (u[0] * lo - v[0] * w, u[1] * lo - v[1] * w)][::-1], .12, m, .025, loc=(0, .14, 0))
    if r == 5:
        ring(1.3, .035, mat(c, 0, .2, emit=c, emit_s=3.2, dirt=0), 80, 10, loc=(0, .2, 0))
        for q in range(8):
            a = math.pi / 8 + q * TAU / 8
            ball(.085, mat('#ffffff', 0, .1, emit=c, emit_s=3.5, dirt=0), 14, 10, loc=(1.34 * math.cos(a), .06, 1.34 * math.sin(a)))


def glim(k, r):
    body(k, r)
    setting(r, SHAPES[k][0])


def icons(I):
    for k in SHAPES:
        for r in range(1, 6):
            I(f'{k}_{r}', lambda k=k, r=r: glim(k, r), rot=(0, 0, .18 if r == 1 else 0), tilt=.04, bloom=.3, pad=1.5 if r == 1 else 1.16 if r == 2 else 1.06)


# ------------------------------------------------------------------ Sconce, who looks after them, and is careful to wear the glasses
def jar():
    """a jam jar with a few of them in it"""
    lathe([(0, -.55), (.42, -.55), (.46, -.48), (.46, .2), (.36, .36), (.36, .46), (.33, .46), (.33, .34), (.42, .18), (.42, -.46), (0, -.5)], mat('#d8f0ff', 0, .04, alpha=.22, coat=1, dirt=0), 50)
    lathe([(0, .44), (.4, .44), (.4, .58), (.36, .62), (0, .62)], gold(), 40)
    ring(.3, .03, gold(), 40, 8, loc=(0, 0, .8))
    for x, z, c, r in ((-.16, -.3, '#ffb83c', .15), (.17, -.26, '#4ab0ff', .13), (.02, -.02, '#ff78c4', .13), (-.2, .1, '#7cf05a', .1), (.2, .12, '#ff6a3a', .11)):
        ball(r, mat(c, 0, .2, emit=c, emit_s=3.2, dirt=0), 20, 14, loc=(x, -.03, z))


def npcs(person):
    D = {}

    def moth(A):
        p = Vector(A['top'])
        m = skin('#e8dcc8', '#c8b090', .7)

        def h():
            k = Clay((-.5, -.6, -.45), (.5, .5, .6), 95, .06)
            k.ball((0, 0, .08), (.25, .23, .24)).ball((0, -.16, -.02), (.13, .1, .1))
            o = k.mesh(m)
            hair(o, '#f0e6d2', .075, 7000, 1, (0, .05, -.03), '#c8a880', .012)
            for s in (-1, 1):  # smoked glasses: a moth has to be sensible about lamps
                lathe([(0, -.02), (.118, -.02), (.118, .012), (0, .03)], mat('#14202a', .2, .06, coat=1), 40, 'Y', loc=(s * .125, -.29, .12), rot=(0, 0, s * .22))
                ring(.12, .018, gold(), 50, 8, loc=(s * .125, -.305, .12), rot=(0, 0, s * .22))
                ball(.022, mat('#ffffff', 0, .1, emit='#ffffff', emit_s=1.2, dirt=0), 10, 8, loc=(s * .125 - .045, -.33, .165))
                w = spline([(s * .09, -.1, .28), (s * .2, -.16, .5), (s * .42, -.18, .66), (s * .6, -.16, .62)], 26)  # feelers, like two ferns
                tube(w, .016, mat('#a87c4c', 0, .7), 8)
                for q in range(3, 25, 2):
                    a, l = Vector(w[q]), .13 * math.sin(math.pi * (q + 3) / 29)
                    for t in (-1, 1):
                        tube([tuple(a), tuple(a + Vector((-s * .5 * l * t, -.02, l * t)))], .008, mat('#c89a64', 0, .8), 5)
            tube([(-.02, -.32, .13), (.02, -.32, .13)], .014, gold(), 6)
        put(h, tuple(p), (0, 0, 0), 1.06)

    def props(A):
        c, t = Vector(A['chest']), Vector(A['top'])
        for q in range(26):  # a ruff
            a = TAU * q / 26
            ball(.115, mat('#f4ead8', 0, 1, '#d8c4a4', 8, sheen=.8), 14, 10, loc=tuple(c + Vector((.36 * math.cos(a), .29 * math.sin(a), .13 + .04 * math.sin(q * 2.7)))))
        w1, w2 = mat('#b88a5c', 0, .8, '#8a5c3c', 3, sheen=.6, bump=[('weave', 40, .2)]), mat('#f0dcb8', 0, .8, sheen=.5)
        for s in (-1, 1):
            for o, z in (([(.05, .1), (.6, .8), (1.3, .95), (1.42, .5), (1.05, -.05), (.3, -.25)], .28), ([(.05, 0), (.8, -.1), (1.05, -.6), (.8, -1.1), (.35, -1.0), (.1, -.4)], .1)):
                f = [(x * s, y) for x, y in spline(o, 50, True)][::s]
                plate(f, .05, w1, .015, 1, loc=tuple(c + Vector((0, .36, z))), rot=(0, 0, s * .3))
                plate([(x * .93 + s * .03, y * .93 + .02) for x, y in f], .05, w2 if z < .2 else mat('#d8ac78', 0, .8, '#a87448', 3, sheen=.5), .01, 1, loc=tuple(c + Vector((0, .335, z))), rot=(0, 0, s * .3))
            for r, k, y in ((.21, '#3a2418', .30), (.14, '#ffb83c', .28), (.07, '#1a1010', .26)):  # an eye on each, to worry owls with
                lathe([(0, 0), (r, 0), (r, .02), (0, .02)], mat(k, 0, .5, emit=k, emit_s=.5 if r == .14 else 0), 30, 'Y', loc=tuple(c + Vector((s * .98, y + s * s * .06, .86))))
        put(jar, tuple(A['hand'][1] + Vector((.02, -.12, -.16))), (0, .05, 0), .62)
    D['sconce'] = P_(lambda: person('#3a4a6a', None, moth, trim='#ffc860', w=.86, b=.94, props=props), .2)
    return D
