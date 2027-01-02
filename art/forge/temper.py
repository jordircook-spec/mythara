"""What Dulcie Thrum keeps on the hook by the door, what Lull keeps up one sleeve, and the two of them."""
from .core import *
from . import gear as G
from .gear import tier, leather, wood, blade, edge_rows, haft, HALF
from .legends import gold, dark, curl
from .beasts import P_, put, hold, cloak


def lit(c, s=3):
    return mat(c, 0, .4, emit=c, emit_s=s, dirt=0)


def wool(c, c2=None):
    return mat(c, 0, .95, c2, 6, bump=[('weave', 22, .9)], sheen=.6)


def bit(pts, m, th=.1, s=1, b=.04, y=0.0):
    """half an axe head, cut out of plate: s is which side of the haft it is on"""
    p = spline([(x * s, z) for x, z in pts], 60, True)
    return plate(p if s > 0 else p[::-1], th, m, b, 2, loc=(0, y, 0))


# ------------------------------------------------------------------ Dulcie's axes: each a bit crosser than the last
def nuisance():
    """a hatchet with a knitted grip and a bell on it, so that people know she is coming"""
    st = mat('#b8bcc6', 1, .28, '#7c828e', 5, wear='#ffffff', bump=[('scratch', 12, .2)])
    haft(tier('steel'), -.95, .95, .065, False, wood('oak'))
    bit([(.04, .9), (.3, .98), (.62, 1.14), (.74, .74), (.6, .3), (.28, .48), (.04, .46)], st, .11)
    bit([(.5, .98), (.62, 1.1), (.72, .74), (.6, .34), (.5, .5), (.6, .74)], mat('#f4f6ff', 1, .12, wear='#ffffff'), .05, y=-.045)
    box((.2, .18, .5), tier('iron')['m'], .03, loc=(0, 0, .68))
    for q in range(9):
        ring(.085, .032, wool(['#c8402c', '#f0d8a0'][q % 2]), 22, 8, loc=(0, 0, -.8 + q * .062), rot=(HALF, 0, 0))
    tube(spline([(0, -.05, .36), (.14, -.1, .26), (.18, -.1, .12)], 12), .016, wool('#c8402c'), 6)
    ball(.085, gold(), loc=(.18, -.1, .06)), ball(.03, dark(), loc=(.18, -.17, .03))


def grievance():
    """polished every night for forty years"""
    bl = mat('#8a98b4', 1, .1, '#5a6a8a', 3, wear='#eef4ff', coat=1)
    M = tier('mithril')
    haft(M, -1.2, 1.1, .06, True, mat('#3a2420', 0, .3, '#5a3428', 3, stretch=(1, 1, .2), coat=1))
    bit([(.04, 1.02), (.34, 1.0), (.5, 1.42), (.82, 1.0), (.86, .62), (.6, .18), (.4, .5), (.04, .5)], bl, .12)
    bit([(.5, 1.34), (.8, .99), (.84, .63), (.62, .28), (.7, .64), (.62, 1.0)], mat('#ffffff', 1, .05), .06, y=-.05)
    bit([(.04, .96), (.3, .92), (.66, .72), (.3, .62), (.04, .56)], M['t'], .12, -1)
    box((.22, .19, .6), gold(), .035, loc=(0, 0, .76))
    for q in range(4):  # four notches, and a space for another
        box((.03, .03, .1), lit('#ff7a3a', 3.5), .008, loc=(.2 + q * .075, -.07, .76))
    cone(.07, 0, .34, M['t'], 8, loc=(0, 0, 1.06)), ball(.1, gold(), loc=(0, 0, -1.24))


def grudge():
    """a stone hill's axe: still hot from being thought about"""
    rk = mat('#4a4448', .2, .7, '#2c282e', 3, bump=[('noise', 6, .6)], cracks=(3.4, '#ff6a20', 7, .09), wear='#9a9098', emit='#ff5a18', emit_s=.15)
    haft(tier('scrap'), -1.3, 1.15, .075, True, mat('#2c2024', 0, .7, '#4a3436', 4, stretch=(1, 1, .2), bump=[('grain', 4, .5)]))
    for s, z in ((1, 1.0), (-1, .84)):
        bit([(.04, .98), (.26, .92), (.42, 1.48), (.74, 1.24), (.7, .98), (.98, .8), (.72, .6), (.78, .24), (.44, .1), (.28, .56), (.04, .5)], rk, .17, s * z, .05)
        bit([(.5, 1.3), (.7, 1.14), (.66, .95), (.9, .8), (.66, .63), (.7, .34), (.5, .3), (.56, .78)], mat('#ffb060', .6, .3, '#ff5a18', 3, emit='#ff6a20', emit_s=1.1), .06, s * z, .015, -.09)
    box((.3, .28, .6), tier('iron')['m'], .05, loc=(0, 0, .76))
    for z in (.56, .96):
        for s in (-1, 1):
            ball(.045, gold(), loc=(s * .09, -.15, z))
    for q in range(6):
        ring(.1, .03, mat('#7a2018', 0, .9, '#4a1410', 8), 22, 8, loc=(0, 0, -1.05 + q * .09), rot=(HALF + .2 * (-1) ** q, 0, 0))


def vendetta():
    """one side is for them, and so is the other"""
    br = mat('#2a1a20', 1, .22, '#4a1c24', 4, wear='#ffb090')
    ed = mat('#ff5a3a', .5, .16, '#ffb060', 2, emit='#ff3a18', emit_s=1.6, coat=1)
    haft(tier('dragon'), -1.4, 1.2, .066, True, mat('#180e14', .3, .35, '#3a1820', 4, stretch=(1, 1, .2), coat=.6))
    for s in (1, -1):
        bit([(.04, 1.06), (.22, .98), (.34, 1.56), (.62, 1.36), (.9, 1.5), (.86, 1.1), (1.06, .78), (.86, .46), (.9, .06), (.62, .2), (.34, 0), (.22, .58), (.04, .5)], br, .15, s, .045)
        bit([(.72, 1.34), (.86, 1.44), (.82, 1.1), (1.01, .78), (.82, .46), (.86, .12), (.72, .24), (.74, .78)], ed, .06, s, .015, -.06)
        curl([(s * .2, -.1, 1.0), (s * .46, -.12, 1.06), (s * .56, -.12, .8), (s * .4, -.12, .68)], .035, gold()), curl([(s * .2, -.1, .56), (s * .46, -.12, .5), (s * .56, -.12, .74)], .03, gold())
    box((.26, .24, .66), gold(), .05, loc=(0, 0, .78))
    G.gem(.14, .1, lit('#ff4020', 4), loc=(0, -.15, .78))
    cone(.08, 0, .5, br, 4, loc=(0, 0, 1.12)), ball(.12, gold(), loc=(0, 0, -1.44)), ball(.07, lit('#ff4020', 4), loc=(0, -.09, -1.44))


def last_straw():
    """an axe as tall as she is, with one wheat stalk tied round it: the one that did it"""
    br = mat('#e8d0a0', 1, .2, '#c08a3c', 3, wear='#fffbe0', coat=1)
    hot = mat('#fff0c0', .3, .1, '#ffb040', 2, emit='#ffa030', emit_s=2.2)
    haft(tier('sun'), -1.55, 1.3, .07, True, mat('#5a2c18', 0, .4, '#8a4a24', 3, stretch=(1, 1, .2), coat=.8))
    for s, k in ((1, 1.0), (-1, .8)):
        bit([(.04, 1.16), (.24, 1.06), (.3, 1.72), (.66, 1.66), (.98, 1.3), (1.12, .84), (1.0, .36), (.7, .02), (.34, -.02), (.26, .6), (.04, .52)], br, .15, s * k, .05)
        bit([(.62, 1.6), (.92, 1.27), (1.06, .84), (.94, .4), (.66, .08), (.82, .46), (.9, .84), (.8, 1.24)], hot, .07, s * k, .018, -.06)
        for q in range(3):
            tube([(s * k * .3, -.1, .62 + .22 * q), (s * k * .74, -.1, .56 + .28 * q)], .018, lit('#ff7a20', 5), 6)
    box((.28, .26, .74), gold(), .05, loc=(0, 0, .82)), G.gem(.15, .12, lit('#ff9030', 5), loc=(0, -.16, .82)), cone(.09, 0, .56, br, 6, loc=(0, 0, 1.2))
    st = mat('#f0d070', 0, .6, '#d8a840', 6)
    tube(spline([(.1, -.1, .2), (-.12, -.12, .1), (.1, -.1, .02), (-.1, -.1, -.08), (-.34, -.16, -.5), (-.42, -.2, -.95)], 40), .02, st, 7)
    for q in range(9):
        t = q / 8
        ball(.05, st, loc=(-.42 - .06 * t + .05 * (-1) ** q, -.2, -.95 - .36 * t), scale=(.7, .7, 1.5), rot=(0, .4 * (-1) ** q, 0))


# ------------------------------------------------------------------ Lull's knives: each a bit quieter than the last
def hint():
    """you could hide it behind a playing card"""
    M = tier('steel')
    blade(edge_rows(.92, .15, 'leaf', tip=.4, n=40), mat('#c8ccd8', 1, .16, wear='#ffffff'), .045, .4)
    lathe([(0, -.05), (.17, -.05), (.17, .05), (0, .05)], M['t'], 30, 'Y', loc=(0, 0, -.02)), tube([(0, 0, -.1), (0, 0, -.52)], .055, wool('#3a4a5a', '#2a3444'), 10)
    ring(.1, .026, M['t'], 30, 8, loc=(0, 0, -.64))
    # the corner of an envelope
    put(lambda: (box((.5, .02, .34), mat('#f0e6d0', 0, .9, '#dccdb0', 4), .005), plate([(-.24, .16), (.24, .16), (0, -.03)], .012, mat('#e0d2b4', 0, .9), .003, 1, loc=(0, -.018, 0)), ball(.045, mat('#a82430', 0, .3, coat=1), loc=(0, -.035, -.02), scale=(1, .4, 1))), (.02, -.06, .34), (0, .42, 0), .8)


def rumour():
    """a wavy one: it has changed a little every time that anybody has passed it on"""
    bl = mat('#7a8a6a', 1, .2, '#4a5a44', 4, wear='#e8ffc8', grad=('Z', 0, 1.3, '#b8e060'))
    plate(spline([(-.13, 0), (-.2, .28), (-.07, .55), (-.15, .82), (-.03, 1.08), (.0, 1.42), (.1, 1.1), (.05, .84), (.17, .55), (.07, .28), (.13, 0)], 90, True), .07, bl, .03, 2)
    tube(spline([(0, -.045, .05), (-.05, -.045, .3), (.05, -.045, .56), (-.03, -.045, .84), (.03, -.045, 1.1)], 40), .016, lit('#b8ff50', 3.5), 6)
    g = mat('#3a4a34', 1, .35, wear='#a8c080')
    for s in (-1, 1):
        curl([(0, 0, -.02), (s * .22, 0, .02), (s * .34, 0, .16), (s * .24, 0, .22)], .05, g)
    tube(spline([(0, 0, -.06), (.03, 0, -.3), (0, 0, -.56)], 16), .058, leather('#2c3828', '#6a8050'), 10)
    ball(.085, g, loc=(0, 0, -.62)), ball(.04, lit('#b8ff50', 4), loc=(0, -.07, -.62))
    for x, z, r in ((.3, .74, .045), (.24, 1.0, .03), (-.3, .5, .035)):
        ball(r, mat('#b8ff50', 0, .1, trans=.5, emit='#a0ff40', emit_s=1.5), loc=(x, -.05, z))


def dark_secret():
    """black, folded twice, and sealed"""
    bl = mat('#1e1a30', 1, .18, '#3a3060', 3, wear='#b0a0ff', coat=1)
    blade(edge_rows(1.35, .2, 'waist', tip=.32, n=46), bl, .06, .42)
    tube([(0, -.05, .16), (0, -.05, 1.0)], .018, lit('#9a70ff', 5), 6)
    sv = mat('#c8c4e0', 1, .2, wear='#ffffff')
    # a keyhole where the guard should be
    lathe([(.1, -.06), (.25, -.06), (.27, 0), (.25, .06), (.1, .06)], sv, 50, 'Y', loc=(0, 0, 0)), ball(.085, lit('#8a5cff', 4), loc=(0, .02, .02)), box((.05, .05, .16), lit('#8a5cff', 4), .01, loc=(0, 0, -.1))
    for s in (-1, 1):
        plate([(s * .22, -.07), (s * .5, .02), (s * .22, .1)][::s], .06, sv, .02, 1)
    tube([(0, 0, -.24), (0, 0, -.72)], .06, leather('#241e38', '#5a4a80'), 12), ball(.09, sv, loc=(0, 0, -.78))
    tube(spline([(0, -.06, -.4), (.16, -.12, -.44), (.28, -.1, -.66), (.24, -.08, -.88)], 20), .022, mat('#7a1c34', 0, .7, sheen=.5), 6, flat=.4)


def scandal():
    """gold, and bright red, and much too late to do anything about"""
    bl = mat('#f8e8ec', 1, .08, '#e8a0b0', 3, wear='#ffffff', coat=1, grad=('Z', 0, 1.6, '#ff3060'))
    for s in (-1, 1):  # two blades: it always comes with another
        group([plate(spline([(s * .02, 0), (s * .2, .2), (s * .17, .7), (s * .3, 1.5), (s * .05, 1.0), (s * .02, .5)][::s], 70, True), .055, bl, .022, 2), tube(spline([(s * .1, -.04, .15), (s * .12, -.04, .7), (s * .22, -.04, 1.2)], 24), .014, lit('#ff4070', 5), 6)], (s * .03, .02 * s, 0), (0, s * .03, 0))
    g = gold()
    plate(spline([(-.42, .12), (-.24, -.04), (0, -.1), (.24, -.04), (.42, .12), (.2, .1), (0, .04), (-.2, .1)], 50, True), .12, g, .03, 2, loc=(0, 0, .0))
    # lips
    plate(spline([(-.17, 0), (-.06, .08), (0, .05), (.06, .08), (.17, 0), (.07, -.085), (0, -.1), (-.07, -.085)], 40, True), .06, mat('#d01840', 0, .12, coat=1, emit='#ff1848', emit_s=.5), .024, 2, loc=(0, -.09, .0)), tube(spline([(-.15, -.135, 0), (0, -.15, -.012), (.15, -.135, 0)], 14), .008, dark(), 5)
    tube([(0, 0, -.1), (0, 0, -.62)], .062, mat('#8a1030', 0, .5, '#c02048', 9, sheen=.4, coat=.5), 12)
    for q in range(5):
        ring(.066, .013, g, 24, 6, loc=(0, 0, -.16 - q * .1), rot=(HALF + .35, 0, 0))
    G.gem(.11, .1, lit('#ff2858', 3), loc=(0, 0, -.74)), ring(.1, .03, g, 30, 8, loc=(0, 0, -.66), rot=(HALF, 0, 0))


def foregone_conclusion():
    """a knife with no blade: there is only the place where it has already been"""
    g = mat('#a8b0d0', 1, .18, '#606a98', 4, wear='#ffffff', coat=1)
    ghost = mat('#c8d8ff', 0, .04, trans=.75, ior=1.3, emit='#90a8ff', emit_s=.9, coat=1, dirt=0)
    blade(edge_rows(1.7, .22, 'taper', tip=.3, n=60), ghost, .05, .42)
    o = [(-.11, .02), (-.11, 1.2), (0, 1.7), (.11, 1.2), (.11, .02)]
    for a, b in zip(o, o[1:]):
        tube([(a[0], 0, a[1]), (b[0], 0, b[1])], .013, lit('#e8f0ff', 7), 6)
    for q, (x, z, r) in enumerate(((.2, .5, .3), (-.24, .9, .24), (.26, 1.24, .2))):
        curl([(x, .05, z), (x * 2.0, .08, z + .1), (x * 2.3, .08, z + .34), (x * 1.5, .06, z + .42)], .04 * r * 4, mat('#5a649c', 0, .9, alpha=.5, emit='#7080d0', emit_s=.8, dirt=0))
    ring(.2, .05, g, 50, 10, loc=(0, 0, -.02)), ball(.11, mat('#0c0c18', 0, .05, coat=1, emit='#4050a0', emit_s=.3), loc=(0, 0, -.02)), ball(.028, lit('#ffffff', 8), loc=(-.03, -.1, .02))
    for s in (-1, 1):
        plate(spline([(s * .2, -.06), (s * .5, -.14), (s * .66, .06), (s * .46, .02), (s * .2, .07)][::s], 40, True), .06, g, .02, 2)
    tube(spline([(0, 0, -.2), (.02, 0, -.5), (0, 0, -.8)], 20), lambda t: .05 + .018 * math.sin(math.pi * t), leather('#20243c', '#7a84b8'), 12), ball(.085, g, loc=(0, 0, -.86)), ball(.045, lit('#c8d8ff', 6), loc=(0, -.06, -.86))


# ------------------------------------------------------------------ the two of them
def knitting():
    """two needles, and what has got done since breakfast"""
    st = mat('#d8dce8', 1, .15, wear='#ffffff')
    for s in (-1, 1):
        tube([(s * .5, -.02 * s, -.28), (-s * .2, .02 * s, .5)], .026, st, 8), ball(.06, mat('#c8402c', 0, .3, coat=1), loc=(s * .52, -.02 * s, -.3))
    for q in range(7):
        tube(spline([(-.3, 0, .1 - q * .11), (-.1, -.07, .05 - q * .11), (.12, .02, .1 - q * .11), (.32, -.05, .05 - q * .11)], 20), .062, wool(['#c8402c', '#e8b040', '#3a6a8a'][q % 3]), 8)


def yarn(c='#c8402c'):
    m = wool(c)
    ball(.3, m)
    for q in range(9):
        ring(.29, .035, m, 30, 6, rot=(q * .7, q * 1.1, q * .3))


def npcs(person, animal, mask):
    D = {}
    at = lambda A, s=0, v=(0, -.12, .12): tuple(A['hand'][s] + Vector(v))

    def dulcie(A):
        cloak(A, '#8a5a8a', .62, .2, 4)  # a shawl
        t = Vector(A['top'])
        ball(.19, mat('#e4e0e0', 0, .9, '#c8c0c4', 6, bump=[('weave', 14, .8)], sheen=.6), loc=tuple(t + Vector((0, .14, .46))))  # a bun
        for s in (-1, 1):
            tube([tuple(t + Vector((s * .26, .2, .32))), tuple(t + Vector((-s * .2, .08, .66)))], .016, mat('#d8dce8', 1, .15), 6)
            ring(.1, .014, gold(), 30, 6, loc=tuple(t + Vector((s * .125, -.34, .16))), rot=(.1, 0, s * .2))
        tube([tuple(t + Vector((-.03, -.36, .17))), tuple(t + Vector((.03, -.36, .17)))], .012, gold(), 6)
        put(knitting, at(A, 0, (.16, -.2, .06)), (-.3, .1, .1), .46), put(yarn, at(A, 0, (-.16, -.16, -.36)), (0, 0, 0), .42)
        hold(A, vendetta, 1, (-.25, .42, .05), .62, (0, 0, .12))
    D['dulcie'] = P_(lambda: person('#6a4a7a', None, animal('hare', '#d8d0cc', .98, '#a89c98'), trim='#f0d8a0', w=.84, b=.9, props=dulcie), .24)

    def lull(A):
        cloak(A, '#1e2230', 1.3, .4, 6)
        t = Vector(A['top'])
        fe = mat('#232838', 0, .9, '#343c54', 6, sheen=.5)
        put(lambda: (lathe(spline([(0, .34), (.24, .33), (.29, .24), (.28, .05), (.5, .02), (.6, -.05), (.48, -.02), (.26, -.02)], 40), fe, 50, smooth=50), ring(.285, .03, mat('#7a84b0', 0, .6, sheen=.5), 50, 8, loc=(0, 0, .07), rot=(HALF, 0, 0), flat=1.8)), tuple(t + Vector((0, .02, .4))), (.16, .05, 0), .92)
        c = Vector(A['chest'])
        sc = wool('#8a94c8', '#6a74a8')  # a scarf that somebody has knitted
        tube(spline([tuple(c + Vector(v)) for v in ((-.24, .02, .3), (-.12, -.22, .2), (.12, -.24, .18), (.25, .02, .3), (0, .2, .34))], 40, True), .085, sc, 10)
        tube(spline([tuple(c + Vector(v)) for v in ((.1, -.27, .14), (.14, -.33, -.1), (.12, -.34, -.42))], 20), .085, sc, 8, flat=.4)
        put(hint, at(A, 1, (0, -.12, .08)), (0, .5, .1), .42)
    D['lull'] = P_(lambda: person('#2c3244', None, animal('owl', '#e8dcc4', 1.0, '#b89468'), trim='#7a84b0', props=lull), -.24)
    return D


def icons(I):
    D = dict(rot=(0, math.radians(45), 0))
    for k, f in dict(nuisance=nuisance, grievance=grievance, grudge=grudge, hint=hint, rumour=rumour, dark_secret=dark_secret).items():
        I(k, f, **D)
    for k, f in dict(vendetta=vendetta, last_straw=last_straw, scandal=scandal, foregone_conclusion=foregone_conclusion).items():
        I(k, f, bloom=.7, **D)
