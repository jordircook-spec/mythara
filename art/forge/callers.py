"""The people who turn up at the door, what they leave behind, and everything the pet ring needs."""
from .core import *
from . import gear as G
from . import goods as Q
from . import beasts as B
from . import wares as V
from . import zoo as Z
from . import keepsakes as K
from .arms import glassy
from .beasts import P_, put, hold, cloak, loin, skin, facing, beast, glow, made, horns
from .gear import tier, wood, leather
from .legends import gold, dark
from .menagerie import HORN

HALF, TAU = math.pi / 2, math.tau
cloth = lambda c, c2=None: mat(c, 0, .85, c2, 5, bump=[('weave', 26, .5)], sheen=.5)
star = lambda r, k=.42, n=5: [(math.cos(a) * (r if i % 2 == 0 else r * k), math.sin(a) * (r if i % 2 == 0 else r * k)) for i, a in enumerate(np.linspace(HALF, HALF + TAU, n * 2, endpoint=False))]


def specs(A, y=-.3, z=.13, r=.1, x=.11, m=None):
    p = A['top']
    for s in (-1, 1):
        ring(r, .016, m or gold(), 34, 8, loc=tuple(p + Vector((s * x, y, z + .08)))), ball(r * .9, glassy('#d0f0ff', .08, .92), loc=tuple(p + Vector((s * x, y, z + .08))), scale=(1, .12, 1))
    tube([tuple(p + Vector((-x * .3, y, z + .1))), tuple(p + Vector((x * .3, y, z + .1)))], .014, m or gold(), 6)


# ------------------------------------------------------------------ the callers
def npcs(person, animal, mask):
    D = {}
    at = lambda A, s=0, v=(0, -.12, .12): tuple(A['hand'][s] + Vector(v))

    def pedlar(A):
        cloak(A, '#7a4a30', 1.0, .3, 3)
        b = A['chest'] + Vector((0, .42, .1))
        bk = lambda: (box((1.0, .5, 1.5), cloth('#8a6a3c', '#6a4e2a'), .14, loc=(0, 0, .15)), lathe([(0, -.62), (.24, -.62), (.27, 0), (.24, .62), (0, .62)], cloth('#4a6a7a'), 24, 'X', loc=(0, 0, 1.12)), lathe([(0, -.5), (.2, -.5), (.22, 0), (.2, .5), (0, .5)], cloth('#a8443a'), 24, 'X', loc=(0, .05, 1.42)),
                      [tube([(s * .36, -.27, -.55), (s * .36, -.29, .85)], .05, leather(), 6, flat=.4) for s in (-1, 1)])
        put(bk, tuple(b), (0, 0, 0), .78)
        for q, (x, z, k) in enumerate(((-.62, .35, 0), (.62, .5, 1), (.66, -.12, 2), (-.64, -.2, 3))):
            put([lambda: (lathe([(0, 0), (.34, .02), (.4, .2)], mat('#c87a4a', 1, .3), 26, caps=False), tube([(.38, 0, .16), (1.0, 0, .2)], .05, dark(), 6)), K.bell_small, lambda: V.mug('#c88a40', '#fff', 'oak'), lambda: Q.charm('#ffe0a0', '#ffb040', 'lantern')][k], tuple(b + Vector((x, -.1, z))), (0, .2, 0), (.3, .2, .16, .24)[q])
        put(lambda: lathe([(0, .34), (.3, .33), (.36, .06), (.86, -.02), (.84, -.07), (.34, -.02)], cloth('#6a4a2c'), 44, smooth=40), tuple(A['top'] + Vector((0, -.02, .34))), (.05, .1, 0), .6)
        put(lambda: K.bell_small(), at(A, 0, (0, -.12, .16)), (0, .25, 0), .18)
        hold(A, lambda: tube(spline([(0, 0, -1.6), (.06, 0, -.4), (-.04, 0, .5), (.04, 0, 1.3)], 30), lambda t: .06 + .012 * math.sin(t * 20), wood('oak'), 10), 1, (-.06, .06, 0), .66, (0, 0, .1))
    D['v_pedlar'] = P_(lambda: person('#a86a34', None, animal('badger', '#8a7a68', 1.0, '#4a3c30'), trim='#e0c070', props=pedlar), .3)

    def thief(A):
        cloak(A, '#2c3a34', 1.25, .5, 6)
        p = A['top']
        # a scarf over the nose, tied behind, and a very innocent look
        tube(spline([tuple(p + Vector((-.24, -.12, .02))), tuple(p + Vector((0, -.36, -.03))), tuple(p + Vector((.24, -.12, .02))), tuple(p + Vector((0, .2, .06))), tuple(p + Vector((-.24, -.12, .02)))], 40), .09, cloth('#8a2c34'), 10)
        plate([(-.09, 0), (.1, .02), (.2, -.36), (.02, -.3)], .03, cloth('#8a2c34'), .01, 1, loc=tuple(p + Vector((.26, .1, .0))), rot=(0, -.5, .4))
        k = lambda: (ball(.62, cloth('#9a8460', '#7a6646'), loc=(0, 0, -.1), scale=(1, .9, 1.05)), lathe([(.16, .42), (.12, .55), (.3, .8)], cloth('#9a8460'), 26, caps=False), ring(.15, .04, mat('#c8b080', 0, .9), 24, 8, loc=(0, 0, .52), rot=(HALF, 0, 0)),
                     put(lambda: (lathe([(0, 0), (.24, 0), (.2, .06), (.06, .1), (.05, .7), (.12, .76), (.12, .86), (0, .86)], gold(), 26)), (.1, 0, .5), (0, .35, 0), .62), [put(Q.coin, (x, -.2, .62), (0, x, 0), .14) for x in (-.18, .02)])
        put(k, tuple(A['chest'] + Vector((-.5, .36, .28))), (0, .3, 0), .78)
        put(lambda: K.spoon(), at(A, 1, (0, -.1, .1)), (0, .7, 0), .24)
    D['v_thief'] = P_(lambda: person('#3a4a44', None, animal('fox', '#c86a34', .96, '#f4e0c8'), trim='#7a8a7a', w=.92, props=thief), -.25)

    def child():
        """a small hare in somebody else's coat, with a duck"""
        c = cloth('#c8506a', '#a83a54')
        k = Clay((-1.0, -.8, -.05), (1.0, .8, 1.5), 110, .08)
        k.limb((0, 0, .26), (0, 0, .84), .5, .28)
        k.limb((.26, 0, .85), (.6, -.22, .56), .15, .15).limb((-.26, 0, .85), (-.52, -.32, .74), .15, .15)
        k.box((0, 0, .02), (2, 2, .1), sub=True)
        k.mesh(c)
        fur = skin('#c8a47c', '#f0e0c8')
        A = {'top': Vector((0, -.02, 1.2)), 'hand': [Vector((0, 0, 0))] * 2}
        animal('hare', '#c8a47c', 1.45, '#f4e8d4')(A)
        for s in (-1, 1):
            ball(.09, mat('#100c0a', 0, .04, coat=1), loc=(s * .16, -.27, 1.44), scale=(1, .6, 1.15)), ball(.028, glow('#ffffff', 5), loc=(s * .16 + .035, -.325, 1.48)), ball(.07, mat('#f0a090', 0, .6), loc=(s * .24, -.24, 1.29), scale=(1, .4, .7))
            ball(.2, mat('#6a4428', 0, .55, coat=.4), loc=(s * .2, -.14, .09), scale=(1, 1.4, .6))
        tube(spline([(-.36, -.1, .98), (0, -.34, .92), (.36, -.1, .98), (0, .26, 1.0), (-.36, -.1, .98)], 40), .1, mat('#f0c850', 0, .9, '#4a8ab0', 1.4, (.49, .51), stretch=(6, 0, 0), sheen=.5), 10)
        plate([(-.1, 0), (.1, 0), (.12, -.5), (-.08, -.48)], .05, mat('#f0c850', 0, .9, '#4a8ab0', 1.4, (.49, .51), stretch=(0, 0, 6), sheen=.5), .015, 1, loc=(.16, -.36, .9), rot=(.1, 0, 0))
        for q in range(3):
            ball(.045, mat('#f8f0d8', 0, .4), loc=(0, -.46 + .03 * q, .72 - q * .17), scale=(1, .4, 1))
        ball(.13, fur, loc=(.64, -.25, .5)), ball(.13, fur, loc=(-.55, -.36, .72))
        put(lambda: K.duck(), (-.56, -.44, .92), (0, 0, .4), .27)
        # a paper label, in case
        plate([(-.12, -.08), (.12, -.08), (.12, .08), (-.12, .08)], .012, mat('#f8f0dc', 0, .8), .004, 1, loc=(-.26, -.46, .62), rot=(.12, .2, 0)), tube([(-.2, -.45, .7), (-.1, -.42, .84)], .008, dark(), 5)
    D['v_child'] = P_(child, .2)

    def bard(A):
        cloak(A, '#8a5a2c', 1.2, .2, 4)
        put(lambda: V.harp(), at(A, 0, (.02, -.2, .3)), (0, -.1, .3), .42)
        for q in range(5):
            c = ('#ffd060', '#80d0ff', '#ffa0c0')[q % 3]
            put(lambda c=c: (ball(.1, glow(c, 3), scale=(1.3, .7, 1)), tube([(.11, 0, 0), (.11, 0, .5), (.3, 0, .38)], .025, glow(c, 3), 6)), (-.2 + .32 * q, -.3, 2.0 + .22 * math.sin(q * 2.1)), (0, .2 * (q - 2), 0), .55)
    D['v_bard'] = P_(lambda: person('#3f7a5a', None, animal('raven', '#8a5a34', 1.0, '#c89a68'), trim='#f0d080', props=bard), .25)

    def riddler(A):
        p = A['top']
        tube(spline([tuple(p + Vector((-.38, -.1, -.14))), tuple(p + Vector((0, -.34, -.24))), tuple(p + Vector((.38, -.1, -.14))), tuple(p + Vector((0, .3, -.08))), tuple(p + Vector((-.38, -.1, -.14)))], 40), .13, mat('#8a6a9a', 0, .95, '#c8a8d0', 5, (.48, .52), bump=[('weave', 14, 1)], sheen=.6), 10)
        put(lambda: ball(.4, cloth('#b8b0c0', '#9890a4'), scale=(1, .9, .6)), tuple(p + Vector((0, .1, .4))), (0, 0, 0), .6)
        put(V.teacup, at(A, 0, (0, -.14, .1)), (0, 0, .2), .24)
        hold(A, lambda: tube(spline([(0, 0, -1.6), (0, 0, .9), (.1, 0, 1.2), (.34, 0, 1.22), (.42, 0, 1.0)], 40), .055, wood('willow'), 10), 1, (-.06, .06, 0), .62, (0, 0, .0))
    D['v_riddler'] = P_(lambda: person('#5a4a6a', None, animal('owl', '#c8c0c4', 1.05, '#8a8490'), trim='#c8a8d0', props=riddler), .22)

    def soldier(A):
        put(G.tunic, (0, 0, 1.3), (0, 0, 0), (.6, .58, .43), G.hide_mats('leather')[0], 1)
        cloak(A, '#4a5a78', 1.2, .7, 8), loin(A, '#4a5a78', .6)
        p = A['top']
        tube(spline([tuple(p + Vector((-.3, -.04, .4))), tuple(p + Vector((0, -.27, .42))), tuple(p + Vector((.31, -.04, .24))), tuple(p + Vector((0, .3, .3))), tuple(p + Vector((-.3, -.04, .4)))], 40), .04, mat('#f0e8d8', 0, .95, bump=[('weave', 20, .9)]), 9, flat=1.5)
        hold(A, lambda: (tube(spline([(0, 0, -1.7), (.05, 0, 0), (0, 0, 1.4)], 24), .06, wood('oak'), 10), ball(.4, cloth('#a8443a', '#c86a50'), loc=(.02, 0, 1.45), scale=(1, .9, .85)), cone(.14, .02, .3, cloth('#a8443a'), 10, loc=(.02, 0, 1.86))), 1, (-.1, .2, 0), .7, (0, 0, .15))
        put(lambda: (lathe([(0, 0), (.36, 0), (.44, .3), (.4, .3), (.33, .05), (0, .04)], wood('maple'), 32), lathe([(0, .2), (.38, .2), (.38, .23), (0, .24)], mat('#c87a34', 0, .4, coat=.6), 28)), at(A, 0, (0, -.14, .02)), (.1, 0, 0), .4)
        for q in range(3):
            plate(star(.08), .02, [gold(), mat('#c4ccd8', 1, .3), mat('#c0703a', 1, .3)][q], .006, 1, loc=tuple(A['chest'] + Vector((-.24 + q * .15, -.36, .16))))
    D['v_soldier'] = P_(lambda: person('#5a5a50', None, animal('bear', '#7a5a40', 1.0, '#a88a68'), robe_=False, w=1.12, b=1.1, props=soldier), .28)

    def hen():
        Z.bird('#f0e4cc', '#e0a050', '#e8a030', 'hen')
        # a ring of marigolds, which was put on her, and which she has decided to allow
        for q in range(9):
            a = TAU * q / 9
            put(lambda q=q: (ball(.42, mat('#f08a20' if q % 2 else '#ffc030', 0, .8, bump=[('noise', 9, 1)]), scale=(1, .6, 1)), ball(.16, mat('#8a4a10', 0, .9), loc=(0, -.24, 0))), (-.38 + .3 * math.cos(a), .27 * math.sin(a), .98 + .09 * math.cos(a)), (0, 0, a + HALF), .19)
    D['v_hen'] = P_(facing(hen, .9), 0)

    def steward(A):
        cloak(A, '#6a1c34', 1.4, 0, 2)
        p = A['top']
        for q in range(26):  # a ruff, starched to within an inch of its life
            a = TAU * q / 26
            plate(spline([(0, 0), (.16, .05), (.3, 0), (.16, -.05)], 18, True), .05, mat('#faf6f0', 0, .8, sheen=.3), .01, 1, loc=tuple(p + Vector((.16 * math.cos(a), .16 * math.sin(a), -.12 + .03 * (q % 2)))), rot=(HALF, 0, a))
        tube(spline([tuple(A['chest'] + Vector((-.3, -.18, .3))), tuple(A['chest'] + Vector((0, -.4, -.1))), tuple(A['chest'] + Vector((.3, -.18, .3)))], 30), .035, gold(), 8), put(lambda: G.crown('sun', 7, .7), tuple(A['chest'] + Vector((0, -.42, -.2))), (0, 0, 0), .13)
        put(lambda: Q.scroll('#f4ead0', '#c8202c'), at(A, 0, (0, -.12, .18)), (0, .2, .1), .27)
        hold(A, lambda: (tube([(0, 0, -1.6), (0, 0, 1.0)], .05, mat('#2a1a14', 0, .35, coat=.6), 10), ball(.16, gold(), loc=(0, 0, 1.12)), ring(.09, .03, gold(), 24, 8, loc=(0, 0, .8), rot=(HALF, 0, 0))), 1, (-.06, .06, 0), .64, (0, 0, .1))
    D['v_steward'] = P_(lambda: person('#8a2444', None, animal('fox', '#8a8c98', 1.0, '#f0f0f4'), trim='#f0c850', props=steward), .25)

    def counter(A):
        put(lambda: V.telescope(1), at(A, 1, (0, -.1, .15)), (0, -.9, .2), .3)
        put(lambda: Q.charm('#3a4a8a', '#c0c8ff', 'book'), at(A, 0, (0, -.12, .14)), (-.4, 0, -.3), .2)
        p = A['top']
        put(lambda: (lathe(spline([(.62, -.1), (.56, .1), (.34, .6), (.1, 1.1), (0, 1.2)], 30), cloth('#2c3a80', '#38489a'), 34, smooth=60), ring(.6, .09, cloth('#e0e4f8'), 40, 8, loc=(0, 0, -.08), rot=(HALF, 0, 0)), ball(.15, cloth('#e0e4f8'), loc=(0, 0, 1.24)), [plate(star(.1), .03, glow('#ffe080', 2), .006, 1, loc=((.55 - .35 * z) * math.sin(a), -(.55 - .35 * z) * math.cos(a) - .02, z), rot=(.3, 0, a)) for a, z in ((-.5, .2), (.3, .42), (.9, .12), (-.1, .75))]), tuple(p + Vector((0, .05, .42))), (-.1, .1, 0), .56)
        r = random.Random(5)
        for q in range(12):
            ball(.022, glow(('#fff0c0', '#c0d0ff')[q % 2], 6), 8, 6, loc=(r.uniform(-1.0, 1.0), r.uniform(-.4, .2), r.uniform(1.5, 2.9)))
    D['v_counter'] = P_(lambda: person('#34408a', None, animal('owl', '#a88a68', 1.22, '#f0e4d0'), trim='#c8d0ff', w=.8, b=.8, props=counter), .22)

    def late():
        B.wraith('#c8d4e8', '#a0e8ff', ragged=.45, S=.95)
        put(lambda: (plate([(-.5, -.3), (.5, -.3), (.5, .3), (-.5, .3)], .04, mat('#f4ecd8', 0, .8), .01, 1), [tube([(-.32, -.05, z), (.32 - .1 * abs(z) * 8, -.05, z)], .02, mat('#5a5a6a', 0, .6), 5) for z in (.1, -.1)], tube(spline([(-.4, 0, .3), (0, .1, .8), (.4, 0, .3)], 20), .02, mat('#8a7a60', 0, .9), 6)), (-.05, -.62, .75), (.1, .08, .1), .34)
        point((0, -1, 1), 14, '#a0e0ff')
    D['v_ghost'] = P_(late, .2)

    def collector(A):
        cloak(A, '#4a2a5a', 1.3, 0, 1)
        p = A['top']
        put(lambda: (lathe([(0, .82), (.5, .82), (.54, .76), (.47, 0), (.86, -.04), (.86, -.1), (.46, -.08)], mat('#3a2448', 0, .4, sheen=.6, coat=.4), 50, smooth=40), lathe([(.485, .04), (.492, .04), (.5, .2), (.49, .2)], cloth('#e0b040'), 40), put(lambda: Q.coin(), (.36, -.42, .16), (0, 0, .6), .2), plate(spline([(0, 0), (.12, .3), (.04, .7), (-.08, .3)], 24, True), .03, mat('#50a8a0', 0, .5), .01, 1, loc=(-.4, -.25, .1), rot=(0, -.35, 0))), tuple(p + Vector((-.02, 0, .36))), (.02, .12, 0), .48)
        ring(.1, .018, gold(), 34, 8, loc=tuple(p + Vector((.12, -.27, .22)))), ball(.09, glassy('#d0f0ff', .1, .9), loc=tuple(p + Vector((.12, -.27, .22))), scale=(1, .15, 1)), tube(spline([tuple(p + Vector((.21, -.26, .18))), tuple(p + Vector((.3, -.26, -.1))), tuple(A['chest'] + Vector((.24, -.32, .15)))], 24), .01, gold(), 5)
        put(lambda: (ring(.44, .07, gold(), 50, 10), ball(.42, glassy('#d8f4ff', .06, .94), scale=(1, .14, 1)), tube([(0, 0, -.46), (0, 0, -1.2)], .08, wood('yew'), 10)), at(A, 1, (0, -.12, .36)), (0, .3, 0), .4)
        put(K.gullfeather, at(A, 0, (-.1, -.12, .2)), (0, -.3, 0), .17), put(lambda: V.shell_pearl(), at(A, 0, (.05, -.16, .1)), (0, 0, 0), .15), put(lambda: K.thimble(), at(A, 0, (.17, -.12, .12)), (0, .2, 0), .1)
    D['v_collector'] = P_(lambda: person('#6a3a78', None, animal('hare', '#d8ccc0', 1.0, '#a89888'), trim='#f0d070', props=collector), .24)

    def stranger(A):
        cloak(A, '#0e1024', 1.5, .4, 7)
        hold(A, lambda: Q.charm('#fff0c0', '#ffc860', 'lantern'), 0, (0, 0, 0), .34, (-.05, -.1, -.28))
        r = random.Random(11)
        for q in range(34):  # the night, where a coat would be
            a, z = r.uniform(-1.3, 1.3), r.uniform(.12, 1.25)
            w = .52 - .2 * z / 1.25
            ball(r.choice((.008, .011, .015)), glow(r.choice(('#ffffff', '#c0d0ff', '#ffe8b0')), 3), 14, 10, loc=(w * math.sin(a) * 1.02, -w * math.cos(a) * .98 - .02, z))
        point((-.8, -1, 1), 12, '#ffd080')
    D['v_stranger'] = P_(lambda: person('#101228', '#161a38', None, '#fff4c0', trim='#5a6ab0', props=stranger), .2)
    return D


# ------------------------------------------------------------------ two new pets, and three animals who only came to help out
def tortoise():
    sh = mat('#6a7a3c', .05, .38, '#3a4a22', 3, coat=.6, wear='#d8e090', bump=[('plates', 2.6, 1)])
    sk = skin('#a89a68', '#7a7048', .7)
    k = Clay((-1.4, -1.0, -.05), (1.3, 1.0, 1.4), 120, .08)
    k.limb((-.6, 0, .46), (-1.0, 0, .72), .2, .15).ball((-1.06, 0, .78), (.21, .19, .18)).ball((0, 0, .36), (.74, .52, .18))
    for x in (-.48, .5):
        for s in (-1, 1):
            k.limb((x, s * .42, .4), (x - .04, s * .56, .08), .17, .16)
    k.limb((.7, 0, .34), (.96, 0, .24), .09, .03)
    k.box((0, 0, -.02), (3, 3, .06), sub=True)
    k.mesh(sk)
    lathe([(0, 1.16), (.3, 1.12), (.6, .92), (.82, .6), (.92, .4), (.98, .34), (.93, .28), (.6, .3)], sh, 56, smooth=70, scale=(1, .8, 1))
    for q, (a, r_, z) in enumerate([(0, 0, 1.17)] + [(TAU * i / 6, .5, .99) for i in range(6)]):
        o = plate([(math.cos(b) * .23, math.sin(b) * .23) for b in np.linspace(0, TAU, 6, endpoint=False)], .05, mat(['#8a9a4c', '#a8a850', '#7a8a40'][q % 3], 0, .35, coat=.6, wear='#f0f0b0'), .02, 2, loc=(r_ * math.cos(a), r_ * .8 * math.sin(a), z))
        o.rotation_euler = Vector((math.cos(a) * r_ * .9, math.sin(a) * r_ * .9, 1)).to_track_quat('Y', 'Z').to_euler()
    for s in (-1, 1):
        ball(.045, mat('#100c0a', 0, .04, coat=1), loc=(-1.18, s * .12, .86)), ball(.014, glow('#fff', 5), loc=(-1.215, s * .13, .885)), tube([(-1.12, s * .1, .93), (-1.24, s * .16, .91)], .028, sk, 8)
    tube(spline([(-1.26, -.07, .72), (-1.29, 0, .735), (-1.26, .07, .72)], 12), .012, dark(), 5)
    # the belt, which goes twice round
    ring(.9, .06, mat('#8a2c24', 0, .6, bump=[('grain', 6, .4)]), 70, 8, loc=(0, 0, .55), rot=(HALF, 0, 0), scale=(1.0, 1, .82))
    plate(spline([(-.24, -.15), (.24, -.15), (.28, .15), (-.28, .15)], 30, True), .06, mat('#f2b838', .7, .4, wear='#fff0b0'), .02, 1, loc=(-.2, -.8, .56), rot=(-.1, 0, -.18)), plate(star(.12), .05, mat('#8a2c24', 0, .5), .01, 1, loc=(-.21, -.845, .56), rot=(-.1, 0, -.18))


def doorcat():
    """sitting on the step as if it were hers, facing left and a little towards us"""
    m = mat('#94826a', 0, .85, '#3a3028', 7, (.53, .57), stretch=(.7, .7, 3.4), sheen=.6)
    w = mat('#f4ece0', 0, .9, sheen=.5)
    k = Clay((-1.0, -.8, -.05), (1.1, .8, 1.9), 130, .09)
    k.ball((.22, 0, .36), (.44, .36, .36)).limb((.12, 0, .5), (-.16, 0, .98), .3, .19).ball((-.22, 0, 1.24), (.27, .28, .245))
    for s in (-1, 1):
        k.limb((-.14, s * .13, .72), (-.3, s * .14, .1), .105, .075).ball((-.36, s * .14, .07), (.13, .085, .07)).ball((.2, s * .3, .26), (.28, .13, .26)).ball((-.02, s * .33, .08), (.2, .085, .075))
        k.limb((-.44, s * .07, 1.16), (-.4, s * .07, 1.17), .075, .07, k=.05)
    k.path([(.58, .05, .2), (.7, -.22, .12), (.42, -.5, .09), (-.02, -.56, .09), (-.28, -.5, .11)], [.09, .085, .08, .075, .06], n=22)
    k.box((0, 0, -.03), (3, 3, .06), sub=True)
    k.mesh(m)
    ball(.17, w, loc=(-.27, 0, .82), scale=(.7, .95, 1.25)), ball(.085, w, loc=(-.49, 0, 1.13), scale=(.6, 1.25, .8))
    for s in (-1, 1):
        ball(.085, w, loc=(-.4, s * .14, .055), scale=(1.1, 1, .7))
        plate(spline([(-.13, 0), (.13, 0), (.05, .22), (.015, .33), (-.04, .22)], 26, True), .05, m, .015, 2, loc=(-.18, s * .17, 1.4), rot=(s * -.22, 0, HALF * .72)), plate(spline([(-.08, .02), (.08, .02), (.02, .24)], 20, True), .052, mat('#d89a8a', 0, .8), .01, 1, loc=(-.19, s * .172, 1.4), rot=(s * -.22, 0, HALF * .72))
        ball(.062, mat('#b8e050', 0, .06, coat=1, emit='#90d030', emit_s=.35), loc=(-.435, s * .115, 1.27), scale=(.5, 1, .95)), ball(.045, mat('#080808', 0, .04, coat=1), loc=(-.462, s * .118, 1.27), scale=(.35, .38, 1)), ball(.012, glow('#fff', 5), loc=(-.48, s * .105, 1.295))
        for q in (-1, 0, 1):
            tube(spline([(-.5, s * .08, 1.13 + .02 * q), (-.52, s * .26, 1.14 + .05 * q), (-.46, s * .44, 1.12 + .08 * q)], 12), .0055, mat('#fff', 0, .5), 4)
    ball(.032, mat('#c86a70', 0, .4, coat=.4), loc=(-.545, 0, 1.17), scale=(.7, 1.2, .8))
    ring(.2, .032, mat('#c8202c', 0, .6), 44, 8, loc=(-.2, 0, 1.0), rot=(HALF, .28, 0), scale=(1.12, 1, 1.1)), put(K.bell_small, (-.43, 0, .92), (0, 0, -HALF), .1)


def pets():
    S = {}
    f = lambda fn, a=.9: facing(fn, a)
    b = lambda m, *a, **k: facing(lambda: beast(m(), *a, **k), .9)
    S['pet_doorcat'] = P_(f(doorcat, .85), 0, .06)
    S['pet_tortoise'] = P_(f(tortoise, .75), 0, .1)

    def hen():
        Z.bird('#c8482c', '#e8a030', '#e8a030', 'hen')
        plate(spline([(-.3, .1), (.3, .1), (.62, -.7), (.2, -.62), (0, -.8), (-.2, -.62), (-.5, -.72)], 40, True), .04, mat('#ffb030', 0, .8, '#e05a18', 3, sheen=.4, emit='#ff7a10', emit_s=.12), .01, 1, dome=.1, loc=(.2, 0, 1.2), rot=(-1.15, 0, -HALF))
        B.flames((-.5, 0, 1.36), .22, .06, '#ff8020', '#ffe080', 5, 2, 3)
    S['ring_hen'] = P_(f(hen), 0)
    S['ring_goat'] = P_(b(lambda: skin('#d8d0c0', '#a89a88'), .8, .74, .95, .34, 'stag', 'stub', '#201008', '#e8e0d0', hs=1.15, leg=.85, es=.3, fl=.06, extra=lambda P, S_, ft: (group(made(horns, 'back', HORN(), 0, .07, .95), tuple(P + Vector((.02, 0, .1))), (0, 0, -HALF)), cone(.05, 0, .26, mat('#e8dcc8', 0, .9), 8, loc=tuple(P + Vector((-.26, 0, -.24))), rot=(math.pi, .2, 0)),
        put(lambda: plate([(-.5, -.66), (.5, -.62), (.42, .1), (.5, .66), (-.2, .6), (-.1, .3), (-.42, .4)], .02, mat('#f8f0dc', 0, .85, bump=[('grain', 14, .4)]), .004, 1), tuple(P + Vector((-.46, -.02, -.2))), (0, .5, -1.1), .17))), 0)

    def drake():
        Z.bird('#f4f0e6', '#d8d0c0', '#f09a30', 'goose', S=.9)
        H = Vector((-.66, 0, 1.74))
        # a straw bonnet, with standards
        lathe([(0, .24), (.17, .2), (.2, .04), (.38, -.02), (.37, -.05), (.18, 0)], mat('#e8c878', 0, .85, bump=[('weave', 22, 1)]), 40, loc=tuple(H + Vector((.06, 0, .1))), smooth=40, rot=(0, .3, 0))
        ring(.2, .035, mat('#5a7ac8', 0, .6, sheen=.4), 40, 8, loc=tuple(H + Vector((.07, 0, .14))), rot=(HALF, 0, 0))
        for s in (-1, 1):
            tube(spline([tuple(H + Vector((.06, s * .19, .1))), tuple(H + Vector((.0, s * .15, -.1))), tuple(H + Vector((-.02, 0, -.2)))], 16), .022, mat('#5a7ac8', 0, .6), 6)
            plate(spline([(0, 0), (s * .16, .1), (s * .2, -.04), (s * .06, -.06)], 18, True)[::s], .03, mat('#5a7ac8', 0, .6, sheen=.4), .008, 1, loc=tuple(H + Vector((-.1, -.03, -.22))))
    S['ring_duck'] = P_(f(drake), 0)
    return S


# ------------------------------------------------------------------ what they leave behind
def lockpick():
    ring(.42, .05, mat('#8a8c98', 1, .3, wear='#fff'), 50, 10, loc=(0, 0, .8))
    for q, a in enumerate((-.5, 0, .5)):
        group([tube([(0, 0, 0), (0, 0, -1.3)], .055, mat(['#c4ccd8', '#b8904a', '#9aa0b0'][q], 1, .25, wear='#fff'), 10, flat=.6), tube([[(0, 0, -1.28), (.16, 0, -1.4), (.12, 0, -1.56)], [(0, 0, -1.28), (.18, 0, -1.3), (.18, 0, -1.16)], [(0, 0, -1.28), (-.12, 0, -1.4), (0, 0, -1.52), (.12, 0, -1.6)]][q], .045, mat(['#c4ccd8', '#b8904a', '#9aa0b0'][q], 1, .25), 8), ring(.1, .035, mat('#8a8c98', 1, .3), 20, 8, loc=(0, 0, .06))], loc=(math.sin(a) * .42, -.02 * q, .8 - math.cos(a) * .42 - .06), rot=(0, -a, 0))


def drawing():
    plate([(-.95, -.75), (.92, -.8), (.97, .78), (-.9, .82)], .03, mat('#fbf4e2', 0, .85, bump=[('noise', 12, .2)]), .01, 1, dome=.03)
    ink = lambda c: mat(c, 0, .8)
    y = -.075
    ring(.17, .028, ink('#8a4a2c'), 34, 6, loc=(-.32, y, .28)), tube([(-.32, y, .1), (-.32, y, -.34)], .03, ink('#c83a34'), 6), tube([(-.62, y, .12), (-.32, y, -.04), (-.02, y, .14)], .028, ink('#c83a34'), 6), tube([(-.52, y, -.66), (-.32, y, -.34), (-.12, y, -.66)], .028, ink('#3a5aa0'), 6)
    ball(.025, ink('#201810'), loc=(-.38, y, .32)), ball(.025, ink('#201810'), loc=(-.26, y, .32)), tube(spline([(-.4, y, .23), (-.32, y, .18), (-.24, y, .23)], 12), .016, ink('#201810'), 5)
    tube([(.0, y, -.02), (.0, y, .5)], .03, ink('#7a7a8a'), 6), tube([(-.1, y, .1), (.1, y, .1)], .028, ink('#d8a030'), 6)
    ring(.13, .026, ink('#e0a820'), 30, 6, loc=(.44, y, -.42), scale=(1.5, 1, 1)), ring(.08, .024, ink('#e0a820'), 24, 6, loc=(.3, y, -.22)), tube([(.22, y, -.22), (.14, y, -.24)], .024, ink('#e07820'), 5)
    ring(.15, .03, ink('#f0b020'), 30, 6, loc=(.62, y, .52)), [tube([(.62 + .2 * math.cos(a), y, .52 + .2 * math.sin(a)), (.62 + .3 * math.cos(a), y, .52 + .3 * math.sin(a))], .022, ink('#f0b020'), 5) for a in np.linspace(0, TAU, 9)[:-1]]
    tube(spline([(-.85, y, -.68), (-.3, y, -.7), (.4, y, -.66), (.85, y, -.7)], 24), .026, ink('#4a9a40'), 6)


def string():
    m = mat('#f0d890', .6, .3, wear='#fff')
    for q in range(5):
        ring(.7 - .035 * q, .022, m, 80, 6, loc=(.02 * q, -.03 * q, .015 * q), rot=(.06 * q, .05 * q, 0))
    tube(spline([(.66, -.1, .2), (.95, -.12, .5), (.8, -.1, .9), (1.05, -.1, 1.05)], 24), .022, m, 6)
    for a in (.5, 2.6, 4.4):
        tube([(.54 * math.cos(a), -.16, .54 * math.sin(a)), (.8 * math.cos(a), -.16, .8 * math.sin(a))], .07, mat('#a83a54', 0, .7, sheen=.4), 8, flat=.6)
    group([tube([(0, 0, -.34), (0, 0, .1)], .07, wood('maple'), 12), ball(.17, wood('maple'), loc=(0, 0, .22), scale=(1, .5, .8))], loc=(-.05, -.2, .0), rot=(0, .6, 0))


def spectacles():
    g = gold()
    for s in (-1, 1):
        ring(.42, .05, g, 60, 10, loc=(s * .55, 0, 0)), ball(.4, glassy('#c8f0ff', .12, .9), loc=(s * .55, 0, 0), scale=(1, .12, 1)), tube(spline([(s * .97, 0, .05), (s * 1.12, .5, .1), (s * 1.1, 1.1, .02), (s * 1.06, 1.4, -.3)], 30), .04, g, 8)
        tube([(s * .55 - .16, -.07, .1), (s * .55 - .02, -.07, .24)], .025, mat('#fff', 0, .2, emit='#fff', emit_s=.8), 6)
    tube(spline([(-.15, 0, .06), (0, -.04, .16), (.15, 0, .06)], 14), .045, g, 8)
    tube(spline([(-1.12, .5, .08), (-.9, .2, -.7), (0, -.1, -1.0), (.9, .2, -.7), (1.12, .5, .08)], 50), .025, mat('#8a6a9a', 0, .8), 6)
    for q in range(5):
        ball(.05, mat('#c8a8d0', .1, .3, coat=.6), loc=(-.5 + .25 * q, -.05, -.9 - .1 * math.cos((q - 2) * .5)))


def button():
    m = mat('#c8963c', 1, .26, '#7a5420', 4, wear='#fff0b8', coat=.3)
    lathe([(0, .02), (.6, .04), (.78, .1), (.88, .02), (.9, -.06), (.8, -.12), (0, -.12)], m, 70, 'Y', smooth=40)
    ring(.66, .028, m, 70, 8, loc=(0, -.12, 0)), [ball(.03, m, loc=(.78 * math.cos(a), -.12, .78 * math.sin(a))) for a in np.linspace(0, TAU, 29)[:-1]]
    put(lambda: G.sword('bronze'), (0, -.14, 0), (0, .75, 0), .34), put(lambda: G.sword('bronze'), (0, -.17, 0), (0, -.75, 0), .34), plate(star(.17), .05, m, .015, 1, loc=(0, -.24, .02))
    tube(spline([(.1, -.02, -.86), (.34, -.1, -1.1), (.2, 0, -1.34), (.5, 0, -1.5)], 20), .025, mat('#4a5a78', 0, .9), 6)


def feather():
    P = spline([(.45, 0, -1.2), (.18, 0, -.5), (-.02, 0, .3), (-.3, 0, 1.15)], 60)
    tube(P, lambda t: .045 * (1 - .8 * t), mat('#f4e8d0', 0, .5), 8)
    r = random.Random(3)
    for q in range(74):
        t = .2 + .8 * q / 74
        p = P[min(59, int(t * 59))]
        for s in (-1, 1):
            L = .46 * math.sin(math.pi * min(1, (t - .1) * 1.05)) ** .7 * (1 + r.uniform(-.08, .08)) + .05
            c = '#8a3a1c' if t > .84 else '#e8a040' if (q // 9) % 2 else '#f4dcb0'
            tube([(p[0], 0, p[2]), (p[0] + s * L * .6, .0, p[2] + .1), (p[0] + s * L, .02, p[2] + .3 * L + .12)], lambda u: .034 * (1 - .9 * u), mat(c, 0, .75), 5, flat=.3)
    for q in range(6):
        a = q * 1.05
        tube([(.2, .02, -.62), (.2 + .28 * math.cos(a), .03, -.62 + .24 * math.sin(a))], lambda u: .03 * (1 - u), mat('#fff4e0', 0, .95), 5)


def warrant():
    Q.scroll('#f8f0d8', '#c8202c')
    put(lambda: G.crown('sun', 7, .7), (0, -.42, .3), (.1, 0, 0), .34)


def notebook():
    Q.charm('#2c3a7a', '#a0b0ff', 'book')
    group([tube([(0, 0, -.9), (0, 0, .7)], .06, mat('#e0b030', 0, .5), 6), cone(.06, .0, .2, mat('#f0d8b0', 0, .7), 6, loc=(0, 0, -1.0), rot=(math.pi, 0, 0)), lathe([(0, .7), (.065, .7), (.065, .84), (0, .86)], mat('#e07080', 0, .6), 8)], loc=(.75, -.35, -.05), rot=(0, .35, 0))


def coldspot():
    ic = mat('#c8ecff', 0, .06, trans=.6, coat=1, emit='#70c8ff', emit_s=.5)
    for q in range(6):
        a = TAU * q / 6 + HALF
        d = Vector((math.cos(a), 0, math.sin(a)))
        n = Vector((-d.z, 0, d.x))
        tube([tuple(d * .1), tuple(d * 1.02)], lambda t: .07 * (1 - .6 * t), ic, 6)
        for t, l in ((.42, .3), (.7, .22)):
            for s in (-1, 1):
                tube([tuple(d * t), tuple(d * (t + l * .8) + n * s * l)], lambda u: .05 * (1 - .7 * u), ic, 6)
    ball(.34, mat('#e8f6ff', 0, .2, trans=.5, fres=('#80d8ff', 1.4), dirt=0), loc=(0, -.12, 0), scale=(1, .6, 1.1))
    B.eyes(.11, -.36, .06, .055, '#203a58', .2, False)
    ball(.05, mat('#203a58', 0, .3), loc=(0, -.33, -.09), scale=(1, .4, 1.3))


def goodspoon():
    m = mat('#dfe4ee', 1, .12, wear='#ffffff', coat=.5)
    tube(spline([(0, 0, -1.3), (0, 0, -.6), (0, -.03, .1), (0, 0, .4)], 40), lambda t: .1 - .05 * math.sin(math.pi * min(1, t * 1.1)), m, 14, flat=.55)
    k = Clay((-.6, -.4, .2), (.6, .4, 1.5), 100, .04)
    k.ball((0, 0, .82), (.38, .16, .52)).ball((0, -.18, .84), (.31, .19, .43), sub=True)
    k.mesh(m)
    plate(spline([(0, -.24), (.14, -.05), (.17, .14), (0, .26), (-.17, .14), (-.14, -.05)], 30, True), .1, m, .03, 2, loc=(0, 0, -1.34)), ball(.075, mat('#8a3ab0', 0, .04, coat=1, emit='#a040e0', emit_s=.7), loc=(0, -.09, -1.3))
    for q, (x, z) in enumerate(((.62, .95), (-.6, .4), (.5, -.5))):
        plate(star(.12, .28, 4), .02, glow('#ffffff', 3), .004, 1, loc=(x, -.1, z))


def window():
    wd = wood('oak')
    box((1.5, .1, 1.9), mat('#0c1230', 0, .5, emit='#1c2858', emit_s=.3), .01, loc=(0, .1, 0))
    for x in (-.78, 0, .78):
        box((.13 if x else .08, .2, 2.04), wd, .02, loc=(x, 0, 0))
    for z in (-1.0, .1, 1.0):
        box((1.7, .2, .13 if abs(z) > .5 else .08), wd, .02, loc=(0, -.0, z))
    box((1.95, .5, .12), wd, .03, loc=(0, -.12, -1.06))
    r = random.Random(4)
    for q in range(16):
        ball(.018, glow('#e0e8ff', 6), 8, 6, loc=(r.uniform(-.66, .66), .03, r.uniform(-.1, .9)))
    lathe([(0, 0), (.16, 0), (.17, .04), (.1, .06), (.095, .5), (0, .5)], mat('#f8f0d8', 0, .5, sss=.4), 24, loc=(.02, -.24, -.98)), ball(.075, glow('#ffd070', 12), loc=(.02, -.24, -.36), scale=(.8, .8, 1.7)), ball(.42, mat('#ffc860', 0, 1, alpha=.12, emit='#ffb040', emit_s=1.4, dirt=0), loc=(.02, -.2, -.36))
    point((0, -.6, -.3), 24, '#ffc860')


KEEP = {'pedlar': (lambda: (K.bell_small(), tube(spline([(0, 0, .75), (.3, 0, 1.0), (.1, 0, 1.3)], 16), .05, leather(), 8)), dict(tilt=.12)), 'thief': (lockpick, dict(rot=(0, .25, 0))), 'child': (drawing, dict(rot=(0, .07, .12))), 'bard': (string, dict(rot=(0, 0, .2), tilt=.1)),
        'riddler': (spectacles, dict(rot=(.1, 0, .35), tilt=.2)), 'soldier': (button, dict(rot=(0, 0, .3))), 'hen': (feather, dict(rot=(0, .1, .1))), 'steward': (warrant, dict(rot=(0, .15, .2))), 'counter': (notebook, dict(rot=(0, -.1, .35), tilt=.08)), 'ghost': (coldspot, dict(bloom=.8)),
        'collector': (goodspoon, dict(rot=(0, .6, .2))), 'stranger': (window, dict(rot=(0, 0, .25), tilt=.05, bloom=.9))}


# ------------------------------------------------------------------ collars, a ribbon, a treat, and six cups
def collar(k):
    band = {'oak': '#8a5a34', 'red': '#c0392b', 'bell': '#c8982c', 'moss': '#5f8f45', 'thorn': '#6a3f5c', 'glass': '#7fc4d8', 'star': '#3a4ab0', 'luck': '#3fa060'}[k]
    m = {'oak': wood('oak'), 'glass': glassy('#a0e8f8', .3, .7)}.get(k) or mat(band, 0, .6, tuple(x * .7 for x in srgb(band)[:3]), 5, bump=[('grain', 6, .4)], sheen=.3)
    ring(.86, .15, m, 90, 14, rot=(HALF, 0, 0), scale=(1, 1, .82))
    st = gold()
    for s in (-1, 1):
        ring(.87, .035, st, 90, 8, loc=(0, 0, s * .13), rot=(HALF, 0, 0), scale=(1.03, 1, .85))
    f = lambda a: (.99 * math.cos(a), .83 * math.sin(a), 0)
    if k == 'bell':
        put(K.bell_small, (0, -.92, -.36), (0, 0, 0), .42)
        return
    if k == 'red':
        for q in range(9):
            a = math.pi + .3 + q * (math.pi - .6) / 8
            o = cone(.1, 0, .28, mat('#d8dce8', 1, .2, wear='#fff'), 12, loc=f(a))
            o.rotation_euler = Vector(f(a)).to_track_quat('Z', 'Y').to_euler()
    if k == 'thorn':
        for q in range(26):
            a = q * TAU / 26
            o = cone(.05, 0, .26 + .08 * (q % 3), mat('#3a2434', 0, .5, wear='#c090a8'), 7, loc=(f(a)[0], f(a)[1], .08 * math.sin(q * 2.2)))
            o.rotation_euler = (Vector(f(a)) + Vector((0, 0, .6 * math.sin(q * 1.7)))).to_track_quat('Z', 'Y').to_euler()
        for q in range(4):
            put(lambda: ball(.4, mat('#c03a78', 0, .5, '#e880b0', 6, bump=[('noise', 8, 1)])), (-.6 + q * .4, -.86 + .1 * abs(q - 1.5), .06), (0, 0, 0), .24)
    if k == 'moss':
        r = random.Random(2)
        for q in range(70):
            a = r.uniform(0, TAU)
            ball(r.uniform(.06, .12), mat(('#6fa04a', '#4f7a36', '#8abf5a')[q % 3], 0, .95, bump=[('noise', 20, 1)]), 10, 8, loc=(f(a)[0] * r.uniform(.94, 1.04), f(a)[1] * r.uniform(.94, 1.04), r.uniform(-.1, .14)))
    if k in ('oak', 'moss'):
        put(lambda: (plate(spline([(0, -.9), (-.28, -.5), (-.2, -.34), (-.5, -.1), (-.34, .06), (-.5, .4), (-.24, .44), (0, .85), (.24, .44), (.5, .4), (.34, .06), (.5, -.1), (.2, -.34), (.28, -.5)], 60, True), .1, mat('#6aa040' if k == 'oak' else '#a8d870', 0, .5, wear='#e0f0a0'), .03, 2)), (0, -.94, -.22), (0, 0, 0), .42)
    if k == 'glass':
        put(lambda: (ring(.5, .09, st, 50, 10), ball(.46, mat('#e8fbff', 1, .02, dirt=0), scale=(1, .16, 1))), (0, -.94, -.28), (0, 0, 0), .72)
    if k == 'star':
        plate(star(.42), .13, mat('#ffd050', .6, .2, wear='#fff', emit='#ffb020', emit_s=.5), .04, 2, loc=(0, -.95, -.16)), [ball(.035, glow('#e0e8ff', 5), loc=(f(a)[0], f(a)[1] - .1, 0)) for a in np.linspace(math.pi + .35, TAU - .35, 8)]
    if k == 'luck':
        for q in range(4):
            a = TAU * q / 4 + .78
            put(lambda: plate(spline([(0, -.5), (-.5, .1), (-.3, .5), (0, .28), (.3, .5), (.5, .1)], 40, True), .12, mat('#58c878', 0, .4, '#2f8a4a', 3, coat=.4, wear='#d0ffd8'), .04, 2), (.21 * math.cos(a), -.94, -.2 + .21 * math.sin(a)), (0, -a + HALF, 0), .36)
    if k == 'red':
        ring(.16, .045, st, 30, 8, loc=(0, -.92, -.24)), plate(spline([(0, -.3), (-.26, .06), (-.14, .24), (0, .14), (.14, .24), (.26, .06)], 40, True), .07, st, .02, 1, loc=(0, -.94, -.54))


def ribbon():
    a, w = mat('#c8303c', 0, .6, sheen=.8), mat('#f8ecd0', 0, .7, sheen=.5)
    for q in range(20):
        t = TAU * q / 20
        plate(spline([(-.15, .3), (.15, .3), (.2, .74), (0, .82), (-.2, .74)], 20, True), .05, a if q % 2 else w, .015, 1, loc=(0, .02 * (q % 2), .3), rot=(0, t, 0))
    lathe([(0, .1), (.4, .1), (.46, .04), (.44, -.02), (0, -.02)], gold(), 50, 'Y', loc=(0, -.12, .3), smooth=40)
    # a paw, struck in the middle
    p = mat('#8a5a18', .8, .35)
    ball(.14, p, loc=(0, -.24, .22), scale=(1.15, .4, .9)), [ball(.062, p, loc=(x, -.24, z), scale=(.9, .5, 1.15)) for x, z in ((-.18, .38), (-.065, .48), (.065, .48), (.18, .38))]
    for s in (-1, 1):
        plate([(-.16, 0), (.16, 0), (.2, -1.1), (0, -.92), (-.2, -1.1)], .04, a if s < 0 else w, .01, 1, loc=(s * .2, .08, -.12), rot=(0, -s * .2, 0))


def treat():
    m = mat('#c88a4a', 0, .8, '#a86a30', 6, bump=[('noise', 14, .7)], wear='#f0d0a0')
    k = Clay((-1.3, -.4, -.7), (1.3, .4, .7), 120, .1)
    k.limb((-.6, 0, 0), (.6, 0, 0), .24, .24)
    for s in (-1, 1):
        for t in (-1, 1):
            k.ball((s * .78, 0, t * .24), (.3, .22, .27))
    k.mesh(m)
    r = random.Random(7)
    for q in range(16):
        ball(.035, mat(('#f0e0c0', '#6a3a18', '#c8303c')[q % 3], 0, .6), 8, 6, loc=(r.uniform(-.8, .8), -.22, r.uniform(-.14, .14)))
    plate(star(.17), .05, mat('#f8f0e0', 0, .5), .015, 1, loc=(0, -.24, 0))


def ringcup(n):
    """six cups, each with its own idea of what a cup is"""
    if n == 1:  # a milk pail with handles
        m = mat('#b0b8c4', 1, .35, wear='#fff', bump=[('hammer', 7, .4)])
        lathe([(0, -.5), (.42, -.5), (.6, .6), (.66, .62), (.63, .68), (.56, .66), (.4, -.4), (0, -.42)], m, 60, smooth=40), [ring(.52 + .05 * q, .03, mat('#c0703a', 1, .3), 60, 8, loc=(0, 0, -.2 + .5 * q), rot=(HALF, 0, 0)) for q in range(2)]
        [tube(spline([(s * .58, 0, .45), (s * .95, 0, .5), (s * .95, 0, .0), (s * .48, 0, -.16)], 30), .055, m, 10) for s in (-1, 1)]
        for q in range(9):
            a = TAU * q / 9
            tube([(.1 * math.cos(a), .1 * math.sin(a), .4), (.4 * math.cos(a), .4 * math.sin(a), 1.02 + .1 * (q % 2))], .022, mat('#e0c060', 0, .8), 6)
        plate(star(.2), .05, gold(), .015, 1, loc=(0, -.57, .1))
    elif n == 2:  # a shell
        put(lambda: V.shell_pearl('#ffe8dc', '#ffd0d8'), (0, 0, .35), (0, 0, 0), .8)
        lathe([(0, -.9), (.45, -.9), (.45, -.82), (.12, -.6), (.1, -.2), (.2, -.1), (0, -.1)], mat('#4a9ab0', .8, .25, wear='#d0f8ff'), 44, smooth=40), ring(.16, .05, gold(), 30, 8, loc=(0, 0, -.45), rot=(HALF, 0, 0))
    elif n == 3:  # a horn on a stand
        tube(spline([(-.8, 0, .9), (-.75, 0, .2), (-.2, 0, -.2), (.5, 0, .0), (.95, 0, .6)], 60), lambda t: .34 * (1 - t) ** .8 + .03, mat('#c8a878', 0, .4, '#6a4a30', 4, coat=.5, bump=[('grain', 5, .3)]), 22)
        ring(.35, .055, gold(), 50, 10, loc=(-.8, 0, .92), rot=(HALF, .1, 0)), ring(.25, .045, gold(), 40, 8, loc=(-.34, 0, -.12), rot=(0, 0, HALF)), ball(.09, gold(), loc=(.97, 0, .66))
        [tube([(x, 0, -.32), (x * 1.9, 0, -.95)], .05, wood('oak'), 8) for x in (-.25, .25)], lathe([(0, -1.05), (.7, -1.05), (.7, -.93), (0, -.93)], wood('oak'), 44)
        B.flames((-.8, 0, .95), .5, .2, '#ff8020', '#ffe080', 7, 4, 3)
    elif n == 4:  # a gauntlet holding a bowl
        s_ = mat('#d4dce8', .85, .38, '#a8b4c4', 4, wear='#fff', bump=[('hammer', 8, .3)])
        lathe([(0, .05), (.3, .08), (.6, .35), (.7, .75), (.75, .78), (.66, .8), (.54, .42), (0, .16)], s_, 60, smooth=50), lathe([(0, -.95), (.5, -.95), (.5, -.84), (.2, -.74), (.1, -.4), (.16, -.05), (0, .08)], s_, 50, smooth=40)
        put(lambda: G.sword('steel'), (-.02, .1, -.1), (0, .7, 0), .62), put(lambda: G.sword('steel'), (.02, .16, -.1), (0, -.7, 0), .62), put(lambda: G.shield('steel'), (0, -.62, .3), (0, 0, 0), .24), ring(.7, .04, gold(), 60, 8, loc=(0, 0, .78), rot=(HALF, 0, 0))
    elif n == 5:  # glass, with the sky in it
        lathe(spline([(.12, -.2), (.5, .1), (.66, .6), (.6, .95)], 30), glassy('#90a0ff', .35, .8), 60, smooth=60, caps=False), lathe([(0, -.95), (.46, -.95), (.42, -.86), (.1, -.7), (.07, -.3), (.14, -.18), (0, -.14)], mat('#2c3480', .8, .2, wear='#c0c8ff'), 50, smooth=40)
        r = random.Random(6)
        [ball(r.uniform(.02, .04), glow(('#fff0c0', '#c0d0ff')[q % 2], 7), 8, 6, loc=(r.uniform(-.4, .4), r.uniform(-.3, .3), r.uniform(.1, .9))) for q in range(24)], plate(star(.24), .06, mat('#ffe080', .4, .2, emit='#ffd060', emit_s=1.6), .02, 1, loc=(0, 0, .5)), ring(.6, .04, gold(), 60, 8, loc=(0, 0, .95), rot=(HALF, 0, 0)), ring(.12, .05, gold(), 30, 8, loc=(0, 0, -.5), rot=(HALF, 0, 0))
        tube([(1.05 * math.cos(a), .4 * math.sin(a), .35 + .3 * math.cos(a)) for a in np.linspace(0, TAU, 60)], .022, gold(), 6)
    else:  # the last lantern, on a cup's foot
        put(lambda: Q.charm('#fff4c8', '#ffd060', 'lantern'), (0, 0, .35), (0, 0, 0), .78)
        g = mat('#f2b430', 1, .18, wear='#fff2b8', coat=.4)
        lathe([(0, -1.1), (.5, -1.1), (.5, -.98), (.32, -.9), (.1, -.6), (.12, -.3), (.42, -.14), (.44, -.06), (0, -.06)], g, 54, smooth=40)
        [tube(spline([(s * .4, 0, .85), (s * .92, 0, .8), (s * .95, 0, .2), (s * .4, 0, -.08)], 34), .05, g, 12) for s in (-1, 1)], [plate(star(.1), .03, g, .01, 1, loc=(s * .98, -.02, .52)) for s in (-1, 1)]


# ------------------------------------------------------------------ badges for natures and for the harder ways to play
def badge(c, fn, rim=None):
    m = rim() if rim else gold()
    lathe([(0, .08), (.86, .08), (1.0, .0), (.86, -.1), (0, -.02)], mat(c, .15, .4, tuple(x * .5 for x in srgb(c)[:3]), 2, coat=.7), 70, 'Y', smooth=40)
    ring(.92, .085, m, 90, 12)
    fn()


def natures():
    J = {}
    J['ember'] = ('#7a2210', lambda: put(lambda: B.flames((0, 0, 0), 1.0, .3, '#ff7a18', '#ffe490', 13, 3, 3.4), (0, -.25, -.5), (0, 0, 0), .95))
    leaf = lambda: (plate(spline([(0, -.62), (-.42, -.2), (-.36, .24), (0, .68), (.36, .24), (.42, -.2)], 50, True), .14, mat('#6cc044', 0, .4, '#3f8a2c', 3, coat=.5, wear='#e0ffb0'), .05, 2, loc=(0, -.18, 0), rot=(0, .4, 0)), group([tube([(0, 0, -.85), (0, 0, .5)], .035, mat('#d8f0a0', 0, .5), 6), *[tube([(0, 0, z), (s * .22, 0, z + .18)], .022, mat('#d8f0a0', 0, .5), 5) for z in (-.3, 0, .24) for s in (-1, 1)]], loc=(0, -.28, 0), rot=(0, .4, 0)))
    J['leaf'] = ('#1f4a1c', leaf)
    J['tide'] = ('#0e3a5c', lambda: (lathe(spline([(0, .78), (.12, .5), (.4, .02), (.42, -.28), (.24, -.52), (0, -.58)], 40), mat('#48b8f0', 0, .06, trans=.3, coat=1, emit='#2890e0', emit_s=.45), 50, smooth=80, loc=(0, -.3, -.04), scale=(1, .5, 1)), ball(.1, glow('#fff', 2), loc=(-.15, -.52, -.22), scale=(.6, .3, 1.2))))
    J['star'] = ('#26307c', lambda: plate(star(.7), .2, mat('#ffd860', .4, .22, wear='#fff', emit='#ffb830', emit_s=.7), .07, 3, loc=(0, -.2, -.03)))
    J['shade'] = ('#24183c', lambda: (plate([(.6 * math.cos(a), .6 * math.sin(a)) for a in np.linspace(.95, TAU - .95, 40)] + [(.26 + .46 * math.cos(a), .46 * math.sin(a)) for a in np.linspace(TAU - 1.6, 1.6, 34)], .16, mat('#b898f0', .3, .25, wear='#fff', emit='#8050e0', emit_s=.6), .05, 2, loc=(-.02, -.2, 0)), ball(.09, glow('#e0c8ff', 3), loc=(.36, -.25, .1))))
    J['craft'] = ('#5a3c1c', lambda: put(V.gears, (0, -.3, 0), (0, 0, 0), .66))
    return J


def rules():
    J = {}
    J['one'] = ('#5c1012', lambda: (put(lambda: (lathe([(0, -.9), (.2, -.9), (.22, -.84), (.13, -.78), (.12, .1), (0, .1)], mat('#f8ecd0', 0, .5, sss=.4), 30), ball(.12, glow('#ffd070', 9), loc=(0, 0, .34), scale=(.8, .8, 1.9)), tube([(0, 0, .08), (0, 0, .2)], .02, dark(), 5)), (0, -.25, .12), (0, 0, 0), 1.0)), lambda: mat('#c83a30', 1, .3, wear='#ffc0a0'))
    J['self'] = ('#33461c', lambda: (put(lambda: G.warhammer('iron'), (0, -.28, 0), (0, .75, 0), .62), put(lambda: G.pickaxe('iron'), (0, -.36, 0), (0, -.75, 0), .62)), lambda: mat('#9a7a4a', .3, .5, wear='#f0dcb0'))
    J['fierce'] = ('#33185c', lambda: put(fang, (0, -.25, 0), (0, 0, 0), .8), lambda: mat('#8a5ad0', 1, .3, wear='#e8d0ff'))
    J['starless'] = ('#08080e', lambda: (plate(star(.66), .1, mat('#050508', .2, .25, coat=1, wear='#5a5a70'), .03, 2, loc=(0, -.18, -.02)), tube([(p[0] * 1.06, -.2, p[1] * 1.06 - .02) for p in star(.66) + star(.66)[:1]], .035, gold(), 6)), lambda: mat('#30303c', 1, .3, wear='#d8b860'))
    return J


def fang():
    b = mat('#e8dcc0', 0, .4, '#b8a070', 3, coat=.4, wear='#fff')
    for s in (-1, 1):
        tube(spline([(s * .52, 0, .6), (s * .62, 0, .0), (s * .34, 0, -.62), (s * .1, 0, -.8)], 40), lambda t: .19 * (1 - t) ** .7 + .01, b, 14)
        ball(.15, mat('#fff', 0, .3, emit='#ff50ff', emit_s=5, dirt=0), loc=(s * .24, -.1, .42), scale=(1.5, .5, .6), rot=(0, s * .4, 0))
    [tube(spline([(x, 0, .1), (x * 1.05, 0, -.28)], 10), lambda t: .08 * (1 - t) + .005, b, 8) for x in (-.24, 0, .24)]


# ------------------------------------------------------------------ two places
def ring_(w, h):
    """behind the mill, on a Saturday: a sand ring, a rope, and everybody the vale can spare"""
    from . import places as L
    from . import lands as Y
    L.set_fog(('#f4cc98', 14, 70, .7)), L.world('#a8c0e8', .6), sun((1.05, 0, -.85), 5.0, '#ffd8a0', .03)
    H = lambda X, Y_: .5 * L.noise2(X, Y_, 3, 4, .12) * np.clip((np.hypot(X, Y_ - 5.2) - 4.6) / 3, 0, 1) + 3.2 * np.clip((Y_ - 11) / 12, 0, 1.3) - .02
    L.land(H, mat('#7a9a42', 0, .92, '#5a7a30', .5, wear='#d0d880', bump=[('noise', 3, .6)]), (-34, 34), (-5, 56))
    lathe([(0, .05), (4.1, .05), (4.3, .0), (4.3, -.1)], mat('#e0c088', 0, .97, '#c8a068', 1.4, bump=[('noise', 5, .8), ('noise', 16, .4)]), 90, loc=(0, 5.2, 0), scale=(1.18, .82, 1))
    ring(1.1, .05, mat('#f8f0dc', 0, .9), 80, 6, loc=(0, 5.0, .06), rot=(HALF, 0, 0), scale=(1.2, 1, .8))
    wd = mat('#8a5c38', 0, .8, '#6a4428', 4, bump=[('grain', 4, .7)], wear='#e0b888')
    n = 18
    pts = [(4.55 * 1.18 * math.cos(a), 5.2 + 4.55 * .82 * math.sin(a)) for a in np.linspace(-.42, math.pi + .42, n)]
    cs = ('#c84a34', '#f4ecd8')
    for q, (x, y) in enumerate(pts):
        tube([(x, y, 0), (x, y, 1.0)], .09, wd, 10), ball(.13, mat(cs[q % 2], 0, .5, coat=.4), 14, 10, loc=(x, y, 1.06))
        if q:
            px, py = pts[q - 1]
            for z in (.45, .82):
                tube(spline([(px, py, z), ((px + x) / 2, (py + y) / 2, z - .1), (x, y, z)], 12), .035, mat('#e8dcc0', 0, .9, bump=[('grain', 12, .8)]), 6)
    # three rows of benches, and the vale sitting on them
    fs = Y.folkset()
    r = random.Random(5)
    for row in range(4):
        R_ = 6.0 + row * 1.05
        for q in range(26 + row * 3):
            a = .12 + (math.pi - .24) * q / (25 + row * 3)
            x, y, z = R_ * 1.18 * math.cos(a), 5.2 + R_ * .8 * math.sin(a), .12 + .42 * row
            if r.random() < .86:
                L.clone(fs[r.randrange(len(fs))], (x, y, z), 0, r.uniform(1.15, 1.45))
        pl = [(R_ * 1.18 * math.cos(a), 5.2 + R_ * .8 * math.sin(a) + .1, .1 + .42 * row) for a in np.linspace(.08, math.pi - .08, 50)]
        tube(pl, .17, wd, 8, flat=.6)
    for y, z in ((4.4, 4.3), (8.6, 4.6)):
        Y.bunting(y, -7.4, 7.4, z, .9, 26)
    for x in (-7.4, 7.4):
        for y in (4.4, 8.6):
            tube([(x, y, 0), (x, y, 4.7)], .1, wd, 10), ball(.18, gold(), loc=(x, y, 4.75))
    c = L.proto(L.cottage, '#b88a48', '#f0e4c8', seed=2, w=1.7)
    for x, y, a in ((-8.6, 15, .4), (8.8, 16, -.4), (3.2, 20, -.1), (-3.0, 21, .2)):
        L.clone(c, (x, y, float(H(np.array([[x]]), np.array([[y]]))[0, 0]) - .1), a, 1.5)
    L.scatter([L.proto(L.broad, '#8aa040', 3.2, 4), L.proto(L.broad, '#e0a040', 3.0, 6), L.proto(L.pine, seed=2)], 46, (-26, 26), (14, 44), H, 5)
    L.scatter([L.proto(L.tuft, '#8aa040', 16, .4, q) for q in range(3)], 160, (-9, 9), (-2.5, 1.2), H, 6, (.6, 1.2), keep=lambda x, y: abs(x) > 1.2)
    L.cam((0, -5.4, 3.5), (0, 6.6, 1.35), 27)
    return L.sky_img(w, h, '#3a74c0', '#98c4e0', '#fff0cc', ('#c8b8b0', '#ffffff'), 7, .5, 2.6, disc=(-.7, .42, .035, '#ffe8a8', 1.3)), dict(exposure=1.05)


def doorstep(w, h):
    """your own front door, from the outside, late, with the lamp lit"""
    from . import places as L
    L.set_fog(('#2c3864', 8, 46, .8)), L.world('#5a6ab0', .75), sun((.9, 0, 2.4), 2.2, '#a0b8f0', .05)
    H = lambda X, Y_: .25 * L.noise2(X, Y_, 2, 4, .2) - .06 + .02 * np.maximum(0, Y_ - 6)
    L.land(H, mat('#3f5a34', 0, .95, '#2c4428', .6, wear='#88a060', bump=[('noise', 4, .8)]), (-26, 26), (-5, 40))
    wall = mat('#d8c8a8', 0, .92, '#b8a484', 1.4, bump=[('noise', 5, .5), ('noise', 18, .25)])
    tb = mat('#4a3222', 0, .85, bump=[('grain', 5, .7)], wear='#a88058')
    box((13, .5, 5.2), wall, .03, loc=(0, 4, 2.5)), box((13, .6, .7), mat('#6a6862', 0, .9, '#4a4844', 3, bump=[('plates', 3, 1)], wear='#a8a498'), .05, loc=(0, 3.95, .3))
    for x in (-5.4, -3.6, -1.35, 1.35, 3.6, 5.4):
        box((.24, .2, 5.2), tb, .03, loc=(x, 3.7, 2.5))
    box((13, .24, .26), tb, .03, loc=(0, 3.68, 4.1)), box((13, 1.5, .3), mat('#5a4026', 0, .95, bump=[('grain', 14, 1)]), .08, loc=(0, 3.3, 4.75), rot=(.5, 0, 0))
    # the door, half round at the top and a kind colour
    dr = mat('#2f6a5a', 0, .55, '#24544a', 3, bump=[('grain', 4, .5)], wear='#a0d0b8', coat=.3)
    arch = lambda W, Z0: [(-W, 0), (W, 0), (W, Z0)] + [(W * math.cos(a), Z0 + W * math.sin(a)) for a in np.linspace(.1, math.pi - .1, 20)] + [(-W, Z0)]
    plate(arch(1.08, 2.1), .3, mat('#8a8478', 0, .9, '#5a564e', 2, bump=[('plates', 3, 1)], wear='#d0c8b8'), .05, 2, loc=(0, 3.66, .05)), plate(arch(.86, 2.08), .3, dr, .03, 2, loc=(0, 3.5, .08))
    for x in (-.52, -.17, .17, .52):
        box((.03, .02, 2.7), mat('#18382f', 0, .9), .004, loc=(x, 3.34, 1.45))
    for z in (.7, 2.1):
        tube(spline([(-.82, 3.32, z), (-.1, 3.31, z), (.34, 3.31, z + .12)], 20), .05, dark(), 8, flat=.5)
    ring(.14, .035, gold(), 30, 8, loc=(.52, 3.27, 1.35)), ball(.06, gold(), loc=(.52, 3.28, 1.5))
    lathe([(0, .06), (.2, .06), (.24, 0), (.2, -.03), (0, -.03)], gold(), 30, 'Y', loc=(0, 3.3, 2.32)), plate(star(.17), .05, mat('#fff0b0', .3, .3, emit='#ffd060', emit_s=1.6), .015, 1, loc=(0, 3.25, 2.32))
    st = mat('#8a857a', 0, .92, '#5c584f', 1.6, bump=[('plates', 1.4, .6), ('noise', 7, .4)], wear='#c8c2b4')
    for q in range(3):
        box((3.2 + .8 * q, .8, .26), st, .06, loc=(0, 3.0 - .62 * q, .34 - .17 * q))
    r = random.Random(8)
    for q in range(17):
        lathe([(0, .06), (.5, .05), (.56, 0), (0, -.02)], st, 12, loc=(.18 * math.sin(q * .9) + r.uniform(-.16, .16) + (.42 if q % 2 else -.42), 1.4 - q * .38, .0), scale=(r.uniform(.8, 1.15), r.uniform(.55, .7), 1), rot=(0, 0, r.uniform(0, 3)))
    # windows with somebody home
    for s in (-1, 1):
        x = s * 2.5
        box((1.3, .1, 1.5), mat('#ffb850', 0, .6, emit='#ffa030', emit_s=1.15, dirt=0), .01, loc=(x, 3.7, 2.05))
        for dx in (-.66, 0, .66):
            box((.1 if dx else .06, .14, 1.62), tb, .02, loc=(x + dx, 3.62, 2.05))
        for dz in (-.78, 0, .78):
            box((1.46, .14, .1 if dz else .06), tb, .02, loc=(x, 3.62, 2.05 + dz))
        box((1.6, .5, .4), tb, .04, loc=(x, 3.42, 1.02))
        for q in range(26):
            put(lambda q=q: (ball(.3, mat(('#e86a7a', '#f0c050', '#f4e8e0', '#a878d0')[(q + (s > 0)) % 4], 0, .7), 10, 8), ball(.12, mat('#f8e070', 0, .7), 8, 6, loc=(0, -.24, 0))), (x + r.uniform(-.7, .7), 3.26 + r.uniform(-.12, .16), 1.28 + r.uniform(-.04, .22)), (0, 0, 0), .32)
        point((x, 2.4, 1.9), 34, '#ffb050', .4)
        # a lamp each side of the door
        tube(spline([(s * 1.22, 3.6, 3.0), (s * 1.3, 3.1, 3.12), (s * 1.3, 2.95, 2.9)], 16), .035, dark(), 7), put(lambda: Q.charm('#fff0c0', '#ffc050', 'lantern'), (s * 1.3, 2.95, 2.5), (0, 0, 0), .36), point((s * 1.3, 2.5, 2.4), 60, '#ffb850', .15)
        L.clone(L.proto(lambda: [ball(r.uniform(.34, .5), mat('#3c5c30', 0, .95, '#5a7a40', 5, bump=[('noise', 7, 1)]), 20, 14, loc=(r.uniform(-1.1, 1.1), r.uniform(-.2, .3), r.uniform(.2, .55))) for _ in range(9)]), (s * 4.6, 2.9, 0), 0, 1.25)
    put(doorcat, (-1.75, 2.3, .22), (0, 0, 1.15), .62)
    L.scatter([L.proto(L.tuft, '#5a7a48', 16, .4, q) for q in range(3)], 220, (-7, 7), (-2.5, 2.8), H, 6, (.6, 1.3), keep=lambda x, y: abs(x) > 1.35 and (y < 2.4 or abs(x) > 3.6))
    r2 = random.Random(3)
    for q in range(22):
        ball(.02, glow('#ffe890', 8), 8, 6, loc=(r2.uniform(-5, 5), r2.uniform(-1, 2.6), r2.uniform(.3, 2.4)))
    L.cam((0, -5.4, 1.75), (0, 4, 1.75), 28)
    return L.sky_img(w, h, '#0c1434', '#26386c', '#4a5a90', ('#28345c', '#5a6a98'), 6, .4, 2.6, stars=600), dict(exposure=1.25, bloom=.6)


def scenes():
    from .places import scene
    return {'halls/ring': scene(ring_, (1024, 576), 22), 'halls/door': scene(doorstep, (1024, 576), 22)}


def icons(K_):
    """K_(key, build, **kw) with the full key"""
    for k, (f, kw) in KEEP.items():
        K_('keep/' + k, f, **kw)
    for k in ('oak', 'red', 'bell', 'moss', 'thorn', 'glass', 'star', 'luck'):
        K_('collars/' + k, lambda k=k: collar(k), tilt=.38)
    K_('arena/ribbon', ribbon, rot=(0, .06, .12)), K_('arena/treat', treat, rot=(0, -.4, .1))
    for n in range(1, 7):
        K_(f'arena/cup_{n}', lambda n=n: ringcup(n), tilt=.12, **(dict(bloom=.8) if n > 4 else {}))
    for k, (c, f) in natures().items():
        K_('arena/' + k, lambda c=c, f=f: badge(c, f), bloom=.35)
    for k, (c, f, rim) in rules().items():
        K_('rules/' + k, lambda c=c, f=f, rim=rim: badge(c, f, rim), bloom=.45)
