"""The Eternal Trials: a hundred floors, the people who keep them, what they give you to go away, and the view from the roof."""
from .core import *
from . import gear as G
from . import goods as Q
from . import beasts as B
from . import wares as V
from .gear import tier, leather, wood, HALF
from .legends import gold, dark, curl
from .arms import lit, glassy
from .beasts import P_, put, glow, body, fingers, hold, loin, robe, cowl, cloak, skin, bracer, greave, flames, hair
from .below import paper, ink, STAR, WARM, specs, slip

R_ = random.Random
DIAG = (0, math.radians(45), 0)
BRASS = lambda w='#fff0b8': mat('#b8863a', 1, .28, '#7a4e20', 5, (.6, .78), wear=w, bump=[('noise', 10, .15)])
GILT = lambda: mat('#d8a848', 1, .22, '#a8742a', 4, (.6, .8), wear='#fff6c8', bump=[('noise', 9, .12)])
cloth = lambda c, c2=None: mat(c, 0, .85, c2 or tuple(x * .55 for x in srgb(c)[:3]), 5, bump=[('weave', 34, .25)], sheen=.4)
knit = lambda c: mat(c, 0, .95, tuple(x * .62 for x in srgb(c)[:3]), 14, bump=[('weave', 13, 1.0), ('noise', 20, .4)], sheen=.7)
PANE = lambda c, s=.9: mat(c, 0, .06, trans=.35, coat=1, emit=c, emit_s=s, dirt=0)
GLASS = ('#e8485a', '#3a7ae8', '#f0b030', '#38b878', '#a050e0', '#f07ab0', '#48c8e0')
oval = lambda rx, rz, n=60: [(rx * math.cos(a), rz * math.sin(a)) for a in np.linspace(0, TAU, n, endpoint=False)]
helix = lambda r, z0, z1, n, turns, x=0, y=0: [(x + (r(t) if callable(r) else r) * math.cos(TAU * turns * t), y + (r(t) if callable(r) else r) * math.sin(TAU * turns * t), z0 + (z1 - z0) * t) for t in np.linspace(0, 1, n)]


# ------------------------------------------------------------------ the Keepers, from the bottom up
def latchkey():
    br, st = BRASS(), mat('#4a4e58', 1, .35, '#2c2e36', 4, wear='#c8d0e0', bump=[('scratch', 12, .2)])
    A = body(mat('#3a3038', .2, .6), 1.25, 1.15, pose='ready', rough=0)
    put(G.tunic, (0, -.05, 1.27), (.04, 0, 0), (.56, .54, .44), dict(m=cloth('#6a1c2c'), t=gold(), l=leather(), g=gold(), glow='#fff'), 1)
    cloak(A, '#3a1018', 1.3, .2, 2)
    # his head is the lock
    p = A['top'] + Vector((0, -.04, .3))
    box((.62, .38, .56), br, .09, loc=tuple(p)), box((.66, .42, .1), st, .03, loc=tuple(p + Vector((0, 0, .22)))), box((.66, .42, .1), st, .03, loc=tuple(p + Vector((0, 0, -.22))))
    tube(spline([tuple(p + Vector(v)) for v in ((-.2, 0, .24), (-.21, 0, .5), (0, 0, .7), (.21, 0, .5), (.2, 0, .24))], 30), .065, st, 14)
    lathe([(0, -.03), (.085, -.03), (.085, .02), (0, .02)], glow('#ffc050', 6), 24, 'Y', loc=tuple(p + Vector((0, -.2, .05)))), plate([(-.035, 0), (.035, 0), (.07, -.2), (-.07, -.2)], .05, glow('#ffc050', 6), .008, 1, loc=tuple(p + Vector((0, -.2, .04))))
    ring(.13, .022, st, 30, 8, loc=tuple(p + Vector((0, -.2, .05))))
    for x in (-.24, .24):
        for z in (-.13, .13):
            ball(.03, st, 10, 8, loc=tuple(p + Vector((x, -.2, z))))
    # a skirt of everybody else's keys
    ring(.33, .035, st, 50, 8, loc=(0, 0, 1.02), rot=(HALF, 0, 0))
    r = R_(4)
    for q in range(20):
        a = TAU * q / 20
        c = r.choice(('#c8a040', '#8a8c94', '#b06a3a', '#d8c8a0', '#5a5e6a'))
        put(lambda: Q.key(c, r.choice(('#ffb030', '#60d0ff', '#ff6050')), q), (.36 * math.cos(a), .31 * math.sin(a) - .01, .8 - r.uniform(0, .12)), (r.uniform(-.1, .1), r.uniform(-.2, .2), a + HALF), .2 + r.uniform(0, .07))
    for f in (bracer, greave):
        f(A, br, st)
    hold(A, lambda: put(lambda: Q.key('#c8a040', '#ffb030'), (0, 0, .5), (math.pi, 0, 0), 1.15), 1, (-.3, .42, 0), .86, (0, 0, .1))
    put(lambda: (ring(.5, .05, st, 50, 8), [put(lambda: Q.key(c, '#ffb030', q), (.5 * math.cos(a), 0, .5 * math.sin(a) - .36), (0, a + HALF, 0), .42) for q, (a, c) in enumerate(((-1.9, '#c8a040'), (-1.35, '#8a8c94'), (-.8, '#b06a3a'), (-2.4, '#d8c8a0')))]), tuple(A['hand'][0] + Vector((0, -.06, -.14))), (0, 0, .2), .34)
    point((0, -1.0, 2.0), 10, '#ffc060')


def long_draught():
    wh = mat('#d8e8f8', 0, .5, '#a8c0e0', 3, trans=.45, emit='#a8d0ff', emit_s=.22, sheen=.6, dirt=0, bump=[('noise', 4, .4)])
    k = Clay((-1.3, -1.1, -.1), (1.3, 1.1, 3.0), 150, .16)
    P = [(.5, .2, .1), (-.5, .1, .35), (-.35, -.1, .8), (.35, .05, 1.1), (.3, .1, 1.5), (-.16, 0, 1.85), (0, -.1, 2.25)]
    k.path(P, [.05, .2, .32, .36, .34, .3, .27], n=40)
    k.ball((0, -.14, 2.38), (.3, .3, .34))
    for s in (-1, 1):
        k.path([(s * .2, 0, 1.8), (s * .75, -.2, 1.75), (s * 1.02, -.6, 1.95)], [.13, .1, .09], n=14)
        k.ball((s * .12, -.42, 2.46), (.075, .09, .1), sub=True, k=.03)
    k.ball((0, -.44, 2.22), (.11, .1, .13), sub=True, k=.03)
    k.mesh(wh, 70)
    for s in (-1, 1):
        ball(.05, glow('#a0e8ff', 7), loc=(s * .12, -.34, 2.46), scale=(1, .6, 1.2))
        for q in range(4):
            tube(spline([(s * 1.02, -.6, 1.95), (s * (1.08 + .05 * q), -.78, 2.02 + .05 * (q - 1)), (s * (1.02 + .07 * q), -.95, 1.9 + .07 * (q - 1))], 10), lambda t: .05 * (1 - .8 * t), wh, 7)
    # the scarf, which was kindly meant
    a, b = knit('#c83a3a'), knit('#f0e0b8')
    S = spline([(1.15, .5, .35), (.7, -.55, .5), (-.55, -.6, .75), (-.7, .4, 1.1), (.4, .55, 1.4), (.62, -.35, 1.62), (-.2, -.52, 1.86), (-.42, .1, 2.02), (.3, .3, 2.08), (.34, -.25, 2.06), (-.1, -.4, 2.03), (-.5, -.55, 1.6), (-.75, -.75, 1.05)], 132)
    for q in range(0, 132, 6):
        tube(S[q:q + 7], .115, a if (q // 6) % 2 else b, 10, flat=.42)
    for e, d in ((S[0], (.1, .05, -.02)), (S[-1], (-.03, -.03, -.16))):
        for q in range(5):
            tube([tuple(Vector(e) + Vector((.0, .03 * (q - 2), .02))), tuple(Vector(e) + Vector(d) + Vector((.0, .05 * (q - 2), 0)))], .02, b, 5)
    r = R_(8)
    for q in range(9):  # everything that was not pinned down
        an = q * 2.1
        put(lambda: slip(.5, .34, 3, None, seed=q) if q % 2 else Q.leaf((0, 0, 0), (0, 0, 0), ('#c87a30', '#8a9a40')[q % 4 // 2], .3, .3), (1.0 * math.cos(an) * r.uniform(.8, 1.15), .5 * math.sin(an), .4 + .27 * q), (r.uniform(-1, 1), r.uniform(-1, 1), an), .8)
    for q in range(5):
        an = q * 1.3
        tube(spline([(1.1 * math.cos(an), .6 * math.sin(an), .25 + .5 * q), (.2 * math.cos(an + 1), -.85, .4 + .5 * q), (-1.1 * math.cos(an + .6), .3, .6 + .5 * q)], 26), lambda t: .018 * math.sin(math.pi * t) + .001, mat('#f0f8ff', 0, 1, alpha=.55, emit='#c0e0ff', emit_s=.7, dirt=0), 6)
    point((0, -1.2, 1.6), 18, '#a0d0ff')


def your_reflection():
    gl = GILT()
    put(lambda: mirror(gl, True), (0, 0, 1.5), (-.04, 0, 0), 1.0)
    for s in (-1, 1):
        tube(spline([(s * .74, 0, .75), (s * .8, -.16, .3), (s * .98, -.34, .06)], 14), .09, gl, 10), ball(.11, gl, loc=(s * .98, -.36, .09))
        tube([(s * .6, .1, .5), (s * .74, .55, .05)], .06, gl, 8)
    # and a hand that should not be on this side
    sk = mat('#b8ccf0', 0, .3, '#8aa0d8', 3, trans=.3, emit='#88a8ff', emit_s=.35, dirt=0)
    for s, z in ((1, 1.2),):
        tube([(s * .36, .05, z), (s * .5, -.42, z - .05)], .1, sk, 12), ball(.12, sk, loc=(s * .5, -.44, z - .05))
        for q in range(4):
            tube(spline([(s * (.43 + q * .05), -.48, z - .02), (s * (.43 + q * .06), -.64, z + .01), (s * (.43 + q * .06), -.72, z - .09)], 8), lambda t: .03 * (1 - .4 * t), sk, 7)
    point((0, -1.2, 1.6), 16, '#a8c0ff')


def mirror(gl, who=False, rx=.82, rz=1.15):
    plate(oval(rx, rz), .06, mat('#26344e', .6, .05, coat=1, emit='#5a7ac8', emit_s=.22, dirt=0), .01, 1)
    tube([(x, -.02, z) for x, z in oval(rx, rz, 90)], lambda t: .095 + .018 * math.sin(t * TAU * 18), gl, 12, closed=True), tube([(x, -.07, z) for x, z in oval(rx - .1, rz - .1, 90)], .03, gl, 8, closed=True)
    for q in range(16):
        a = TAU * q / 16
        d = Vector((math.cos(a), 0, math.sin(a)))
        P = Vector((rx * d.x, -.02, rz * d.z))
        for s in (-1, 1):
            curl([tuple(P), tuple(P + d * .2 + Vector((-d.z, 0, d.x)) * .12 * s), tuple(P + d * .1 + Vector((-d.z, 0, d.x)) * .2 * s)], .035, gl, 10)
    put(lambda: (plate(STAR(.26, .12), .1, gl, .03, 2), ball(.07, glow('#a8c8ff', 4), loc=(0, -.08, 0))), (0, -.04, rz + .2), (0, 0, 0), 1.0)
    if who:  # somebody you know
        s_ = mat('#90a8e0', 0, .5, trans=.3, emit='#6a8cf0', emit_s=.5, dirt=0)
        k = Clay((-.8, -.2, -1.1), (.8, .15, .8), 90, .07)
        k.ball((0, -.03, .34), (.2, .09, .25)).limb((0, -.03, .1), (0, -.03, -.1), .09, .1).ball((0, -.03, -.35), (.46, .09, .32)).ball((0, -.03, -.75), (.5, .09, .4))
        k.mesh(s_, 70)
        for s in (-1, 1):
            ball(.035, glow('#ffffff', 6), loc=(s * .085, -.13, .38))
    for a, b in (((-.5, .55), (-.1, .9)), ((-.55, .35), (.1, .93))):
        tube([(a[0], -.05, a[1]), (b[0], -.05, b[1])], .018, mat('#ffffff', 0, .3, alpha=.5, emit='#ffffff', emit_s=.8, dirt=0), 5)


def shush():
    sk = skin('#d8c4b0', '#b89880', .55, .2)
    A = body(sk, .9, .9, pose='cast', rough=0, hunch=.25, thin=True)
    robe(A, '#3a3f5c', '#a8884a', flare=.46)
    for s in (-1, 1):  # a cardigan, and she means it
        tube(spline([(s * .14, -.2, 1.52), (s * .1, -.27, 1.2), (s * .1, -.3, .86)], 16), .075, knit('#7a4a5c'), 10, flat=.5)
    for q in range(4):
        ball(.03, mat('#e8dcc0', 0, .3, coat=.5), loc=(.1, -.34, 1.36 - q * .13))
    p = A['top'] + Vector((0, -.03, .2))
    k = Clay((-.4, -.5, -.4), (.4, .4, .5), 90, .04)
    k.ball((0, 0, .03), (.17, .19, .22)).ball((0, -.05, -.12), (.11, .12, .1)).limb((0, -.17, .04), (0, -.26, -.03), .025, .03)
    for s in (-1, 1):
        k.ball((s * .07, -.17, .05), (.045, .04, .035), sub=True, k=.02).ball((s * .1, -.1, -.03), (.05, .05, .05))
    o = k.mesh(sk)
    o.location = tuple(p)
    ha = mat('#c8c4d0', 0, .6, '#8a8698', 9, bump=[('grain', 14, .8, (1, 1, .2))], sheen=.5)
    ball(.2, ha, loc=tuple(p + Vector((0, .05, .1))), scale=(1, 1, .98)), ball(.13, ha, loc=tuple(p + Vector((0, .08, .32)))), tube([tuple(p + Vector((-.24, -.02, .4))), tuple(p + Vector((.22, .14, .26)))], .016, wood('oak'), 7), tube([tuple(p + Vector((.24, -.02, .4))), tuple(p + Vector((-.22, .14, .28)))], .016, wood('oak'), 7)
    specs(tuple(p + Vector((0, -.22, .05))), 1.0)
    for s in (-1, 1):
        ball(.03, glow('#a8ffd8', 5), loc=tuple(p + Vector((s * .09, -.17, .05))))
        tube(spline([tuple(p + Vector((s * .02, -.2, .13))), tuple(p + Vector((s * .09, -.2, .14))), tuple(p + Vector((s * .15, -.15, .1)))], 8), .013, ha, 5)
    # one finger
    fingers(A, sk, .022, .1)
    h = A['hand'][1]
    tube([tuple(h + Vector((0, -.02, .03))), tuple(h + Vector((-.02, -.05, .3)))], .025, sk, 9)
    ring(.1, .012, glow('#a8ffd8', 4), 30, 6, loc=tuple(h + Vector((-.02, -.06, .34)))), ring(.17, .008, glow('#a8ffd8', 3), 40, 6, loc=tuple(h + Vector((-.02, -.06, .34))))
    put(lambda: book('#7a2430', True), tuple(A['hand'][0] + Vector((-.04, -.14, .12))), (-.5, .1, .35), .5)
    r = R_(3)
    for q in range(6):
        a = math.pi * (.12 + .76 * q / 5)
        put(lambda: book(('#2c5a7a', '#8a6a2c', '#3a6a3c', '#6a3a7a', '#a04a2c', '#2c3a6a')[q], q % 2 == 0), (1.12 * math.cos(a), .35, 1.1 + 1.25 * math.sin(a)), (r.uniform(-.4, .2), r.uniform(-.5, .5), r.uniform(-.6, .6)), .33)
    for q in range(10):
        ball(.018, glow('#a8ffd8', 6), 8, 6, loc=(r.uniform(-1.1, 1.1), r.uniform(-.3, .3), r.uniform(.4, 2.5)))
    point((0, -1.1, 1.9), 9, '#a8ffd8')


def book(c, chain=False):
    le, pg = leather(c, '#e0c090'), paper('#f0e4c8')
    box((.86, .2, 1.14), pg, .01)
    for s in (-1, 1):
        box((.96, .05, 1.26), le, .02, loc=(.01, s * .12, 0))
    tube([(-.46, 0, -.62), (-.46, 0, .62)], .14, le, 12, flat=.9)
    for z in (-.4, 0, .4):
        ring(.145, .02, gold(), 24, 6, loc=(-.46, 0, z), rot=(HALF, 0, 0))
    plate(STAR(.2, .09), .03, gold(), .005, 1, loc=(.04, -.155, .1)), ring(.3, .015, gold(), 40, 6, loc=(.04, -.15, .1))
    if chain:
        for q in range(5):
            ring(.07, .018, mat('#8a8c98', 1, .3), 16, 6, loc=(.3 + .03 * q, -.1, -.68 - q * .12), rot=(0, 0, q % 2 * HALF), scale=(1, 1, 1.3))


def lady_pane():
    ld = mat('#2c2c34', 1, .4, wear='#8a8ca0')
    rows = [(0.02, .78), (.42, .6), (.82, .42), (1.16, .27), (1.5, .3), (1.72, .13)]
    n = 12
    r = R_(5)
    f = lambda i, q: (rows[i][1] * math.cos(TAU * (q + .5 * (i % 2)) / n), rows[i][1] * .8 * math.sin(TAU * (q + .5 * (i % 2)) / n), rows[i][0])
    for i in range(len(rows) - 1):
        for q in range(n):
            k = 1 if i % 2 else 0
            a, b, c, d = f(i, q), f(i, q + 1), f(i + 1, q + k), f(i + 1, q + k - 1 if k else q)
            A_, B_, C_, D_ = f(i, q), f(i, q + 1), f(i + 1, q), f(i + 1, q + 1)
            col = GLASS[(q + i * 2) % 7] if i < 3 else ('#3a7ae8', '#4a90f0', '#2c5ad0')[(q + i) % 3]
            o = obj([A_, B_, D_, C_], [(0, 1, 2), (0, 2, 3)], PANE(col, .55), 5)
            o.modifiers.new('s', 'SOLIDIFY').thickness = .025
            tube([A_, B_], .018, ld, 6), tube([A_, C_], .016, ld, 6)
    # a window behind her head that used to be round somebody else's
    for q in range(12):
        a0, a1 = TAU * q / 12, TAU * (q + 1) / 12
        plate([(.3 * math.cos(a0), .3 * math.sin(a0)), (.62 * math.cos(a0), .62 * math.sin(a0)), (.66 * math.cos((a0 + a1) / 2), .66 * math.sin((a0 + a1) / 2)), (.62 * math.cos(a1), .62 * math.sin(a1)), (.3 * math.cos(a1), .3 * math.sin(a1))], .03, PANE(('#f0b030', '#e8485a')[q % 2], .9), .003, 1, loc=(0, .16, 2.06))
        tube([(.3 * math.cos(a0), .14, 2.06 + .3 * math.sin(a0)), (.64 * math.cos(a0), .14, 2.06 + .64 * math.sin(a0))], .018, ld, 6)
    ring(.3, .025, ld, 50, 8, loc=(0, .15, 2.06)), ring(.66, .035, ld, 60, 8, loc=(0, .15, 2.06))
    o = spline([(0, .27), (.16, .2), (.19, 0), (.12, -.2), (0, -.27), (-.12, -.2), (-.19, 0), (-.16, .2)], 40, True)
    plate(o, .12, mat('#fff0e0', 0, .1, trans=.2, coat=1, emit='#ffe0d0', emit_s=.35, dirt=0), .03, 2, loc=(0, -.02, 2.02), dome=.1)
    for s in (-1, 1):
        plate(spline([(-.06, 0), (0, .025), (.06, 0), (0, -.02)], 14, True), .03, glow('#60b0ff', 5), .003, 1, loc=(s * .075, -.15, 2.05), rot=(0, s * .15, 0))
        tube(spline([(s * .02, -.16, 2.1), (s * .08, -.155, 2.13), (s * .14, -.12, 2.1)], 8), .01, ld, 5)
        for q in range(4):
            tube(spline([(s * .05, -.02, 2.3), (s * (.2 + .03 * q), .02, 2.16), (s * (.24 + .05 * q), .05, 1.7 - .06 * q)], 14), .03, PANE('#f0b030', .5), 7)
    tube([(0, -.16, 2.03), (0, -.19, 1.95)], .012, ld, 5), tube(spline([(-.045, -.155, 1.89), (0, -.17, 1.88), (.045, -.155, 1.89)], 8), .012, mat('#c83a50', 0, .2), 5)
    for s in (-1, 1):
        S, E, H = Vector((s * .28, 0, 1.52)), Vector((s * .62, -.16, 1.26)), Vector((s * .88, -.5, 1.42))
        for a, b, c in ((S, E, '#3a7ae8'), (E, H, '#a050e0')):
            tube([tuple(a), tuple(b)], .07, PANE(c, .6), 6), ball(.075, ld, loc=tuple(a))
        for q in range(4):
            d = Vector((s * (.1 + .13 * q), -.3, .5 - .2 * q)).normalized()
            L = .55 - .06 * q
            put(lambda: crystal(.06, L, PANE(GLASS[q], 1.0), 4, .7, q), tuple(H), (0, 0, 0), 1.0).rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    for q in range(16):  # mind your feet
        a = r.uniform(0, TAU)
        put(lambda: plate([(0, .12), (.07, -.06), (-.08, -.03)], .02, PANE(r.choice(GLASS), .8), .002, 1), (1.0 * math.cos(a) * r.uniform(.8, 1.1), .6 * math.sin(a) - .1, r.uniform(.02, .2)), (r.uniform(-1.5, 1.5), r.uniform(-1, 1), a), 1.0)
    point((0, .9, 1.3), 40, '#ffe8d0'), point((0, 0, .8), 30, '#a8c0ff')


def old_kettle():
    co = mat('#b8602c', 1, .24, '#3a5a4c', 3.4, (.66, .82), wear='#ffd0a0', bump=[('noise', 9, .2)])
    ir = mat('#3c3a40', 1, .45, '#5a3428', 4, wear='#b8b0b8')
    lathe(spline([(0, .42), (.66, .42), (.98, .72), (1.0, 1.1), (.78, 1.52), (.42, 1.72), (0, 1.74)], 60), co, 64, smooth=70)
    for z, R in ((.62, .93), (1.24, .965)):
        ring(R, .035, ir, 70, 8, loc=(0, 0, z), rot=(HALF, 0, 0))
        for q in range(20):
            a = TAU * q / 20
            ball(.03, ir, 8, 6, loc=((R + .02) * math.cos(a), (R + .02) * math.sin(a), z))
    put(lambda: (lathe(spline([(0, .2), (.2, .18), (.44, .04), (.46, -.02), (0, -.02)], 30), co, 50, smooth=60), ring(.44, .03, ir, 50, 8, rot=(HALF, 0, 0)), ball(.1, ir, loc=(0, 0, .27))), (.05, -.02, 1.8), (.08, .2, 0), 1.0)
    # the spout is where the temper comes out
    tube(spline([(.78, -.1, .9), (1.2, -.2, 1.08), (1.3, -.24, 1.5), (1.56, -.3, 1.78)], 30), lambda t: .2 - .1 * t, co, 18), ring(.11, .03, ir, 24, 8, loc=(1.56, -.3, 1.78), rot=(0, .9, 0))
    tube(spline([(-.5, 0, 1.62), (-.72, 0, 2.15), (0, 0, 2.5), (.72, 0, 2.15), (.5, 0, 1.62)], 40), .06, ir, 12), tube(spline([(-.42, 0, 2.38), (0, 0, 2.5), (.42, 0, 2.38)], 16), .095, wood('maple'), 12)
    for s in (-1, 1):
        plate(spline([(-.16, -.02), (-.12, .1), (.1, .16), (.17, .04), (.06, -.08)], 24, True) if s < 0 else spline([(.16, -.02), (.06, -.08), (-.17, .04), (-.1, .16), (.12, .1)][::-1], 24, True), .07, glow('#ffb040', 5), .008, 1, loc=(s * .3, -.94, 1.14), rot=(-.12, 0, s * .34))
        tube(spline([(s * .1, -1.0, 1.24), (s * .3, -.96, 1.36), (s * .5, -.84, 1.33)], 12), .045, ir, 8)
    tube(spline([(-.36, -.92, .84), (-.14, -1.02, .76), (.14, -1.02, .76), (.36, -.92, .84)], 20), .035, dark(), 8)
    for q in range(6):
        box((.07, .05, .1), mat('#f0e4d0', 0, .4), .01, loc=(-.24 + .096 * q, -.99 + .02 * abs(q - 2.5), .8))
    for s in (-1, 1):
        a, b, c = Vector((s * .92, -.1, .98)), Vector((s * 1.28, -.3, .72)), Vector((s * 1.2, -.78, .8))
        if s > 0:
            a = Vector((.9, -.35, .78))
        tube([tuple(a), tuple(b)], .09, ir, 12), tube([tuple(b), tuple(c)], .1, ir, 12), ball(.14, co, loc=tuple(b)), ball(.17, co, loc=tuple(c))
        for q in range(3):
            tube(spline([tuple(c), tuple(c + Vector(((q - 1) * .12, -.16, .08))), tuple(c + Vector(((q - 1) * .1, -.28, -.02)))], 8), lambda t: .06 * (1 - .4 * t), ir, 8)
        for y in (-.3, .3):
            tube([(s * .5, y, .55), (s * .6, y * 1.3, .1)], .11, ir, 12), ball(.15, co, loc=(s * .61, y * 1.35, .08), scale=(1, 1.3, .6))
    flames((0, 0, .06), .5, .42, '#ff6a10', '#ffc050', 14, 3, 1.6)
    sm = mat('#f4f6ff', 0, 1, alpha=.42, emit='#ffffff', emit_s=.3, dirt=0)
    for q in range(8):
        ball(.1 + .035 * q, sm, 14, 10, loc=(1.66 + .05 * math.sin(q * 1.3) - .03 * q, -.3, 1.95 + .15 * q))
    for q in range(4):
        ball(.07 + .03 * q, sm, 12, 8, loc=(-.35 - .06 * q, -.15, 1.98 + .13 * q))
    point((0, -1.1, .3), 12, '#ff8030')


def last_waltz():
    """nobody in the dress, and nobody in the suit"""
    gw = mat('#c84a7a', 0, .45, '#7a2450', 3, sheen=.9, coat=.2, bump=[('noise', 4, .35, (3, 3, .4)), ('weave', 50, .1)])
    lc = mat('#ffe8f4', 0, .7, trans=.2, sheen=.7, emit='#ffc0e0', emit_s=.08)
    def gown():
        k = Clay((-1.1, -1.1, -.05), (1.1, 1.1, 1.75), 140, .06)
        k.ball((0, 0, 1.42), (.21, .15, .18)).limb((0, 0, 1.3), (0, 0, 1.06), .17, .125).limb((0, 0, 1.0), (0, .04, 0), .15, .86)
        a = np.arctan2(k.Y, k.X)
        k.d = k.d + .045 * np.sin(a * 13 + 1.4 * np.sin(k.Z * 3)) * np.clip(1.0 - k.Z, 0, 1)
        k.box((0, 0, -.1), (2, 2, .12), sub=True).ball((0, 0, 1.64), (.13, .1, .12), sub=True, k=.02)
        k.mesh(gw, 70)
        for z, R in ((.06, .84), (.34, .64), (.62, .44)):
            tube([((R + .035 * math.cos(q * 1.57)) * math.cos(TAU * q / 88), (R + .035 * math.cos(q * 1.57)) * math.sin(TAU * q / 88) + .02, z + .03 * math.sin(q * 1.57)) for q in range(88)], .035, lc, 7, closed=True)
        ring(.14, .03, gold(), 40, 8, loc=(0, 0, 1.05), rot=(HALF, 0, 0), flat=1.6)
        for q in range(9):
            a_ = math.pi * (1.1 + .8 * q / 8)
            ball(.02, glow('#fff0d0', 3), 8, 6, loc=(.15 * math.cos(a_), .13 * math.sin(a_), 1.63 - .05 * math.sin(math.pi * q / 8)))
        ball(.07, lc, loc=(.0, .02, 1.98), scale=(.01, .01, .01))
        # a little crown with nothing under it
        put(lambda: V.diadem(), (0, 0, 2.02), (.1, 0, 0), .17)
    put(gown, (-.44, -.06, 0), (0, -.06, .2), 1.0)
    bk = cloth('#1c1c28', '#0c0c14')
    def suit():
        k = Clay((-.7, -.7, -.05), (.7, .7, 1.95), 130, .06)
        k.ball((0, 0, 1.56), (.31, .17, .2)).limb((0, 0, 1.4), (0, 0, 1.1), .24, .19)
        for s in (-1, 1):
            k.limb((s * .1, 0, 1.06), (s * .13, -.04 * s, .1), .12, .085).limb((s * .09, .14, 1.16), (s * .13, .3, .56), .11, .05)
        k.ball((0, 0, 1.76), (.13, .11, .12), sub=True, k=.02)
        k.mesh(bk, 60)
        plate(spline([(-.12, .2), (.12, .2), (.07, -.2), (0, -.26), (-.07, -.2)], 24, True), .05, mat('#f8f4ec', 0, .6), .01, 1, loc=(0, -.175, 1.52)), [ball(.018, gold(), loc=(0, -.22, 1.5 - .09 * q)) for q in range(3)]
        for s in (-1, 1):
            plate([(0, 0), (s * .1, .07), (s * .1, -.07)][::s], .04, mat('#c8284a', 0, .5, sheen=.6), .008, 1, loc=(0, -.21, 1.7)), plate(spline([(s * .05, .22), (s * .16, .16), (s * .13, -.1), (s * .05, -.2)][::s], 16, True), .03, mat('#34344a', 0, .35, coat=.4), .006, 1, loc=(s * .03, -.2, 1.5))
            box((.15, .32, .1), mat('#0c0c10', 0, .1, coat=1), .05, loc=(s * .14, -.1 - .04 * s, .06))
        plate(STAR(.07, .03), .03, glow('#ff90b8', 3), .004, 1, loc=(.2, -.2, 1.58))
        put(tophat, (0, 0, 2.06), (-.06, .12, 0), .3)
    put(suit, (.46, .12, 0), (0, .05, -.25), 1.0)
    wg = mat('#f8f4ff', 0, .6, sheen=.5, emit='#e8d8ff', emit_s=.15)
    def sleeve(P, m, r=.085):
        P = spline(P, 20)
        tube(P, lambda t: r * (1.05 - .25 * t), m, 12)
        e, d = Vector(tuple(P[-1])), (Vector(tuple(P[-1])) - Vector(tuple(P[-3]))).normalized()
        ring(r * .9, .02, gold() if m is gw else mat('#f8f4ec', 0, .6), 24, 6, loc=tuple(e)).rotation_euler = d.to_track_quat('Y', 'Z').to_euler()
        ball(.07, wg, loc=tuple(e + d * .06))
        for q in range(4):
            tube([tuple(e + d * .08 + Vector((0, 0, .03 * (q - 1.5)))), tuple(e + d * .2 + Vector((.0, -.02, .035 * (q - 1.5))))], .02, wg, 6)
    # one hand each, held up between them; hers has the skirt, and his is behind his back
    sleeve([(-.25, -.14, 1.5), (-.02, -.5, 1.58), (.04, -.66, 1.94)], gw, .075), sleeve([(.2, .0, 1.6), (.3, -.42, 1.56), (.16, -.64, 1.92)], bk)
    sleeve([(-.63, -.08, 1.5), (-.98, -.2, 1.24), (-.9, -.5, 1.0)], gw, .075), sleeve([(.74, .1, 1.6), (1.02, .2, 1.3), (.78, .42, 1.12)], bk)
    for q in range(5):  # the music, which is very faint
        a = q * 1.25 + .4
        put(lambda: (ball(.09, glow('#ffc8e8', 2.5), scale=(1.2, .6, .85)), tube([(.09, 0, 0), (.09, 0, .42)], .018, glow('#ffc8e8', 2.5), 6), tube(spline([(.09, 0, .42), (.22, 0, .34), (.2, 0, .2)], 8), .022, glow('#ffc8e8', 2.5), 6)), (1.15 * math.cos(a), .4 * math.sin(a), 1.0 + .3 * q), (0, .2 * math.sin(q), 0), .8)
    lathe([(0, -.01), (1.25, -.01), (1.25, .0), (0, .0)], mat('#5a3a6a', 0, .05, coat=1, trans=.3, alpha=.6, dirt=0), 60)
    point((0, -1.2, 1.9), 22, '#ffc0e0')


def tophat():
    m = mat('#16161e', 0, .35, sheen=.9, coat=.3)
    lathe(spline([(0, 1.0), (.6, .98), (.62, .9), (.54, .5), (.58, .08), (.95, .1), (1.0, .03), (.6, -.02), (0, 0)], 60), m, 60, smooth=45), ring(.565, .09, mat('#c8284a', 0, .5, sheen=.6), 50, 8, loc=(0, 0, .2), rot=(HALF, 0, 0), flat=.5)


def pop():
    """everybody knows what is going to happen"""
    wd = mat('#b83038', 0, .35, '#8a1c28', 4, coat=.6, wear='#f0c8a0', bump=[('grain', 6, .2)])
    box((1.5, 1.5, .95), wd, .05, loc=(0, 0, .5))
    for a in range(4):
        q = a * HALF
        def side():
            box((1.36, .05, .82), mat('#f0c848', 0, .4, coat=.5, wear='#fff0c0'), .03, loc=(0, -.755, .5)), plate(STAR(.33, .16), .05, mat('#2c5ab8', 0, .35, coat=.6), .02, 1, loc=(0, -.79, .5))
            for s in (-1, 1):
                for z in (.14, .86):
                    ball(.05, gold(), loc=(s * .6, -.79, z))
        put(side, (0, 0, 0), (0, 0, q), 1.0)
    for s in (-1, 1):
        for t in (-1, 1):
            box((.12, .12, 1.02), GILT(), .03, loc=(s * .73, t * .73, .5))
    put(lambda: (box((1.56, 1.56, .1), wd, .03, loc=(0, .78, 0)), plate(STAR(.4, .18), .04, gold(), .01, 1, loc=(0, .78, -.06), rot=(HALF, 0, 0))), (0, .74, 1.0), (1.15, 0, 0), 1.0)
    tube([(.76, 0, .5), (.98, 0, .5)], .045, gold(), 10), tube([(.98, 0, .5), (.98, -.3, .68)], .04, gold(), 10), tube([(.98, -.3, .68), (1.2, -.3, .68)], .045, gold(), 10), ball(.1, mat('#2c5ab8', 0, .2, coat=1), loc=(1.24, -.3, .68))
    tube(helix(lambda t: .42 - .14 * t, .85, 1.75, 240, 7), .045, mat('#c0c8d8', 1, .2, wear='#fff'), 9)
    a_, b_ = cloth('#7a30a8'), cloth('#f0b830')
    k = Clay((-.7, -.6, 1.4), (.7, .6, 2.3), 90, .06)
    k.ball((0, 0, 1.86), (.32, .25, .26)).limb((0, 0, 1.7), (0, 0, 1.55), .26, .3)
    k.mesh(a_)
    for q in range(8):  # his ruff
        a = TAU * q / 8
        plate([(-.14, 0), (.14, 0), (0, .36)], .04, b_ if q % 2 else a_, .01, 1, loc=(.1 * math.cos(a), .1 * math.sin(a), 2.06), rot=(HALF + .35, 0, a + HALF)), ball(.045, gold(), loc=(.44 * math.cos(a), .44 * math.sin(a) * .95, 1.95))
    wh = mat('#fff4ea', 0, .35, '#f0d8c8', 6, sss=.12, coat=.25)
    ball(.33, wh, loc=(0, -.04, 2.38), scale=(1, .95, 1.02)), ball(.085, mat('#e02830', 0, .15, coat=1, emit='#ff2020', emit_s=.15), loc=(0, -.38, 2.36))
    for s in (-1, 1):
        ball(.055, mat('#e84a58', 0, .5), loc=(s * .22, -.28, 2.28), scale=(1, .35, 1))
        ball(.085, mat('#ffffff', 0, .08, coat=1), loc=(s * .12, -.29, 2.46), scale=(1, .6, 1.25)), ball(.042, glow('#40e060', 4), loc=(s * .11, -.345, 2.46)), ball(.02, dark(), loc=(s * .11, -.38, 2.46))
        plate(spline([(0, .09), (.03, 0), (0, -.09), (-.03, 0)], 12, True), .02, mat('#2c5ab8', 0, .4), .003, 1, loc=(s * .13, -.335, 2.6), rot=(-.3, 0, 0))
    tube(spline([(-.22, -.27, 2.28), (-.12, -.345, 2.18), (0, -.365, 2.15), (.12, -.345, 2.18), (.22, -.27, 2.28)], 24), lambda t: .012 + .05 * math.sin(math.pi * t), mat('#a81828', 0, .3), 9)
    for q in range(7):
        box((.045, .03, .06), mat('#ffffff', 0, .2, coat=.6), .008, loc=(-.14 + .047 * q, -.365 + .008 * abs(q - 3), 2.185 + .004 * (q - 3) ** 2))
    for s, m in ((-1, a_), (1, b_)):  # the hat
        tube(spline([(s * .06, 0, 2.62), (s * .3, 0, 2.92), (s * .66, -.05, 2.86), (s * .72, -.1, 2.56)], 24), lambda t: .2 * (1 - .82 * t) + .02, m, 14), ball(.075, gold(), loc=(s * .72, -.1, 2.5)), ball(.02, dark(), loc=(s * .72, -.17, 2.49))
    tube(spline([(0, .05, 2.66), (0, -.02, 3.0), (0, -.2, 3.1)], 14), lambda t: .15 * (1 - .8 * t) + .02, mat('#2c5ab8', 0, .8, sheen=.5), 12), ball(.07, gold(), loc=(0, -.24, 3.08)), ring(.31, .05, GILT(), 50, 8, loc=(0, -.02, 2.6), rot=(HALF + .1, 0, 0))
    for s, m in ((-1, b_), (1, a_)):
        tube(spline([(s * .26, 0, 1.95), (s * .7, -.2, 1.95), (s * .95, -.5, 2.25)], 18), lambda t: .1 + .03 * t, m, 12), ring(.13, .04, GILT(), 24, 8, loc=(s * .94, -.48, 2.22), rot=(.9, s * .5, 0))
        g = mat('#ffffff', 0, .5, sheen=.5)
        h = Vector((s * 1.0, -.56, 2.34))
        ball(.12, g, loc=tuple(h))
        for q in range(4):
            tube([tuple(h), tuple(h + Vector((s * (.0 + .07 * (q - 1)), -.1, .22 - .02 * abs(q - 1))))], .042, g, 8), ball(.043, g, loc=tuple(h + Vector((s * (.0 + .07 * (q - 1)), -.1, .22 - .02 * abs(q - 1)))))
    r = R_(9)
    for q in range(26):
        box((.05, .012, .05), mat(r.choice(GLASS), 0, .4), .002, loc=(r.uniform(-1.2, 1.2), r.uniform(-.6, .4), r.uniform(1.1, 3.1)), rot=(r.uniform(0, 3), r.uniform(0, 3), 0))
    point((0, -1.2, 2.5), 14, '#ffe8c0')


def eyepiece():
    br, dk = BRASS(), mat('#1c2450', .5, .3, '#101634', 3, wear='#8aa0e8')
    for a in (-.9, .9, HALF + .0001 + 1.57):
        x, y = .95 * math.sin(a), -.75 * math.cos(a) + .25
        tube([(.1 * math.sin(a), .15, 1.25), (x, y, .05)], .07, wood('maple'), 10), ball(.1, br, loc=(x, y, .07), scale=(1.3, 1.3, .7)), tube([(x * .5, y * .5 + .08, .66), (x * .56, y * .56 + .07, .6)], .09, br, 10)
    ring(.3, .05, br, 40, 8, loc=(0, .15, 1.22), rot=(HALF, 0, 0)), ball(.24, br, loc=(0, .15, 1.34))
    def tele():
        for y0, y1, r in ((1.5, .9, .24), (.95, .2, .33), (.3, -.55, .46)):
            lathe([(0, y0), (r, y0), (r, y1), (0, y1)], dk, 44, 'Y', smooth=30), ring(r + .015, .045, br, 50, 8, loc=(0, y1 + .03, 0)), ring(r + .015, .035, br, 50, 8, loc=(0, y0 - .03, 0))
        lathe([(.44, -.5), (.62, -.66), (.7, -.66), (.68, -.5), (.48, -.4)], br, 60, 'Y', smooth=40, caps=False)
        ball(.56, mat('#f4f0e8', 0, .06, '#d09080', 6, (.6, .78), coat=1, dirt=.2), loc=(0, -.34, 0), scale=(1, .75, 1))
        lathe([(0, -.03), (.27, -.02), (.31, .02), (0, .03)], mat('#3a90ff', 0, .1, '#a0f0ff', 9, coat=1, emit='#3a90ff', emit_s=1.4, dirt=0), 50, 'Y', loc=(0, -.755, 0)), ball(.13, mat('#030208', 0, .05, dirt=0), loc=(0, -.77, 0), scale=(1, .35, 1)), ball(.035, glow('#ffffff', 8), loc=(.1, -.83, .11))
        for s in (-1, 1):  # eyelids, of a sort
            plate([(x, s * z) for x, z in ([(-.62, .2), (-.44, .5), (0, .68), (.44, .5), (.62, .2), (.3, .3), (0, .33), (-.3, .3)][::s])], .07, br, .02, 1, loc=(0, -.68, 0))
        put(V.gears, (.52, -.1, .2), (0, .5, 1.3), .32), lathe([(0, -.05), (.13, -.05), (.13, .05), (0, .05)], br, 20, 'X', loc=(-.5, 0, .1))
        tube([(-.3, 1.0, .36), (-.3, -.2, .55)], .07, dk, 12), ring(.085, .025, br, 24, 6, loc=(-.3, -.2, .55))
    put(tele, (0, .1, 1.72), (-.12, .0, .0), 1.0)
    st = gold()
    for q, (R, tl) in enumerate(((1.0, .5), (1.15, -.4))):
        ring(R, .018, st, 90, 6, loc=(0, .25, 1.72), rot=(tl, .4 * (-1) ** q, 0))
        for k in range(3):
            a = k * 2.1 + q
            v = Euler((tl, .4 * (-1) ** q, 0)).to_matrix() @ Vector((R * math.cos(a), 0, R * math.sin(a)))
            ball(.07 + .02 * k, mat(('#e8a050', '#70a0e0', '#c870a0')[k], 0, .3, coat=.6, emit=('#e8a050', '#70a0e0', '#c870a0')[k], emit_s=.3), loc=tuple(v + Vector((0, .25, 1.72))))
    r = R_(4)
    for q in range(22):
        ball(.014, glow('#d0e0ff', 8), 6, 5, loc=(r.uniform(-1.2, 1.2), r.uniform(0, .6), r.uniform(.6, 2.8)))
    point((0, -1.3, 1.7), 14, '#80b0ff')


def climber(c='#3a5a8a', fur='#e8e0d0', ghost=False, flag='#c83a3a'):
    sk = mat('#a8c8e8', 0, .4, '#7a9ac8', 3, trans=.25, emit='#90c0ff', emit_s=.3, dirt=0) if ghost else skin('#b8a898')
    A = body(cloth('#5a5048') if not ghost else cloth('#4a5468'), 1.05, 1.05, pose='ready', rough=0)
    put(G.tunic, (0, -.03, 1.27), (0, 0, 0), (.54, .56, .46), dict(m=cloth(c), t=gold(), l=leather(), g=gold(), glow='#fff'), 1)
    wl = V.woolly(fur)
    p = A['top']
    cowl(A, c, None, .4, '#c8a050')
    for q in range(17):  # round the hood
        a = math.pi * (-.3 + 1.6 * q / 16)
        ball(.075, wl, 12, 9, loc=tuple(p + Vector((.27 * math.cos(a), -.17, .16 + .3 * math.sin(a)))))
    # goggles, and a scarf up to them
    ball(.19, dark() if not ghost else sk, loc=tuple(p + Vector((0, -.04, .14))), scale=(1, 1, 1.15))
    tube(spline([tuple(p + Vector(v)) for v in ((-.2, -.06, .05), (0, -.25, .02), (.2, -.06, .05), (0, .14, .05), (-.2, -.06, .05))], 36), .085, knit('#c83a3a'), 10), tube(spline([tuple(p + Vector(v)) for v in ((.12, -.2, -.02), (.2, -.32, -.2), (.16, -.34, -.5))], 14), .065, knit('#c83a3a'), 8, flat=.45)
    for s in (-1, 1):
        ring(.085, .025, gold(), 30, 8, loc=tuple(p + Vector((s * .09, -.235, .19))))
        lathe([(0, -.02), (.08, -.01), (.08, .01), (0, .02)], glow('#ffd070', 2.4) if not ghost else glow('#b0f0ff', 5), 26, 'Y', loc=tuple(p + Vector((s * .09, -.235, .19))))
    # rope, pack, and somewhere to sleep
    rp = mat('#d8b878', 0, .9, '#a88848', 9, bump=[('weave', 18, .9)])
    for q in range(4):
        tube([tuple(A['chest'] + Vector((.34 * math.cos(a) + .02 * q, .2 + .33 * math.sin(a) - .0, .02 + .34 * math.cos(a) * -1 + .03 * q))) for a in np.linspace(0, TAU, 50)], .028, rp, 7, closed=True)
    put(lambda: (box((.62, .34, .7), leather('#7a5232', '#c89a60'), .09), box((.66, .36, .2), leather('#5a3a22', '#c89a60'), .06, loc=(0, 0, .34)), lathe([(0, -.42), (.15, -.42), (.15, .42), (0, .42)], knit('#4a7a4a'), 24, 'X', loc=(0, 0, .58))), tuple(A['chest'] + Vector((0, .5, -.02))), (0, 0, 0), .92)
    for f in (bracer, greave):
        f(A, leather('#6a4428', '#c89a60'), wl)
    for s in (0, 1):
        ring(.11, .05, wl, 24, 8, loc=tuple(A['elbow'][s].lerp(A['hand'][s], .8)), rot=(HALF, 0, 0))
    fingers(A, leather('#4a3424') if not ghost else sk, .028, .1)
    return A


def axe_(c='#c8e8ff', e=None):
    st = mat(c, .2 if e else 1, .12, trans=.35 if e else 0, coat=1, **(dict(emit=e, emit_s=.8) if e else dict(wear='#ffffff')))
    tube(spline([(0, 0, -1.2), (.02, 0, 0), (0, 0, .95)], 20), .055, wood('oak'), 12)
    plate(spline([(0, .1), (-.5, .04), (-.95, -.3), (-.55, -.06), (0, -.1)], 40, False), .08, st, .02, 1, loc=(0, 0, .95)), plate([(0, .1), (.4, .14), (.46, .0), (.4, -.14), (0, -.1)], .1, st, .02, 1, loc=(0, 0, .95)), box((.16, .14, .24), gold(), .03, loc=(0, 0, .95)), cone(.05, .0, .3, gold(), 10, loc=(0, 0, -1.3), rot=(math.pi, 0, 0))
    for z in (-.8, -.66, -.52):
        ring(.065, .02, leather('#8a5a30'), 20, 6, loc=(0, 0, z), rot=(HALF, 0, 0))


def first_climber():
    sn = mat('#e8f0fc', 0, .7, '#b8d0f0', 2, sss=.2, bump=[('noise', 4, .6)], sheen=.4)
    k = Clay((-1.4, -1.2, -.15), (1.4, 1.0, .5), 110, .1)
    k.ball((0, 0, -.12), (1.15, .85, .26)).ball((.5, .3, .0), (.5, .4, .2)).ball((-.6, .2, -.05), (.5, .4, .2)).rough(.03, 4, 3)
    k.mesh(sn)
    A = climber('#3a6a9a', '#f4f0ff', True)
    hold(A, lambda: axe_('#a0e0ff', '#60c0ff'), 1, (-.35, .35, 0), .62, (0, 0, .1))
    # half of it is for you
    put(sandwich_, tuple(A['hand'][0] + Vector((-.02, -.16, .1))), (.5, 0, .4), .3)
    tube([(-.95, .35, .0), (-.9, .35, 2.5)], .03, wood('oak'), 8)
    fl = cloth('#c83a3a')
    n = 16
    o = obj([(-.9 + (-.95) * i / n, .35 + .09 * math.sin(i * .9), 2.48 - z * (.55 - .2 * i / n) - .05 * math.sin(i * .7)) for i in range(n + 1) for z in (0, 1)], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], fl, 80)
    o.modifiers.new('s', 'SOLIDIFY').thickness = .02
    ball(.05, gold(), loc=(-.9, .35, 2.53))
    r = R_(6)
    for q in range(40):
        ball(r.uniform(.012, .03), mat('#ffffff', 0, .6, emit='#e0f0ff', emit_s=.8, dirt=0), 6, 5, loc=(r.uniform(-1.4, 1.3), r.uniform(-.7, .6), r.uniform(.2, 2.7)))
    point((0, -1.2, 1.9), 14, '#a0d0ff')


def sandwich_():
    b, c = mat('#f4e0b8', 0, .9, bump=[('noise', 12, .5)]), mat('#b87838', 0, .8)
    for z in (-.2, .2):
        plate([(-.6, -.45), (.6, -.45), (-.6, .6)], .16, b, .04, 2, loc=(0, z, 0)), tube([(-.6, z, -.45), (-.6, z, .6), (.6, z, -.45), (-.6, z, -.45)], .05, c, 7)
    plate(spline([(-.68, -.5), (-.2, -.56), (.3, -.5), (.72, -.48), (.1, .12), (-.64, .68)], 50, True), .07, mat('#6ab04a', 0, .5, sss=.2), .01, 1, loc=(0, -.06, 0)), plate([(-.62, -.48), (.64, -.48), (-.62, .62)], .07, mat('#f0c040', 0, .4), .01, 1, loc=(0, .06, 0))


def bosses():
    return {'latchkey': P_(latchkey, .24), 'long_draught': P_(long_draught, .15), 'your_reflection': P_(your_reflection, .28), 'shush': P_(shush, .2), 'lady_pane': P_(lady_pane, .16), 'old_kettle': P_(old_kettle, .22, .06),
            'last_waltz': P_(last_waltz, .1, .06), 'pop': P_(pop, .32, .08), 'eyepiece': P_(eyepiece, .42, .03), 'first_climber': P_(first_climber, .22)}


# ------------------------------------------------------------------ what they give you to go away
def spare_key():
    G.ringitem(GILT())
    put(lambda: Q.key('#d8b048', '#60d0ff'), (0, -.16, .42), (0, .5, 0), .52)


def long_scarf():
    a, b = knit('#c83a3a'), knit('#f0e0b8')
    for P in (spline([(-.5, 0, .75), (-.62, -.1, .2), (-.5, -.16, -.4), (-.56, -.14, -1.1)], 48), spline([(.5, 0, .75), (.5, -.16, .2), (.3, -.24, -.3), (.42, -.2, -.95)], 48), spline([(-.5, .0, .75), (-.3, .1, 1.05), (.3, .1, 1.05), (.5, .0, .75), (.1, -.26, .5), (-.42, -.28, .62)], 60)):
        for q in range(0, len(P) - 1, 6):
            tube(P[q:q + 7], .2, a if (q // 6) % 2 else b, 12, flat=.4)
    for x, z, y in ((-.56, -1.1, -.14), (.42, -.95, -.2)):
        for q in range(7):
            tube([(x - .18 + .06 * q, y, z), (x - .2 + .067 * q, y - .02, z - .22)], .024, b, 6)


def breakage():
    r = R_(2)
    rows = [(.0, .2), (.5, .26), (1.05, .22), (1.55, .27), (2.1, .2), (2.55, .0)]
    ld = mat('#3a3a44', 1, .35, wear='#a8acc0')
    for i in range(5):
        z0, w0 = rows[i]
        z1, w1 = rows[i + 1]
        m0, m1 = r.uniform(-.08, .08), r.uniform(-.08, .08) if i < 4 else 0
        for q, pts in enumerate((((-w0, z0), (m0, z0 + .06), (m1, z1), (-w1, z1)), ((m0, z0 + .06), (w0, z0 - .03), (w1, z1), (m1, z1)))):
            pts = [pts[0], pts[1], pts[2]] if i == 4 and q == 0 else [pts[0], pts[1], pts[2]] if i == 4 else list(pts)
            plate(pts, .1, PANE(GLASS[(i * 2 + q * 3) % 7], .7), .03, 1)
        tube([(-w0, 0, z0), (m0, 0, z0 + .06), (w0, 0, z0 - .03)], .028, ld, 7), tube([(m0, 0, z0 + .06), (m1, 0, z1)], .026, ld, 7)
        for s in (-1, 1):
            tube([(s * w0, 0, z0), (s * w1, 0, z1)], .028, ld, 7)
    tube([(0, 0, -.95), (0, 0, 0)], .065, leather('#2c3a6a', '#8aa0e0'), 12), plate(spline([(-.62, .12), (-.3, .0), (0, .06), (.3, .0), (.62, .12), (.56, -.1), (0, -.12), (-.56, -.1)], 50, True), .16, GILT(), .04, 2, loc=(0, 0, -.06)), ball(.13, PANE('#e8485a', 1.2), loc=(0, 0, -1.05)), ring(.13, .03, GILT(), 24, 8, loc=(0, 0, -1.05))
    for q in range(5):
        put(lambda: plate([(0, .1), (.06, -.05), (-.06, -.04)], .03, PANE(GLASS[q], 1), .003, 1), (r.uniform(-.5, .5), -.1, 2.2 + r.uniform(-.5, .4)), (r.uniform(-1, 1), r.uniform(-1, 1), 0), 1.0)


def tea_cosy():
    a, b = knit('#4a8ab0'), knit('#f4e8d0')
    k = Clay((-.9, -.9, -.7), (.9, .9, .9), 110, .07)
    k.ball((0, 0, 0), (.7, .66, .72)).box((0, 0, -.62), (1, 1, .18), sub=True, k=.05)
    an = np.arctan2(k.Y, k.X)
    k.d = k.d + .022 * np.sin(an * 20)
    k.mesh(a, 70)
    for z, R in ((-.4, .6), (-.05, .69), (.28, .62)):
        tube([((R + .03) * math.cos(t), (R * .95 + .03) * math.sin(t), z + .05 * math.sin(t * 12)) for t in np.linspace(0, TAU, 120, endpoint=False)], .05, b if z != -.05 else knit('#d86a4a'), 8, closed=True)
    for q in range(40):  # the bobble
        t, u = q * 2.4, math.acos(1 - 2 * (q + .5) / 40)
        d = Vector((math.sin(u) * math.cos(t), math.sin(u) * math.sin(t), math.cos(u)))
        tube([(0, 0, .86), tuple(Vector((0, 0, .86)) + d * .24)], .04, knit('#d86a4a') if q % 2 else b, 6)
    for s in (-1, 1):
        ring(.16, .05, b, 30, 8, loc=(s * .68, 0, -.14), rot=(0, 0, HALF), scale=(1, 1, 1.25))


def ballroom_fan():
    n = 13
    for q in range(n):
        a = math.radians(-78 + 156 * q / (n - 1))
        def rib():
            plate([(-.035, 0), (.035, 0), (.05, 1.7), (0, 1.86), (-.05, 1.7)], .03, GILT(), .008, 1, loc=(0, -.02, 0)), cone(.05, 0, .26, mat('#e8f0ff', 1, .1, wear='#fff'), 4, loc=(0, -.02, 1.92))
        put(rib, (0, -.02 * (q % 2), -.8), (0, a, 0), 1.0)
        if q < n - 1:
            b = math.radians(-78 + 156 * (q + 1) / (n - 1))
            P = lambda t, R: (R * math.sin(t), R * math.cos(t) - .8)
            plate([P(a, .7), P(a, 1.62), P((a + b) / 2, 1.72), P(b, 1.62), P(b, .7)][::-1], .03, mat('#c83a6a' if q % 2 else '#7a1c4a', 0, .5, sheen=.8, coat=.2, wear='#ffb0d0'), .004, 1, loc=(0, .01 * (q % 2), 0))
    for R, w in ((.7, .03), (1.58, .035), (1.2, .018)):
        tube([(R * math.sin(t), -.05, R * math.cos(t) - .8) for t in np.linspace(math.radians(-80), math.radians(80), 50)], w, gold(), 7)
    for q in range(5):
        t = math.radians(-52 + 26 * q)
        put(lambda: Q.flower((0, 0, 0), '#ffd8e8', .16, None, 6), (1.38 * math.sin(t), -.08, 1.38 * math.cos(t) - .8), (HALF, 0, 0), 1.0)
    ball(.1, gold(), loc=(0, -.06, -.8)), tube(spline([(0, -.05, -.88), (.1, -.08, -1.1), (-.05, -.06, -1.3)], 14), .03, mat('#c83a6a', 0, .7), 7)
    for q in range(6):
        tube([(-.05, -.06, -1.28), (-.12 + .028 * q, -.06, -1.6)], .014, mat('#ffb0d0', 0, .7), 5)


def springheels():
    M = dict(tier('star'), m=leather('#a02c34', '#f0b890'), t=gold(), l=dark())
    put(lambda: G.boots(M, 1, True), (0, 0, .25), (0, 0, 0), .86)
    for s, y in ((-1, .13), (1, -.04)):
        for dy in (.12, -.5):
            x = s * .3 + (.0 if dy > 0 else s * .16)
            tube(helix(.13, -.98, -.36, 110, 4.5, x, y + dy - .1), .034, mat('#d0d8e8', 1, .15, wear='#fff'), 8), lathe([(0, -1.04), (.17, -1.04), (.17, -.97), (0, -.97)], gold(), 24, loc=(x, y + dy - .1, 0))


def long_view():
    tube(spline([(0, 0, -1.9), (.03, 0, -.9), (-.02, 0, .0), (0, 0, .75)], 40), lambda t: .055 + .015 * t, mat('#1c2450', .5, .25, '#3a2a6a', 3, wear='#a0b0ff'), 12)
    for z in (-1.2, -.5, .2):
        ring(.085, .03, gold(), 24, 8, loc=(0, 0, z), rot=(HALF, 0, 0))
    for s in (-1, 1):
        tube(spline([(0, 0, .6), (s * .42, 0, .85), (s * .5, 0, 1.4), (s * .2, 0, 1.75)], 24), lambda t: .05 * (1 - .5 * t), gold(), 8)
    put(lambda: V.telescope(2), (0, -.1, 1.2), (.4, .9, 0), .62)
    for q in range(5):
        a = q * 1.25
        put(lambda: plate(STAR(.1, .045), .04, glow('#c0d8ff', 4), .01, 1), (.75 * math.cos(a), -.1, 1.2 + .7 * math.sin(a)), (0, a, 0), 1.0)
    cone(.055, 0, .25, gold(), 10, loc=(0, 0, -2.0), rot=(math.pi, 0, 0))


def climbers_coat():
    G.tunic(dict(m=mat('#3a6a9a', 0, .8, '#26486e', 4, bump=[('weave', 34, .25)], sheen=.4), t=gold(), l=leather('#7a5232'), g=gold(), glow='#fff'), 1)
    wl = V.woolly('#f4efe4')
    for q in range(20):
        a = TAU * q / 20
        ball(.16, wl, 14, 10, loc=(.42 * math.cos(a), .3 * math.sin(a), .74 + .07 * math.sin(a)))
    for q in range(15):
        ball(.11, wl, 12, 9, loc=(-.52 + 1.04 * q / 14, -.5 + .12 * abs(q - 7) / 7, -1.02))
    rp = mat('#e0c080', 0, .9, '#a88848', 9, bump=[('weave', 18, .9)])
    for q in range(3):
        tube(spline([(-.62, -.12, .55 - .08 * q), (-.15, -.55, .1 - .08 * q), (.55, -.4, -.5 - .08 * q)], 30), .045, rp, 8)
    for q in range(3):
        ball(.06, gold(), loc=(.0, -.5, .34 - .3 * q))
    put(lambda: axe_(), (.62, -.5, -.2), (0, .5, 0), .42)


def brass_peg():
    br = BRASS()
    put(lambda: (lathe(spline([(0, .1), (.42, .1), (.56, .02), (.58, -.06), (.5, -.1), (0, -.1)], 30), br, 44, 'Y', smooth=50), [lathe([(0, -.03), (.06, -.03), (.06, .02), (0, .02)], mat('#5a4424', 1, .4), 14, 'Y', loc=(.38 * math.cos(a), -.1, .38 * math.sin(a))) for a in (.8, 2.35, 3.95, 5.5)]), (0, .25, .1), (0, 0, 0), 1.25)
    tube(spline([(0, .1, .1), (0, -.55, .02), (0, -.85, .22), (0, -.8, .6)], 26), lambda t: .13 - .03 * t, br, 16), ball(.2, br, loc=(0, -.79, .72)), tube(spline([(0, -.2, .0), (0, -.55, -.42), (0, -.75, -.5)], 16), lambda t: .1 - .02 * t, br, 14), ball(.15, br, loc=(0, -.78, -.5))


def icons(I):
    K = lambda k, fn, **kw: I('items/' + k, fn, **kw)
    K('spare_key', spare_key, rot=(0, 0, .5), tilt=.3), K('long_scarf', long_scarf, tilt=.05), K('looking_glass', lambda: mirror(GILT(), False, .78, .98), rot=(0, 0, .35), tilt=.05), K('library_card', library_card), K('breakage', breakage, rot=DIAG, bloom=.7)
    K('tea_cosy', tea_cosy, tilt=.2), K('ballroom_fan', ballroom_fan, tilt=.05), K('springheels', springheels, tilt=.25), K('long_view', long_view, rot=DIAG, bloom=.7), K('climbers_coat', climbers_coat, rot=(0, 0, .28), tilt=.1), K('brass_peg', brass_peg, rot=(0, 0, .75), tilt=.15)


def library_card():
    P = spline([(-.3, 0, .1), (-.62, 0, .7), (-.4, .05, 1.25), (0, .1, 1.4), (.4, .05, 1.25), (.62, 0, .7), (.3, 0, .1)], 60)
    tube(P, .035, mat('#a82c3c', 0, .7, sheen=.5), 8, flat=.5)
    ring(.13, .035, gold(), 24, 8, loc=(0, -.02, .12)), tube([(-.3, 0, .1), (0, -.02, .0), (.3, 0, .1)], .03, mat('#a82c3c', 0, .7), 7)
    def card():
        plate([(-.78, -.5), (.78, -.5), (.78, .5), (-.78, .5)], .05, paper('#f4ead0', '#ffe8b0', .1), .03, 2)
        plate([(-.78, .28), (.78, .28), (.78, .5), (-.78, .5)], .06, mat('#a82c3c', 0, .6), .02, 1, loc=(0, -.005, 0))
        for q, L in enumerate((1.3, 1.15, 1.25, .7)):
            tube([(-.66 + L * t, -.04, .12 - q * .15 + .012 * math.sin(t * 44 + q)) for t in np.linspace(0, 1, 30)], .014, ink(), 5)
        put(lambda: (lathe([(0, -.03), (.2, -.03), (.22, 0), (0, .03)], mat('#a81c28', 0, .3, coat=.6), 24, 'Y'), plate(STAR(.13, .06), .03, mat('#d84048', 0, .3, coat=.6), .01, 1, loc=(0, -.04, 0))), (.5, -.05, -.26), (0, .2, 0), 1.0)
    put(card, (0, -.04, -.55), (0, .1, 0), 1.0)


# ------------------------------------------------------------------ what you can wear, and who you can take with you
def bellhop():
    A = body(cloth('#a8202c'), 1.0, .95, pose='ready', rough=0)
    put(G.tunic, (0, -.01, 1.29), (0, 0, 0), (.46, .46, .42), dict(m=cloth('#b82834'), t=gold(), l=dark(), g=gold(), glow='#fff'), 1)
    for s in (-1, 1):
        for q in range(4):
            ball(.032, gold(), loc=tuple(A['chest'] + Vector((s * (.13 - .012 * q), -.11, .12 - q * .13))))
        i = (s + 1) // 2
        ring(.11, .03, gold(), 24, 8, loc=tuple(A['elbow'][i].lerp(A['hand'][i], .82)), rot=(HALF, 0, 0)), lathe([(0, .05), (.13, .03), (.15, 0), (0, -.02)], gold(), 26, loc=tuple(A['sh'][i] + Vector((0, 0, .1))))
        tube([tuple(A['foot'][i] + Vector((s * .1, .14, .9))), tuple(A['foot'][i] + Vector((s * .1, .14, .1)))], .018, gold(), 6)
        ball(.12, mat('#101014', 0, .08, coat=1), loc=tuple(A['foot'][i] + Vector((0, .02, .03))), scale=(1, 1.6, .75))
    p = A['top']
    ball(.19, mat('#141018', 0, .9), loc=tuple(p + Vector((0, 0, .15))), scale=(1, 1, 1.15))
    for s in (-1, 1):
        ball(.024, glow('#ffe090', 6), loc=tuple(p + Vector((s * .075, -.18, .17))))
    ring(.17, .055, mat('#f8f4ec', 0, .5), 40, 8, loc=tuple(p + Vector((0, 0, .0))), rot=(HALF, 0, 0))
    put(lambda: (lathe([(0, 0), (.3, 0), (.32, .05), (.3, .3), (0, .33)], cloth('#b82834'), 44, smooth=40), ring(.31, .03, gold(), 44, 8, loc=(0, 0, .05), rot=(HALF, 0, 0)), ring(.3, .022, gold(), 44, 8, loc=(0, 0, .28), rot=(HALF, 0, 0)), ball(.04, gold(), loc=(0, 0, .35)), tube([(-.29, -.06, .04), (-.24, -.2, -.3), (0, -.25, -.4), (.24, -.2, -.3), (.29, -.06, .04)], .014, leather('#1c1410'), 6)), tuple(p + Vector((.02, 0, .31))), (.05, .16, 0), .82)
    fingers(A, mat('#f8f4ff', 0, .6, sheen=.5), .027, .1)
    def case(c, c2='#c89a60'):
        box((1.0, .34, .66), leather(c, c2), .06), [box((.07, .37, .69), leather('#4a2c18'), .02, loc=(x, 0, 0)) for x in (-.3, .3)], tube(spline([(-.14, 0, .33), (-.12, 0, .46), (.12, 0, .46), (.14, 0, .33)], 14), .03, leather('#3a2414'), 8)
        for s in (-1, 1):
            for z in (-1, 1):
                ball(.06, gold(), loc=(s * .48, -.15, z * .31))
        plate(STAR(.1, .05), .02, mat('#3a8ab0', 0, .6), .004, 1, loc=(.12, -.18, .06)), plate(oval(.12, .08, 24), .02, mat('#e8c050', 0, .6), .004, 1, loc=(-.1, -.18, -.14))
    for i, s, c in ((0, -1, '#7a4a28'), (1, 1, '#3a5a4a')):
        put(lambda: case(c), tuple(A['hand'][i] + Vector((s * .04, -.04, -.3))), (0, 0, s * .35 + HALF * .0), .6)
    put(lambda: case('#8a3a2c'), (-.62, .42, .24), (0, 0, .3), .8), put(lambda: case('#6a5a3a'), (-.6, .44, .76), (0, .05, .05), .62), put(tophat, (-.6, .44, 1.08), (0, .1, 0), .26)
    return A


def summit():
    k = Clay((-1.3, -1.1, -.15), (1.3, 1.0, .5), 100, .1)
    k.ball((0, 0, -.1), (1.05, .8, .26)).ball((.55, .3, .0), (.4, .35, .2)).rough(.03, 4, 5)
    k.mesh(mat('#f0f4ff', 0, .7, '#c0d4f0', 2, sss=.2, bump=[('noise', 4, .6)]))
    A = climber('#c87a28', '#f8f0e0', False)
    hold(A, lambda: (tube([(0, 0, -1.6), (0, 0, 2.6)], .05, wood('oak'), 10), ball(.1, gold(), loc=(0, 0, 2.66)), flagged()), 1, (-.06, .1, 0), .5, (0, 0, .2))
    put(lambda: axe_(), tuple(A['hand'][0] + Vector((0, -.06, -.1))), (.2, -2.6, .3), .42)
    return A


def flagged():
    n = 16
    o = obj([(1.5 * i / n, .14 * math.sin(i * .8), 2.5 - z * .95 - .09 * math.sin(i * .6)) for i in range(n + 1) for z in (0, 1)], [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)], cloth('#3a5ac8'), 80)
    o.modifiers.new('s', 'SOLIDIFY').thickness = .03
    plate(STAR(.3, .13), .03, gold(), .006, 1, loc=(.75, -.12, 2.02), rot=(0, 0, -.1))


def percival():
    """he has packed for the journey"""
    sk = mat('#c8a070', 0, .3, '#8a6440', 5, sss=.25, coat=.7, bump=[('noise', 12, .5)])
    k = Clay((-1.0, -1.5, -.05), (1.0, 1.3, 1.6), 120, .1)
    k.path([(0, 1.1, .08), (0, .4, .2), (0, -.5, .24), (0, -.85, .5), (0, -.95, .95)], [.08, .26, .28, .2, .19], n=28).ball((0, -1.0, 1.05), (.22, .24, .22))
    for s in (-1, 1):
        k.limb((s * .1, -1.0, 1.2), (s * .2, -1.1, 1.52), .05, .035)
    k.box((0, 0, -.1), (2, 2, .11), sub=True, k=.03)
    k.mesh(sk, 70)
    for s in (-1, 1):
        ball(.1, mat('#fff8ec', 0, .06, coat=1), loc=(s * .2, -1.12, 1.58)), ball(.05, dark(), loc=(s * .19, -1.2, 1.59)), ball(.016, glow('#ffffff', 6), loc=(s * .19 + .02, -1.24, 1.61))
    tube(spline([(-.09, -1.22, .98), (0, -1.25, .94), (.09, -1.22, .98)], 10), .015, dark(), 5)
    # his house is a tower, and somebody is in
    st, rf = mat('#a098b8', 0, .85, '#6a6484', 3, wear='#e0d8ff', bump=[('plates', 4, .7)]), mat('#5a3fa0', .1, .5, wear='#c0b0ff', bump=[('scales', 7, .7)])
    def house():
        for q in range(5):
            r, z = .62 - .1 * q, .34 * q
            lathe(spline([(0, 0), (r * .9, 0), (r, .1), (r, .24), (r * .86, .36), (0, .38)], 24), st, 40, loc=(0, 0, z), smooth=50), ring(r * .98, .03, GILT(), 44, 7, loc=(0, 0, z + .02), rot=(HALF, 0, 0))
            for a in (-2.2, -1.2, -.2, .9):
                if q < 4:
                    box((.1, .05, .15), glow('#ffc860', 5), .01, loc=(r * .99 * math.cos(a + q * .5), r * .99 * math.sin(a + q * .5), z + .17), rot=(0, 0, a + q * .5 + HALF))
        cone(.3, 0, .55, rf, 24, loc=(0, 0, 1.96)), ball(.05, gold(), loc=(0, 0, 2.26))
        tube([(0, 0, 2.2), (0, 0, 2.55)], .014, wood('oak'), 5), plate([(0, .1), (.28, 0), (0, -.1)], .015, mat('#c83a3a', 0, .8), .002, 1, loc=(0, 0, 2.43))
    put(house, (0, .25, .36), (.14, 0, 0), .78)
    put(lambda: (box((.5, .2, .34), leather('#7a4a28', '#c89a60'), .04), tube([(-.08, 0, .17), (-.06, 0, .25), (.06, 0, .25), (.08, 0, .17)], .02, dark(), 6)), (.42, -.5, .2), (0, 0, .3), .8)


def pets():
    return {'pet_snail': P_(percival, .7, .1)}


# ------------------------------------------------------------------ ten galleries, and the outside of it
def scenes():
    from . import places as L
    from . import lands as Y
    J = {}
    P = put
    FAR = 1.5 + 4 * 3.4 - 1.2          # where a hall keeps the thing worth reaching
    dim = lambda loc, e, c, r=.4: setattr(point(loc, e, c, r), 'visible_glossy', False)

    def walls(fn, n=8, x=2.72, y0=.2, step=1.7):
        """things along both sides, nearest first: fn(k, side) is modelled facing the hall"""
        for k in range(n):
            for s in (-1, 1):
                P(lambda: fn(k, s), (s * x, y0 + k * step, 0), (0, 0, -s * HALF), 1.0)

    # 1. everybody's coat
    def cloakroom(y):
        cs = ('#8a2c34', '#2c4a7a', '#4a6a3a', '#7a5a2c', '#5a3a6a', '#3a3a44', '#a8743a', '#2c6a6a')
        rail = L.proto(lambda: (box((1.66, .1, .2), wood('oak'), .02, loc=(0, .1, 2.95)), [P(brass_peg, (-.55 + .55 * q, .0, 2.9), (0, 0, 0), .14) for q in range(3)]))
        coats = [L.proto(lambda: P(lambda: V.cloak(c, '#c8a050'), (0, 0, 0), (0, 0, 0), .78)) for c in cs]
        for k in range(8):
            for s in (-1, 1):
                L.clone(rail, (s * 2.72, .1 + k * 1.7, 0), -s * HALF)
                for q in range(2):
                    L.clone(coats[(k * 3 + q + (s > 0) * 5) % 8], (s * 2.42, -.25 + k * 1.7 + q * .78, 1.95), -s * HALF + .15 * (-1) ** k, .92 + .1 * ((k + q) % 2))
        w = wood('maple')
        box((3.3, .9, 1.2), w, .05, loc=(0, y - .4, .6)), box((3.5, 1.1, .12), w, .03, loc=(0, y - .4, 1.24)), P(tophat, (-1.1, y - .5, 1.3), (0, 0, 0), .36), P(lambda: (lathe(spline([(0, .5), (.2, .48), (.42, .2), (.5, 0), (0, 0)], 30), gold(), 40), ball(.07, gold(), loc=(0, 0, .53))), (.0, y - .65, 1.3), (0, 0, 0), .55)
        P(lambda: book('#7a2430'), (1.0, y - .5, 1.36), (HALF, 0, .3), .5)
        for q in range(7):
            P(brass_peg, (-1.35 + .45 * q, y + 1.1, 3.2), (0, 0, 0), .2)
        for q, x in enumerate((-1.9, 1.9)):
            P(lambda: (lathe([(0, 0), (.34, 0), (.4, .9), (.36, .9), (0, .1)], BRASS(), 30), [tube([(.14 * math.cos(a), .14 * math.sin(a), .1), (.24 * math.cos(a), .24 * math.sin(a), 1.5)], .035, mat(c, 0, .7), 7) for a, c in ((.4, '#2c3a5a'), (2.4, '#8a2c34'), (4.4, '#3a4a2c'))]), (x, y - 2.2, 0), (0, 0, 0), 1.0)
        for q in range(5):
            dim((0, -.4 + q * 2.6, 3.7), 190, '#ffd8a0', .7)

    # 2. the window nobody can find
    def stairs(y):
        st = mat('#6a7488', 0, .85, '#454e62', 2, wear='#d0e0f8', bump=[('plates', 1.6, .8)])
        for q in range(16):
            box((4.6 - q * .06, .62, .3), st, .03, loc=(0, 3.2 + q * .66, .05 + q * .27))
        cu = mat('#b8485c', 0, .8, '#7a2c3c', 4, bump=[('weave', 30, .2), ('noise', 3, .5, (4, 4, .4))], sheen=.6)
        for k in range(4):
            for s in (-1, 1):
                # one sheet of cloth, hung from a rail and blown into the room
                n, m = 30, 22
                V_ = []
                for i in range(m + 1):
                    v = i / m
                    for j in range(n + 1):
                        u = j / n
                        fold = .09 * math.sin(u * TAU * 5 + v * 1.5) * (1 - .35 * v)
                        V_.append((s * (2.86 - 1.25 * v ** 2.1 * (.55 + .45 * math.sin(u * 3.0 + k)) - fold), -.75 + k * 3.4 + 1.5 * u + .55 * v ** 2, 4.9 - 3.3 * v + .55 * v ** 3 * math.sin(u * 2.6 + .4)))
                o = obj(V_, [(i * (n + 1) + j, i * (n + 1) + j + 1, (i + 1) * (n + 1) + j + 1, (i + 1) * (n + 1) + j) for i in range(m) for j in range(n)], cu, 80)
                o.modifiers.new('s', 'SOLIDIFY').thickness = .03
                tube([(s * 2.8, -.8 + k * 3.4, 4.9), (s * 2.8, .8 + k * 3.4, 4.9)], .045, GILT(), 8), dim((s * 1.9, .2 + k * 3.4, 3.4), 90, '#c8e0ff', .5)
        r = R_(3)
        sw = mat('#f0f8ff', 0, 1, alpha=.4, emit='#c0e0ff', emit_s=.8, dirt=0)
        for q in range(9):
            a = q * 1.1
            tube(spline([(2.4 * math.cos(a + t * 2.4), 1.5 + 1.1 * q + 2.2 * t, 1.0 + .25 * q + 1.0 * math.sin(a + t * 2)) for t in np.linspace(0, 1, 9)], 50), lambda t: .024 * math.sin(math.pi * t) + .001, sw, 6)
        for q in range(36):
            x, yy, z = r.uniform(-2.3, 2.3), r.uniform(-.5, 11), r.uniform(.8, 4.6)
            P(lambda: slip(.5, .34, 3, None, seed=q) if q % 3 == 0 else Q.leaf((0, 0, 0), (0, 0, 0), ('#c87a30', '#a83c28', '#8a9a40')[q % 3], .34, .3), (x, yy, z + .25 * max(0, (yy - 3) / .66) * .6), (r.uniform(-2, 2), r.uniform(-2, 2), r.uniform(0, 6)), .8)
        dim((0, 1.2, 4.6), 260, '#c0dcff', .8), dim((0, 6, 5.0), 240, '#c0dcff', .8)

    # 3. a good likeness
    def mirrors(y):
        M = [L.proto(lambda: glassy_mirror(c)) for c in ('#9ab0e0', '#b8a0e0', '#a0d0e0')]
        for k in range(8):
            for s in (-1, 1):
                L.clone(M[(k + (s > 0)) % 3], (s * (2.66 if k % 2 else 2.2), .4 + k * 1.7, 2.0 + .12 * (k % 2)), -s * HALF + s * (.32 if k % 2 == 0 else 0), 1.2)
        P(lambda: mirror(GILT(), True), (0, y, 2.35), (0, 0, 0), 1.5)
        for q in range(5):
            dim((0, -.2 + q * 2.6, 3.8), 260, '#c8d0ff', .6)
        for s in (-1, 1):
            P(V.candle, (s * 1.7, y - 1.6, 1.0), (0, 0, 0), .42), lathe([(0, 0), (.3, 0), (.1, .1), (.07, .9), (.26, 1.0), (0, 1.02)], GILT(), 30, loc=(s * 1.7, y - 1.6, 0)), dim((s * 1.5, y - 2.0, 1.8), 60, '#ffc878', .2)

    def glassy_mirror(c):
        mirror(GILT(), False, .7, 1.0), plate(oval(.63, .93), .02, mat(c, 1, .04, coat=1, emit=c, emit_s=.18, dirt=0), .004, 1, loc=(0, -.05, 0))

    # 4. the books are not chained for your sake
    def library(y):
        wd = wood('oak')
        def case_(seed):
            r = R_(seed)
            box((1.62, .7, 4.6), wd, .04, loc=(0, .2, 2.3))
            for q in range(6):
                z = .2 + q * .73
                box((1.5, .12, .62), dark(), .01, loc=(0, -.16, z + .33))
                x = -.7
                while x < .66:
                    w, h = r.uniform(.07, .15), r.uniform(.36, .56)
                    box((w, .36, h), leather(r.choice(('#7a2430', '#2c5a4a', '#2c3a6a', '#8a6a2c', '#5a3a6a', '#6a4028', '#a8743a')), '#e0c090'), .015, loc=(x + w / 2, -.2, z + h / 2 + .03), rot=(0, r.choice((0, 0, 0, .12)), 0))
                    x += w + .012
                box((1.58, .5, .07), wd, .01, loc=(0, -.14, z))
        C = [L.proto(lambda: case_(q)) for q in range(4)]
        for k in range(8):
            for s in (-1, 1):
                L.clone(C[(k + 2 * (s > 0)) % 4], (s * 2.72, .1 + k * 1.72, 0), -s * HALF)
        P(lambda: (box((2.9, 1.1, 1.3), wd, .05, loc=(0, 0, .65)), box((3.1, 1.3, .12), wd, .03, loc=(0, 0, 1.36))), (0, y - .5, 0)), P(shush, (0, y + .35, .55), (0, 0, 0), 1.25)
        for s, q in ((-1, 3), (1, 5)):
            for k in range(q):
                P(lambda: book(('#7a2430', '#2c5a4a', '#8a6a2c', '#2c3a6a', '#5a3a6a')[k]), (s * 1.05, y - .6, 1.5 + k * .2), (HALF, 0, .3 * (-1) ** k), .62)
        r = R_(7)
        for q in range(13):
            x, yy, z = r.uniform(-1.7, 1.7), .8 + q * .85, r.uniform(2.9, 4.7)
            P(lambda: open_book(q), (x, yy, z), (r.uniform(-.3, .5), r.uniform(-.4, .4), r.uniform(-.6, .6)), .62)
        for q in range(5):
            dim((0, .6 + q * 2.5, 3.0), 90, '#ffe0a8', .6)

    def open_book(k):
        le, pg = leather(('#7a2430', '#2c5a4a', '#2c3a6a')[k % 3], '#e0c090'), paper('#fff4d8', '#ffe0a0', .25)
        for s in (-1, 1):
            a = spline([(0, 0, 0), (s * .3, 0, .2), (s * .8, 0, .14)], 12)
            V_ = [(p[0], yy, p[2]) for p in a for yy in (-.5, .5)]
            F = [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(11)]
            for m, dz, t in ((le, -.06, .05), (pg, 0, .06)):
                o = obj([(v[0], v[1] * (1.06 if m is le else 1), v[2] + dz) for v in V_], F, m, 60)
                o.modifiers.new('s', 'SOLIDIFY').thickness = t

    # 5. do not throw anything
    def glasshouse(y):
        r = R_(6)
        wt = mat('#e8f4ec', .2, .4, wear='#ffffff')
        def bay_(k):
            for q in range(4):
                for j in range(5):
                    c = ('#8ad8b0', '#a8e0c8', '#70c0d8', '#c8e8a0', '#f0b8c8')[(q * 3 + j + k) % 5 if (q + j * 2 + k) % 4 == 0 else (q + j) % 2]
                    plate([(-.38, -.42), (.38, -.42), (.38, .42), (-.38, .42)], .03, mat(c, 0, .08, trans=.3, coat=1, emit=c, emit_s=.55, dirt=0), .004, 1, loc=(-1.2 + .8 * q, 0, .6 + .88 * j))
            for q in range(5):
                box((.06, .1, 4.5), wt, .01, loc=(-1.6 + .8 * q, -.03, 2.3))
            for j in range(6):
                box((3.3, .1, .06), wt, .01, loc=(0, -.03, .16 + .88 * j))
        B_ = [L.proto(lambda: bay_(k)) for k in range(3)]
        for k in range(4):
            for s in (-1, 1):
                L.clone(B_[(k + (s > 0)) % 3], (s * 2.95, 1.4 + k * 3.4, 0), -s * HALF)
        fr = lambda c, n, h, sd: L.proto(lambda: [tube(spline([(0, 0, 0), (.3 * h * math.cos(a), .3 * h * math.sin(a), h * .8), (.8 * h * math.cos(a), .8 * h * math.sin(a), h * (.55 + .3 * ((q * 7 + sd) % 3) / 2))], 16), lambda t: .13 * h * math.sin(math.pi * (.06 + .93 * t)) ** .7 * .55 + .004, mat(c, 0, .55, tuple(x * .55 for x in srgb(c)[:3]), 4, sss=.2, wear='#e0ffb0'), 7, flat=.16) for q, a in enumerate(np.linspace(0, TAU, n, endpoint=False) + sd)])
        F = [fr('#3a8a4a', 11, 1.5, 1), fr('#5aa84a', 9, 1.1, 2), fr('#2c7a5a', 13, 1.9, 3), fr('#8ab83a', 9, .9, 4)]
        fl = [L.proto(lambda: Q.flower((0, 0, 0), c, .32, e, 7)) for c, e in (('#f05a8a', '#ff70a0'), ('#f0c040', '#ffc840'), ('#a070f0', '#a880ff'))]
        pot = L.proto(lambda: lathe([(0, 0), (.3, 0), (.42, .5), (.48, .5), (.48, .62), (0, .6)], mat('#b8643a', 0, .8, '#8a4428', 4, wear='#f0b090'), 26))
        for k in range(10):
            for s in (-1, 1):
                x, yy = s * r.uniform(1.75, 2.3), -.1 + k * 1.3 + r.uniform(-.2, .2)
                L.clone(pot, (x, yy, 0), 0, r.uniform(.8, 1.1)), L.clone(F[(k + (s > 0) * 2) % 4], (x, yy, .55), r.uniform(0, 6), r.uniform(.75, 1.05))
                for q in range(2):
                    L.clone(fl[(k + q) % 3], (x + r.uniform(-.5, .3) * s, yy + r.uniform(-.5, .5), r.uniform(.9, 1.8)), r.uniform(0, 6), r.uniform(.5, .9), (.9, r.uniform(-.5, .5)))
        for q in range(7):
            x = -2.4 + .8 * q
            tube(spline([(x, 2 + q, 5.0), (x + .3, 2.2 + q, 4.2), (x - .1, 2.1 + q, 3.5 - .2 * (q % 3))], 20), .035, mat('#3a7a3a', 0, .7), 6), [L.clone(fl[(q + j) % 3], (x + .2 - .1 * j, 2.1 + q, 4.4 - .3 * j), j, .5, (.8, 0)) for j in range(3)]
        P(lady_pane, (0, y, .2), (0, 0, 0), 1.5)
        for q in range(4):
            dim((0, .6 + q * 3.2, 4.2), 160, '#e8ffe0', .8)

    # 6. halfway up
    def boiler(y):
        co, ir = mat('#d0804a', .55, .38, '#4a9078', 5, (.62, .76), wear='#ffd8a8', bump=[('noise', 12, .12)]), mat('#7a7478', .5, .5, '#8a5038', 4, (.5, .66), wear='#e0d0c8')
        r = R_(5)
        for s in (-1, 1):
            for q, (z, R) in enumerate(((3.9, .22), (3.3, .13), (2.9, .1), (.5, .2), (1.0, .1))):
                m = (co, ir)[q % 2]
                tube([(s * 2.5, -4, z), (s * 2.5, 15, z)], R, m, 14)
                for k in range(8):
                    ring(R + .03, .05, (ir, co)[q % 2], 24, 8, loc=(s * 2.5, -.4 + k * 1.9 + q * .2, z))
            for k in range(4):
                yy = 1.6 + k * 3.3
                lathe([(0, 0), (.62, 0), (.7, .2), (.7, 1.9), (.5, 2.3), (0, 2.4)], (co, ir)[k % 2], 30, loc=(s * 2.35, yy, 0), smooth=40), tube([(s * 2.35, yy, 2.3), (s * 2.35, yy, 5)], .14, (ir, co)[k % 2], 12)
                lathe([(0, -.03), (.24, -.03), (.24, .02), (0, .02)], glow('#ff8028', 3.5), 24, 'X', loc=(s * 1.66, yy, .85)), ring(.25, .045, co, 30, 8, loc=(s * 1.64, yy, .85), rot=(0, 0, HALF)), dim((s * 1.2, yy, .9), 45, '#ff7020', .2)
                P(lambda: (lathe([(0, -.04), (.17, -.04), (.17, .03), (0, .03)], mat('#f4ecd8', 0, .4, emit='#fff0d0', emit_s=.4), 30, 'Y'), ring(.18, .03, co, 30, 8, loc=(0, -.03, 0)), tube([(0, -.06, 0), (.1 * math.cos(k), -.06, .1 * math.sin(k))], .014, mat('#c02020', 0, .4), 5)), (s * 1.68, yy - .1, 1.6), (0, 0, -s * HALF), 1.0)
        P(old_kettle, (0, y - .3, .1), (0, 0, 0), 1.35)
        box((4.2, .8, .1), mat('#3a3030', 1, .5), .02, loc=(0, y - .2, .05))
        for q in range(5):
            dim((0, -.6 + q * 2.6, 3.0), 150, '#ffd0a8', .6)

    # 7. nobody has told them
    def ballroom(y):
        a_, b_ = mat('#f0e4e8', 0, .12, coat=.8), mat('#5a2a48', 0, .12, coat=.8)
        o = []
        for k in range(18):
            for j in range(8):
                box((.79, .79, .02), a_ if (k + j) % 2 else b_, .002, loc=(-2.8 + j * .8, -3 + k * .8, .01))
        def chandelier():
            g = GILT()
            tube([(0, 0, 0), (0, 0, 1.4)], .025, g, 6), ball(.13, g), ball(.08, g, loc=(0, 0, -.2))
            for z, R, n in ((0, .8, 10), (.34, .46, 6)):
                ring(R, .025, g, 50, 6, loc=(0, 0, z), rot=(HALF, 0, 0))
                for q in range(n):
                    a = TAU * q / n
                    x, yy = R * math.cos(a), R * math.sin(a)
                    tube([(x, yy, z), (x, yy, z + .18)], .035, mat('#fff8e8', 0, .5), 8), lathe(spline([(0, .16), (.035, .05), (0, 0)], 10), glow('#ffd080', 10), 10, loc=(x, yy, z + .19)), crystal(.03, .16, mat('#e0e8ff', 0, .05, trans=.4, coat=1, emit='#c0d0ff', emit_s=.6), 5, .5, q, loc=(x, yy, z - .2)), tube(spline([(0, 0, z), (x * .5, yy * .5, z - .16), (x, yy, z)], 10), .018, g, 5)
        C = L.proto(chandelier)
        for k in range(4):
            L.clone(C, (0, 1.4 + k * 3.3, 3.95), k, 1.0), dim((0, 1.2 + k * 3.3, 3.6), 210, '#ffd898', .5)
        cu = mat('#a8305a', 0, .7, '#6a1838', 4, bump=[('noise', 3, .6, (5, 5, .3))], sheen=.9)
        for k in range(5):
            for s in (-1, 1):
                for g in (-1, 1):
                    tube(spline([(s * 2.82, -.2 + k * 3.4 + g * .1 - .3, 4.4), (s * 2.78, -.2 + k * 3.4 + g * .55 - .3, 3.2), (s * 2.8, -.2 + k * 3.4 + g * .9 - .3, 1.7), (s * 2.82, -.2 + k * 3.4 + g * .84 - .3, .1)], 24), lambda t: .16 + .14 * math.sin(math.pi * min(1, t * 1.6)) + .1 * t, cu, 12, flat=.45)
                tube([(s * 2.66, -1.4 + k * 3.4, 1.72), (s * 2.66, .8 + k * 3.4, 1.72)], .03, gold(), 6)
        P(last_waltz, (0, y - 1.2, .02), (0, 0, 0), 1.3)
        gh = [mat(c, 0, .8, alpha=.2, emit=c, emit_s=.5, dirt=0) for c in ('#ffb0d8', '#b0c0ff', '#ffe0a0')]
        for q, (x, yy) in enumerate(((-1.7, 3.0), (1.8, 4.6), (-1.6, 6.9), (1.6, 8.3))):
            P(lambda: (lathe(spline([(0, 1.66), (.1, 1.6), (.2, 1.4), (.13, 1.06), (.34, .6), (.7, 0)], 40), gh[q % 3], 34, smooth=70, caps=False), ball(.13, gh[q % 3], loc=(0, 0, 1.78)), lathe(spline([(0, 1.78), (.12, 1.7), (.25, 1.45), (.17, 1.0), (.2, .5), (.16, 0)], 40), gh[(q + 1) % 3], 30, smooth=70, caps=False, loc=(.42, .14, 0)), ball(.13, gh[(q + 1) % 3], loc=(.42, .14, 1.94))), (x, yy, 0), (0, 0, q * 1.3), 1.05)

    # 8. put away neatly
    def nursery(y):
        cs = ('#e85a5a', '#f0b840', '#4aa0d8', '#5ab86a', '#a070d0', '#f08ab0')
        def block(c, k):
            box((1, 1, 1), mat(c, 0, .5, coat=.35, wear='#fff4e0'), .07)
            for a in range(4):
                P(lambda: (plate([(-.36, -.36), (.36, -.36), (.36, .36), (-.36, .36)], .03, mat('#fff4dc', 0, .6), .01, 1, loc=(0, -.5, 0)), plate((STAR(.26, .12), oval(.24, .24, 30), [(-.24, -.2), (.24, -.2), (0, .26)])[k % 3], .04, mat(c, 0, .5), .01, 1, loc=(0, -.52, 0))), (0, 0, 0), (0, 0, a * HALF), 1.0)
        Bk = [L.proto(lambda: block(c, k)) for k, c in enumerate(cs)]
        r = R_(8)
        for k in range(9):
            for s in (-1, 1):
                x, yy, n = s * r.uniform(2.05, 2.5), -.1 + k * 1.45, r.choice((1, 2, 3, 4))
                for q in range(n):
                    L.clone(Bk[(k + q * 2 + (s > 0)) % 6], (x + r.uniform(-.08, .08), yy + r.uniform(-.08, .08), .36 + q * .72), r.uniform(-.3, .3), .72)
        for q, (x, yy, c) in enumerate(((-1.2, 1.9, '#e85a5a'), (1.3, 3.3, '#4aa0d8'), (-1.1, 6.0, '#f0b840'))):
            ball(.34, mat(c, 0, .2, coat=1), loc=(x, yy, .34)), ring(.345, .05, mat('#fff8e8', 0, .3, coat=.6), 50, 8, loc=(x, yy, .34), rot=(.6, q, 0))
        from . import zoo as Z
        P(Z.tin_soldier, (-1.35, 4.5, .02), (0, 0, .5), .72), P(Z.tin_soldier, (1.35, 6.4, .02), (0, 0, -.5), .72), P(lambda: B.pets()['pet_bear_plush']['fn']() if 'pet_bear_plush' in B.pets() else None, (1.2, 1.6, .05), (0, 0, -.4), .5)
        P(pop, (0, y - .3, .05), (0, 0, 0), 1.15)
        for k in range(5):
            Y.bunting(.6 + k * 2.6, -2.7, 2.7, 4.5 + .1 * (k % 2), .55, 13, cs[:4])
        for q in range(26):
            s = (-1, 1)[q % 2]
            P(lambda: plate(STAR(.5, .22), .03, glow('#ffe8a0', 1.6), .008, 1), (s * 3.1, r.uniform(-.5, 13), r.uniform(3.0, 4.8)), (0, r.uniform(-.4, .4), -s * HALF), r.uniform(.25, .5))
        for q in range(4):
            dim((0, .6 + q * 3.2, 3.4), 110, '#ffe8d0', .6)

    # 9. it looks at you
    def observatory(y):
        g = GILT()
        P(eyepiece, (0, y - .7, .1), (0, 0, 0), 1.5)
        for q, (R, a, b) in enumerate(((2.6, .5, .2), (2.2, -.4, .5), (1.8, 1.0, -.3))):
            ring(R, .035, g, 120, 8, loc=(0, 5.2, 3.3), rot=(a, b, 0))
            for k in range(2):
                t = k * 2.6 + q * 1.3
                v = Euler((a, b, 0)).to_matrix() @ Vector((R * math.cos(t), 0, R * math.sin(t)))
                c = ('#e8a050', '#70a0e0', '#c870a0', '#80c890', '#f0d070', '#a080e0')[q * 2 + k]
                ball(.2 + .05 * (q + k) % .17, mat(c, 0, .4, tuple(x * .6 for x in srgb(c)[:3]), 3, coat=.5, emit=c, emit_s=.25), loc=tuple(v + Vector((0, 5.2, 3.3))))
        ball(.3, glow('#ffe0a0', 4), loc=(0, 5.2, 3.3)), dim((0, 4.4, 3.2), 220, '#ffd890', .4)
        def chart_(k):
            r = R_(k)
            plate([(-.75, -1.1), (.75, -1.1), (.75, 1.1), (-.75, 1.1)], .04, mat('#16204a', 0, .8, '#0c1230', 3), .01, 1), [tube([(x0, -.03, z0), (x1, -.03, z1)], .03, g, 6) for x0, z0, x1, z1 in ((-.77, -1.12, .77, -1.12), (-.77, 1.12, .77, 1.12), (-.77, -1.12, -.77, 1.12), (.77, -1.12, .77, 1.12))]
            pt = [(r.uniform(-.6, .6), -.9 + 1.8 * q / 6) for q in range(7)]
            tube([(x, -.035, z) for x, z in pt], .007, glow('#8aa0e0', 1.1), 4)
            for x, z in pt + [(r.uniform(-.65, .65), r.uniform(-1, 1)) for _ in range(12)]:
                ball(r.choice((.016, .024, .036)), glow('#e8f0ff', 2.2), 8, 6, loc=(x, -.035, z))
            ring(.5, .01, glow('#8a9ae0', 1.2), 50, 5, loc=(0, -.03, 0))
        for q in range(4):
            dim((0, -.6 + q * 3.0, 3.9), 260, '#b0c4ff', .6)
        C = [L.proto(lambda: chart_(k)) for k in range(4)]
        for k in range(8):
            for s in (-1, 1):
                L.clone(C[(k + (s > 0) * 2) % 4], (s * 2.9, .3 + k * 1.75, 2.4), -s * HALF, 1.0)
        r = R_(2)
        for q in range(70):
            ball(r.uniform(.01, .026), glow('#dce8ff', 6), 6, 5, loc=(r.uniform(-2.8, 2.8), r.uniform(0, 14), r.uniform(3.6, 6.0)))
        P(lambda: V.telescope(1), (-1.9, 2.6, 1.3), (.9, 0, .5), .8), P(lambda: V.telescope(0), (1.95, 4.4, 1.2), (.9, 0, -.6), .8)

    hs = {'cloakroom': L.hall('#6a4438', '#5a3a2c', '#ffb860', cloakroom, '#2a1410', 'flat', trim=('#c8a050', .9, .3), amb='#a07858', ceil=5.0),
          'stairs': L.hall('#6a7890', '#4a566c', '#b8d8ff', stairs, '#2c3a52', 'point', trim=('#a8b8d0', .8, .35), amb='#7090c0', ceil=6.6),
          'mirrors': L.hall('#4a3a6a', '#2c2444', '#d0c8ff', mirrors, '#1a1238', 'round', torch=False, trim=('#d8b058', 1, .25), amb='#7a70c0', ceil=5.2, water_=None),
          'library': L.hall('#5a4030', '#4a3024', '#ffd890', library, '#20140c', 'flat', torch=False, trim=('#c8a050', .9, .3), amb='#b08c60', ceil=5.6),
          'glasshouse': L.hall('#b8d8c8', '#7a9a8a', '#f0ffe0', glasshouse, '#5a8a78', 'round', torch=False, trim=('#f0f4f0', .2, .4), amb='#a8d8c0', ceil=5.6),
          'boiler': L.hall('#5a3a30', '#3a2824', '#ff8030', boiler, '#3a1408', 'round', torch=False, trim=('#b06a3a', 1, .35), amb='#8a5038', ceil=5.2),
          'ballroom': L.hall('#c8a0b0', '#8a5a70', '#ffe0c0', ballroom, '#4a1c38', 'round', torch=False, trim=('#e0b858', 1, .25), amb='#c890b0', ceil=5.6),
          'nursery': L.hall('#8ab0d8', '#c8a078', '#fff0c8', nursery, '#3a5a8a', 'flat', torch=False, trim=('#fff4e0', 0, .6), amb='#a0c0e8', ceil=5.4),
          'observatory': L.hall('#2c3468', '#1c2248', '#a8c8ff', observatory, '#080c24', 'point', torch=False, trim=('#d8b058', 1, .25), amb='#5868b8', ceil=6.4)}
    for k, f in hs.items():
        J['trials/' + k] = L.scene(f, (1024, 576), 22)

    # 10. outside
    stone = lambda c='#8a86a0', w='#e0d8f8', s=1.6: mat(c, 0, .88, tuple(x * .6 for x in srgb(c)[:3]), s, wear=w, bump=[('plates', s, .8), ('noise', 6, .5)])
    puff = lambda c='#f0e8ff', e='#c8b8f0', s=.35: mat(c, 0, 1, sss=.3, emit=e, emit_s=s, dirt=0, bump=[('noise', 1.5, .6)])

    def clouds(n, xs, ys, zs, R, seed, m):
        r = R_(seed)
        for q in range(n):
            x, y, z, s = r.uniform(*xs), r.uniform(*ys), r.uniform(*zs), r.uniform(*R)
            k = Clay((-2.2, -1.2, -.7), (2.2, 1.2, 1.2), 46, .3)
            for j in range(7):
                k.ball((r.uniform(-1.3, 1.3), r.uniform(-.4, .4), r.uniform(-.1, .35)), r.uniform(.35, .7))
            k.rough(.08, 2.5, q)
            o = k.mesh(m, 80)
            o.location, o.scale = (x, y, z), (s, s, s * .62)

    def roof(w, h):
        L.set_fog(('#4a3a8a', 22, 120, .7)), L.world('#5a60c8', .6), sun((.8, 0, .6), 2.2, '#b8c8ff', .1), sun((.9, 0, -2.3), 1.6, '#ffb890', .1)
        st = stone('#7c7898')
        lathe([(0, 0), (4.6, 0), (4.9, -.2), (4.9, -.6), (4.5, -.8), (4.4, -6)], st, 64, smooth=30), lathe([(0, .03), (3.7, .03), (3.7, .0)], mat('#9a94b8', 0, .6, '#6a6488', 1.4, bump=[('plates', 1.4, .9)], wear='#f0e8ff', coat=.15), 60)
        for q in range(26):
            a = TAU * q / 26
            if 4.25 < a < 5.17:
                continue
            box((.72, .5, .9 if q % 2 else .5), st, .04, loc=(4.5 * math.cos(a), 4.5 * math.sin(a), .45 if q % 2 else .25), rot=(0, 0, a + HALF))
        P(first_climber, (.0, 1.0, .05), (0, 0, 0), 1.3)
        # where she has been sitting
        P(lambda: (box((1.2, .34, .1), wood('oak'), .03, loc=(0, 0, .5)), [box((.1, .3, .5), wood('oak'), .02, loc=(x, 0, .25)) for x in (-.5, .5)]), (-2.3, 1.2, 0), (0, 0, .5), 1.0), P(V.teacup, (-2.4, 1.15, .65), (0, 0, 0), .16)
        for s in (-1, 1):
            lathe([(0, 0), (.3, 0), (.14, .12), (.1, 1.5), (.3, 1.64), (.32, 1.75), (0, 1.75)], st, 24, loc=(s * 2.7, 2.4, 0)), flames((s * 2.7, 2.4, 1.75), .9, .2, '#7a90ff', '#e8f0ff', 9, 2, 6), point((s * 2.5, 2.0, 2.3), 70, '#90a8ff', .2)
        # and a star that was low enough to reach
        P(lambda: plate(STAR(.5, .23), .16, glow('#ffe8a8', 5), .05, 2), (-2.2, 3.6, 3.7), (0, .2, 0), 1.0), point((-2.2, 3.0, 3.7), 120, '#ffe0a0', .3)
        m = puff()
        clouds(46, (-34, 34), (12, 60), (-5.5, -2.5), (1.6, 4.2), 3, m), clouds(10, (-12, 12), (5.5, 11), (-3.6, -2.4), (.9, 1.6), 9, m)
        for q, (x, yy, t, c) in enumerate(((-13, 34, 5, '#5a3fa0'), (11, 30, 3.4, '#3a5aa0'), (19, 44, 6.4, '#8a3a6a'))):
            P(lambda: L.spire('#8a8494', c, t + 4, .8, '#ffc860', q), (x, yy, -5), (0, 0, 0), 1.0)
        L.cam((0, -7.4, 2.6), (0, 4, 1.95), 30)
        return L.sky_img(w, h, '#0a0c34', '#2c2c80', '#c87aa8', ('#4a3a98', '#ffb0b0'), 17, .45, 2.6, 420, disc=(.55, .24, .05, '#fff4e0', 1.3), horizon=.66), dict(exposure=1.2, bloom=.7)
    J['trials/roof'] = L.scene(roof, (1024, 576), 22)

    def tower(w, h):
        """all of it, as far as anybody has seen"""
        L.set_fog(('#7a68c0', 30, 190, .8)), L.world('#7a70d0', .6), sun((.9, 0, -.9), 3.4, '#ffc098', .06), sun((.6, 0, 1.4), 1.0, '#8a98ff', .2)
        st, tr, rf = stone('#8a84a4', s=.9), stone('#b0a8c4', '#fff8ff', 1.2), mat('#5a3fa0', .1, .5, '#3a2870', 3, wear='#c8b0ff', bump=[('scales', 4, .7)])
        ws = ('#ffb060', '#ffd890', '#a8c8ff', '#ffc878', '#b0ffc0', '#ff8040', '#ff90c0', '#fff0a8', '#80b0ff', '#ffffff')
        def body_():
            r = 2.3
            z = 0
            rr = R_(4)
            for q in range(9):
                hh = 2.7
                lathe([(r * 1.02, 0), (r, .2), (r * .985, hh - .3), (r * 1.13, hh - .12), (r * 1.13, hh), (0, hh)], st, 40, loc=(0, 0, z), smooth=35), ring(r * 1.13, .07, tr, 60, 8, loc=(0, 0, z + hh - .06), rot=(HALF, 0, 0))
                n = 11
                for k in range(n):
                    a = TAU * (k + .5 * (q % 2)) / n
                    for dz in (.75, 1.65):
                        if rr.random() < .8:
                            P(lambda: (plate([(-.15, -.28), (.15, -.28), (.15, .12), (0, .32), (-.15, .12)], .08, glow(ws[q], 7), .01, 1), plate([(-.21, -.34), (.21, -.34), (.21, .14), (0, .42), (-.21, .14)], .05, tr, .01, 1, loc=(0, .04, 0))), (r * 1.0 * math.cos(a), r * 1.0 * math.sin(a), z + dz), (0, 0, a + HALF), 1.0)
                z += hh
                r *= .935
            lathe([(r * 1.3, 0), (r * 1.34, .5), (r * 1.2, .5), (r * 1.2, .2), (0, .2)], st, 40, loc=(0, 0, z), smooth=30)
            for k in range(12):
                a = TAU * k / 12
                box((.34, .2, .4), st, .02, loc=(r * 1.26 * math.cos(a), r * 1.26 * math.sin(a), z + .65), rot=(0, 0, a + HALF))
            flames((0, 0, z + .3), 1.1, .4, '#8a9aff', '#f0f4ff', 12, 2, 7), tube([(r * .8, 0, z), (r * .8, 0, z + 3)], .05, wood('oak'), 6), P(flagged, (r * .8, 0, z + .8), (0, 0, 0), .9)
            # somebody always builds one on the side
            for zz, a, c, hh in ((5.2, -.5, '#5a3fa0', 3.0), (10.4, 3.5, '#3a5aa0', 2.6), (15.6, -.2, '#8a3a6a', 2.2), (2.6, 3.9, '#3a7a6a', 2.4), (18.6, 3.9, '#5a3fa0', 1.7)):
                R = 2.3 * .935 ** (zz / 2.7)
                def turret():
                    lathe([(0, -1.4), (.55, -.2), (.62, 0), (.6, hh), (.78, hh + .1), (.78, hh + .25), (0, hh + .25)], st, 24, smooth=35), lathe([(.86, hh + .22), (.45, hh + 1.0), (.12, hh + 1.9), (0, hh + 2.2)], rf if c == '#5a3fa0' else mat(c, .1, .5, wear='#fff', bump=[('scales', 4, .7)]), 24, smooth=40), ball(.07, gold(), loc=(0, 0, hh + 2.2))
                    for b in (-2.0, -1.3, -.6):
                        box((.15, .06, .36), glow('#ffc878', 8), .01, loc=(.6 * math.cos(b), .6 * math.sin(b), hh * .6), rot=(0, 0, b + HALF))
                P(turret, ((R + .45) * math.cos(a), (R + .45) * math.sin(a) * .8 - .5, zz), (0, 0, 0), 1.0)
        P(body_, (5.0, 20, -15.2), (0, 0, .2), 1.0)
        m = puff('#fff0f4', '#e0b8d8', .3)
        clouds(54, (-50, 60), (22, 90), (-11, -5.5), (2.2, 6), 5, m), clouds(9, (-14, 22), (13, 18), (-8.6, -6.2), (1.4, 2.6), 6, m), clouds(6, (.5, 10), (16.6, 18), (.5, 9), (.5, 1.0), 8, m)
        Y.gulls(9, 1.5, 13, 3.5, .8, 4)
        for q, (x, yy, hh, c) in enumerate(((-24, 62, 9, '#5a3fa0'), (-15, 54, 6, '#3a5aa0'), (28, 70, 10, '#8a3a6a'))):
            P(lambda: L.spire('#8a8494', c, hh, 1.1, '#ffc860', q), (x, yy, -9), (0, 0, 0), 1.0)
        L.cam((0, -5.5, -3.4), (2.2, 20, 2.9), 27)
        return L.sky_img(w, h, '#1c1a60', '#6a4ab0', '#ffb098', ('#8a60c0', '#ffd0b8'), 23, .6, 2.2, 240, disc=(-.5, .62, .04, '#ffe0b8', 1.6), horizon=.8), dict(exposure=1.2, bloom=.65)
    J['trials/tower'] = L.scene(tower, (1280, 760), 22)
    return J
