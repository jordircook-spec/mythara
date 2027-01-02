"""Down the Old Well: Pennyfall, the Low Dark, who lives there, what bites there, and what they all leave behind."""
from .core import *
from . import gear as G
from . import goods as Q
from . import beasts as B
from . import wares as V
from . import zoo as Z
from .gear import tier, leather, wood, HALF
from .legends import gold, dark, curl
from .arms import lit, glassy
from .beasts import P_, put, glow, body, fingers, hold, loin, made, robe, cowl, cloak, skin, hair, facing, beast, flames, plates, helm_on, bracer, greave, skullhead

R_ = random.Random
DIAG = (0, math.radians(45), 0)
paper = lambda c='#f0e6cc', e=None, s=.25: mat(c, 0, .8, tuple(x * .82 for x in srgb(c)[:3]), 4, bump=[('noise', 7, .2)], sss=.2, **(dict(emit=e, emit_s=s) if e else {}))
ink = lambda c='#2c2018': mat(c, 0, .8, dirt=0)
COPPER = lambda: mat('#b06a3a', 1, .3, '#4a9078', 5, (.62, .76), wear='#ffc890', bump=[('noise', 12, .12)])
STAR = lambda R=.62, r=.32, n=5: [(math.cos(a) * (R if i % 2 == 0 else r), math.sin(a) * (R if i % 2 == 0 else r)) for i, a in enumerate(np.linspace(HALF, HALF + TAU, n * 2, endpoint=False))]
WARM, COLD = '#ffd890', '#9ab4ff'


# ------------------------------------------------------------------ pennies and paper
def penny(s=1.0, loc=(0, 0, 0), rot=(0, 0, 0), m=None, mark='well'):
    m = m or COPPER()
    o = [lathe([(0, -.05), (.5, -.05), (.57, -.075), (.62, -.05), (.62, .05), (.57, .075), (.5, .05), (0, .05)], m, 52, 'Y'), ring(.47, .018, m, 50, 6, loc=(0, -.055, 0))]
    if mark == 'well':
        o += [plate([(-.2, -.26), (.2, -.26), (.2, .0), (-.2, .0)], .04, m, .01, 1, loc=(0, -.06, 0)), plate([(-.3, .2), (.3, .2), (0, .4)], .04, m, .01, 1, loc=(0, -.06, -.02))] + [tube([(x, -.065, 0), (x, -.065, .22)], .025, m, 6) for x in (-.16, .16)]
    elif mark == 'star':
        o.append(plate(STAR(.34, .15), .05, m, .012, 1, loc=(0, -.06, 0)))
    return group(o, loc, rot, s)


def slip(w=1.1, h=.62, lines=3, m=None, loc=(0, 0, 0), rot=(0, 0, 0), s=1.0, c=None, seed=0):
    """a wish slip: a bit of paper with handwriting on it"""
    r = R_(seed)
    m = m or paper()
    o = [plate(spline([(-w / 2, -h / 2), (0, -h / 2 - .01), (w / 2, -h / 2), (w / 2 + .01, 0), (w / 2, h / 2), (0, h / 2 + .01), (-w / 2, h / 2), (-w / 2 - .01, 0)], 40, True), .02, m, .004, 1, dome=.03)]
    for q in range(lines):
        z = h * (.28 - q * .56 / max(1, lines - 1)) if lines > 1 else 0
        L = w * (.78 if q < lines - 1 else .46)
        o.append(tube([(-w * .39 + L * t, -.045, z + .012 * math.sin(t * 40 + q)) for t in np.linspace(0, 1, 26)], .011, c or ink(), 5))
    return group(o, loc, rot, s)


def crane(c='#f4ecd8', e='#ffe0a0', s=1.0, loc=(0, 0, 0), rot=(0, 0, 0)):
    """a wish, folded until it could fly"""
    def f():
        m = paper(c, e, .5)
        for g in (-1, 1):
            obj([(0, -.3, 0), (0, .3, 0), (g * .95, .12, .62), (g * .5, -.2, .2)], [(0, 1, 2), (0, 2, 3)] if g < 0 else [(2, 1, 0), (3, 2, 0)], m, 10)
        obj([(0, -.3, .05), (-.1, 0, -.06), (.1, 0, -.06), (0, .32, .05), (0, 0, .12), (0, -.8, .44), (0, -.72, .3), (0, .85, .5), (0, .7, .34)], [(0, 4, 1), (0, 2, 4), (1, 4, 3), (2, 3, 4), (1, 2, 0), (1, 3, 2), (0, 5, 6), (6, 5, 0), (4, 5, 0), (0, 5, 4), (3, 7, 8), (8, 7, 3), (4, 3, 7), (7, 3, 4)], m, 10)
        obj([(0, -.8, .44), (0, -1.02, .36), (.03, -.8, .38), (-.03, -.8, .38)], [(0, 1, 2), (0, 3, 1), (1, 3, 2)], m, 10)
    return group(made(f), loc, rot, s)


def specs(loc, s=1.0, rot=(0, 0, 0)):
    return group([*[ring(.1, .014, gold(), 30, 8, loc=(g * .12, 0, 0)) for g in (-1, 1)], tube([(-.03, 0, .02), (0, -.01, .04), (.03, 0, .02)], .011, gold(), 6), *[ball(.09, glassy('#d8f0ff', .15), loc=(g * .12, 0, 0), scale=(1, .2, 1)) for g in (-1, 1)]], loc, rot, s)


# ------------------------------------------------------------------ people
def mouse(A, c='#b8a08a', c2='#8a7460', S=1.0, ear='#d8a098'):
    m = skin(c, c2, .6)
    def h():
        k = Clay((-.6, -.7, -.45), (.6, .5, .7), 95, .06)
        k.ball((0, 0, .06), (.2, .2, .19)).limb((0, -.12, .01), (0, -.34, -.05), .12, .04)
        hair(k.mesh(m), c, .05, 7000, 1, (0, .05, -.03), c2, .011)
        ball(.035, mat('#d88080', 0, .2, coat=1), loc=(0, -.385, -.05))
        for g in (-1, 1):
            lathe([(0, -.02), (.19, -.01), (.2, .02), (0, .03)], m, 30, 'Y', loc=(g * .21, .03, .3), rot=(0, g * .2, g * .2))
            lathe([(0, -.03), (.13, -.03), (0, -.02)], mat(ear, 0, .6, sss=.3), 26, 'Y', loc=(g * .21, .02, .3), rot=(0, g * .2, g * .2))
            ball(.032, mat('#100a08', 0, .05, coat=1), loc=(g * .095, -.17, .1))
            for q in range(3):
                tube([(g * .05, -.32, -.05 - .01 * q), (g * .26, -.33, -.01 - .05 * q)], .004, paper('#ffffff'), 4)
    put(h, tuple(A['top'] + Vector((0, -.02, .1))), (0, 0, .12), 1.15 * S)


def toad(A, c='#7a8a4a', c2='#4a5a30'):
    m = mat(c, 0, .5, c2, 5, bump=[('noise', 9, .5), ('cells', 9, .5)], coat=.3, sss=.15, wear='#c8d088')
    def h():
        k = Clay((-.6, -.6, -.45), (.6, .5, .6), 95, .08)
        k.ball((0, 0, .02), (.3, .24, .18)).ball((0, -.1, -.06), (.28, .2, .12)).ball((0, -.02, -.16), (.24, .2, .12))
        for g in (-1, 1):
            k.ball((g * .16, -.06, .17), .1, k=.05)
        k.limb((-.24, -.24, -.045), (.24, -.24, -.045), .01, .01, k=.02, sub=True)
        k.mesh(m)
        for g in (-1, 1):
            ball(.085, mat('#e0b040', 0, .05, coat=1), loc=(g * .17, -.1, .185))
            ball(.05, mat('#120c08', 0, .05, coat=1), loc=(g * .175, -.155, .185), scale=(1.4, .5, .7))
        specs((0, -.235, .17), 1.35)
    put(h, tuple(A['top'] + Vector((0, -.03, .12))), (0, 0, .1), 1.15)


def dog(A, c='#8a7a68', c2='#c8c0b0'):
    m = skin(c, c2, .6)
    def h():
        k = Clay((-.55, -.85, -.45), (.55, .55, .6), 95, .06)
        k.ball((0, 0, .08), (.2, .22, .2)).limb((0, -.14, .02), (0, -.42, -.06), .12, .09).ball((0, -.34, -.12), (.12, .12, .07))
        hair(k.mesh(m), c, .06, 7000, 1, (0, .05, -.05), c2, .012)
        ball(.05, mat('#0c0a0c', 0, .1, coat=1), loc=(0, -.52, -.02), scale=(1.2, .8, .8))
        for g in (-1, 1):
            plate(spline([(0, .1), (.13, .02), (.15, -.3), (.05, -.42), (-.04, -.25)], 26, True), .04, m, .012, 2, loc=(g * .19, .0, .16), rot=(0, 0, g * 1.0))
            ball(.028, mat('#1c1008', 0, .05, coat=1), loc=(g * .1, -.19, .12))
            tube([(g * .05, -.215, .17), (g * .16, -.17, .155)], .02, paper(c2), 6)
    put(h, tuple(A['top'] + Vector((0, -.02, .08))), (.06, 0, .12), 1.2)


def cap_(A, c='#5a6a5a', dz=.34, s=1.0, rot=(.1, 0, 0)):
    m = mat(c, 0, .9, tuple(x * .7 for x in srgb(c)[:3]), 9, bump=[('weave', 26, .6)], sheen=.3)
    put(lambda: (lathe(spline([(.3, 0), (.38, .05), (.3, .16), (0, .2)], 20), m, 40, smooth=60), plate(spline([(-.27, 0), (0, .24), (.27, 0), (0, -.03)], 24, True), .035, m, .01, 1, loc=(0, -.26, .015), rot=(HALF + .15, 0, 0)), ball(.035, m, loc=(0, 0, .2))), tuple(A['top'] + Vector((0, 0, dz))), rot, s)


def bucket(full=None):
    w = wood('oak')
    for q in range(14):
        a = TAU * q / 14
        box((.24, .07, 1.1), w, .02, loc=(.53 * math.cos(a), .53 * math.sin(a), 0), rot=(0, 0, a + HALF))
    for z in (-.36, .34):
        ring(.575, .045, tier('iron')['m'], 50, 8, loc=(0, 0, z), rot=(HALF, 0, 0), flat=1.6)
    lathe([(0, -.5), (.5, -.5), (.5, -.44), (0, -.44)], w, 30)
    tube(spline([(-.56, 0, .4), (-.4, 0, 1.0), (0, 0, 1.2), (.4, 0, 1.0), (.56, 0, .4)], 30), .035, tier('iron')['m'], 8)
    if full:
        full()


def npcs(person, animal, mask):
    D = {}
    at = lambda A, s=0, v=(0, -.12, .12): tuple(A['hand'][s] + Vector(v))
    D['winch'] = P_(lambda: person('#4a5a5a', None, animal('badger', '#8a8a88', 1.0, '#e0dcd4'), trim='#8a7a58', props=lambda A: (cap_(A, '#4a4438', .36, 1.0), [tube(spline([tuple(A['chest'] + Vector((-.3, .05, .34 - q * .05))), tuple(A['chest'] + Vector((0, -.16 - .02 * q, -.02 - q * .07))), tuple(A['chest'] + Vector((.3, 0, -.5 - q * .05)))], 24), .045, mat('#c8a868', 0, .9, '#8a7040', 20, bump=[('grain', 20, .8)]), 8) for q in range(3)], put(bucket, at(A, 1, (.02, -.06, -.3)), (0, .05, .3), .24))), .25)
    D['wilf'] = P_(lambda: person('#b8503a', None, animal('hare', '#c89a68', 1.25, '#f0d8b0'), trim='#f0d060', w=.8, b=.85, props=lambda A: (tube(spline([tuple(A['top'] + Vector((-.2, -.05, -.04))), tuple(A['top'] + Vector((0, -.24, -.1))), tuple(A['top'] + Vector((.2, -.05, -.04))), tuple(A['top'] + Vector((0, .16, 0)))], 30, True), .075, mat('#3a6aa0', 0, .9, '#f0e0b0', 1.4, (.49, .51), stretch=(6, 0, 0), sheen=.5), 10), hold(A, lambda: (box((.16, .05, 1.5), wood('pine'), .02, loc=(0, 0, .8)), box((.6, .08, .12), wood('pine'), .02, loc=(0, 0, .05)), tube([(0, 0, -.35), (0, 0, .1)], .06, leather(), 8)), 1, (-.3, .4, 0), .62, (0, 0, .03)))), .28)
    D['adeline'] = P_(lambda: person('#3a4a7a', None, toad, trim='#e0c070', w=1.1, b=1.1, props=lambda A: (cloak(A, '#8a5a7a', .7, .2, 2), put(lambda: lathe([(0, .2), (.26, .19), (.3, .03), (.34, 0), (.3, -.01)], mat('#2c3a66', 0, .8, sheen=.3), 40, smooth=40), tuple(A['top'] + Vector((0, .03, .38))), (-.1, 0, 0), .8), put(lambda: penny(1, mark='well', m=gold()), tuple(A['top'] + Vector((0, -.23, .44))), (-.1, 0, 0), .13), [slip(loc=at(A, 0, (-.1 + .08 * q, -.16 - .03 * q, .1 + .04 * q)), rot=(-.35, .3 * (q - 1), .1), s=.3, seed=q) for q in range(3)], put(lambda: (tube([(0, 0, -.5), (0, 0, .1)], .07, wood('oak'), 10), ball(.1, wood('oak'), loc=(0, 0, .14)), lathe([(0, -.1), (.2, -.1), (.2, .1), (0, .1)], mat('#a83030', 0, .4), 20, loc=(0, 0, -.5))), at(A, 1, (0, -.1, .0)), (.2, .2, 0), .36))), .22)
    D['tuppence'] = P_(lambda: person('#5a8a6a', None, mouse, trim='#f0d8a0', w=.85, b=.85, robe_=False, props=lambda A: (put(G.tunic, (0, 0, 1.3), (0, 0, 0), (.44, .43, .41), G.hide_mats('wyrmhide')[0], 1), loin(A, '#8a5a3a', .6), cap_(A, '#c8783a', .42, .8, (-.2, .15, .2)), hold(A, net, 1, (-.25, .45, 0), .6, (0, 0, .25)), put(lambda: Q.bones('bones') if False else penny(1), at(A, 0, (0, -.14, .06)), (0, 0, .2), .18))), .25)
    D['farthing'] = P_(lambda: person('#6a3a4a', None, animal('bear', '#7a5a3c', 1.1, '#c8a070'), trim='#e8c878', w=1.3, b=1.3, props=lambda A: (put(lambda: plate(spline([(-.3, .5), (.3, .5), (.44, -.1), (.42, -.8), (-.42, -.8), (-.44, -.1)], 40, True), .03, paper('#f8f2e4'), .01, 1, dome=.1), tuple(A['chest'] + Vector((0, -.2, -.35))), (-.14, 0, 0), .78), put(V.teacup, at(A, 0, (0, -.18, .12)), (0, 0, .3), .24), put(teapot, at(A, 1, (.05, -.16, .1)), (0, 0, -.3), .27), plate([(-.2, .09), (0, 0), (-.2, -.09)], .05, mat('#b83a3a', 0, .8), .01, 1, loc=tuple(A['top'] + Vector((0, -.27, -.1)))), plate([(.2, .09), (.2, -.09), (0, 0)], .05, mat('#b83a3a', 0, .8), .01, 1, loc=tuple(A['top'] + Vector((0, -.27, -.1)))))), .22)
    D['bench'] = P_(lambda: bench_man(person), .2)
    D['clause'] = P_(clause, .25)
    return D


def net():
    w = wood('willow')
    tube([(0, 0, -1.1), (0, 0, .9)], .05, w, 8)
    ring(.5, .04, w, 40, 8, loc=(0, 0, 1.4))
    st = mat('#e8dcc0', 0, .9)
    for q in range(9):
        a = TAU * q / 9
        tube(spline([(.5 * math.cos(a), 0, 1.4 + .5 * math.sin(a)), (.36 * math.cos(a), .4, 1.34 + .36 * math.sin(a)), (.02, .85, 1.2)], 12), .014, st, 5)
    for y, r in ((.2, .44), (.42, .34), (.64, .18)):
        ring(r, .012, st, 26, 5, loc=(0, y, 1.36 - y * .15))


def teapot(c='#3a6a9a'):
    m = mat(c, 0, .12, tuple(x * .6 for x in srgb(c)[:3]), 3, coat=1)
    lathe(spline([(0, -.55), (.4, -.52), (.68, -.1), (.55, .32), (.3, .44), (0, .46)], 40), m, 50, smooth=60)
    lathe(spline([(.32, .44), (.2, .58), (.05, .62), (0, .62)], 16), m, 30, smooth=60)
    ball(.08, gold(), loc=(0, 0, .68))
    tube(spline([(-.55, 0, -.1), (-.9, 0, .1), (-1.02, 0, .46)], 16), lambda t: .15 - .08 * t, m, 12)
    tube(spline([(.5, 0, .28), (.98, 0, .3), (1.0, 0, -.2), (.58, 0, -.28)], 24), .06, m, 10)
    ring(.66, .02, gold(), 60, 6, loc=(0, 0, .0), rot=(HALF, 0, 0))


def bench_man(person):
    w = wood('oak')
    for z in (.62,):
        for y in (-.02, .16, .34):
            box((2.3, .15, .07), w, .02, loc=(0, y, z))
    for z in (.95, 1.15, 1.35):
        box((2.3, .06, .15), w, .02, loc=(0, .46, z), rot=(-.12, 0, 0))
    for s in (-1, 1):
        box((.09, .5, .6), tier('iron')['m'], .02, loc=(s * .95, .16, .3)), tube(spline([(s * .95, -.06, .62), (s * .95, -.1, .95), (s * .95, .2, 1.0), (s * .95, .44, .95)], 16), .04, tier('iron')['m'], 8)
    cl = mat('#6a6450', 0, .9, '#4a4638', 5, bump=[('weave', 28, .5)], sheen=.4)
    k = Clay((-.9, -1.0, -.05), (.9, .7, 2.0), 120, .08)
    k.limb((0, .2, .8), (0, .22, 1.35), .28, .24).ball((0, .2, 1.4), (.34, .2, .2))
    for s in (-1, 1):
        k.limb((s * .15, .1, .78), (s * .18, -.42, .8), .15, .12).limb((s * .18, -.42, .78), (s * .2, -.45, .2), .11, .09)
        k.limb((s * .34, .18, 1.42), (s * .42, -.05, 1.1), .12, .1).limb((s * .42, -.05, 1.1), (s * .12, -.38, 1.02), .09, .07)
    k.mesh(cl)
    for s in (-1, 1):
        ball(.13, leather(), loc=(s * .2, -.53, .1), scale=(.9, 1.5, .7))
        ball(.075, skin('#8a7a68'), loc=(s * .1, -.42, 1.03))
    A = {'top': Vector((0, .16, 1.66)), 'chest': Vector((0, 0, 1.3))}
    dog(A, '#9a8a78', '#d8d0c0')
    cap_(A, '#6a7a5a', .32, 1.0, (.14, 0, 0))
    tube(spline([(-.22, .12, 1.56), (0, -.1, 1.5), (.22, .12, 1.56), (0, .34, 1.6)], 30, True), .075, mat('#a84a3a', 0, .9, sheen=.5), 10)
    put(lambda: (Q.cake('#e0a858', '#c87a30', '#a05020', 1) if False else ball(.5, mat('#d8984a', 0, .6, '#a8602a', 4), loc=(0, 0, 0), scale=(1, 1, .62)), [ball(.05, ink(), loc=(.3 * math.cos(q), .3 * math.sin(q) - .1, .24)) for q in range(6)]), (0, -.5, 1.12), (0, 0, 0), .19)


def clause():
    """a strip of very small writing, folded up small, with opinions"""
    m = paper('#f6eed8')
    P = [(-.32, .0), (.32, .0), (.34, .5), (-.3, .52)]
    for q in range(5):
        plate([(-.34, 0), (.34, 0), (.34, .3), (-.34, .3)], .03, m, .006, 1, loc=(0, .03 * (-1) ** q, .28 + q * .285), rot=(.34 * (-1) ** q, 0, .04 * math.sin(q * 2)))
        for k in range(5):
            z = .05 + k * .05
            tube([(-.27, -.02, z), (.27 - .1 * (k % 2), -.02, z)], .007, ink(), 4).matrix_world
            o = bpy.context.scene.objects[-1]
            o.location, o.rotation_euler = (0, .03 * (-1) ** q - .01, .28 + q * .285), (.34 * (-1) ** q, 0, .04 * math.sin(q * 2))
    plate([(-.34, 0), (.34, 0), (.34, .5), (.18, .62), (-.34, .62)], .03, m, .006, 1, loc=(0, -.04, 1.7), rot=(.08, 0, 0))
    for s in (-1, 1):
        ball(.085, paper('#ffffff'), loc=(s * .13, -.06, 2.02), scale=(1, .5, 1.2))
        ball(.042, mat('#100a18', 0, .05, coat=1), loc=(s * .13 + .01, -.12, 2.01), scale=(1, .5, 1.2))
        tube([(s * .05, -.1, 2.15), (s * .2, -.1, 2.19)], .014, ink(), 5)
        tube(spline([(s * .34, 0, 1.3), (s * .6, -.1, 1.15), (s * .66, -.25, 1.4)], 14), .02, ink(), 6), ball(.05, ink(), loc=(s * .66, -.25, 1.42))
        tube(spline([(s * .14, 0, .3), (s * .16, -.02, .14), (s * .18, -.06, .03)], 10), .024, ink(), 6), ball(.07, ink(), loc=(s * .19, -.12, .04), scale=(1, 1.7, .6))
    tube(spline([(-.08, -.07, 1.86), (0, -.08, 1.83), (.08, -.07, 1.86)], 10), .013, ink(), 5)
    lathe([(0, -.03), (.12, -.03), (.14, 0), (0, .04)], mat('#a02028', 0, .3, coat=.6), 20, 'Y', loc=(.2, -.16, .5))


# ------------------------------------------------------------------ what bites in Pennyfall
def snap_purse():
    l = mat('#7a3a2c', 0, .55, '#4a201a', 4, bump=[('noise', 7, .5), ('cells', 16, .3)], wear='#d88a68', coat=.2)
    k = Clay((-1.2, -1.0, -.05), (1.2, 1.0, 1.5), 120, .1)
    k.ball((0, 0, .55), (.86, .62, .55)).ball((0, 0, .2), (.92, .66, .24)).ball((0, 0, 1.15), (.7, .46, .34), sub=True)
    a = np.arctan2(k.Y, k.X)
    k.d = k.d + .035 * np.sin(a * 16) * np.clip((k.Z - .5) * 2, 0, 1)
    k.box((0, 0, -.1), (2, 2, .12), sub=True)
    k.mesh(l)
    g = gold()
    jaw = [tube(spline([(.72 * math.cos(a), .5 * math.sin(a) , 0) for a in np.linspace(0, TAU, 30, endpoint=False)], 60, True), .075, g, 10)]
    T = mat('#fff6e0', 0, .25, '#d8c090', 5)
    for q in range(11):
        a = math.pi + math.pi * (q + .5) / 11
        cone(.07, 0, .26 if q % 2 else .18, T, 7, loc=(.7 * math.cos(a), .48 * math.sin(a), .98))
        jaw.append(cone(.07, 0, .26 if q % 2 == 0 else .18, T, 7, loc=(.7 * math.cos(a), .48 * math.sin(a), -.02), rot=(math.pi, 0, 0)))
    tube(spline([(.72 * math.cos(a), .5 * math.sin(a), .98) for a in np.linspace(0, TAU, 30, endpoint=False)], 60, True), .075, g, 10)
    lid = Clay((-1.0, -.8, -.2), (1.0, .8, .8), 90, .05)
    lid.ball((0, 0, .02), (.74, .52, .46)).ball((0, 0, -.06), (.64, .42, .36), sub=True)
    lid.box((0, 0, -.3), (2, 2, .3), sub=True)
    jaw.append(lid.mesh(l))
    for s in (-1, 1):
        jaw += [ball(.13, mat('#fff4d0', 0, .08, coat=1, emit='#ffd060', emit_s=1.0), loc=(s * .28, -.42, .34)), ball(.055, dark(), loc=(s * .28, -.54, .34), scale=(.6, .5, 1.5)), ball(.14, g, loc=(s * .12, 0, .55), scale=(1, .8, 1))]
    group(jaw, (0, .1, 1.18), (-.5, 0, .05))
    tube(spline([(0, .1, .9), (.05, -.45, 1.08), (.14, -.85, .75), (.3, -1.0, .3), (.55, -1.05, .2)], 34), lambda t: .17 * (1 - .75 * t), mat('#d8507a', 0, .2, '#a02850', 3, coat=1, sss=.3, sss_col='#ff4060'), 12, flat=.5)
    r = R_(3)
    for q in range(16):
        penny(.16, (r.uniform(-1.0, 1.0), r.uniform(-1.2, -.7), .03), (HALF, 0, r.uniform(0, 6)))
    for q in range(12):
        penny(.16, (r.uniform(-.45, .45), r.uniform(-.25, .25), .96), (r.uniform(.5, 1.6), r.uniform(-.8, .8), 0))


def well_newt():
    def ex(P, S, ft):
        fn = mat('#e8702c', 0, .4, '#b83a18', 4, sss=.4, sss_col='#ff8040', bump=[('grain', 8, .5)])
        plate(spline([(-.5, 0), (-.3, .24), (-.1, .14), (.1, .34), (.3, .18), (.5, .3), (.8, .1), (1.1, 0)], 50, True), .03, fn, .008, 1, loc=(.1, 0, .62))
        penny(.24, tuple(P + Vector((.06, 0, .26))), (HALF - .15, 0, .4))
        tube(spline([P + Vector((-.16, -.14, .2)), P + Vector((-.02, -.16, .22))], 6), .02, dark(), 5)
    return facing(lambda: beast(mat('#3a6a5a', .05, .25, '#22443c', 4, bump=[('cells', 18, .4), ('noise', 9, .3)], coat=1, sss=.1, wear='#a8e0c0'), 1.05, .42, 1.05, .1, 'lizard', 'whip', '#ffd040', None, '#e8702c', hs=1.5, leg=.95, es=3, extra=ex), .9)


def unfiled_wish():
    g = glow('#ffe0a0', 5)
    def bird_():
        m, m2 = paper('#fff4dc', '#ffdc90', .35), paper('#e8d8b0', '#ffc870', .2)
        for s in (-1, 1):  # two long folds to a wing, and a body like a boat
            obj([(0, -.34, 0), (0, .3, 0), (s * .78, .06, .55), (s * .62, -.34, .3)], [(0, 1, 2), (0, 2, 3)], m, 5).modifiers.new('s', 'SOLIDIFY').thickness = .02
            obj([(s * .78, .06, .55), (s * .62, -.34, .3), (s * 1.5, -.1, .62)], [(0, 1, 2)], m2, 5).modifiers.new('s', 'SOLIDIFY').thickness = .02
            obj([(0, -.5, .06), (s * .16, 0, .02), (0, .52, .1), (0, 0, -.34)], [(0, 1, 3), (1, 2, 3), (0, 2, 1)], m2, 5)
            for q in range(3):
                a, b = Vector((s * .14, -.2 + .12 * q, .1)), Vector((s * .66, -.24 + .12 * q, .44))
                tube([tuple(a.lerp(b, t) + Vector((0, 0, .02 * math.sin(t * 30) + .025))) for t in np.linspace(0, 1, 18)], .011, ink(), 5)
        for pts in ([(-.05, -.42, .06), (.05, -.42, .06), (0, -.92, .62), (0, -.56, -.02)], [(-.05, .44, .08), (.05, .44, .08), (0, 1.05, .58), (0, .6, 0)]):
            obj(pts, [(0, 1, 2), (0, 2, 3), (1, 3, 2), (0, 3, 1)], m, 5)
        obj([(-.045, -.9, .6), (.045, -.9, .6), (0, -.88, .7), (0, -1.24, .5)], [(0, 1, 3), (1, 2, 3), (2, 0, 3), (0, 2, 1)], m, 5)
        for s in (-1, 1):
            ball(.022, ink(), loc=(s * .04, -.97, .61))
    put(bird_, (0, 0, 1.55), (.25, .1, .75), 1.0)
    ball(.1, g, loc=(0, -.05, 1.62))
    r = R_(5)
    for q in range(7):  # the rest of the drawer, coming too
        a = q * .9
        slip(.5, .28, 2, paper('#f6ecd4', '#ffe0a0', .15), (.62 * math.cos(a) * (1 - q * .07) + .1, .4 * math.sin(a), .95 - q * .13), (r.uniform(-.5, .5), r.uniform(-.7, .7), r.uniform(-.6, .6)), .9 - .05 * q, seed=q)
    for q in range(12):
        ball(.018, g, 8, 6, loc=(r.uniform(-1.0, 1.0), r.uniform(-.5, .3), r.uniform(.2, 2.3)))
    point((0, -1.0, 1.4), 12, '#ffdc90')


def lost_clerk():
    bn = mat('#d8ccb0', 0, .55, '#8a7a58', 4, wear='#fff8e0', bump=[('noise', 9, .35)])
    A = body(mat('#5c6684', 0, .9, '#444c68', 5, bump=[('weave', 30, .4)]), .85, .8, pose='ready', hunch=.5, rough=0)
    put(G.tunic, (0, -.06, 1.27), (.08, 0, 0), (.43, .43, .42), dict(m=mat('#6a3444', 0, .85, '#4a2230', 6, bump=[('weave', 30, .5)]), t=mat('#a8884a', 1, .35), l=leather(), g=gold(), glow='#fff'), 1)
    skullhead(A, bn, .3, '#80e8ff')
    p = A['top']
    for s in (-1, 1):
        ring(.085, .03, mat('#8a2c30', 0, .8), 24, 8, loc=tuple(A['sh'][(s + 1) // 2].lerp(A['elbow'][(s + 1) // 2], .55)), rot=(HALF, 0, 0))
        i = (s + 1) // 2
        fl = mat('#f0ead8', 0, .9, bump=[('weave', 30, .2)])
        ring(.075, .03, fl, 24, 8, loc=tuple(A['elbow'][i].lerp(A['hand'][i], .78)), rot=(HALF, 0, 0))
    group([plate(spline([(-.3, 0), (-.22, -.2), (0, -.27), (.22, -.2), (.3, 0)], 30, True), .02, mat('#2a8a5a', 0, .1, trans=.6, coat=1, emit='#30c070', emit_s=.2), .005, 1, loc=(0, -.18, 0), rot=(HALF + .1, 0, 0)), ring(.25, .03, dark(), 40, 8, rot=(HALF, 0, 0))], tuple(p + Vector((0, -.03, .24))), (-.1, 0, 0))
    loin(A, '#2c2c3c', .9)
    fingers(A, bn, .02, .1)
    put(lambda: V.sheets('#f0e8d0'), tuple(A['hand'][1] + Vector((.02, -.16, .14))), (-.2, .1, .2), .4)
    put(lambda: Q.charm('#ffe0a0', '#90e8ff', 'lantern'), tuple(A['hand'][0] + Vector((0, -.06, -.28))), (0, .05, 0), .26)
    for q in range(5):
        slip(.5, .28, 2, None, (.5 - q * .24, .25 + .05 * q, .03 + .01 * q), (-HALF + .05, .0, q), .8, seed=q)
    for q in range(6):
        curl([(-.4 + q * .16, .2, 1.15), (-.5 + q * .2, .32, .8 - .05 * q), (-.45 + q * .18, .3, .5)], .012, mat('#d8e8f0', 0, .9, alpha=.5), 12)


def drain_knight():
    A = body(mat('#1c2428', .2, .5), 1.1, 1.05, pose='ready', rough=0)
    plates(A, 'steel', 2)
    helm_on(A, 'iron', 2, .36)
    for f in (bracer, greave):
        f(A, tier('iron')['m'], tier('steel')['t'])
    loin(A, '#2c5a5a', .6, tier('iron')['t'])
    wt = mat('#a0e0f0', 0, .03, trans=.75, coat=1, emit='#60c8e8', emit_s=.35, dirt=0)
    p = A['top']
    r = R_(6)
    for x, y, z, l in ((-.07, -.3, .14, .8), (.06, -.31, .12, 1.0), (0, -.32, .1, 1.3)):
        tube(spline([tuple(p + Vector((x, y, z))), tuple(p + Vector((x * 1.5, y - .22, z - .12))), tuple(p + Vector((x * 2, y - .3, z - .5))), tuple(p + Vector((x * 2.4, y - .34, z - l)))], 22), lambda t: .035 * (1 - .5 * t), wt, 8)
    for i in (0, 1):
        for v in (A['elbow'][i], A['knee'][i]):
            tube(spline([tuple(v + Vector((0, -.1, 0))), tuple(v + Vector((.03, -.2, -.12))), tuple(v + Vector((.03, -.22, -.5)))], 14), lambda t: .024 * (1 - .6 * t), wt, 6)
    lathe([(0, 0), (1.0, 0), (1.05, .02), (0, .03)], mat('#4a8a98', 0, .03, coat=1, trans=.4, dirt=0), 50, scale=(1.05, .8, 1))
    for q in range(18):
        a = r.uniform(0, TAU)
        b = Vector((.26 * math.cos(a), .2 * math.sin(a) - .02, r.choice((1.72, 1.5, 1.0))))
        for k in range(3):
            plate(spline([(0, 0), (.06, .06), (0, .13), (-.06, .06)], 14, True), .012, mat('#5aa04a', 0, .5, sss=.2), .003, 1, loc=tuple(b + Vector((k * .04 - .04, -.03, .02 * k))), rot=(.4, k - 1, a))
    for s in (-1, 1):
        ball(.03, glow('#70e8ff', 6), loc=tuple(p + Vector((s * .07, -.28, .19))))
    hold(A, lambda: G.sword('iron'), 1, (-.45, .3, 0), .5, (0, 0, .03))
    hold(A, lambda: G.shield('bronze', 4), -1, (0, 0, -.45), .4, (-.05, -.1, .02))


def small_print():
    """it starts as a note at the bottom of the page, and it does not stop"""
    m = mat('#f2e8cc', 0, .8, '#c8b488', 3, bump=[('noise', 6, .25)], sss=.15)
    P = spline([(.9, .5, .12), (-.4, -.5, .14), (-1.1, .2, .3), (0, .75, .5), (1.0, .1, .75), (.2, -.6, 1.05), (-.75, -.1, 1.4), (-.3, .45, 1.8), (.45, .2, 2.2), (.25, -.3, 2.6), (0, -.5, 2.75)], 170)
    N_ = len(P)
    w = lambda t: .3 * min(1, t * 7 + .25)
    V_, F = [], []
    for i, p in enumerate(P):
        t = i / (N_ - 1)
        for z in (-1, 1):
            V_.append((p[0], p[1], p[2] + z * w(t)))
    for i in range(N_ - 1):
        F.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
    o = obj(V_, F, m, 80)
    o.modifiers.new('s', 'SOLIDIFY').thickness = .03
    dk = ink('#1c1418')
    P = [Vector(p) for p in P]
    for k in range(7):
        for seg in range(0, N_ - 4, 7):
            if R_(seg * 9 + k).random() < .12:
                continue
            pts = []
            for i in range(seg, min(seg + 6, N_ - 1)):
                d = (P[min(i + 1, N_ - 1)] - P[max(i - 1, 0)]).normalized()
                n = Vector((d.y, -d.x, 0)).normalized() * .026
                pts.append((P[i], n, i / (N_ - 1)))
            for g in (-1, 1):
                tube([tuple(p + n * g + Vector((0, 0, w(t) * (.78 - k * .26)))) for p, n, t in pts], .011, dk, 4)
    def face_():
        o_ = spline([(-.5, .55), (0, .62), (.5, .55), (.56, 0), (.34, -.5), (0, -.62), (-.34, -.5), (-.56, 0)], 50, True)
        plate(o_, .06, paper('#fbf4e0'), .02, 2, dome=.14)
        for s in (-1, 1):
            plate(spline([(-.15, .02), (0, .1), (.15, -.02), (0, -.08)], 20, True), .05, dk, .006, 1, loc=(s * .22, -.15, .12), rot=(0, s * .3, 0))
            ball(.04, glow('#ff5040', 7), loc=(s * .22, -.2, .11))
            curl([(s * .05, -.17, .3), (s * .2, -.16, .36), (s * .4, -.1, .24)], .03, dk, 12)
        for q in range(9):
            tube([(-.28 + q * .07, -.16, -.22), (-.27 + q * .07, -.155, -.34 + .03 * (q % 2))], .012, dk, 5)
        tube(spline([(-.33, -.15, -.2), (0, -.19, -.22), (.33, -.15, -.2)], 14), .014, dk, 5), tube(spline([(-.3, -.14, -.35), (0, -.17, -.38), (.3, -.14, -.35)], 14), .014, dk, 5)
        ring(.17, .025, gold(), 40, 8, loc=(.22, -.22, .12)), tube(spline([(.38, -.2, .06), (.5, -.1, -.3), (.42, -.05, -.7)], 16), .012, gold(), 5)
    put(face_, (0, -.62, 2.95), (-.08, .06, 0), .92)
    for (x, y, z), r_ in (((-.9, -.18, .34), .2), ((.55, -.48, .92), .24), ((-.62, -.34, 1.42), .2), ((.36, -.1, 2.3), .17)):
        put(lambda: (lathe([(0, -.05), (.8, -.05), (.92, 0), (.8, .06), (0, .08)], mat('#a81c28', 0, .25, '#6a1018', 4, coat=.8), 24, 'Y'), plate(STAR(.5, .22), .08, mat('#c83038', 0, .25, coat=.8), .03, 1, loc=(0, -.08, 0))), (x, y - .08, z), (0, 0, x * .4), r_)
    for s in (-1, 1):  # two quills, which are how it signs for you
        put(quill_, (s * .95, -.7, 1.9 - .5 * (s > 0)), (.2, s * .75, 0), .75)
    for q in range(7):
        slip(.5, .28, 2, None, (-1.1 + q * .36, -.85 + .1 * math.sin(q * 3), .03), (-HALF, 0, q * .8), .7, seed=q)


def quill_(c='#f4f0e6', c2='#3a4a8a', e=None):
    fe = mat(c, 0, .7, bump=[('grain', 10, .5, (3, 1, .3))], **(dict(emit=e, emit_s=.5) if e else {}))
    P = spline([(0, 0, -1.1), (.02, 0, -.4), (.1, 0, .5), (.34, 0, 1.3)], 46)
    tube(P, lambda t: .035 * (1 - .6 * t), fe, 7)
    for q in range(34):
        p = P[11 + q]
        w = .3 * math.sin(math.pi * min(1, (q + 3) / 37)) ** .6
        for s in (-1, 1):
            curl([tuple(p), (p[0] + s * w * .6, p[1], p[2] + .1), (p[0] + s * w, p[1], p[2] + .24)], .034, fe if q > 4 or s > 0 else mat(c2, 0, .7), 8, flat=.3)
    cone(.035, .004, .26, gold(), 8, loc=(-.0, 0, -1.2), rot=(math.pi, 0, 0))
    ball(.045, ink('#101830'), loc=(0, 0, -1.36), scale=(1, 1, 1.4))


# ------------------------------------------------------------------ what is in the Low Dark
def lampeater():
    fur = '#4a4060'
    m = skin(fur, '#2a2440', .7)
    k = Clay((-1.2, -1.1, -.05), (1.2, 1.0, 2.4), 125, .12)
    k.ball((0, .05, .85), (.72, .6, .72)).ball((0, 0, 1.6), (.52, .46, .4)).ball((0, -.3, .8), (.5, .44, .52), sub=True, k=.06)
    for s in (-1, 1):
        k.limb((s * .5, -.05, 1.15), (s * .82, -.4, .85), .13, .1).limb((s * .82, -.4, .85), (s * .5, -.72, .78), .1, .075)
        k.limb((s * .32, 0, .3), (s * .36, -.22, .08), .2, .15)
    hair(k.mesh(m), fur, .11, 15000, 2, (0, .04, -.07), '#6a5a8a', .014)
    lathe(spline([(0, -.5), (.34, -.42), (.5, 0), (.34, .42), (0, .5)], 30), mat('#ffe0a0', 0, .1, '#ffb040', 2, trans=.35, coat=1, emit='#ffc050', emit_s=1.5, dirt=0), 40, smooth=80, loc=(0, -.22, .8), scale=(.96, .8, 1))
    put(lambda: Q.charm('#ffe0a0', '#fff0c0', 'lantern'), (-.1, -.3, .78), (.1, .2, .2), .2), put(lambda: V.candle(), (.16, -.36, .66), (0, .3, 0), .16)
    for s in (-1, 1):
        ball(.15, mat('#fff8e8', 0, .05, coat=1, emit='#ffe8c0', emit_s=.4), loc=(s * .19, -.4, 1.68)), ball(.085, dark(), loc=(s * .18, -.52, 1.65)), ball(.024, glow('#ffffff', 6), loc=(s * .18 + .03, -.58, 1.7))
        tube(spline([(s * .06, -.5, 1.88), (s * .2, -.5, 1.9), (s * .34, -.42, 1.8)], 10), .025, m, 6)
        tube(spline([(s * .15, -.1, 1.95), (s * .3, -.2, 2.3), (s * .56, -.35, 2.42)], 16), lambda t: .028 * (1 - .5 * t), m, 7), ball(.07, glow('#ffd070', 4), loc=(s * .56, -.35, 2.42))
        for q, (L, a) in enumerate(((1.15, .25), (.8, -.5))):
            o = spline([(0, 0), (.45, .42), (1.0, .46), (1.05, .08), (.6, -.22)], 40, True)
            plate([(x * s * L, z * L) for x, z in (o if s > 0 else o[::-1])], .025, mat('#8a7ab0', 0, .7, '#4a3c70', 2.2, sss=.3, sss_col='#ffb060', bump=[('grain', 10, .5)], sheen=.4), .006, 1, loc=(s * .36, .42 + .06 * q, 1.2 - .25 * q), rot=(-.1, -s * a, s * .35))
            ball(.13 * L, glow('#ffb850', 1.6), loc=(s * (.36 + .72 * L), .32 + .06 * q, 1.2 - .25 * q + (.3 + a * .5) * L * .7), scale=(1, .12, 1))
    k2 = Clay((-.4, -.8, 1.2), (.4, -.2, 1.6), 60, .03)
    tube(spline([(-.13, -.49, 1.44), (0, -.53, 1.4), (.13, -.49, 1.44)], 12), .03, dark(), 7)
    point((0, -1.1, .9), 24, '#ffc060')


def stair_thing():
    st = mat('#3a3c58', 0, .85, '#26283e', 2, bump=[('plates', 2, .8), ('noise', 7, .5)], wear='#8a90b8')
    for q in range(4):
        box((2.5, .62, .34 * (q + 1)), st, .03, loc=(0, -.6 + .55 * q, .17 * (q + 1)))
    m = mat('#14121e', 0, .55, '#1c1830', 3, sheen=.5, fres=('#6a70c0', .55), bump=[('noise', 7, .4)], dirt=0)
    k = Clay((-1.5, -1.6, .1), (1.5, 1.2, 3.4), 140, .1)
    k.path([(0, .7, 1.3), (0, .55, 1.9), (0, .25, 2.4), (0, -.1, 2.6)], [.3, .24, .22, .16], n=16).ball((0, -.25, 2.66), (.3, .28, .33))
    for s in (-1, 1):
        k.path([(s * .22, .35, 2.3), (s * .8, .2, 2.2), (s * 1.05, -.2, 1.5), (s * .8, -.62, .75), (s * .72, -.95, .42)], [.1, .08, .07, .06, .07], n=18)
        for q in range(4):
            k.path([(s * .72, -.95, .42), (s * (.5 + .16 * q), -1.12, .4), (s * (.44 + .2 * q), -1.24, .08 if q % 2 else .12)], [.04, .03, .015], n=8, k=.03)
        k.path([(s * .2, .7, 1.3), (s * .62, .3, 1.6), (s * .5, .1, 1.05)], [.14, .1, .08], n=12)
    for q in range(5):
        k.path([(0, .75, 1.3), ((q - 2) * .28, .8, .9), ((q - 2) * .4, .5 - .1 * (q % 2), .75)], [.14, .07, .02], n=10)
    k.rough(.012, 7, 3).mesh(m)
    for s in (-1, 1):
        ball(.1, glow('#f4f8ff', 5), loc=(s * .125, -.475, 2.74)), ball(.03, dark(), loc=(s * .125, -.57, 2.73))
    T = glow('#e8f0ff', 2.6)
    for q in range(11):
        x = (q - 5) * .042
        box((.034, .03, .07 - .02 * abs(q - 5) / 5), T, .006, loc=(x, -.52 + .5 * x * x, 2.52 + 1.6 * x * x), rot=(0, 0, 0))


def unlit():
    rk = mat('#4a4c68', 0, .75, '#30324a', 3, bump=[('noise', 6, .6), ('plates', 3, .5)], wear='#a8b0d8', cracks=(1.6, '#ffe0a0', 3.0, .02))
    def st():
        o = spline(STAR(1.0, .55), 90, True)
        plate(o, .55, rk, .2, 3)
        for s in (-1, 1):
            tube(spline([(s * .14, -.36, .08), (s * .24, -.38, .03), (s * .34, -.35, .08)], 12), .03, ink('#14142a'), 6)
            for q in range(3):
                tube([(s * (.17 + q * .07), -.375, .045), (s * (.16 + q * .09), -.38, -.03)], .01, ink('#14142a'), 5)
        tube(spline([(-.07, -.37, -.14), (0, -.385, -.15), (.07, -.37, -.14)], 8), .02, ink('#14142a'), 6)
    put(st, (0, 0, 1.35), (.05, .12, .05), 1.0)
    ch = tier('iron')['t']
    for q in range(7):
        ring(.075, .022, ch, 20, 8, loc=(-.12 + .02 * math.sin(q), 0, 2.36 + q * .115), rot=(0, 0, HALF * (q % 2)), scale=(1, 1, 1.25))
    tube(spline([(-.12, 0, 3.1), (-.3, .02, 3.2), (-.2, .05, 3.3)], 8), .018, mat('#c8b890', 0, .9), 6)
    for s in (-1, 1):
        ball(.17, rk, loc=(s * .36, -.08, .22), scale=(1, 1.3, .8))
    r = R_(8)
    for q in range(10):
        rock(.08, rk, q, 2, loc=(r.uniform(-1, 1), r.uniform(-.6, .4), .06))


def the_want():
    """a very large, very empty box with a face on it, holding both its hands out"""
    m = mat('#1a1430', 0, .45, '#2a1c4c', 2, sheen=.6, fres=('#8a70ff', .7), runes=('#c8c0ff', 3, 2.4), bump=[('noise', 4, .4)], dirt=0)
    ball(.72, mat('#05030f', 0, 1, dirt=0, emit='#2a1a60', emit_s=.25), loc=(0, .12, 1.6))
    k = Clay((-2.0, -1.7, -.05), (2.0, 1.2, 3.4), 150, .2)
    k.ball((0, .2, 1.1), (1.2, .9, 1.15)).ball((0, .0, 2.3), (.95, .75, .74)).ball((0, -.72, 1.62), (.62, .55, .46), sub=True, k=.06)
    for s in (-1, 1):
        k.limb((s * .9, .05, 1.5), (s * 1.35, -.5, 1.05), .27, .22).limb((s * 1.35, -.5, 1.05), (s * .72, -1.12, .95), .22, .19)
        k.ball((s * .5, -1.22, .88), (.34, .3, .13), k=.1)
        for q in range(4):
            a = -.5 + q * .34
            k.limb((s * (.56 - .12 * q), -1.38, .9), (s * (.5 - .16 * q), -1.56 - .02 * q, 1.06), .09, .07, k=.05)
        k.limb((s * .78, -1.2, .95), (s * .84, -1.42, 1.12), .09, .07, k=.05)
        k.limb((s * .5, 0, .3), (s * .58, -.35, .12), .36, .24)
        k.ball((s * .42, -.62, 2.48), (.2, .2, .22), sub=True, k=.06)
    for q in range(7):
        k.path([((q - 3) * .2, .2, 2.85), ((q - 3) * .26, .3, 3.1), ((q - 3) * .34 + .05 * (-1) ** q, .25, 3.3 - .06 * abs(q - 3))], [.1, .05, .012], n=8, k=.05)
    k.box((0, 0, -.1), (3, 3, .12), sub=True)
    k.mesh(m)
    for s in (-1, 1):  # eyes like two wells with a light at the bottom
        ball(.19, mat('#e8f0ff', 0, .03, coat=1, emit='#b0c8ff', emit_s=1.1), loc=(s * .42, -.56, 2.46)), ball(.12, mat('#0c0820', 0, .03, coat=1), loc=(s * .4, -.69, 2.43)), ball(.035, glow('#ffffff', 7), loc=(s * .4 + .05, -.79, 2.5)), ball(.018, glow('#ffffff', 7), loc=(s * .4 - .04, -.79, 2.38))
        tube(spline([(s * .2, -.72, 2.86), (s * .4, -.72, 2.78), (s * .62, -.58, 2.62)], 12), .035, m, 7)
    ball(.06, ink('#04020c'), loc=(0, -.76, 2.2), scale=(1.2, .5, 1))
    r = R_(4)
    for q in range(34):  # everything that went past it on the way down
        a, d = r.uniform(0, TAU), r.random() ** .5
        p = (.5 * d * math.cos(a), -.62 + r.uniform(-.1, .2), 1.62 + .36 * d * math.sin(a))
        if q % 4:
            ball(r.uniform(.012, .03), glow(('#ffe0a0', '#c0d0ff', '#ffb0e0')[q % 3], 7), 8, 6, loc=p)
        else:
            penny(.055, p, (r.uniform(-1, 1), 0, r.uniform(-1, 1)), gold())
    ball(.085, glow('#fff4d0', 9), loc=(0, -1.25, 1.22)), plate(STAR(.17, .075), .05, glow('#ffe8a0', 7), .01, 1, loc=(0, -1.3, 1.22))
    point((0, -1.5, 1.5), 34, '#ffe0a0'), point((0, -1.0, 2.0), 10, '#c0b0ff')


def small_want():
    m = mat('#2a2050', 0, .45, '#3c2c70', 2, sheen=.6, fres=('#a890ff', .8), runes=('#e0d8ff', 3, 2.2), coat=.3, dirt=0)
    k = Clay((-1.0, -1.0, -.05), (1.0, .8, 1.9), 120, .12)
    k.ball((0, .05, .55), (.5, .42, .5)).ball((0, 0, 1.12), (.48, .42, .42))
    for s in (-1, 1):
        k.limb((s * .42, 0, .75), (s * .42, -.5, .68), .13, .12).ball((s * .24, -.6, .66), (.17, .15, .08))
        k.limb((s * .22, 0, .2), (s * .26, -.18, .08), .18, .13)
    for q in range(5):
        k.path([((q - 2) * .14, .05, 1.45), ((q - 2) * .2, .1, 1.64)], [.07, .012], n=6)
    k.box((0, 0, -.1), (3, 3, .12), sub=True)
    k.mesh(m)
    for s in (-1, 1):
        ball(.13, mat('#eef4ff', 0, .03, coat=1, emit='#c0d0ff', emit_s=.8), loc=(s * .19, -.36, 1.18)), ball(.085, mat('#0c0820', 0, .03, coat=1), loc=(s * .185, -.445, 1.16)), ball(.026, glow('#ffffff', 7), loc=(s * .185 + .035, -.51, 1.21))
    ball(.05, dark(), loc=(0, -.42, .98), scale=(1, .4, .8))
    put(lambda: plate(STAR(.5, .22), .14, glow('#ffe8a0', 3), .04, 1), (0, -.66, .86), (0, .1, 0), .36)
    point((0, -1.0, 1.0), 8, '#ffe0a0')


def monsters():
    return {'snap_purse': P_(snap_purse, .3, .16), 'well_newt': P_(well_newt(), 0), 'unfiled_wish': P_(unfiled_wish, .2), 'lost_clerk': P_(lost_clerk, .25), 'drain_knight': P_(drain_knight, .28),
            'lampeater': P_(lampeater, .15, .05), 'stair_thing': P_(stair_thing, .25, .1), 'unlit': P_(unlit, .15)}


def bosses():
    return {'small_print': P_(small_print, .2, .03), 'the_want': P_(the_want, .12, .1)}


def pets():
    return {'pet_clause': P_(clause, .25), 'pet_want': P_(small_want, .2, .08)}


# ------------------------------------------------------------------ what you bring back up
def bucket_helm():
    """upside down, with the handle under the chin. Somebody has cut two holes in it and called it armour."""
    put(bucket, (0, 0, 0), (math.pi, 0, 0), 1.0)
    lathe([(0, .5), (.56, .5), (.54, .58), (0, .6)], wood('oak'), 40, loc=(0, 0, 0))
    dk = dark()
    for s in (-1, 1):
        plate(spline([(-.17, .03), (0, .09), (.17, .03), (.15, -.06), (0, -.08), (-.15, -.06)], 24, True), .1, dk, .01, 1, loc=(s * .22, -.53, .06), rot=(0, 0, s * .4))
    for q in range(5):
        box((.035, .08, .2), dk, .008, loc=(-.14 + .07 * q, -.575 + .012 * abs(q - 2), -.2))
    penny(.17, (.33, -.5, .3), (-.1, .3, .6))
    tube(spline([(-.0, 0, .58), (-.1, .0, .9), (-.45, .1, 1.05), (-.75, .15, .8)], 20), lambda t: .1 * (1 - .6 * t), mat('#5aa04a', 0, .7, sss=.2, bump=[('grain', 12, .8)]), 9)


def wishbone():
    b = mat('#f0e6d0', 0, .4, '#c8b488', 5, wear='#ffffff', bump=[('noise', 9, .2)], coat=.3)
    tube(spline([(-.5, 0, -.7), (-.48, 0, -.2), (-.2, 0, .3), (0, 0, .55), (.2, 0, .3), (.42, 0, -.05)], 50), lambda t: .1 + .03 * math.sin(math.pi * t), b, 14)
    ball(.13, b, loc=(-.5, 0, -.74)), ball(.16, b, loc=(0, 0, .62), scale=(.8, .8, 1.3))
    rock(.1, b, 3, 2, loc=(.44, 0, -.1))
    P = spline([(-.06, 0, .82), (-.5, 0, 1.1), (0, .1, 1.5), (.5, 0, 1.1), (.06, 0, .82)], 50)
    tube(P, .025, gold(), 7), ring(.09, .03, gold(), 24, 8, loc=(0, 0, .82))


def folded_wings():
    r = R_(2)
    for s in (-1, 1):
        for row in range(5):
            for q in range(5 - row // 2):
                x, z = s * (.12 + .2 * q + .03 * row), .75 - .36 * row - .1 * q - .02 * q * q
                slip(.42, .3, 2, paper(('#f6eed8', '#e8dcc0', '#fff6e4')[(q + row) % 3], '#ffe8b0', .12), (x, .05 * row - .04 * q, z), (r.uniform(-.2, .2), s * (.5 + .12 * q), s * .25), 1.0, seed=q * 7 + row)
    tube(spline([(-.35, -.1, .95), (0, -.2, .86), (.35, -.1, .95)], 20), .05, gold(), 8)
    for s in (-1, 1):
        ball(.09, gold(), loc=(s * .36, -.1, .97))


def red_tape():
    rd = mat('#b82430', 0, .75, '#8a1822', 5, bump=[('weave', 24, .5)], sheen=.4)
    M = dict(m=mat('#d8c8a8', 0, .85, bump=[('weave', 30, .3)]), t=gold(), l=rd, g=gold(), glow='#fff')
    def g(s, loc, rot):
        o = G.glove(M, s, 1, True)
        for q in range(7):
            o.append(ring(.245 - q * .012, .035, rd, 30, 8, rot=(HALF + .12 * (-1) ** q, .08, 0), loc=(0, 0, .74 - q * .14), flat=2.2))
        o.append(tube(spline([(s * .2, -.15, -.1), (s * .5, -.25, -.45), (s * .3, -.3, -.8), (s * .6, -.3, -1.1)], 24), .05, rd, 6, flat=.25))
        group(o, loc=loc, rot=rot)
    g(1, (-.42, .1, .1), (0, .32, -.15)), g(-1, (.4, -.12, -.08), (0, -.3, .2))


def loophole():
    G.ringitem(mat('#3a3448', 1, .25, wear='#c8c0ff'), None, 0)
    lathe([(0, 0), (.5, 0), (.5, .01), (0, .01)], mat('#90c0ff', 0, .02, trans=.6, emit='#80b0ff', emit_s=.5, dirt=0), 50, 'Y', loc=(0, 0, -.25))
    for q in range(4):
        curl([(.1 * math.cos(q * 1.57), -.03, -.25 + .1 * math.sin(q * 1.57)), (.3 * math.cos(q * 1.57 + .7), -.03, -.25 + .3 * math.sin(q * 1.57 + .7)), (.46 * math.cos(q * 1.57 + 1.3), -.03, -.25 + .46 * math.sin(q * 1.57 + 1.3))], .02, glow('#e0f0ff', 4), 16)
    put(lambda: slip(1.1, .5, 2), (0, -.1, .52), (0, .06, 0), .6)


def letter_opener():
    M = tier('steel')
    G.blade(G.edge_rows(1.5, .13, 'taper', tip=.4, n=40), mat('#d8dce8', 1, .14, wear='#ffffff', bump=[('scratch', 13, .1)]), .05, .4)
    lathe([(0, -.05), (.26, -.05), (.3, 0), (.26, .05), (0, .05)], mat('#a81c28', 0, .25, '#6a1018', 4, coat=.8), 30, 'Y', loc=(0, 0, 0)), plate(STAR(.17, .075), .06, mat('#d03840', 0, .25, coat=.8), .015, 1, loc=(0, -.06, 0))
    tube(spline([(0, 0, -.1), (.03, 0, -.4), (0, 0, -.75)], 20), lambda t: .07 + .025 * math.sin(math.pi * t), gold(), 12)
    ball(.1, gold(), loc=(0, 0, -.8))
    slip(.62, .36, 2, None, (.1, -.06, .92), (0, -.5, 0), 1.0)


def refusal():
    w = wood('oak')
    o = G.SHIELDS['heater']
    plate([(x * .98, z * .9) for x, z in o], .16, w, .04, 2, loc=(0, .08, 0))
    plate([(x * .86, z * .78) for x, z in o], .12, mat('#a82430', 0, .5, '#7a141e', 5, bump=[('noise', 8, .3)], wear='#ff9088'), .03, 2, dome=.08)
    c = mat('#f6e8d0', 0, .6)
    for xs in ([(.52, -.3), (.52, .34), (.16, -.3), (.16, .34)],):
        tube([(p[0], -.17, p[1]) for p in xs], .06, c, 8, flat=.6)
    ring(.24, .06, c, 40, 8, loc=(-.28, -.16, .02), scale=(1, 1, 1.35))
    for x, z in ((-.6, .66), (.6, .66), (0, -.72)):
        ball(.07, tier('iron')['m'], loc=(x, -.1, z))


def mornings_edge():
    g = gold()
    G.blade(G.edge_rows(2.1, .2, 'straight', tip=.2), mat('#fff0d0', .5, .12, '#ffb870', 1.4, wear='#ffffff', grad=('Z', 0, 2.1, '#ff9a80'), emit='#ffb060', emit_s=.45, coat=1), .06, .45)
    tube([(0, -.065, .2), (0, -.065, 1.7)], .022, glow('#fff4d0', 7), 6)
    lathe([(0, -.05), (.24, -.05), (.24, .05), (0, .05)], glow('#ffd070', 2), 40, 'Y', loc=(0, 0, .02))
    for q in range(9):  # the sun, half up
        a = math.pi * q / 8
        plate([(-.05, 0), (.05, 0), (0, .3 if q % 2 == 0 else .2)], .06, g, .01, 1, loc=(.26 * math.cos(a), 0, .02 + .26 * math.sin(a) * .6), rot=(0, HALF - a, 0))
    tube([(-.5, 0, -.04), (.5, 0, -.04)], .06, g, 10)
    G.grip(dict(tier('sun'), l=leather('#3a2a5a', '#8a70c0')), .5, .055, True, -.08, 'ball', .1)


def last_match():
    w = mat('#e8cc98', 0, .8, '#c8a468', 4, stretch=(1, 1, .15), bump=[('grain', 4, .6, (1, 1, .1))])
    box((.15, .15, 2.1), w, .02, loc=(0, 0, -.1))
    ball(.17, mat('#b82c20', 0, .7, '#e8502c', 3, bump=[('noise', 14, .7)], emit='#ff4010', emit_s=.5), loc=(0, 0, 1.0), scale=(.9, .9, 1.25))
    flames((0, 0, 1.0), .85, .2, '#ff8420', '#ffe490', 15, 2, 5)
    tube(spline([(-.8, 0, .05), (-.55, 0, .42), (0, 0, .52), (.55, 0, .42), (.8, 0, .05)], 40), lambda t: .05 + .03 * math.sin(math.pi * t), gold(), 10)
    for s in (-1, 1):
        tube([(s * .8, 0, .05), (0, 0, -.5)], .012, mat('#f4ecd8', 0, .7), 5), ball(.06, gold(), loc=(s * .8, 0, .05))
    box((.5, .26, .74), mat('#2c4a8a', 0, .8, bump=[('noise', 9, .2)]), .02, loc=(.0, 0, -.86)), box((.52, .28, .2), mat('#8a5a3a', 0, .95, bump=[('grain', 14, 1)]), .01, loc=(0, 0, -.96)), plate(STAR(.13, .06), .03, gold(), .008, 1, loc=(0, -.15, -.68))


def the_wick():
    br = mat('#c8a050', 1, .28, '#6a8a6a', 5, (.6, .74), wear='#fff0a8')
    tube(spline([(0, 0, -1.5), (.03, 0, -.5), (-.03, 0, .4), (0, 0, .85)], 40), lambda t: .05 + .01 * math.sin(t * 40), br, 12)
    lathe(spline([(.05, .7), (.3, .84), (.34, .95), (.2, 1.0), (.1, 1.02)], 24), br, 40, smooth=50)
    for q in range(5):
        a = TAU * q / 5
        tube(spline([(.3 * math.cos(a), .3 * math.sin(a), .95), (.42 * math.cos(a), .42 * math.sin(a), 1.25), (.16 * math.cos(a), .16 * math.sin(a), 1.75), (0, 0, 1.9)], 24), .022, br, 7)
    tube(spline([(0, 0, .95), (.04, 0, 1.12), (-.02, 0, 1.24)], 12), .05, mat('#f0e8d8', 0, .9, '#2a2420', 2, grad=('Z', 1.05, 1.2, '#1a1410')), 8)
    flames((0, 0, 1.2), .55, .12, '#90b0ff', '#fff8e0', 11, 4, 6)
    ball(.12, glow('#fff4d0', 7), loc=(0, 0, 1.33), scale=(.8, .8, 1.3)), ball(.07, br, loc=(0, 0, 1.94))
    for z in (-1.3, -.2, .5):
        lathe([(.05, -.06), (.1, -.03), (.1, .03), (.05, .06)], br, 20, loc=(0, 0, z))


def want_not():
    w = mat('#2a1e44', 0, .5, '#3c2c60', 3, stretch=(1, 1, .2), bump=[('grain', 4, .6)], wear='#a890e0', coat=.3)
    plate([(-.85, -.95), (.85, -.95), (.85, .95), (-.85, .95)], .16, gold(), .05, 2, loc=(0, .06, 0))
    plate([(-.74, -.84), (.74, -.84), (.74, .84), (-.74, .84)], .2, w, .03, 1)
    for s in (-1, 1):
        for t in (-1, 1):
            plate([(0, 0), (.3, 0), (0, .3)] if s * t > 0 else [(0, 0), (0, .3), (-.3, 0)], .06, gold(), .012, 1, loc=(-s * .84 if s * t > 0 else -s * .84, -.13, -t * .94), rot=(0, 0 if t > 0 else math.pi, 0)) if t > 0 else None
    plate(spline([(0, .3), (.22, .08), (.16, -.2), (0, -.32), (-.16, -.2), (-.22, .08)], 30, True), .1, mat('#0a0618', 0, .1, coat=1), .02, 1, loc=(0, -.1, .05))
    r = R_(3)
    for q in range(14):
        ball(r.uniform(.012, .028), glow(('#ffe0a0', '#c0d0ff')[q % 2], 7), 8, 6, loc=(r.uniform(-.14, .14), -.17, .05 + r.uniform(-.2, .2)))
    ring(.33, .03, gold(), 50, 8, loc=(0, -.12, .04))
    for z in (-.66, .7):
        tube([(-.6, -.12, z), (.6, -.12, z)], .025, gold(), 6)


def ring_of_enough():
    G.ringitem(gold(), None, 0)
    for q in range(5):
        a = HALF + (q - 2) * .32
        ball(.05, glow('#fff0c0', 3), loc=(.66 * math.cos(a), -.06, -.25 + .66 * math.sin(a)))
    lathe([(0, 0), (.5, 0), (.5, .01), (0, .01)], mat('#ffe8b0', 0, .1, trans=.8, emit='#ffd890', emit_s=.35, dirt=0), 50, 'Y', loc=(0, .02, -.25))


def landing_light():
    G.amulet(gold(), None, 3)
    lathe(spline([(.1, -.2), (.3, -.1), (.34, .14), (.16, .32), (.08, .34)], 24), glassy('#ffe8b0', .7, .7), 36, smooth=60, loc=(0, -.02, -.62))
    ball(.12, glow('#fff0c0', 8), loc=(0, -.02, -.58), scale=(.8, .8, 1.3))
    lathe([(0, -.05), (.18, -.05), (.14, .05), (0, .05)], gold(), 20, loc=(0, -.02, -.86)), lathe([(.18, -.04), (.05, .08), (0, .08)], gold(), 20, loc=(0, -.02, -.26))


def stair_slippers():
    t = mat('#a83040', 0, .9, '#1f4a5a', 1, (.48, .52), stretch=(5, 5, 5), bump=[('weave', 26, .6)], sheen=.6)
    for s, loc, r_ in ((-1, (-.45, .15, 0), -.62), (1, (.42, -.15, -.02), -.38)):
        def f():
            k = Clay((-.6, -1.2, -.1), (.6, .8, .9), 100, .08)
            k.ball((0, -.35, .2), (.33, .58, .26)).ball((0, .25, .2), (.29, .4, .24)).ball((0, .28, .42), (.2, .36, .3), sub=True).ball((0, -.05, .5), (.2, .25, .22), sub=True)
            k.box((0, 0, -.06), (2, 2, .1), sub=True)
            k.mesh(t)
            tube(spline([(-.25, .1, .36), (-.24, .5, .36), (0, .66, .38), (.24, .5, .36), (.25, .1, .36), (0, -.2, .5)], 40, True), .075, mat('#f4ecd8', 0, 1, sheen=.6, bump=[('noise', 20, .9)]), 9)
            ball(.14, mat('#f0c040', 0, 1, sheen=.6, bump=[('noise', 22, 1)]), loc=(0, -.62, .46))
            box((.5, 1.5, .05), leather(), .02, loc=(0, -.1, .03))
        put(f, loc, (0, 0, r_), 1.0)


def coinfish(cooked=False):
    Q.fish('trout' if 'trout' in Q.FISH else list(Q.FISH)[1], True) if False else None
    m = mat('#c88a40' if not cooked else '#a8602a', .7 if not cooked else 0, .28, '#8a5a20', 5, bump=[('scales', 11, .5)], coat=.8, wear='#ffe0a0')
    lathe(spline([(0, -.13), (.5, -.1), (.72, 0), (.5, .1), (0, .13)], 30), m, 60, 'Y', smooth=60)
    ring(.58, .03, m, 60, 8, loc=(0, -.1, 0)), plate(STAR(.26, .12), .05, m, .012, 1, loc=(.08, -.13, 0))
    f = mat('#d8a050' if not cooked else '#7a4018', 0, .5, bump=[('grain', 5, .7)], sss=.2)
    plate(spline([(0, 0), (.4, .36), (.34, 0), (.4, -.36)], 26, True), .04, f, .01, 1, loc=(.66, 0, 0))
    for s in (-1, 1):
        plate(spline([(-.3, 0), (0, .26), (.35, .12), (.2, 0)], 20, True), .035, f, .01, 1, loc=(.02, 0, s * .66), rot=(0, 0 if s > 0 else math.pi, 0))
    ball(.1, mat('#fff8e0', 0, .1, coat=1), loc=(-.42, -.1, .12)), ball(.05, dark(), loc=(-.43, -.19, .12))
    tube(spline([(-.7, -.05, -.06), (-.58, -.1, -.1), (-.5, -.11, -.06)], 8), .022, dark(), 6)
    if cooked:
        Q.plate_dish()


def lampfish(cooked=False):
    m = mat('#2c3a6a' if not cooked else '#7a4a34', .1, .25, '#1a2248', 4, bump=[('scales', 11, .5)], coat=1, wear='#a0b8ff')
    k = Clay((-1.4, -.6, -.9), (1.4, .6, .9), 120, .1)
    k.ball((-.25, 0, 0), (.72, .3, .5)).limb((.2, 0, 0), (.95, 0, .05), .26, .07).ball((-.95, 0, -.14), (.34, .5, .12), sub=True, k=.05)
    k.mesh(m)
    f = mat('#8aa0ff' if not cooked else '#a06a40', 0, .4, sss=.3, bump=[('grain', 6, .6)], **({} if cooked else dict(emit='#7090ff', emit_s=.3)))
    plate(spline([(0, 0), (.4, .44), (.3, 0), (.4, -.4)], 26, True), .03, f, .008, 1, loc=(.9, 0, .05)), plate(spline([(-.4, 0), (-.1, .4), (.3, .3), (.4, 0)], 26, True), .03, f, .008, 1, loc=(-.1, 0, .42))
    tube(spline([(-.5, 0, .42), (-.7, -.05, .85), (-1.1, -.1, .8), (-1.15, -.12, .5)], 24), .025, m, 7)
    ball(.17, glow('#ffe0a0', 7), loc=(-1.15, -.12, .36))
    ball(.11, mat('#fff8e0', 0, .1, coat=1), loc=(-.62, -.24, .16)), ball(.055, dark(), loc=(-.65, -.34, .16))
    for q in range(6):
        cone(.03, 0, .12, mat('#fff8e8', 0, .3), 6, loc=(-.95 + q * .06, -.14 - .02 * q, -.06), rot=(math.pi, 0, 0))
    for q in range(5):
        ball(.035, glow('#a0c0ff', 5), loc=(-.3 + q * .2, -.28 + .02 * q * q * .4, -.1))
    if cooked:
        Q.plate_dish()


def sandwich():
    b = mat('#f4e4c0', 0, .9, '#e0c898', 6, bump=[('noise', 16, .5)], sss=.2)
    g = mat('#5aa040', 0, .5, '#3a7a2c', 4, sss=.2)
    r = R_(4)
    for q, (x, y) in enumerate(((-.3, 0), (.3, .35))):
        o = []
        T = [(-.75, 0), (.75, 0), (0, .8)]
        for z in (0, .3):
            o.append(plate(T, .2, b, .03, 2, rot=(-HALF, 0, 0), loc=(0, 0, z)))
        for k in range(46):
            t = r.uniform(0, 1)
            e = r.choice(((-.75 + 1.5 * t, 0), (-.75 + .75 * t, -.8 * t), (.75 - .75 * t, -.8 * t)))
            o.append(plate(spline([(0, 0), (.07, .05), (0, .13), (-.07, .05)], 12, True), .01, g, .003, 1, loc=(e[0], -e[1] * -1 if False else e[1] * -1 * -1, .15 + r.uniform(-.03, .03)), rot=(r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(0, 6))))
        group(o, (x, y, q * .05), (0, 0, .5 - q * 1.2), .8)
    lathe([(0, -.05), (.9, -.05), (1.15, .05), (1.1, .08), (.88, 0), (0, 0)], mat('#f4f2ec', 0, .15, coat=1), 60, loc=(0, .1, -.14), smooth=60)


def cress():
    g, st = mat('#5ab04a', 0, .45, '#3a8030', 3, sss=.3, wear='#d0f0a0'), mat('#a8c880', 0, .6)
    r = R_(5)
    for q in range(11):
        a = -.9 + q * .18
        P = spline([(.05 * math.sin(q), 0, -.9), (.3 * math.sin(a), r.uniform(-.15, .15), -.1), (.85 * math.sin(a), r.uniform(-.2, .2), .5 + .35 * math.cos(a))], 16)
        tube(P, .022, st, 6)
        for k in range(5):
            b = P[6 + 2 * k]
            s = 1 if k % 2 else -1
            lathe([(0, 0), (.13, .01), (.14, .025), (0, .03)], g, 18, 'Y', loc=(b[0] + s * .1, b[1] - .05, b[2] + .04), rot=(r.uniform(-.5, .5), 0, r.uniform(-.5, .5)))
        lathe([(0, 0), (.16, .01), (.17, .03), (0, .035)], g, 20, 'Y', loc=tuple(Vector(P[-1]) + Vector((0, -.04, .04))), rot=(.2, 0, 0))
    ring(.14, .04, mat('#c8a868', 0, .9, bump=[('grain', 20, .8)]), 24, 8, loc=(0, 0, -.62), rot=(HALF, 0, 0))


def cold_star():
    rk = mat('#8a90b8', .1, .5, '#5a6090', 3, bump=[('noise', 6, .5), ('plates', 3, .4)], wear='#e0e8ff', cracks=(1.8, '#a0c0ff', 5, .03))
    plate(spline(STAR(.95, .5), 90, True), .5, rk, .18, 3)
    ring(.1, .03, tier('iron')['t'], 24, 8, loc=(0, 0, 1.0)), tube(spline([(0, 0, 1.08), (-.1, 0, 1.3), (.06, 0, 1.45)], 10), .02, mat('#c8b890', 0, .9), 6)


def glimmer():
    r = R_(7)
    for q in range(26):
        d, a = r.random() ** .6 * .78, r.uniform(0, TAU)
        s = r.uniform(.06, .19) * (1.15 - d * .7)
        g = gem(s, s * 1.3, mat('#fff4d0', 0, .05, trans=.3, coat=1, emit=('#ffb840', '#ff80d0', '#60b0ff')[q % 3], emit_s=.9, dirt=0), 6)
        g.location, g.rotation_euler = (d * math.cos(a), r.uniform(-.3, .3), d * math.sin(a)), (r.uniform(0, 3), r.uniform(0, 3), 0)
    ball(.1, glow('#fff0c0', 4), loc=(0, .1, 0))


def penny_string():
    P = spline([(-.75, 0, .7), (-.62, 0, -.05), (0, 0, -.6), (.62, 0, -.05), (.75, 0, .7)], 60)
    tube(spline([(-.75, 0, .7), (-.62, 0, -.05), (0, 0, -.6), (.62, 0, -.05), (.75, 0, .7), (0, .2, 1.05)], 60, True), .025, mat('#8a3a34', 0, .9), 6)
    for q in range(9):
        p = P[4 + q * 6]
        penny(.34 if q == 4 else .26, (p[0], -.08 - .02 * (q % 2), p[2] - .06), (.1, .2 * math.sin(q * 2), .2 * math.cos(q)), COPPER() if q != 4 else gold(), 'star' if q % 2 == 0 else 'well')


def wish_scroll():
    Q.scroll('#f4ecd4', '#2a5fb0')
    penny(.24, (-.36, -.18, -.42), (0, 0, .1), gold(), 'star')


def dawn():
    Q.potion('#ff9a60', 9, '#ffc080', '#e0b050')
    for q in range(7):
        a = math.pi * q / 6
        tube([(.14 * math.cos(a), -.36, -.3 + .14 * math.sin(a)), (.3 * math.cos(a), -.36, -.3 + .3 * math.sin(a))], .02, glow('#fff4c0', 7), 5)


def icons(I):
    K = lambda k, fn, **kw: I('items/' + k, fn, **kw)
    K('coinfish', lambda: coinfish(True), rot=(0, 0, .2), tilt=.35), K('raw_coinfish', coinfish, rot=(0, -.25, .25)), K('lampfish', lambda: lampfish(True), rot=(0, 0, .2), tilt=.35), K('raw_lampfish', lampfish, rot=(0, -.2, .2), bloom=.6)
    K('cress_sandwich', sandwich, tilt=.55), K('well_cress', cress), K('cold_star', cold_star, rot=(0, .15, .35), tilt=.05), K('glimmer', glimmer, bloom=.3)
    K('old_penny', lambda: (penny(1.0, (-.3, .15, .1), (.05, .1, .3)), penny(.9, (.4, -.1, -.3), (-.25, -.2, -.25), None, 'star')), tilt=.05)
    K('wishpenny', lambda: (penny(1.35, (0, 0, 0), (0, 0, .25), mat('#e8a860', 1, .2, wear='#fff0c8', emit='#ffb060', emit_s=.12), 'star'), [ball(.03, glow('#fff0c0', 6), loc=(.95 * math.cos(a), -.1, .95 * math.sin(a))) for a in (0.6, 1.2, 2.5, 3.9, 5.4)]), bloom=.6)
    K('unposted_wish', lambda: (slip(1.5, 1.0, 4, None, (0, 0, 0), (0, .12, .1), 1.0, seed=3), penny(.24, (.5, -.12, -.3), (0, 0, .1))), tilt=.1)
    K('bottled_dawn', dawn, rot=(0, .12, 0), tilt=.12, bloom=.4), K('drawer_key', lambda: (Q.key('#8a8c94', '#ff6050'), slip(.62, .3, 1, None, (.36, -.12, .1), (0, -.7, 0), 1.0), tube(spline([(.05, 0, .35), (.2, -.1, .3), (.28, -.12, .2)], 8), .016, mat('#b82430', 0, .8), 5)), rot=DIAG)
    K('bucket_helm', bucket_helm, rot=(0, 0, .3), tilt=.15), K('wishbone', wishbone), K('folded_wings', folded_wings, tilt=.05), K('red_tape', red_tape, tilt=.1), K('loophole', loophole, rot=(0, 0, .35), tilt=.15, bloom=.6)
    K('letter_opener', letter_opener, rot=DIAG), K('seal_of_refusal', refusal, rot=(0, 0, .3), tilt=.05), K('quill_of_appeal', lambda: quill_('#f4f0e6', '#3a4a8a', '#c8d8ff'), rot=(0, math.radians(18), 0), bloom=.6)
    K('mornings_edge', mornings_edge, rot=DIAG, bloom=.7), K('last_match', last_match, rot=(0, math.radians(30), 0), bloom=.7), K('the_wick', the_wick, rot=DIAG, bloom=.7), K('want_not', want_not, rot=(0, 0, .3), tilt=.05, bloom=.6)
    K('ring_of_enough', ring_of_enough, rot=(0, 0, .5), tilt=.3, bloom=.6), K('landing_light', landing_light, bloom=.7), K('stair_slippers', stair_slippers, tilt=.4)
    K('bear_tea', V.teacup, tilt=.35), K('scroll_wishes', wish_scroll, rot=(0, .15, .2)), K('penny_string', penny_string, tilt=.05)


# ------------------------------------------------------------------ places
def regions():
    from . import places as L
    from . import lands as Y
    J = {}

    def pennyfall(w, h):
        L.set_fog(('#2a4a58', 7, 46, .9)), L.world('#4a6a80', .45)
        rk = mat('#4a5a60', 0, .9, '#2c3a40', 1.2, wear='#90b0b0', bump=[('plates', 1.2, 1), ('noise', 5, .7)])
        H = lambda X, Y_: 5.5 * np.clip((np.abs(X) - 6.4 + L.noise2(X, Y_, 3, 3, .3)) / 3.4, 0, 2) + 7 * np.clip((Y_ - 19) / 6, 0, 2) + .25 * L.noise2(X, Y_, 5, 4, .4) - .15 - .5 * np.exp(-((X - .6) ** 2 + (Y_ - 7) ** 2) / 7)
        L.land(H, rk, (-22, 22), (-5, 34), smooth=40)
        zt = lambda x, y: float(H(np.array([[x]]), np.array([[y]], dtype=float))[0, 0])
        L.water('#3a8a98', y=(-4, 30), x=(-14, 14), z=-.28, rough=.04, rip=.9)
        hs = [L.proto(L.cottage, c, wl, '#ffc060', 1.5, 1.2, 1.1 + .5 * (q % 2), True, q, False) for q, (c, wl) in enumerate((('#a85a3a', '#d8c8a8'), ('#3a6a7a', '#c8c0b0'), ('#8a6a34', '#e0d0b0'), ('#6a4a7a', '#c8b8a0')))]
        for i, (x, y, r_, s) in enumerate(((-4.4, 6.0, .6, 1.25), (-5.2, 9.4, .5, 1.35), (-3.6, 12.2, .3, 1.3), (-1.2, 14.6, .1, 1.5), (1.8, 15.2, -.1, 1.45), (4.2, 12.4, -.4, 1.35), (5.4, 9.2, -.6, 1.4), (4.9, 5.6, -.7, 1.2), (-5.8, 13.6, .5, 1.2), (6.0, 13.8, -.4, 1.25), (-2.6, 17.4, .2, 1.3), (3.4, 17.6, -.1, 1.35))):
            z = max(zt(x, y), -.05)
            L.clone(hs[i % 4], (x, y, z), r_, s)
            if i % 2 == 0:
                point((x * .8, y - 1.6, z + 1.2), 40, '#ffb860', .2)
        tier2 = [(-7.2, 8, 3.2), (-7.0, 12, 3.9), (7.2, 7.4, 3.0), (7.3, 11.4, 4.1), (-5.0, 18.6, 3.6), (5.4, 18.8, 4.2), (0, 20.4, 3.9)]
        for i, (x, y, z) in enumerate(tier2):
            box((2.6, 2.2, .2), wood('oak'), .03, loc=(x, y, z)), L.clone(hs[(i + 1) % 4], (x, y, z + .1), -x * .1, 1.1), tube([(x * .86, y - .8, z), (x * .9, y - .2, z - 2.6)], .07, wood('oak'), 8)
            point((x * .8, y - 1.5, z + 1.2), 34, '#ffb860', .2)
        # the nets, and what falls in them
        st = mat('#d8ccb0', 0, .9)
        for y0, z0 in ((8.5, 5.2), (13.5, 6.2)):
            for q in range(13):
                t = q / 12
                x = -5.6 + 11.2 * t
                tube(spline([(x, y0 - 1.6, z0 - .2 - .9 * math.sin(math.pi * t)), (x, y0, z0 - .6 - 1.2 * math.sin(math.pi * t)), (x, y0 + 1.6, z0 - .2 - .9 * math.sin(math.pi * t))], 10), .014, st, 4)
            for q in range(5):
                y = y0 - 1.6 + .8 * q
                tube(spline([(-5.6, y, z0), (0, y, z0 - 1.5), (5.6, y, z0)], 26), .016, st, 4)
        pn = [L.proto(lambda m=m: penny(1, (0, 0, 0), (0, 0, 0), m)) for m in (COPPER(), gold())]
        r = R_(3)
        for q in range(26):
            x = r.uniform(-4, 4)
            L.clone(pn[q % 2], (x, 8.5 + r.uniform(-1.2, 1.2), 4.9 - 1.3 * math.cos(x / 5.6 * HALF)), r.uniform(0, 6), .2, (r.uniform(.8, 2), 0))
        for q in range(40):
            L.clone(pn[q % 2], (.6 + r.uniform(-1.3, 1.3), 7.5 + r.uniform(-1.4, 1.4), r.uniform(1, 13)), r.uniform(0, 6), r.uniform(.1, .2), (r.uniform(0, 3), r.uniform(0, 3)))
        # light down the well, the rope, and the bucket
        for q in range(5):
            lathe([(.35 + .17 * q, 0), (.5 + .26 * q, 15)], mat('#fff', 0, 1, alpha=.035, emit='#c8ecff', emit_s=.16, dirt=0), 40, caps=False, loc=(.6, 8.0, -.2))
        sp = area((.6, 8, 14), (.6, 8, 0), 2.4, 1500, '#dff2ff')
        tube([(.1, 7.2, 1.3), (.1, 7.2, 15)], .035, mat('#c8a868', 0, .9), 6)
        L.clone(L.proto(bucket), (.1, 7.2, .8), .4, .5)
        # lamps across the street
        for y, z in ((5, 3.6), (10.4, 3.9), (16, 4.4)):
            P = spline([(-5, y, z + .4), (0, y, z - .5), (5, y, z + .4)], 40)
            tube(P, .015, dark(), 4)
            for q in range(9):
                p = P[2 + q * 4]
                ball(.1, glow(('#ffd070', '#ff9a50', '#a0e0ff')[q % 3], 7), 12, 8, loc=(p[0], p[1], p[2] - .13))
        Y.crowd(Y.folkset(), 24, (-3.4, 3.4), (4.4, 13), lambda X, Y_: np.maximum(H(X, Y_), -.1), 4, (1.0, 1.25))
        for s in (-1, 1):
            box((1.0, 7, .14), wood('oak'), .02, loc=(s * 2.9, 6.5, .02))
        for q in range(14):
            s = r.choice((-1, 1))
            L.clone(L.proto(cress) if q == 0 else L.proto(L.tuft, '#5ab04a', 18, .5, q), (s * r.uniform(1.6, 2.4), r.uniform(1.5, 9), -.2), r.uniform(0, 6), .5 if q == 0 else 1.0)
        L.cam((.2, -4.2, 2.2), (.3, 12, 3.6), 24)
        return L.sky_img(w, h, '#14485a', '#1a5265', '#225a6c', None, 3, .5, 3, horizon=.9), dict(exposure=1.55, bloom=.7)
    J['regions/pennyfall'] = L.scene(pennyfall)

    def lowdark(w, h):
        L.set_fog(('#0c1030', 10, 70, .9)), L.world('#303c78', .38), sun((.5, .2, .6), .9, '#a8b8ff', .2)
        st = mat('#5a608c', 0, .85, '#3a3f66', 2, bump=[('plates', 1.6, .7), ('noise', 6, .5)], wear='#c0c8f0')
        # the stair: round and round, and down
        C_, R0 = (3.0, 15.0), 6.6
        for q in range(150):
            a = -2.55 + q * .1
            z = .9 - q * .155
            x, y = C_[0] + R0 * math.cos(a), C_[1] + R0 * math.sin(a)
            o = box((2.9, .86, .24), st, .03, loc=(x, y, z), rot=(0, 0, a))
            if q % 9 == 4:
                lp = glow('#ffd890', 7) if q < 34 else mat('#50588a', 0, .6)
                px, py = C_[0] + (R0 + 1.25) * math.cos(a), C_[1] + (R0 + 1.25) * math.sin(a)
                tube([(px, py, z), (px, py, z + 1.3)], .035, dark(), 6), ball(.13, lp, 12, 8, loc=(px, py, z + 1.42))
                if q < 34:
                    point((px, py - .2, z + 1.5), 40, '#ffd890', .1)
        # the landing that you are standing on
        box((7.4, 4.6, .4), st, .05, loc=(-2.6, 2.2, .72)), box((7.8, .5, .5), st, .05, loc=(-2.6, 4.4, .74))
        w_ = wood('oak')
        put(lambda: (box((2.0, .5, .08), w_, .02, loc=(0, 0, .5)), box((2.0, .07, .4), w_, .02, loc=(0, .25, .95)), [box((.1, .45, .5), dark(), .02, loc=(s * .8, 0, .25)) for s in (-1, 1)]), (-3.6, 3.6, .92), (0, 0, .25), .9)
        tube([(-1.6, 3.9, .9), (-1.6, 3.9, 3.0)], .05, dark(), 8), tube(spline([(-1.6, 3.9, 2.9), (-1.5, 3.8, 3.3), (-1.1, 3.7, 3.3), (-1.05, 3.7, 3.05)], 14), .035, dark(), 6)
        put(lambda: Q.charm('#ffe0a0', '#ffe0a0', 'lantern'), (-1.05, 3.7, 2.72), (0, 0, 0), .34), point((-1.1, 3.3, 2.7), 130, '#ffdc98', .15)
        # a window that looks out on nothing, with a flower in it
        put(lambda: (box((1.5, .14, 2.0), st, .05), box((1.2, .2, 1.7), mat('#04061a', 0, 1, dirt=0), .01, loc=(0, -.02, 0)), box((.06, .24, 1.7), st, .01), box((1.2, .24, .06), st, .01), box((1.7, .5, .1), st, .02, loc=(0, -.15, -1.0))), (-5.6, 5.2, 2.5), (0, 0, .3), 1.0)
        put(lambda: (lathe([(0, 0), (.16, 0), (.22, .34), (0, .34)], mat('#b8603c', 0, .85), 20), tube([(0, 0, .3), (.04, 0, .8)], .025, mat('#5aa04a', 0, .6), 6), Q.flower((.04, -.05, .85), '#ffd060', .2, '#ffc040')), (-5.3, 4.7, 1.56), (0, 0, 0), 1.0)
        # stars, hung on strings. Most of them have never been lit.
        o = spline(STAR(.5, .25), 60, True)
        off, on = L.proto(lambda: plate(o, .22, mat('#5a6090', .1, .6, '#40466e', 3, wear='#c8d0ff', bump=[('noise', 6, .4)]), .07, 2)), L.proto(lambda: plate(o, .22, mat('#fff0c0', 0, .3, emit='#ffe0a0', emit_s=4), .07, 2))
        r = R_(11)
        sg = mat('#8a8ab0', 0, .9)
        for q in range(56):
            x, y, z = r.uniform(-12, 16), r.uniform(5, 30), r.uniform(-7, 9)
            k = r.uniform(.6, 1.5)
            lit_ = q in (3, 9, 17, 26, 38)
            L.clone(on if lit_ else off, (x, y, z), r.uniform(-.6, .6), k, (0, r.uniform(-.3, .3)))
            tube([(x, y, z + .5 * k), (x + .1, y, 16)], .012, sg, 4)
            if lit_:
                point((x, y - .8, z), 90, '#ffe0a0', .2)
        cl = L.proto(Z.pim)
        L.clone(cl, (-2.5, 1.9, .92), .35, .62)
        tube(spline([(C_[0], C_[1], -22), (C_[0] + .3, C_[1], -6), (C_[0], C_[1], 8)], 20), 1.2, st, 16)
        L.cam((-.6, -4.6, 3.6), (1.2, 12, .4), 25)
        return L.sky_img(w, h, '#05071c', '#0c1238', '#141c50', None, 3, .5, 3, 260, aurora=('#26306a',)), dict(exposure=1.5, bloom=.8)
    J['regions/lowdark'] = L.scene(lowdark)

    def below(w, h):
        """the whole way down, as if somebody had cut the hill in half to have a look"""
        L.set_fog(('#141830', 30, 120, .7)), L.world('#5060a0', .5), sun((.9, 0, .5), 2.6, '#fff0d8', .1)
        rk = mat('#5a5450', 0, .9, '#3a3638', .8, wear='#b0a090', bump=[('plates', .7, 1), ('noise', 3, .7)], grad=('Z', 2, -12, '#2a3060'))
        half = lambda Z_: np.interp(Z_, [-20, -14, -10, -6, -3.4, -2.2, .6, 1.8, 3.2, 5.4, 9], [12, 11.5, 9.5, 4.4, 1.6, 3.6, 6.2, 5.2, 1.1, .9, .9])
        for s in (-1, 1):
            Zs, Xs = np.linspace(-20, 6.0, 90), np.linspace(0, 1, 70)
            V_, F = [], []
            for i, z in enumerate(Zs):
                for j, t in enumerate(Xs):
                    e = half(z) + .7 * (float(L.noise2(np.array([[z * 1.0]]), np.array([[s * 3.0]]), 4, 3, .6)[0, 0]) - .5)
                    x = s * (e + t * (26 - e))
                    V_.append((x, 6 - 2.2 * min(1, t * 6) ** .5 + 1.2 * (float(math.sin(x * .9 + z) * .5) + .5) * .6, z))
            for i in range(len(Zs) - 1):
                for j in range(len(Xs) - 1):
                    p, n = i * len(Xs) + j, len(Xs)
                    F.append((p, p + 1, p + n + 1, p + n) if s > 0 else (p + n, p + n + 1, p + 1, p))
            obj(V_, F, rk, 40)
        bk = mat('#242a4c', 0, .95, '#1a1e3a', 1, bump=[('plates', .8, .8)])
        obj([(-30, 16, -24), (30, 16, -24), (30, 16, 7), (-30, 16, 7)], [(0, 1, 2, 3)], bk)
        # the top: grass, hens, and the well
        gr = mat('#7aa848', 0, .95, '#5a8a38', 1, wear='#d8e890', bump=[('noise', 4, .7)])
        for s in (-1, 1):
            box((26, 7, .8), gr, .2, loc=(s * 14.0, 7.0, 6.2))
        sn = mat('#a8a098', 0, .9, '#7a746c', 3, bump=[('plates', 4, 1)])
        lathe([(1.0, 5.6), (1.35, 5.6), (1.35, 7.5), (1.0, 7.5)], sn, 26, loc=(0, 6, 0), smooth=30)
        for s in (-1, 1):
            box((.2, .2, 2.4), wood('oak'), .03, loc=(s * 1.15, 6, 8.5))
            plate([(0, 0), (1.9, -1.0), (1.9, -.8), (0, .22)] if s > 0 else [(0, .22), (-1.9, -.8), (-1.9, -1.0), (0, 0)], 1.9, mat('#a85a3a', 0, .9, bump=[('scales', 4, .8)]), .02, 1, loc=(0, 6, 10.4))
        tube([(-1.1, 6, 9.1), (1.1, 6, 9.1)], .12, wood('oak'), 8), tube([(0, 6, 9.1), (0, 6, 2.6)], .05, mat('#d8b878', 0, .9), 6), L.clone(L.proto(bucket), (0, 6, 2.1), 0, .5)
        Tr = [L.proto(L.broad, c, 3.2, q) for q, c in enumerate(('#7aa03a', '#a8b040', '#5a8a3a'))]
        r = R_(6)
        for q in range(18):
            x = r.choice((-1, 1)) * r.uniform(3, 15)
            L.clone(Tr[q % 3], (x, r.uniform(6, 9), 6.5), r.uniform(0, 6), r.uniform(.7, 1.1))
        # Pennyfall
        hs = [L.proto(L.cottage, c, wl, '#ffc060', 1.5, 1.2, 1.2, True, q, False) for q, (c, wl) in enumerate((('#a85a3a', '#d8c8a8'), ('#3a6a7a', '#c8c0b0'), ('#8a6a34', '#e0d0b0'), ('#6a4a7a', '#c8b8a0')))]
        box((11.6, 9, .5), rk, .2, loc=(0, 10, -2.3))
        for i, (x, y, z, s) in enumerate(((-4.2, 8, -2.0, .95), (-2.6, 9, -2.0, 1.05), (-.9, 10.4, -2.0, 1.1), (1.0, 10.2, -2.0, 1.15), (2.7, 9, -2.0, 1.0), (4.3, 8, -2.0, .95), (-3.6, 11.5, -.4, .9), (-1.8, 12.5, .1, .95), (.2, 12.8, .2, 1.0), (2.2, 12.5, .0, .95), (3.9, 11.5, -.4, .9))):
            L.clone(hs[i % 4], (x, y, z), -x * .06, s)
        for x in (-3.4, -1.2, 1.2, 3.4):
            point((x, 6.2, -.4), 70, '#ffb050', .4)
        for q in range(15):
            ball(.12, glow(('#ffd070', '#ff9a50', '#a0e0ff')[q % 3], 7), 10, 8, loc=(-4.6 + q * .66, 7, .9 - .5 * math.sin(math.pi * q / 14)))
        area((0, 6, 5), (0, 8, -2), 1.4, 500, '#d8f0ff')
        # the stair, and the Low Dark
        s2 = mat('#6a709c', 0, .85, '#4a4f7a', 2, wear='#c8d0ff')
        for q in range(120):
            a, z = 1.2 + q * .22, -3.1 - q * .128
            rr = 1.1 + 1.5 * min(1, q / 50)
            box((1.1, .55, .16), s2, .02, loc=(rr * math.cos(a), 9 + rr * math.sin(a), z), rot=(0, 0, a))
            if q % 7 == 0:
                ball(.13, glow('#ffd890', 7) if q < 50 else mat('#6a74a8', 0, .6), 10, 8, loc=((rr + .5) * math.cos(a), 9 + (rr + .5) * math.sin(a), z + .6))
        o = spline(STAR(.5, .25), 60, True)
        off, on = L.proto(lambda: plate(o, .22, mat('#8088b8', .1, .6, '#5a6090', 3, wear='#e0e8ff'), .07, 2)), L.proto(lambda: plate(o, .22, mat('#fff0c0', 0, .3, emit='#ffe0a0', emit_s=4), .07, 2))
        for q in range(44):
            z = r.uniform(-17, -7.5)
            e = half(z) - .8
            x = r.choice((-1, 1)) * r.uniform(1.8, max(2.0, e))
            k, y = r.uniform(.7, 1.3), r.uniform(7, 13)
            L.clone(on if q % 9 == 0 else off, (x, y, z), 0, k, (0, r.uniform(-.4, .4))), tube([(x, y, z + .5 * k), (x, y, -4)], .02, mat('#9098c8', 0, .9), 4)
            if q % 9 == 0:
                point((x, y - 1, z), 120, '#ffe0a0', .3)
        point((0, 4, -12), 260, '#8090ff', 1.5)
        for s in (-1, 1):
            ball(.16, glow('#e0e8ff', 5), loc=(s * .42, 12, -17.0))
        L.cam((0, -23, -2.4), (0, 8, -2.7), 25)
        return L.sky_img(w, h, '#3a6ab0', '#a0c8e8', '#fff0d0', ('#c8c8d8', '#ffffff'), 5, .5, 2.6, horizon=.24), dict(exposure=1.2, bloom=.6)
    J['world/below'] = L.scene(below, (1024, 640), 18)
    return J


def halls():
    from . import places as L
    P = B.put
    ok = lambda: mat('#9a6c46', 0, .6, '#5a3a24', 4, bump=[('grain', 4, .6)], wear='#d8a878', coat=.2)

    def cabinet(seed=0, n=5):
        r = R_(seed)
        w = ok()
        box((1.7, .9, 4.4), w, .05, loc=(0, 0, 2.2))
        for q in range(n):
            for k in range(2):
                out = r.choice((0, 0, .12, .5)) if q < 4 else 0
                x, z = (k - .5) * .8, .5 + q * .84
                box((.72, .1, .74), w, .03, loc=(x, -.48 - out, z)), box((.3, .05, .16), paper(), .01, loc=(x, -.55 - out, z + .14)), tube(spline([(x - .1, -.55 - out, z - .1), (x, -.62 - out, z - .13), (x + .1, -.55 - out, z - .1)], 8), .022, gold(), 6)
                if out > .3:
                    box((.66, out, .6), w, .01, loc=(x, -.46 - out / 2, z - .05))
                    for j in range(4):
                        slip(.5, .36, 2, None, (x + r.uniform(-.06, .06), -.5 - out * j / 5, z + .34 + r.uniform(0, .1)), (r.uniform(-.3, .3), r.uniform(-.2, .2), 0), 1.0, seed=j)

    def drawer(y):
        for q in range(5):
            for z in (4.3, 1.9):
                point((0, y - 2.4 - 3.4 * q, z), 300 if z > 3 else 120, '#ffd8a0', .6).visible_glossy = False
        for k in range(4):
            for s in (-1, 1):
                P(lambda: cabinet(k * 2 + (s > 0)), (s * 2.55, y - 2.6 - 3.2 * k, 0), (0, 0, -s * HALF), .95)
        w = ok()
        box((3.0, 1.0, 3.3), w, .06, loc=(0, y + 1.1, 1.65)), box((2.6, 1.9, 1.5), w, .05, loc=(0, y + .1, 1.9)), box((2.3, 1.6, .5), dark(), .02, loc=(0, y + .1, 2.5))
        box((.9, .06, .44), paper('#fff8e4', '#ffe8b0', .5), .02, loc=(0, y - .88, 2.2))
        for q, pts in enumerate(([(-.3, -.12), (-.3, .12), (-.1, -.12), (-.1, .12)],)):
            tube([(p[0], y - .93, 2.2 + p[1]) for p in pts], .03, mat('#a81c28', 0, .6), 6)
        ring(.1, .03, mat('#a81c28', 0, .6), 24, 8, loc=(.18, y - .93, 2.2), scale=(1, 1, 1.25))
        tube(spline([(-.3, y - .9, 1.6), (0, y - 1.08, 1.5), (.3, y - .9, 1.6)], 12), .05, gold(), 8)
        r = R_(3)
        for q in range(26):
            t = q / 26
            a = t * 9
            slip(.6, .36, 2, paper('#fff6e0', '#ffe0a0', .5), ((.5 + 1.5 * t) * math.cos(a), y - 1.5 - 5.5 * t, 2.9 + 1.5 * t + .5 * math.sin(a)), (r.uniform(-.8, .8), r.uniform(-.8, .8), r.uniform(-.8, .8)), .8, seed=q)
        for q in range(5):
            crane('#fff6e0', '#ffe0a0', .42, (-1.6 + .8 * q, y - 3.5 - 1.1 * q, 3.4 + .3 * math.sin(q * 2)), (.1, .1, q))

    def laststep(y):
        st = mat('#5a608c', 0, .85, '#3a3f66', 2, bump=[('plates', 1.6, .7)], wear='#c0c8f0')
        for q in range(5):
            box((5.2 - .5 * q, .7, .3), st, .04, loc=(0, y - 2.9 + .7 * q, .15 + .3 * q))
        P(the_want, (0, y + .5, 1.35), (0, 0, 0), 1.25), [setattr(point(*a), 'visible_glossy', False) for a in (((0, y - 2.2, 2.2), 260, '#c8c0ff', .8), ((-2.0, y - .4, 4.2), 150, '#8a90ff', .4), ((2.0, y - .4, 4.2), 150, '#8a90ff', .4))]
        o = spline(STAR(.5, .25), 60, True)
        r = R_(5)
        for q in range(16):
            x, yy, z = r.uniform(-2.5, 2.5), y - 1.5 - q * .75, r.uniform(3.0, 4.8)
            on = q % 4 == 0
            P(lambda: plate(o, .22, glow('#ffe0a0', 4) if on else mat('#7a82b4', .1, .6, '#50588a', 3, wear='#e0e8ff'), .07, 2), (x, yy, z), (0, r.uniform(-.3, .3), 0), .55), tube([(x, yy, z + .25), (x, yy, 7)], .012, mat('#8a8ab0', 0, .9), 4)
            if on:
                point((x, yy - .5, z), 50, '#ffe0a0', .2)
        for s in (-1, 1):
            for q in range(4):
                P(lambda: V.candle(), (s * 2.1, y - 3.4 - 2.6 * q, .35), (0, 0, 0), .36), point((s * 1.8, y - 3.6 - 2.6 * q, 1.1), 30, '#ffc878', .1)
    return {'drawer': L.hall('#b08c68', '#9a7450', '#ffd890', drawer, '#3a2818', 'flat', trim=('#c8a050', .9, .3), amb='#d8b890', ceil=5.4),
            'laststep': L.hall('#3a4070', '#262a50', '#a8b8ff', laststep, '#0a0c28', 'point', torch=False, trim=('#c0c8e0', .9, .25), amb='#5060a0', ceil=6.2)}


def scenes():
    from .places import scene
    J = regions()
    for k, f in halls().items():
        J['dungeons/' + k] = scene(f, (1024, 576), 22)
    return J
