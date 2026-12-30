"""Raids and clan wars: four things too big for one hero, what they leave behind, and the cups a clan wins from another."""
from .core import *
from . import gear as G
from . import goods as Q
from . import beasts as B
from .gear import tier, leather, wood, HALF
from .legends import collar, gold, dark, curl, shine, motes
from .arms import lit, glassy
from .beasts import P_, put, glow, body, loin, made, flames

R_ = random.Random


# ------------------------------------------------------------------ 1. Father Stook, who is forty feet of harvest
def straw(c='#d8a848', c2='#9a7430'):
    return mat(c, 0, .9, c2, 6, bump=[('grain', 10, 1.0), ('noise', 6, .4)], wear='#f8dc90', wear_r=.05, sheen=.3)


def sheaf(p, d, L=.6, r=.12, m=None, n=22, seed=0, tie=True):
    """a bundle of straw that starts at p and goes the way of d, coming apart at the end"""
    m = m or straw()
    rn = R_(seed)
    p, d = Vector(p), Vector(d).normalized()
    u = d.orthogonal().normalized()
    v = d.cross(u)
    for q in range(n):
        a, s = rn.uniform(0, TAU), math.sqrt(rn.random())
        o = (u * math.cos(a) + v * math.sin(a)) * r * s
        l = L * rn.uniform(.75, 1.12)
        tube([p + o, p + o * .9 + d * l * .5, p + o * 2.1 + d * l + Vector((rn.uniform(-.03, .03), 0, rn.uniform(-.03, .03)))], .013, m, 5)
    if tie:
        ring(r * 1.05, .022, leather('#6a4426'), 20, 6, loc=tuple(p + d * L * .3), rot=tuple(d.to_track_quat('Y', 'Z').to_euler()))


def bale(loc, rot, s=(.5, .36, .34), seed=0):
    m = straw('#d0a044', '#94702e')
    k = made(lambda: (box(s, m, .06), [box((.03, s[1] + .015, s[2] + .015), leather('#5a3a22'), .005, loc=(x * s[0], 0, 0)) for x in (-.24, .24)], [tube([(R_(seed + q).uniform(-.5, .5) * s[0], -s[1] / 2, R_(seed * 3 + q).uniform(-.5, .5) * s[2]), (R_(seed + q).uniform(-.6, .6) * s[0], -s[1] / 2 - .07, R_(seed * 5 + q).uniform(-.6, .6) * s[2])], .009, m, 5) for q in range(14)]))
    B.group(k, loc, rot)


def crow(loc, rot=0, s=.3, fly=False):
    def f():
        m = mat('#1c1c26', 0, .45, wear='#6a7090', sheen=.4)
        c = Clay((-.8, -1.2, -.6), (.8, 1.2, .8), 60, .1)
        c.ball((0, 0, 0), (.24, .5, .26)).ball((0, -.5, .24), .19).limb((0, .4, .02), (0, .9, -.04), .14, .05)
        c.mesh(m)
        cone(.08, .0, .34, mat('#3a3428', 0, .4), 8, loc=(0, -.66, .22), rot=(HALF + .2, 0, 0))
        for g in (-1, 1):
            ball(.035, mat('#ffb030', 0, .1, emit='#ff9010', emit_s=5), loc=(g * .12, -.62, .3))
            if fly:
                for q in range(7):
                    a = .5 - q * .22
                    plate(spline([(0, 0), (.1, .5), (0, 1.0), (-.1, .5)], 14, True), .02, m, .004, 1, loc=(g * (.16 + q * .06), -.1 + q * .08, .1 + q * .02), rot=(.3, g * (1.2 + a * .8), 0))
            else:
                plate(spline([(0, .1), (.16, -.2), (.08, -.7), (0, -.95), (-.12, -.4)], 16, True), .04, m, .01, 1, loc=(g * .24, .1, .2), rot=(HALF - .3, 0, g * .15))
    B.group(made(f), loc, (0, 0, rot), s)


def turnip(s=1.0, c='#e07818', c2='#8a3a10', face=True):
    """the lantern that does for a head"""
    c_ = Clay((-1, -1, -1), (1, 1, 1), 110, .06)
    c_.ball((0, 0, 0), (.78, .74, .66))
    for q in range(10):
        a = TAU * q / 10 + .31
        c_.limb((.82 * math.cos(a), .78 * math.sin(a), -.55), (.82 * math.cos(a), .78 * math.sin(a), .55), .07, .07, .09, True)
    c_.mesh(mat(c, 0, .45, c2, 3, bump=[('noise', 9, .35)], wear='#ffc070', coat=.4, sss=.25))
    tube(spline([(0, 0, .56), (.05, .02, .8), (.22, 0, .98), (.42, .02, .96)], 16), lambda t: .11 * (1 - .5 * t), mat('#6a7a34', 0, .8, '#3a4a1c', 5, bump=[('grain', 9, .8)]), 9)
    if face:
        g = mat('#ffd060', 0, .5, emit='#ff9a18', emit_s=9)
        for q in (-1, 1):
            plate([(-.2, -.02), (.18, .16), (.2, -.12), (0, -.17)] if q > 0 else [(.2, -.02), (0, -.17), (-.2, -.12), (-.18, .16)], .05, g, .01, 1, loc=(q * .3, -.7, .16), rot=(-.12, 0, q * .38))
        P = [(-.46, .12), (-.3, .0), (-.24, .09), (-.1, -.05), (0, .06), (.1, -.05), (.24, .09), (.3, .0), (.46, .12), (.3, -.2), (.16, -.12), (.06, -.27), (-.06, -.27), (-.16, -.12), (-.3, -.2)]
        plate(P, .06, g, .008, 1, loc=(0, -.715, -.2), rot=(.16, 0, 0))
        point((0, -1.1, 0), 26, '#ffa030', .2)


def stook():
    m = straw()
    A = body(mat('#c89a40', 0, .92, '#8a6a2c', 5, bump=[('grain', 8, 1.0), ('noise', 5, .5)], wear='#f8dc90', sheen=.3), 1.3, 1.45, .35, pose='raise', hands=False, hunch=.22)
    p = A['top']
    rn = R_(4)
    # sheaves over everything
    for i in (0, 1):
        s = -1 if i == 0 else 1
        sh, el, ha, ft = A['sh'][i], A['elbow'][i], A['hand'][i], A['foot'][i]
        for q in range(7):
            sheaf(sh + Vector((s * .02, 0, .02)), (s * (.4 + .5 * math.sin(q)), -.4 + .25 * q, .55 - .16 * q), .4, .1, m, 14, q + 10 * i)
        sheaf(el, (ha - el).normalized(), .55, .11, m, 24, 31 + i)
        for q in range(9):
            a = -1.1 + 2.2 * q / 8
            d = ((ha - el).normalized() + Vector((.55 * math.sin(a), -.25 * math.cos(a), .1 * a))).normalized()
            sheaf(ha - (ha - el) * .1, d, .3, .03, m, 6, 40 + q, False)
        for q in range(8):
            a = TAU * q / 8
            sheaf(ft + Vector((0, .1, .32)), (.55 * math.cos(a), .55 * math.sin(a), -1), .34, .09, m, 12, 60 + q)
    for q in range(22):
        a = TAU * q / 22
        sheaf(p + Vector((.2 * math.cos(a), .2 * math.sin(a), -.04)), (math.cos(a), math.sin(a), -.75), .38, .05, m, 7, 90 + q, False)
    for q in range(16):
        a = TAU * q / 16
        sheaf(Vector((.36 * math.cos(a), .27 * math.sin(a), .98)), (.45 * math.cos(a), .45 * math.sin(a), -1), .42, .08, m, 11, 130 + q, False)
    ring(.42, .045, leather('#5a3a22'), 40, 8, loc=(0, 0, .99), scale=(1, .8, 1))
    # the head, and what it is wearing
    put(turnip, tuple(p + Vector((0, -.12, .28))), (.12, 0, .06), .41)
    for q in range(26):
        a = TAU * q / 26
        sheaf(p + Vector((.1 * math.cos(a), -.05 + .1 * math.sin(a), .58)), (math.cos(a), math.sin(a), .42 + .3 * (q % 3)), .36 + .1 * (q % 2), .02, m, 3, 200 + q, False)
        if q % 3 == 0:
            Q_ = p + Vector((.36 * math.cos(a), -.05 + .36 * math.sin(a), .66))
            ball(.05, mat(('#c02838', '#e8d8c0', '#4a62b0')[q % 9 // 3], 0, .5, coat=.4), loc=tuple(Q_))
    bale((-.52, .28, 1.78), (.1, .3, .5), (.5, .36, .34), 1)
    bale((.56, .3, 1.7), (-.1, -.35, -.4), (.46, .34, .32), 2)
    # a hay fork as tall as a house
    w = wood('oak')
    h = A['hand'][1]
    def fork():
        tube([(0, 0, -1.7), (0, 0, 1.0)], .05, w, 10)
        i_ = tier('iron')['m']
        ring(.07, .03, i_, 18, 8, loc=(0, 0, 1.0), rot=(HALF, 0, 0))
        for x in (-.26, 0, .26):
            tube(spline([(0, 0, 1.0), (x * 1.1, -.02, 1.1), (x, -.06, 1.45), (x * .92, -.03, 1.95)], 16), lambda t: .034 * (1 - .8 * t), i_, 8)
    put(fork, tuple(h + Vector((.02, -.06, 0))), (.12, .2, 0), .8)
    crow((-.62, .1, 2.07), 2.6, .22), crow((1.28, .12, 2.28), -.7, .3, True), crow((-1.2, .2, 2.5), .8, .26, True)
    # somebody's house, somebody's hedge, and a field with a path through it that was not there before
    from .places import cottage, pine
    for x, y, a, z in ((-.92, -.3, .5, .3), (.98, -.1, -.6, .26)):
        B.group(made(cottage, seed=int(x * 9) + 9), (x, y, 0), (0, 0, a), z)
    for q, (x, y) in enumerate(((-1.25, -.05), (-.62, -.62), (.72, -.56), (1.3, -.3), (-.4, .5), (.5, .55), (.95, .5))):
        B.group(made(pine, '#5f7a34', '#36501f', 3.0, None, q), (x, y, 0), (0, 0, q), .12)


# ------------------------------------------------------------------ 2. the Appetite, a ship that went down and got up hungry
def appetite():
    pl = mat('#4a3426', 0, .75, '#241a16', 2.2, bump=[('plates', 3.2, .7), ('grain', 12, .5)], wear='#9a7a58', coat=.25)
    band = mat('#7a5a2c', .8, .45, '#3a5a4c', 4, wear='#e8c070')
    gum = mat('#8a2434', 0, .35, '#4a0c18', 4, coat=.8, sss=.3, bump=[('noise', 8, .4)])
    bone = mat('#e8dcc0', 0, .4, '#b09868', 5, wear='#fffaf0', coat=.3)
    weed = mat('#3f6a3a', 0, .6, '#1f3a24', 5, coat=.4)
    # a hull, open along the front like a mouth: the upper half sits on hinges of its own making
    def shell(z0, z1, up):
        rows, n = [], 26
        for j in range(9):
            t = j / 8
            row = []
            for i in range(n + 1):
                a = math.pi * i / n
                bow = max(0, math.sin(a))
                L, W = 1.75, .92
                k = (.66 + .34 * t) if not up else (1 - .10 * t)
                x = math.cos(a) * W * k
                y = 1.35 - bow ** .8 * L * (.82 + .3 * t if not up else 1.12 - .16 * t)
                z = z0 + (z1 - z0) * t + (.34 * bow ** 3 * t if not up else .2 * bow ** 3)
                row.append((x, y, z))
            rows.append(row)
        V = [p for r in rows for p in r]
        F = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(8) for i in range(n)]
        o = obj(V, F, pl, 50)
        s = o.modifiers.new('s', 'SOLIDIFY')
        s.thickness = .09
        for j in (0, 4, 8):
            tube([Vector(p) * 1.004 for p in rows[j]], .045 if j != 4 else .03, band if j != 4 else pl, 8)
        return rows
    lo = shell(.12, .92, False)
    up = shell(1.34, 1.86, True)
    # a throat
    c = Clay((-1.0, -1.0, .1), (1.0, 1.5, 1.8), 90, .1)
    c.ball((0, .55, 1.02), (.8, .95, .62)).ball((0, -.25, 1.08), (.62, .8, .38), .1, True)
    c.mesh(gum)
    k = Clay((-.6, -1.3, .5), (.6, .8, 1.3), 80, .08)
    k.path([(0, .5, .9), (0, 0, .92), (0, -.45, .84), (.06, -.85, .72)], [.26, .25, .22, .13], .08)
    k.mesh(mat('#b83a4a', 0, .3, '#7a1828', 4, coat=1, sss=.35, bump=[('noise', 14, .4)]))
    lamp = mat('#ffd070', 0, .3, emit='#ff9a20', emit_s=7)
    ball(.12, lamp, loc=(0, .32, 1.36))
    point((0, -.1, 1.25), 34, '#ff8030', .2)
    # ribs and spars for teeth
    def teeth(row, up_, n=13):
        P = [Vector(p) for p in row]
        for q in range(n):
            t = .1 + .8 * q / (n - 1)
            p = P[int(t * (len(P) - 1))]
            inn = Vector((-p.x * .06, .06, 0))
            l = (.32 + .12 * (q % 2) + .1 * (1 - abs(2 * t - 1))) * (-1 if up_ else 1)
            tube(spline([p + inn, p + inn + Vector((0, -.05, l * .55)), p + inn * 1.6 + Vector((0, -.02, l))], 9), lambda s: .062 * (1 - .92 * s), bone, 8)
    teeth(lo[8], False), teeth(up[0], True, 15)
    # eyes: two stern lanterns that moved
    for s in (-1, 1):
        a = Vector((s * .52, -.42, 2.02))
        tube(spline([(s * .5, 0, 1.86), (s * .56, -.2, 2.02), tuple(a + Vector((0, .1, .16)))], 10), .035, band, 8)
        put(lambda: (lathe([(0, .0), (.13, .0), (.15, .04), (.11, .07), (0, .07)], band, 8), lathe([(0, 0), (.1, 0), (.125, .16), (.1, .32), (0, .32)], mat('#ffe090', 0, .1, emit='#ffb030', emit_s=10), 8, loc=(0, 0, .07)), [tube([(.125 * math.cos(q * TAU / 6), .125 * math.sin(q * TAU / 6), .05), (.11 * math.cos(q * TAU / 6), .11 * math.sin(q * TAU / 6), .4)], .014, band, 5) for q in range(6)], lathe([(0, 0), (.16, 0), (.1, .1), (.03, .16), (0, .17)], band, 8, loc=(0, 0, .39))), tuple(a + Vector((0, 0, -.24))), (0, s * .1, 0), 1.0)
        tube([(s * .3, -.62, 2.24), (s * .72, -.5, 2.42)], .05, pl, 8)
    # deck, masts and what is left of the sails
    deck = [Vector(p) + Vector((0, 0, -.02)) for p in up[8]]
    obj([tuple(p) for p in deck], [tuple(range(len(deck)))], mat('#6a4c34', 0, .8, '#3a281c', 3, bump=[('plates', 5, .6)], wear='#a88a64'), 30)
    def mast(x, y, h, lean, sail, seed):
        rn = R_(seed)
        top = Vector((x + lean * h, y, 1.85 + h))
        tube([(x, y, 1.7), tuple(top)], lambda t: .06 * (1 - .5 * t), pl, 10)
        for zz, w in ((.86, .72), (.46, .9)):
            c0 = Vector((x + lean * h * zz, y - .05, 1.85 + h * zz))
            tube([tuple(c0 + Vector((-w * sail, 0, .03))), tuple(c0 + Vector((w * sail, 0, -.03)))], .032, pl, 8)
            nx, nz = 14, 9
            V, F = [], []
            H_ = h * .36
            for j in range(nz + 1):
                for i in range(nx + 1):
                    u, v = i / nx * 2 - 1, j / nz
                    cut = .3 * rn.random() * (v > .82) + .12 * math.sin(i * 2.3 + seed) * v
                    V.append((c0.x + u * w * sail * (.94 - .06 * v), c0.y - .3 * math.sin(math.pi * min(1, v * .9 + .1)) * (1 - u * u * .7), c0.z - H_ * v * (1 - cut * .6)))
            for j in range(nz):
                for i in range(nx):
                    if rn.random() > .1 * (v > .3) + (.1 if j > 3 else 0):
                        a = j * (nx + 1) + i
                        F.append((a, a + 1, a + nx + 2, a + nx + 1))
            obj(V, F, mat('#8a9484', 0, .9, '#4a5a50', 2.4, bump=[('weave', 40, .3)], wear='#c8d0b8', sss=.2), 60)
        return top
    t1 = mast(0, .1, 1.5, .02, .82, 3)
    mast(.05, .95, 1.15, .06, .6, 8)
    plate(spline([(0, 0), (.2, .07), (.42, -.04), (.62, .06), (.6, -.2), (.4, -.28), (.2, -.17), (0, -.24)], 30, True), .012, mat('#2c2430', 0, .9, wear='#5a5068'), .002, 1, loc=tuple(t1 + Vector((.02, 0, .02))))
    tube([(0, -.55, 1.9), (0, -1.45, 2.3)], lambda t: .07 * (1 - .5 * t), pl, 10)
    for s in (-1, 1):
        tube([tuple(t1), (s * .8, .1, 1.86)], .009, leather('#5a4a34'), 5), tube([tuple(t1), (s * .7, .8, 1.86)], .009, leather('#5a4a34'), 5)
    tube([tuple(t1), (0, -1.4, 2.28)], .009, leather('#5a4a34'), 5)
    # two anchors on chains, held like fists
    ir = mat('#5a6468', .8, .5, '#7a4a30', 4, wear='#c0ccd0', bump=[('noise', 9, .5)])
    def anchor():
        tube([(0, 0, .5), (0, 0, -.5)], .07, ir, 10)
        ring(.13, .04, ir, 24, 8, loc=(0, 0, .62), rot=(HALF, 0, 0))
        tube([(-.32, 0, .34), (.32, 0, .34)], .045, ir, 8)
        tube(spline([(-.5, 0, -.1), (-.36, 0, -.42), (0, 0, -.58), (.36, 0, -.42), (.5, 0, -.1)], 24), lambda t: .05 + .04 * math.sin(math.pi * t), ir, 10)
        for s in (-1, 1):
            plate([(-.13, 0), (.13, 0), (0, .24)], .06, ir, .01, 1, loc=(s * .5, 0, -.14), rot=(0, s * .35, 0))
    for s, (x, y, z), r in ((-1, (-1.42, -.55, .95), .5), (1, (1.38, -.8, 1.5), -.7)):
        put(anchor, (x, y, z), (0, r, s * .3), .8)
        P = spline([(s * .86, .35, 1.2), (s * 1.3, .1, 1.3 + (.4 if s > 0 else .1)), (x + .52 * math.sin(r) * .95, y, z + .56 * math.cos(r))], 14)
        for q, p in enumerate(P[:-1]):
            ring(.06, .02, ir, 14, 6, loc=tuple(p), rot=(HALF * (q % 2), .6, .4), scale=(1, 1.4, 1))
    # barnacles, weed and water running off
    rn = R_(9)
    for q in range(46):
        r_ = lo[rn.randint(0, 6)]
        p = Vector(r_[rn.randint(3, 23)])
        d = Vector((p.x, p.y - 1.3, 0)).normalized()
        cone(.045, .022, .05, mat('#c8c0a8', 0, .8, '#8a8470', 6), 8, loc=tuple(p + d * .05), rot=tuple(d.to_track_quat('Z', 'Y').to_euler()))
    for q in range(20):
        r_ = (lo[8], up[0], up[8])[q % 3]
        p = Vector(r_[rn.randint(2, 24)])
        d = Vector((p.x, p.y - 1.3, 0)).normalized() * .07
        l = rn.uniform(.25, .6)
        tube(spline([p + d, p + d * 1.4 + Vector((.03, 0, -l * .5)), p + d + Vector((-.03, 0, -l))], 9), lambda t: .03 * (1 - .8 * t), weed, 6, flat=.4)


# ------------------------------------------------------------------ 3. the moth that ate Tuesday
def moth():
    fur = mat('#8a7a9a', 0, .95, '#5a4a6e', 3)
    c = Clay((-.7, -.9, -.2), (.7, .9, 2.2), 120, .12)
    c.ball((0, -.05, 1.2), (.34, .32, .38)).ball((0, -.2, 1.66), (.24, .22, .22)).path([(0, .05, 1.0), (0, .16, .66), (0, .12, .3), (0, 0, .02)], [.3, .29, .22, .07], .12)
    b = c.mesh(fur)
    B.hair(b, '#cbbfe0', .11, 15000, 2, (0, -.02, -.08), '#6a5a86', .012, .8)
    for q in range(26):  # a ruff
        a = TAU * q / 26
        k = Clay((-.2, -.2, -.1), (.2, .2, .5), 26, .05)
        k.limb((0, 0, 0), (0, 0, .28), .07, .03)
        k.mesh(mat('#e8dcf4', 0, .95, '#b8a8d0', 4, sheen=.6), loc=(.2 * math.cos(a), -.13 + .2 * math.sin(a), 1.47), rot=(-1.25 * math.sin(a), 1.25 * math.cos(a), 0))
    gd = mat('#d8b058', 1, .28, wear='#fff0b0')
    for s in (-1, 1):
        ball(.135, mat('#1a1428', 0, .08, coat=1, emit='#5a3ad0', emit_s=.5), loc=(s * .155, -.34, 1.7), scale=(.8, .75, 1))
        ball(.03, mat('#fff', 0, .3, emit='#e0d0ff', emit_s=5), loc=(s * .17, -.44, 1.75))
        P = spline([(s * .08, -.3, 1.86), (s * .22, -.42, 2.12), (s * .5, -.46, 2.3), (s * .78, -.4, 2.28)], 22)
        tube(P, .014, gd, 6)
        for q in range(3, 21):  # feathered feelers
            l = .17 * math.sin(math.pi * q / 22)
            for g in (-1, 1):
                p = P[q]
                tube([p, p + Vector((s * .05, 0, g * l))], .007, mat('#e8dcf4', 0, .8, sheen=.4), 4)
        for j, (z, r) in enumerate(((1.16, .6), (1.0, .55), (.86, .5))):
            tube(spline([(s * .2, -.26, z), (s * (.42 + .06 * j), -.52, z + .1), (s * (.5 + .05 * j), -.6, z - .22), (s * (.42 + .04 * j), -.7, z - .4)], 14), lambda t: .035 * (1 - .6 * t), mat('#4a3a5e', 0, .6, wear='#a898c8'), 7)
    # wings like the windows of a clock tower: panes between gold leads, with a dial on each
    def dial(r, hh, mm, day):
        lathe([(0, 0), (r, 0), (r, .03), (0, .03)], mat('#fff4d8', 0, .5, emit='#ffe8b0', emit_s=1.5), 40, rot=(HALF, 0, 0))
        ring(r, .035, gd, 40, 8, rot=(0, 0, 0))
        for q in range(12):
            a = TAU * q / 12
            if day and q in (1, 2, 3):
                continue
            box((.024, .03, r * .2), gd, .004, loc=(r * .8 * math.sin(a), -.045, r * .8 * math.cos(a)), rot=(0, a, 0))
        for a, l, w in ((hh, .5, .035), (mm, .75, .024)):
            tube([(0, -.06, 0), (r * l * math.sin(a), -.06, r * l * math.cos(a))], w, dark(), 6)
        ball(.045, gd, loc=(0, -.07, 0))
    def wing_(s, front):
        O = [(.08, .0), (.5, .62), (1.15, 1.08), (1.72, 1.1), (1.86, .86), (1.62, .42), (1.4, -.02), (.9, -.2), (.4, -.18)] if front else [(.08, .02), (.5, .1), (1.02, -.06), (1.3, -.42), (1.16, -.86), (.94, -.98), (.86, -1.34), (.68, -1.02), (.36, -.78), (.14, -.4)]
        E = spline([(x * s, z) for x, z in O], 72, True)
        cs = ('#5a3ac8', '#2a58c8', '#a038b8', '#e08a30', '#2a9ab0') if front else ('#a038b8', '#e08a30', '#5a3ac8', '#d84a70', '#2a58c8')
        plate(E, .015, mat(cs[0], 0, .12, cs[1], 1.5, coat=.8, trans=.25, emit=cs[0], emit_s=.55), .004, 1, dome=.03)
        L = [E[i] for i in range(0, 72, 6)]
        hub = (s * (.95 if front else .72), (.52 if front else -.5))
        n = len(L)
        for i in range(n):  # panes
            a, b_ = L[i], L[(i + 1) % n]
            f = lambda p, t: (hub[0] + (p[0] - hub[0]) * t, hub[1] + (p[1] - hub[1]) * t)
            for j, (t0, t1) in enumerate(((.46, .7), (.73, .93))):
                q0, q1, q2, q3 = f(a, t0), f(a, t1), f(b_, t1), f(b_, t0)
                mx, mz = sum(q[0] for q in (q0, q1, q2, q3)) / 4, sum(q[1] for q in (q0, q1, q2, q3)) / 4
                sh = lambda q: (mx + (q[0] - mx) * .86, mz + (q[1] - mz) * .86)
                pts = [sh(q) for q in (q0, q1, q2, q3)]
                if s < 0:
                    pts = pts[::-1]
                cc = cs[(i * 2 + j * 3) % 5]
                plate(pts, .03, mat(cc, 0, .1, coat=1, trans=.3, emit=cc, emit_s=1.7), .004, 1, loc=(0, -.01, 0))
            tube([(a[0], -.03, a[1]), (hub[0] + (a[0] - hub[0]) * .4, -.03, hub[1] + (a[1] - hub[1]) * .4)], .013, gd, 5)
        tube([(x, -.02, z) for x, z in E] + [(E[0][0], -.02, E[0][1])], .034, gd, 8)
        for t in (.44, .715):
            tube([(hub[0] + (x - hub[0]) * t, -.03, hub[1] + (z - hub[1]) * t) for x, z in E + E[:1]], .013, gd, 5)
        put(lambda: dial(.27 if front else .2, 1.1 + s, -.5 * s, not front), (hub[0], -.06, hub[1]), (0, 0, 0), 1.0)
    for s in (-1, 1):
        put(lambda s=s: wing_(s, False), (s * .1, .16, 1.12), (0, 0, -s * .3), 1.02)
        put(lambda s=s: wing_(s, True), (s * .12, .1, 1.3), (-.04, 0, -s * .22), 1.0)
    # crumbs of the day it ate
    rn = R_(5)
    for q in range(18):
        x, z = rn.uniform(-1.3, 1.3), rn.uniform(-.2, .75)
        if abs(x) > .3:
            box((.07, .012, .09), mat('#f8ecd0', 0, .8, emit='#ffe8b0', emit_s=.5), .003, loc=(x, -.5 + rn.uniform(-.2, .2), z), rot=(rn.uniform(-.6, .6), rn.uniform(-.8, .8), rn.uniform(-.6, .6)))


# ------------------------------------------------------------------ 4. the Unfinished King
def unfinished():
    rough_ = mat('#a8a094', 0, .95, '#6e675e', 1.4, bump=[('cells', 5, .9), ('noise', 9, 1.0)], wear='#e0d8c8')
    fine = mat('#ece6dc', 0, .28, '#c8beb0', 2.0, bump=[('noise', 3, .12)], coat=.5, wear='#ffffff', sss=.1, cracks=(2.6, '#ffc050', 2.2, .035))
    clean = mat('#ece6dc', 0, .28, '#c8beb0', 2.0, bump=[('noise', 3, .12)], coat=.5, wear='#ffffff', sss=.1)
    gd = mat('#e0b048', 1, .25, wear='#fff4c0')
    # the block that he is still standing in
    c = Clay((-1.5, -1.1, -.05), (1.5, 1.1, 1.5), 120, .06)
    c.box((0, .1, .4), (1.12, .72, .62), .04).box((-.62, .3, .95), (.42, .4, .5), .04, .05, rot=(0, .06, .2)).box((.5, .35, .85), (.4, .34, .34), .04, .05, rot=(0, -.1, -.2))
    c.rough(.05, 4, 2)
    c.mesh(rough_, 25)
    # chest and shoulders, the good side polished and the other hardly begun
    d = Clay((-1.6, -.95, .6), (1.6, .9, 2.7), 150, .12)
    d.ball((0, .06, 1.55), (.62, .42, .56)).ball((0, .02, 1.1), (.5, .4, .5)).limb((-.5, .04, 1.92), (.5, .04, 1.92), .2, .2).limb((0, .02, 1.98), (0, -.02, 2.2), .19, .17)
    for s in (-1, 1):
        d.ball((s * .24, -.3, 1.72), (.25, .14, .18), .08).ball((s * .74, .04, 1.86), (.26, .25, .27), .1)
    d.limb((.8, .04, 1.8), (1.12, -.16, 1.34), .2, .16).limb((1.12, -.16, 1.34), (.98, -.62, 1.52), .16, .115)
    d.limb((-.8, .04, 1.8), (-1.12, -.1, 1.3), .22, .19).box((-1.16, -.2, 1.1), (.24, .24, .3), .03, .04, rot=(.2, .1, .1))
    e = Clay((-1.6, -.95, .6), (1.6, .9, 2.7), 150, .12)
    e.d = d.d.copy()
    d.cut((-1, 0, .12), .2)
    d.mesh(fine)
    e.cut((1, 0, -.12), -.2)
    e.rough(.035, 5, 3)
    e.mesh(rough_, 25)
    # the head: half a kingly face, and nothing yet where the rest should be
    def head():
        h = Clay((-.55, -.62, -.6), (.55, .55, .65), 130, .05)
        h.ball((0, .02, .1), (.33, .36, .38)).ball((0, -.1, -.16), (.23, .26, .24))
        h.limb((0, -.36, .17), (0, -.5, -.05), .045, .07, .04).ball((.055, -.42, -.07), .04, .03)  # nose
        h.limb((.03, -.38, .23), (.27, -.27, .22), .055, .045, .03).ball((.18, -.27, -.05), (.1, .08, .08), .04)  # brow and cheek
        h.ball((.15, -.37, .11), (.085, .075, .055), .03, True).ball((.15, -.31, .1), .055, .01)
        h.limb((-.02, -.37, -.19), (.11, -.33, -.18), .032, .022, .02).limb((-.02, -.385, -.215), (.12, -.34, -.2), .01, .01, .01, True)
        k = Clay((-.55, -.62, -.6), (.55, .55, .65), 130, .05)
        k.ball((0, .02, .1), (.36, .39, .41)).ball((0, -.12, -.16), (.28, .3, .28)).box((-.16, -.34, .02), (.2, .12, .3), .02, .03).box((-.24, -.1, -.28), (.16, .26, .16), .02, .04)
        k.ball((-.17, -.48, .1), (.075, .07, .06), .02, True)
        h.cut((-1, 0, 0), .0), k.cut((1, 0, 0), .0)
        k.rough(.03, 7, 5)
        h.mesh(clean), k.mesh(rough_, 25)
        glow_ = mat('#ffe090', 0, .2, emit='#ffb030', emit_s=7)
        ball(.03, glow_, loc=(.155, -.365, .1)), ball(.045, glow_, loc=(-.17, -.43, .1), scale=(1, .6, 1))
        for q in range(9):  # curls, on the finished side only
            a = -.95 + q * .3
            x, y = .36 * math.cos(a), .02 + .39 * math.sin(a)
            tube(spline([(x * .8, y * .8, .36), (x * 1.08, y * 1.08, .16), (x * 1.0, y * 1.02, -.08), (x * 1.18, y * 1.16, -.3), (x * 1.02, y * 1.05, -.46)], 18), lambda t: .075 * (1 - .45 * t), clean, 9)
        for q in range(6):  # and half a beard
            x = .03 + .05 * q
            tube(spline([(x * 1.05, -.33 + x * .35, -.2), (x * 1.2, -.44 + x * .4, -.36), (x * .85, -.42 + x * .3, -.52), (x * .9 + .03, -.36 + x * .2, -.7 + x * .8)], 16), lambda t: .06 * (1 - .65 * t), clean, 9)
        tube(spline([(.01, -.45, -.12), (.12, -.43, -.17), (.24, -.33, -.15), (.3, -.28, -.08)], 14), lambda t: .038 * (1 - .7 * t), clean, 8)
        ring(.385, .045, gd, 48, 8, loc=(0, .02, .3), scale=(1, 1.05, 1)) if False else None
        tube([(.375 * math.cos(a), .02 + .41 * math.sin(a), .33) for a in [-HALF + .02 + math.pi * i / 24 for i in range(25)]], .05, gd, 8)
        for q in range(5):
            a = -HALF + .22 + q * .66
            put(lambda: (plate([(-.11, 0), (.11, 0), (.14, .22), (.05, .2), (0, .42), (-.05, .2), (-.14, .22)], .045, gd, .01, 1), gem(.055, .05, mat('#40a0ff', 0, .05, trans=.4, coat=1, emit='#3080ff', emit_s=1.2), 8, loc=(0, -.03, .07), rot=(HALF, 0, 0))), (.39 * math.cos(a), .02 + .42 * math.sin(a), .34), (.12, 0, a + HALF), 1.0)
    put(head, (0, -.06, 2.52), (.06, 0, .12), 1.28)
    # the good hand, holding a face that is not his
    H = Vector((.98, -.62, 1.56))
    for q in range(4):
        tube(spline([H + Vector((-.09 + .06 * q, -.02, .04)), H + Vector((-.11 + .075 * q, -.15, .12)), H + Vector((-.1 + .07 * q, -.17, .26))], 10), lambda t: .038 * (1 - .3 * t), fine, 8)
    tube(spline([H + Vector((-.1, .02, .04)), H + Vector((-.2, -.05, .14)), H + Vector((-.16, -.12, .24))], 10), .038, fine, 8)
    ball(.12, fine, loc=tuple(H), scale=(1, 1, .8))
    def mask_():
        m = Clay((-.4, -.3, -.5), (.4, .3, .5), 80, .05)
        m.ball((0, 0, .02), (.27, .17, .36)).ball((0, .09, .02), (.24, .16, .33), .01, True)
        m.limb((0, -.15, .08), (0, -.21, -.06), .03, .045, .04)
        for s in (-1, 1):
            m.ball((s * .1, -.13, .09), (.06, .09, .03), .02, True)
        m.limb((-.09, -.16, -.17), (.09, -.16, -.17), .016, .016, .02, True)
        m.mesh(mat('#f4ece0', 0, .3, '#d0c4b4', 3, coat=.6, emit='#ffd890', emit_s=.18))
    put(mask_, tuple(H + Vector((-.02, -.24, .42))), (-.1, 0, -.35), .86)
    # masks that did not suit him, and chisels left where they fell
    for x, y, z, a, r in ((-.7, -.82, .1, -.4, .8), (.12, -.95, .1, .2, 1.1), (.78, -.8, .12, .6, .9), (-1.24, -.5, .1, -.8, 1.0)):
        put(mask_, (x, y, z), (-1.05 * r, 0, a), .62)
    for x, z, a in ((-.42, 1.5, .5), (-.7, 1.9, .9), (-.3, 2.3, .3)):
        put(lambda: (tube([(0, 0, 0), (0, 0, .26)], .03, tier('iron')['m'], 8), tube([(0, 0, .26), (0, 0, .46)], .045, wood('oak'), 10), ring(.045, .014, gd, 16, 6, loc=(0, 0, .27), rot=(HALF, 0, 0))), (x, -.36, z), (1.2, a, 0), .85)
    rn = R_(3)
    for q in range(16):  # chips that have not come down
        a = rn.uniform(0, TAU)
        rock(rn.uniform(.03, .09), rough_ if q % 3 else fine, q, 2, loc=((1.15 + rn.uniform(0, .4)) * math.cos(a), .3 * math.sin(a), rn.uniform(.8, 2.7)))


def bosses():
    return {'stook': P_(stook, .22, .02), 'appetite': P_(appetite, .42, .08), 'tuesday': P_(moth, .1, .02), 'unfinished': P_(unfinished, -.12, .03)}


# ------------------------------------------------------------------ what they leave behind
def cloth(c, trim='#c8a048', wear=None, **kw):
    return dict(m=mat(c, 0, .75, bump=[('weave', 40, .18), ('noise', 3, .35, (3, 3, .5))], sheen=.4, dirt=.7, wear=wear, **kw), t=mat(trim, 1, .28, wear='#fff4d0'), l=leather(), g=mat('#ffd060', 0, .1, emit='#ffb030', emit_s=1.4), glow='#ffc860')


def poppy(loc, s=.12, c='#d03028'):
    B.group(made(lambda: ([ball(.6, mat(c, 0, .6, coat=.3, sheen=.3), 14, 10, loc=(.42 * math.cos(q * TAU / 5), 0, .42 * math.sin(q * TAU / 5)), scale=(1, .35, 1)) for q in range(5)], ball(.3, mat('#241c1c', 0, .7), loc=(0, -.24, 0)))), loc, (0, 0, 0), s)


def straw_hat():
    m = mat('#d8a848', 0, .9, '#a07c34', 5, bump=[('weave', 22, .9)], wear='#f8e0a0', sheen=.3)
    lathe(spline([(0, .62), (.3, .6), (.46, .42), (.52, .06), (.8, .0), (1.12, -.1), (1.3, -.02)], 44), m, 80, smooth=80, caps=False)
    lathe(spline([(1.3, -.02), (1.14, -.16), (.5, -.06)], 20), m, 80, smooth=80, caps=False)
    lathe([(.5, .05), (.545, .06), (.52, .26), (.48, .27)], mat('#7a2c22', 0, .7, bump=[('weave', 40, .3)]), 60, caps=False)
    r = R_(3)
    for q in range(38):
        a = r.uniform(0, TAU)
        tube([(1.2 * math.cos(a), 1.2 * math.sin(a), -.06), (r.uniform(1.4, 1.62) * math.cos(a + .05), r.uniform(1.4, 1.62) * math.sin(a + .05), r.uniform(-.16, .08))], .012, m, 5)
    for x, z, s, c in ((-.3, .2, .16, '#d03028'), (.02, .16, .2, '#d03028'), (.32, .22, .14, '#f0e0c0')):
        poppy((x, -.52 + .1 * abs(x), z), s, c)
    for x in (-.5, .5, -.62):
        sheaf((x, -.36, .16), (x, -.5, 1.2), .5, .03, straw(), 5, int(x * 9) + 9, False)
    crow((.18, .02, .66), .6, .34)


def hayfork():
    w, i_ = wood('oak'), tier('steel')['m']
    tube(spline([(0, 0, -1.5), (.03, 0, -.5), (0, 0, .5)], 24), .055, w, 12)
    for z in (-.35, -.2, -.05):
        ring(.062, .016, leather('#7a4a28'), 18, 6, loc=(.02, 0, z), rot=(HALF, 0, 0))
    lathe([(0, .3), (.09, .3), (.075, .62), (0, .66)], i_, 20)
    for x in (-.34, 0, .34):
        tube(spline([(0, 0, .56), (x * 1.15, 0, .72), (x, 0, 1.1), (x * .9, -.03, 1.62)], 22), lambda t: .046 * (1 - .82 * t), i_, 10)
    sheaf((0, 0, .5), (0, 0, -1), .36, .1, straw(), 20, 2)
    poppy((.1, -.12, .42), .11), poppy((-.09, -.13, .3), .09, '#f0e0c0')


def crowscarer():
    G.bow('willow', True, tier('bronze'), 2)
    for s in (-1, 1):
        sheaf((-.1, 0, s * 1.38), (-.35, 0, s * .8), .42, .05, straw(), 14, 4 + s)
        for q, c in enumerate(('#c84a34', '#e8c050', '#3f7a9a')):
            tube(spline([(.42 - q * .05, -.02, s * (.62 + q * .13)), (.62, -.05, s * (.66 + q * .13)), (.72 + .06 * q, -.02, s * (.6 + q * .15) - .16), (.8, 0, s * (.6 + q * .15) - .3)], 14), lambda t: .035, mat(c, 0, .8, sheen=.4), 6, flat=.25)
    crow((-.12, -.02, 1.56), 1.2, .3)


def lantern_stick():
    tube(spline([(0, 0, -1.5), (.05, 0, -.7), (-.04, 0, .1), (.02, 0, .7), (.28, 0, 1.12), (.62, 0, 1.0), (.66, 0, .86)], 40), lambda t: .06 - .018 * t, wood('willow'), 12)
    for q in range(3):
        ring(.03, .01, dark(), 12, 6, loc=(.66, 0, .8 - .07 * q), rot=(HALF * (q % 2), 0, 0))
    put(turnip, (.66, 0, .28), (0, 0, .1), .46)
    sheaf((.02, 0, .62), (-.5, 0, .5), .4, .04, straw(), 10, 6)
    for z in (-.3, .2):
        ring(.062, .018, leather('#7a4a28'), 18, 6, loc=(0, 0, z), rot=(HALF, 0, 0))


def barnacles(pts, s=.07):
    for q, p in enumerate(pts):
        cone(s * 1.1, s * .5, s * 1.1, mat('#d8d0b8', 0, .8, '#8a8470', 6), 9, loc=p, rot=(HALF, 0, q))
        ball(s * .4, dark(), 8, 6, loc=(p[0], p[1] - s * .55, p[2]))


def figurehead():
    G.helm('tide', 7)
    g = gold()
    def lady():
        k = Clay((-.4, -.6, -.6), (.4, .5, .6), 80, .06)
        k.ball((0, 0, .22), (.13, .15, .17)).limb((0, .02, .1), (0, .04, -.05), .06, .07).ball((0, .02, -.2), (.17, .13, .18)).limb((0, .06, -.3), (0, .22, -.55), .13, .05)
        for s in (-1, 1):
            k.path([(s * .15, .02, -.1), (s * .3, .2, .0), (s * .34, .42, .16)], [.07, .06, .03])
            k.path([(s * .08, .08, .32), (s * .2, .24, .24), (s * .2, .4, .1)], [.07, .07, .03])
        k.mesh(mat('#e8c878', .6, .35, '#b08840', 3, wear='#fff4c8'))
    put(lady, (0, -.86, .62), (-.12, 0, 0), 1.25)
    barnacles([(-.6, -.45, -.4), (-.68, -.36, -.28), (.62, -.45, -.5), (.5, -.6, -.62), (-.45, -.62, -.6)], .07)


def barnacle_coat():
    G.tunic(cloth('#1f3a5c', '#c8a048', '#7a9ac0'), 3)
    barnacles([(-.62, -.5, .32), (-.7, -.44, .2), (-.55, -.56, .2), (.3, -.56, -.5), (.2, -.58, -.6)], .06)
    w = mat('#3f7a4a', 0, .5, coat=.5)
    for x, z in ((.5, .5), (.4, .52), (-.75, .44)):
        tube(spline([(x, -.5, z), (x + .05, -.62, z - .3), (x - .04, -.62, z - .6)], 14), lambda t: .045 * (1 - .8 * t), w, 7, flat=.4)
    for z in (.3, .05, -.2):
        for s in (-1, 1):
            lathe([(0, .03), (.055, .02), (.06, 0), (0, 0)], gold(), 16, 'Y', loc=(s * .16, -.6, z))


def sea_legs():
    G.chaps(cloth('#2a6a6a', '#c8a048', '#a0e0d8'), 2)
    s = mat('#c84a5a', 0, .35, '#8a2034', 5, coat=.7)
    for q in range(5):
        a = HALF + q * TAU / 5
        plate(spline([(.05 * math.cos(a - 1), .05 * math.sin(a - 1)), (.17 * math.cos(a), .17 * math.sin(a)), (.05 * math.cos(a + 1), .05 * math.sin(a + 1))], 10), .05, s, .015, 1, loc=(.36, -.5, .12))
    barnacles([(-.42, -.42, -.55), (-.34, -.46, -.66), (-.5, -.38, -.68)], .055)


def kedge():
    ir = mat('#5a6468', .85, .42, '#3a5a5a', 4, wear='#d0e0e0', bump=[('noise', 9, .5)])
    tube([(0, 0, -1.45), (0, 0, 1.2)], .065, ir, 12)
    tube([(-.3, 0, .28), (.3, 0, .28)], .05, wood('oak'), 10)
    tube(spline([(-.78, 0, .55), (-.62, 0, .98), (0, 0, 1.24), (.62, 0, .98), (.78, 0, .55)], 36), lambda t: .07 + .06 * math.sin(math.pi * t), ir, 12)
    for s in (-1, 1):
        plate([(-.2, 0), (.2, 0), (0, -.36)], .09, ir, .02, 1, loc=(s * .76, 0, .64), rot=(0, -s * .3, 0))
    for q in range(9):  # a rope grip
        ring(.075, .026, mat('#c8a878', 0, .9, bump=[('grain', 12, .8)]), 20, 6, loc=(0, 0, -.98 + q * .055), rot=(HALF + .15, 0, 0))
    ring(.13, .04, ir, 24, 8, loc=(0, 0, -1.55), rot=(0, 0, 0))
    tube(spline([(.02, -.1, .3), (.2, -.12, .1), (.08, -.1, -.2), (.2, -.08, -.5)], 18), lambda t: .05 * (1 - .8 * t), mat('#3f7a4a', 0, .5, coat=.5), 7, flat=.4)
    barnacles([(-.3, -.12, 1.08), (-.42, -.12, 1.0), (.36, -.12, 1.05)], .06)


def harpoon():
    st = tier('steel')
    tube([(0, 0, -1.4), (0, 0, .7)], .05, wood('yew'), 12)
    tube([(0, 0, .6), (0, 0, 1.3)], .035, st['m'], 10)
    plate([(0, .5), (.24, -.1), (.08, 0), (.05, -.2), (-.05, -.2), (-.08, 0), (-.24, -.1)], .07, st['m'], .02, 2, loc=(0, 0, 1.24))
    rp = mat('#d0b080', 0, .9, '#a08050', 6, bump=[('grain', 14, .9)])
    for q in range(6):
        ring(.4 + .03 * math.sin(q * 2), .035, rp, 60, 8, loc=(.34 + .02 * q, -.05 + .03 * q, -.55 + .02 * math.cos(q * 3)), rot=(.1 * math.sin(q), .1 * math.cos(q * 2), 0))
    tube(spline([(0, -.06, .55), (.16, -.1, .2), (.1, -.1, -.1), (.3, -.08, -.18)], 24), .03, rp, 8)
    for z in (.52, .58, .64):
        ring(.055, .02, rp, 18, 6, loc=(0, 0, z), rot=(HALF, 0, 0))
    plate(spline([(0, 0), (.28, .05), (.24, -.12), (.02, -.14)], 20, True), .015, mat('#e8dcc0', 0, .9), .003, 1, loc=(.04, -.06, -.98), rot=(0, .2, 0))


def bottled_storm():
    tube(spline([(0, 0, -1.2), (.04, 0, -.6), (0, 0, -.1)], 20), lambda t: .085 - .02 * t, wood('yew'), 12)
    collar(gold(), -.12, .12, .1)
    gl = mat('#c8e8f0', 0, .04, trans=.92, coat=1, ior=1.2, alpha=.35)
    lathe(spline([(.06, -.06), (.36, .1), (.42, .46), (.34, .78), (.14, .92), (.13, 1.14), (.17, 1.18)], 40), gl, 60, smooth=80, caps=False)
    r = R_(6)
    for q in range(11):
        ball(r.uniform(.1, .17), mat('#5a6484', 0, .95, '#2c3450', 3, bump=[('noise', 6, .8)]), 16, 12, loc=(r.uniform(-.17, .17), r.uniform(-.12, .16), .5 + r.uniform(-.06, .18)))
    b = mat('#fff', 0, .3, emit='#90d8ff', emit_s=11)
    for x0, s in ((-.08, 1), (.12, 2)):
        tube([(x0, -.16, .46), (x0 + .08, -.2, .34), (x0 - .02, -.2, .3), (x0 + .06, -.2, .14)], .016, b, 5)
    ball(.3, mat('#1f5a7a', 0, .15, coat=1, trans=.4), loc=(0, 0, .18), scale=(1, 1, .5))
    lathe([(0, 1.1), (.13, 1.1), (.15, 1.3), (0, 1.32)], mat('#b08050', 0, .9, '#7a5030', 8, bump=[('noise', 14, .8)]), 24)
    ring(.16, .02, gold(), 30, 6, loc=(0, 0, 1.0), rot=(HALF, 0, 0))


PLUM = lambda: cloth('#4a3478', '#d8b058', '#b8a0e8')


def dustveil():
    G.hood(PLUM(), 4, True)
    fl, g = mat('#e8dcf4', 0, .8, sheen=.4), gold()
    for s in (-1, 1):
        P = spline([(s * .3, -.5, .95), (s * .5, -.7, 1.3), (s * .85, -.7, 1.5), (s * 1.15, -.6, 1.42)], 22)
        tube(P, .024, g, 6)
        for q in range(3, 21):
            l = .2 * math.sin(math.pi * q / 22)
            for k in (-1, 1):
                tube([P[q], P[q] + Vector((s * .05, 0, k * l))], .012, fl, 4)
        ball(.09, mat('#fff', 0, .3, emit='#c0a0ff', emit_s=5), loc=(s * .24, -.72, .22), scale=(1.3, .5, .8))
    lathe([(0, 0), (.13, 0), (.13, .03), (0, .03)], mat('#fff4d8', 0, .5, emit='#ffe8b0', emit_s=.8), 30, rot=(HALF, 0, 0), loc=(0, -.8, .72))
    ring(.13, .02, g, 30, 6, loc=(0, -.81, .72))
    tube([(0, -.85, .72), (0, -.85, .81)], .012, dark(), 5), tube([(0, -.85, .72), (.06, -.85, .7)], .012, dark(), 5)


def face_(r, hh, mm, s=1.0, missing=()):
    g = gold()
    lathe([(0, 0), (r, 0), (r, .04), (0, .04)], mat('#fff4d8', 0, .5, emit='#ffe8b0', emit_s=.7), 50, rot=(HALF, 0, 0))
    ring(r, r * .11, g, 60, 10)
    for q in range(12):
        if q in missing:
            continue
        a = TAU * q / 12
        box((r * .06, .03, r * (.2 if q % 3 == 0 else .12)), dark(), .004, loc=(r * .78 * math.sin(a), -.05, r * .78 * math.cos(a)), rot=(0, a, 0))
    for a, l, w in ((hh, .48, r * .07), (mm, .72, r * .045)):
        tube([(0, -.075, 0), (r * l * math.sin(a), -.075, r * l * math.cos(a))], lambda t, w=w: w * (1 - .6 * t), dark(), 7)
    ball(r * .1, g, loc=(0, -.08, 0))


def wednesday_best():
    G.robe_top(PLUM(), 4)
    put(lambda: face_(.2, 1.0, -.6), (0, -.52, .12), (0, 0, 0), 1.0)
    g = gold()
    for s in (-1, 1):
        tube(spline([(s * .2, -.52, .2), (s * .34, -.55, .02), (s * .5, -.48, .1)], 16), .014, g, 6)


def motheaten():
    G.robe_bottom(PLUM(), 4)
    r = R_(8)
    for q in range(11):
        x, z = r.uniform(-.42, .42), r.uniform(-.85, .2)
        o = spline([(r.uniform(.05, .11) * math.cos(a), r.uniform(.05, .11) * math.sin(a)) for a in [TAU * i / 7 for i in range(7)]], 24, True)
        plate(o, .02, mat('#fff', 0, .4, emit=('#ffd070', '#90b0ff', '#ff90d0')[q % 3], emit_s=2.6), .004, 1, loc=(x, -.56 - .1 * (.2 - z) * .5, z), rot=(-.12, 0, x * .5))


def hand_(L, w, m, hoop=.24):
    """a clock hand, long enough to be a nuisance with"""
    k = [(-.07, 0), (.07, 0), (.05, L * .3), (w, L * .52), (w * .45, L * .62), (.035, L * .72), (0, L), (-.035, L * .72), (-w * .45, L * .62), (-w, L * .52), (-.05, L * .3)]
    plate(k, .07, m, .022, 2)
    ring(hoop, .05, m, 40, 8, loc=(0, 0, -.02))


def minute_hand():
    M = tier('ancient')
    st = mat('#2c3050', .9, .22, wear='#d8e0ff')
    put(lambda: hand_(1.75, .2, st), (0, 0, -.12), (0, 0, 0), 1.0)
    tube([(0, -.05, .2), (0, -.05, 1.3)], .014, mat('#fff', 0, .3, emit='#ffe0a0', emit_s=4), 6)
    ball(.12, M['g'], loc=(0, -.02, -.14))
    G.grip(M, .62, .06, True, -.36, 'ball', .11)
    for q in range(12):
        a = TAU * q / 12
        ball(.03 if q % 3 else .05, gold(), 10, 8, loc=(.33 * math.cos(a), 0, -.14 + .33 * math.sin(a)))


def second_hand():
    m = mat('#c82838', .7, .22, '#8a1420', 3, wear='#ffb0a8')
    P = spline([(-.2, 0, 1.6), (.08, 0, 1.2), (.52, 0, .7), (.62, 0, 0), (.52, 0, -.7), (.08, 0, -1.2), (-.2, 0, -1.6)], 70)
    tube(P, lambda t: .022 + .05 * math.sin(math.pi * t) ** .7, m, 12, flat=.7)
    for s in (-1, 1):
        ring(.15, .035, m, 30, 8, loc=(.36, 0, s * .98)), ball(.06, mat('#fff', 0, .3, emit='#ffe0a0', emit_s=4), loc=(.36, 0, s * .98))
        cone(.06, 0, .3, m, 8, loc=(-.24, 0, s * 1.72), rot=(0 if s > 0 else math.pi, -.6 * s, 0))
    put(lambda: face_(.26, .9, -.5, 1, (1, 2, 3)), (.6, -.06, 0), (0, 0, 0), 1.0)
    tube([tuple(P[0]), tuple(P[-1])], .012, mat('#fff', 0, .5, emit='#ffc0b0', emit_s=2.4, dirt=0), 8)


def hour_hand():
    M = tier('ancient')
    tube(spline([(0, 0, -1.5), (.02, 0, -.6), (-.02, 0, .3), (0, 0, .62)], 40), lambda t: .055 + .01 * t, wood('ancientwood') if 'ancientwood' in G.WOODS else M['t'], 12)
    put(lambda: face_(.44, .8, -.4, 1, (1, 2, 3)), (0, 0, 1.04), (0, 0, 0), 1.0)
    put(lambda: hand_(.62, .14, mat('#2c3050', .9, .22, wear='#d8e0ff'), .0001), (0, -.03, 1.42), (0, 0, 0), .62)
    for s in (-1, 1):
        plate(spline([(0, 0), (.3, .24), (.62, .3), (.66, .1), (.44, -.14), (.1, -.14)], 40, True) if s > 0 else spline([(-x, z) for x, z in ((0, 0), (.3, .24), (.62, .3), (.66, .1), (.44, -.14), (.1, -.14))], 40, True), .03, mat('#7a50e0', 0, .1, '#3a70e0', 2, coat=.9, trans=.3, emit='#6a40e0', emit_s=1.0), .006, 1, loc=(s * .42, .04, 1.06), rot=(0, -s * .2, 0))
    for z in (-.2, .55, -1.3):
        lathe([(.05, -.05), (.09, -.035), (.09, .035), (.05, .05)], gold(), 20, loc=(0, 0, z))


MARBLE = lambda: mat('#ece6dc', 0, .28, '#c8beb0', 2.0, bump=[('noise', 3, .12)], coat=.5, wear='#ffffff', sss=.1, cracks=(2.6, '#ffc050', 2.6, .04))
ROCK = lambda: mat('#a8a094', 0, .95, '#6e675e', 1.4, bump=[('cells', 5, .9), ('noise', 9, 1.0)], wear='#e0d8c8')


def half_crown():
    g, st = gold(), ROCK()
    for s, m in ((1, g), (-1, st)):
        n = 26
        P = [(.72 * math.cos(a), .72 * math.sin(a)) for a in [-HALF * s + .02 + (math.pi - .04) * i / n for i in range(n + 1)]]
        V, F = [], []
        for x, y in P:
            for r, z in ((.94, -.22), (1.05, -.2), (1.05, .16), (.94, .18)):
                V.append((x * r, y * r, z))
        for i in range(n):
            for j in range(4):
                a, b = i * 4 + j, i * 4 + (j + 1) % 4
                F.append((a, b, b + 4, a + 4))
        F += [(0, 1, 2, 3), tuple(n * 4 + j for j in (3, 2, 1, 0))]
        obj(V, F, m, 30, loc=(0, 0, -.3))
        for q in range(4):
            a = -HALF * s + .4 + q * .78
            h = .82 if q % 2 == 0 else .55
            if s > 0:
                plate([(-.16, 0), (.16, 0), (.1, h * .45), (.17, h * .62), (0, h), (-.17, h * .62), (-.1, h * .45)], .06, m, .02, 1, loc=(.72 * math.cos(a), .72 * math.sin(a), -.16), rot=(0, 0, a + HALF))
                gem(.075, .06, mat('#40a0ff', 0, .05, trans=.4, coat=1, emit='#3080ff', emit_s=1.2), 8, loc=(.79 * math.cos(a), .79 * math.sin(a), -.3), rot=(HALF, 0, a + HALF))
            else:
                box((.26, .16, h * .7), m, .03, loc=(.72 * math.cos(a), .72 * math.sin(a), -.16 + h * .3), rot=(0, 0, a + HALF))
    for x, a in ((-.5, .6),):
        put(lambda: (tube([(0, 0, 0), (0, 0, .3)], .035, tier('steel')['m'], 8), tube([(0, 0, .3), (0, 0, .56)], .055, wood('oak'), 10), ring(.055, .016, g, 16, 6, loc=(0, 0, .31), rot=(HALF, 0, 0))), (x, -.62, -.3), (1.1, a, 0), .9)


def marbled(top):
    return dict(m=MARBLE(), t=mat('#e0b048', 1, .25, wear='#fff4c0'), l=leather('#5a4a34', '#a89070'), g=mat('#ffe090', 0, .1, emit='#ffb030', emit_s=2), glow='#ffc860')


def with_tier(name, M, fn):
    """the armour models look their metal up by name, so one is lent to them for as long as it takes"""
    was = G.tier
    G.tier = lambda t: M if t == name else was(t)
    try:
        return fn()
    finally:
        G.tier = was


def good_side():
    with_tier('celestial', marbled(1), lambda: G.platebody('celestial', 7))


def plinth():
    with_tier('celestial', marbled(0), lambda: G.platelegs('celestial', 7))
    for x in (-.34, .34):
        box((.5, .5, .16), ROCK(), .03, loc=(x, -.06, -1.12))


def last_chisel():
    st = mat('#b8c0cc', 1, .2, wear='#ffffff', bump=[('scratch', 13, .14)])
    plate([(-.2, 0), (.2, 0), (.2, 1.25), (.34, 1.55), (.34, 1.86), (-.34, 1.62), (-.34, 1.55), (-.2, 1.25)], .13, st, .035, 2, loc=(0, 0, -.1))
    plate([(-.33, 1.5), (.33, 1.74), (.33, 1.88), (-.33, 1.64)], .05, mat('#fff', .5, .2, emit='#ffd890', emit_s=1.8), .015, 1, loc=(0, 0, -.12))
    g = gold()
    lathe([(0, -.2), (.2, -.2), (.25, -.12), (.25, -.02), (.18, .08), (0, .08)], g, 30)
    tube(spline([(0, 0, -.18), (0, 0, -.7), (0, 0, -1.3)], 20), lambda t: .13 + .05 * math.sin(t * 3), wood('oak'), 16)
    for z in (-.3, -1.2):
        lathe([(.12, -.05), (.18, -.035), (.18, .035), (.12, .05)], g, 24, loc=(0, 0, z))
    lathe([(0, -.04), (.19, -.04), (.22, .02), (.2, .08), (0, .1)], mat('#8a6a48', 0, .8, wear='#e8d0a8'), 24, loc=(0, 0, -1.42))


def negative():
    """what was left when the bow was taken away"""
    m, r = MARBLE(), R_(12)
    P = [Vector(p) for p in spline([(-.2, 0, 1.5), (.2, 0, 1.12), (.72, 0, .5), (.82, 0, 0), (.72, 0, -.5), (.2, 0, -1.12), (-.2, 0, -1.5)], 40)]
    for q in range(20):
        t = q / 19
        p = P[round(t * (len(P) - 1))]
        rock(.09 + .09 * math.sin(math.pi * t), m, q * 2, 2, .35, loc=(p.x + r.uniform(-.03, .03), r.uniform(-.03, .03), p.z), scale=(1, .8, 1.25))
    tube(P, .02, mat('#fff', 0, .3, emit='#ffc860', emit_s=7), 8)
    tube([tuple(P[0]), tuple(P[-1])], .013, mat('#fff', 0, .5, emit='#ffe0a0', emit_s=3, dirt=0), 8)
    for q in range(10):
        a = r.uniform(-1.4, 1.4)
        rock(r.uniform(.03, .06), m, 50 + q, 2, loc=(1.02 * math.cos(a) + r.uniform(-.1, .12), 0, 1.25 * math.sin(a)))
    ring(.1, .03, gold(), 24, 8, loc=(.82, 0, .16), rot=(HALF, 0, 0)), ring(.1, .03, gold(), 24, 8, loc=(.82, 0, -.16), rot=(HALF, 0, 0))


def mask_(m=None, w=1.0, smile=0.0):
    k = Clay((-.8, -.6, -.95), (.8, .5, .95), 110, .08)
    k.ball((0, 0, .04), (.52 * w, .32, .7)).ball((0, .17, .04), (.47 * w, .3, .64), .01, True)
    k.limb((0, -.29, .16), (0, -.42, -.12), .055, .085, .07)
    for s in (-1, 1):
        k.ball((s * .2, -.26, .17), (.12, .2, .06), .03, True).limb((s * .08, -.32, .3), (s * .32, -.24, .32), .04, .03, .05)
    k.limb((-.17, -.31, -.33 + smile), (0, -.33, -.35), .03, .03, .03, True).limb((.17, -.31, -.33 + smile), (0, -.33, -.35), .03, .03, .03, True)
    k.mesh(m or mat('#f4ece0', 0, .3, '#d0c4b4', 3, coat=.6))


def other_face():
    M = tier('celestial')
    tube(spline([(0, 0, -1.5), (.02, 0, -.6), (-.02, 0, .3), (0, 0, .6)], 40), lambda t: .055 + .01 * t, mat('#d8d0c0', 0, .4, '#a89c8a', 3, wear='#fff', bump=[('grain', 6, .3)]), 12)
    put(lambda: mask_(MARBLE(), 1.0, .05), (0, -.05, 1.18), (0, 0, 0), .72)
    g = gold()
    for q in range(7):
        a = -1.2 + q * .4
        cone(.035, 0, .3 + .08 * (q % 2), g, 6, loc=(.5 * math.sin(a), .1, 1.24 + .5 * math.cos(a)), rot=(0, a, 0))
    tube([(.46 * math.sin(a), .1, 1.24 + .46 * math.cos(a)) for a in np.linspace(-1.9, 1.9, 40)], .035, g, 8)
    for s in (-1, 1):
        ball(.04, mat('#fff', 0, .3, emit='#ffd070', emit_s=7), loc=(s * .145, -.12, 1.3))
    for z in (-.2, .55, -1.3):
        lathe([(.05, -.05), (.09, -.035), (.09, .035), (.05, .05)], g, 20, loc=(0, 0, z))


def horn():
    b = mat('#e4d4b0', 0, .4, '#8a6a44', 3, wear='#fffaf0', bump=[('noise', 10, .3)], coat=.3)
    P = [Vector(p) for p in spline([(-.85, 0, .5), (-.6, 0, .0), (-.1, 0, -.42), (.5, 0, -.3), (.85, 0, .28)], 50)]
    tube(P, lambda t: .06 + .24 * t ** 1.6, b, 26)
    g = gold()
    for t, r in ((.12, .08), (.45, .135), (.8, .235), (.98, .315)):
        n = len(P) - 1
        i = int(t * n)
        d = (P[min(n, i + 1)] - P[max(0, i - 1)]).normalized()
        ring(r, .035, g, 36, 8, loc=tuple(P[i]), rot=tuple(d.to_track_quat('Y', 'Z').to_euler()))
    e = (P[-1] - P[-3]).normalized()
    ball(.27, dark(), loc=tuple(P[-1] - e * .02), scale=(1, 1, .5), rot=tuple(e.to_track_quat('Z', 'Y').to_euler()))
    tube(spline([tuple(P[len(P) // 8]), (-.2, -.1, .75), (.3, -.1, .8), tuple(P[len(P) * 4 // 5] + Vector((0, 0, .2)))], 30), .028, leather('#8a3a2a'), 8)


def muster_coin():
    m = mat('#c8a070', 1, .32, '#8a6438', 4, wear='#ffe8c0', bump=[('hammer', 12, .2)])
    for dx, dz, a in ((-.32, -.28, .5), (.36, -.1, -.35)):
        lathe([(0, -.08), (.62, -.08), (.68, -.05), (.68, .05), (.62, .08), (0, .08)], m, 50, 'Y', loc=(dx, .25, dz), rot=(0, 0, a))
    lathe([(0, -.09), (.72, -.09), (.8, -.06), (.8, .06), (.72, .09), (0, .09)], m, 60, 'Y', loc=(0, -.12, .1))
    ring(.66, .04, m, 60, 8, loc=(0, -.21, .1))
    put(horn, (0, -.24, .12), (0, 0, 0), .5)


# ------------------------------------------------------------------ what a clan wins, or does not
def warcup(n):
    m = gold() if n == 2 else mat('#d4dae4', 1, .2, wear='#ffffff', bump=[('scratch', 13, .08)])
    t = mat('#a83a34', .3, .3, coat=.8) if n == 2 else mat('#2f5a9a', .3, .3, coat=.8)
    lathe(spline([(0, -.28), (.16, -.26), (.42, -.06), (.58, .3), (.6, .62), (.66, .68)], 40), m, 70, smooth=80, caps=False)
    lathe([(.66, .68), (.6, .68), (.54, .3), (.0, .0)], m, 60, caps=False)
    lathe([(0, -1.0), (.5, -1.0), (.52, -.9), (.4, -.84), (.16, -.72), (.09, -.5), (.13, -.4), (.09, -.3), (0, -.26)], m, 60, smooth=40)
    lathe([(.5, -1.0), (.58, -1.0), (.58, -1.2), (0, -1.2)], wood('oak'), 60)
    for s in (-1, 1):  # two flags for handles
        tube(spline([(s * .52, 0, .5), (s * .86, 0, .56), (s * .92, 0, .22), (s * .66, 0, .0), (s * .4, 0, -.08)], 30), .05, m, 10)
        tube([(s * .2, .1, .2), (s * .62, .1, 1.45)], .03, wood('oak'), 8), ball(.05, m, loc=(s * .635, .1, 1.49))
        o = [(0, 0), (.62, .06), (.48, .22), (.64, .4), (0, .42)]
        plate(o if s > 0 else [(-x, z) for x, z in o][::-1], .02, mat('#a83a34' if s < 0 else '#e8c050', 0, .8, bump=[('weave', 40, .2)]), .004, 1, dome=.02, loc=(s * .48, .08, 1.0), rot=(0, 0, 0))
    ring(.565, .05, t, 60, 8, loc=(0, 0, .22), rot=(HALF, 0, 0))
    for q in range(5 if n == 2 else 3):
        a = -HALF + (q - (2 if n == 2 else 1)) * .5
        gem(.07, .05, mat('#ff5040' if n == 2 else '#50b0ff', 0, .05, trans=.4, coat=1, emit='#ff3020' if n == 2 else '#3090ff', emit_s=.9), 8, loc=(.61 * math.cos(a), .61 * math.sin(a), .22), rot=(HALF, 0, a + HALF))
    if n == 2:
        G_ = [(.34 * math.cos(a) * (1 if j % 2 == 0 else .45), .34 * math.sin(a) * (1 if j % 2 == 0 else .45)) for j, a in enumerate([HALF + i * math.pi / 5 for i in range(10)])]
        plate(G_, .08, mat('#fff0b0', .4, .2, emit='#ffc840', emit_s=1.4), .02, 2, loc=(0, -.02, 1.02))


def spoon():
    w = mat('#b8824a', 0, .6, '#8a5a2c', 3, bump=[('grain', 6, .6)], wear='#f0d0a0', coat=.25)
    k = Clay((-.6, -.4, -1.5), (.6, .4, 1.5), 130, .05)
    k.ball((0, 0, .85), (.4, .14, .54)).ball((0, -.2, .87), (.32, .19, .45), .03, True).limb((0, .0, .42), (0, .02, -1.2), .075, .1)
    k.mesh(w)
    r_ = mat('#5a7ab0', 0, .5, sheen=.6, wear='#c0d8ff')
    for s in (-1, 1):
        tube(spline([(0, -.1, -.1), (s * .36, -.14, .1), (s * .38, -.14, -.14), (0, -.12, -.1)], 24), .055, r_, 8, flat=.4)
        tube(spline([(0, -.12, -.1), (s * .16, -.16, -.36), (s * .3, -.12, -.66)], 16), .055, r_, 8, flat=.4)
    ball(.08, r_, loc=(0, -.14, -.1))
    for s in (-1, 1):
        ball(.035, dark(), loc=(s * .12, -.03, .92)), 
    tube(spline([(-.13, -.05, .72), (0, -.03, .78), (.13, -.05, .72)], 14), .02, dark(), 6)


def fronts():
    from . import callers as C
    J = {}
    J['gather'] = ('#24501f', lambda: (put(lambda: G.pickaxe('steel'), (0, -.3, 0), (0, .75, 0), .6), put(lambda: G.axe_tool('steel'), (0, -.38, 0), (0, -.75, 0), .6)))
    J['make'] = ('#5a3a18', lambda: (put(lambda: G.bar(tier('steel')['m']) if hasattr(G, 'bar') else Q.bar(tier('steel')['m']), (0, -.25, -.34), (.35, 0, .3), .42), put(lambda: G.warhammer('iron'), (.05, -.45, .1), (0, .8, 0), .5)))
    J['fight'] = ('#5a1418', lambda: (put(lambda: G.sword('steel'), (0, -.3, -.05), (0, .75, 0), .56), put(lambda: G.sword('steel'), (0, -.4, -.05), (0, -.75, 0), .56)))
    return J


def moves():
    """what the thing in front of you is about to do, small enough to read at a glance"""
    w = lambda c='#fff0d0', e=None, s=1.0: mat(c, 0, .35, coat=.6, wear='#fff', **(dict(emit=e, emit_s=s) if e else {}))
    J = {}
    J['one'] = ('#7a1a18', lambda: [tube(spline([(-.42 + .3 * q, -.2, .56), (-.2 + .3 * q, -.3, .08), (-.34 + .3 * q, -.2, -.56)], 22), lambda t: .09 * math.sin(math.pi * min(1, t * .98 + .01)) ** .6 + .004, w('#ffd8c0', '#ff6040', .8), 10) for q in range(3)])
    J['all'] = ('#6a3a10', lambda: [tube([(r * math.cos(a), -.22, -.5 + r * math.sin(a)) for a in np.linspace(.35, math.pi - .35, 34)], .07, w('#ffe0a0', '#ffa030', .9), 9) for r in (.36, .68, 1.0)])
    def fist():
        k = Clay((-.7, -.5, -.8), (.7, .5, .7), 90, .05)
        for q in range(4):
            k.box((-.3 + .2 * q, -.12, .2), (.1, .2, .2), .07, .03)
        k.box((0, .02, -.06), (.4, .2, .3), .1, .05).limb((-.36, -.24, -.06), (.06, -.3, -.04), .1, .09, .04).limb((0, .04, -.3), (0, .06, -.74), .24, .26, .05)
        k.mesh(w('#f0c8a0'))
        for a in (-.9, -.3, .3, .9):
            tube([(.6 * math.sin(a), 0, .16 + .52 * math.cos(a)), (.82 * math.sin(a), 0, .16 + .72 * math.cos(a))], .04, w('#ffe080', '#ffb020', 2), 7)
    J['wind'] = ('#5a1050', lambda: put(fist, (0, -.25, -.06), (0, 0, 0), .84))
    J['call'] = ('#2a3a5a', lambda: [crow((x, -.3, z), a, s, True) for x, z, a, s in ((-.3, .22, .9, .42), (.32, .05, 1.1, .38), (-.08, -.38, .8, .34))])
    J['shell'] = ('#24485a', lambda: put(lambda: G.shield('iron', 1), (0, -.3, .02), (0, 0, 0), .6))
    J['rot'] = ('#2c4a14', lambda: [lathe(spline([(0, .5), (.08, .32), (.25, .02), (.26, -.16), (.15, -.3), (0, -.34)], 26), w('#a0e040', '#70c020', .7), 30, smooth=80, loc=(x, -.3, z), scale=(s, s, s)) for x, z, s in ((-.34, .1, .9), (.3, .3, .74), (.12, -.32, .95))])
    def zed(s):
        return [(-.3 * s, .3 * s), (.3 * s, .3 * s), (.3 * s, .18 * s), (-.1 * s, -.18 * s), (.3 * s, -.18 * s), (.3 * s, -.3 * s), (-.3 * s, -.3 * s), (-.3 * s, -.18 * s), (.1 * s, .18 * s), (-.3 * s, .18 * s)]
    J['tired'] = ('#2c2c6a', lambda: [plate(zed(s)[::-1], .1, w('#d0d8ff', '#90a0ff', .8), .02, 1, loc=(x, -.24, z)) for x, z, s in ((-.34, -.3, 1.15), (.12, .1, .9), (.44, .44, .64))])
    def gob():
        o = [(.72 * math.cos(a), .44 * math.sin(a)) for a in np.linspace(0, TAU, 40, endpoint=False)]
        plate(o, .06, dark(), .02, 1, loc=(0, -.16, 0))
        tube([(x, -.2, z) for x, z in o + o[:1]], .075, w('#e05060'), 10)
        for q in range(7):
            x = -.48 + .16 * q
            y = .44 * math.sqrt(max(0, 1 - (x / .72) ** 2))
            cone(.08, 0, .26, w('#fff8e8'), 8, loc=(x, -.24, y - .12), rot=(math.pi, 0, 0)), cone(.08, 0, .22, w('#fff8e8'), 8, loc=(x + .04, -.24, -y + .1))
    J['swallow'] = ('#5a1a34', gob)
    J['undo'] = ('#3a1f6a', lambda: (put(lambda: face_(.44, -1.0, .2), (0, -.2, 0), (0, 0, 0), 1.0), tube([(.66 * math.cos(a), -.24, .66 * math.sin(a)) for a in np.linspace(.6, 4.2, 40)], .06, w('#e0c8ff', '#a070ff', 1.4), 9), cone(.18, 0, .3, w('#e0c8ff', '#a070ff', 1.4), 10, loc=(.6, -.24, .3), rot=(0, 2.7, 0))))
    J['face'] = ('#5a4a34', lambda: put(lambda: mask_(None, 1.0, .06), (0, -.25, -.02), (0, 0, 0), .84))
    J['dust'] = ('#4a4060', lambda: ([ball(s, mat('#e0d4f0', 0, .95, '#b0a0cc', 3, sheen=.6), 22, 14, loc=(x, -.24, z)) for x, z, s in ((-.34, -.14, .26), (0, .02, .34), (.36, -.1, .26), (-.16, .26, .2), (.2, .28, .22), (0, -.26, .24))], [plate(zed(.34)[::-1], .06, w('#fff', '#c0b0ff', 1.6), .01, 1, loc=(.3 + .16 * q, -.5, .42 + .14 * q)) for q in range(2)]))
    def hands():
        k = Clay((-.9, -.4, -.8), (.9, .4, .8), 100, .05)
        k.limb((-.78, .04, -.52), (-.16, 0, -.06), .17, .13).limb((.78, .04, .52), (.16, 0, .06), .17, .13)
        k.box((0, 0, 0), (.24, .13, .15), .08, .05, rot=(0, -.6, 0))
        for q in range(4):
            k.limb((-.12 + .08 * q, -.12, .16 - .02 * q), (.02 + .08 * q, -.15, -.08 - .02 * q), .05, .045, .02)
        k.mesh(w('#f0c8a0'))
        for s in (-1, 1):
            ring(.18, .05, mat('#4a7ab0' if s < 0 else '#b04a4a', 0, .7, bump=[('weave', 20, .3)]), 26, 8, loc=(s * .6, .03, s * .4), rot=(HALF, s * .0 + .95, 0))
    J['up'] = ('#1f5a4a', lambda: put(hands, (0, -.25, 0), (0, 0, 0), .92))
    J['swat'] = ('#4a5a1a', lambda: (put(lambda: (tube([(0, 0, -1.2), (0, 0, .2)], .05, wood('oak'), 9), [tube([(x, 0, .2), (x * 1.6, 0, .95)], .02, straw(), 5) for x in np.linspace(-.16, .16, 9)], [ring(.13 + .05 * q, .016, leather('#8a3a2a'), 20, 6, loc=(0, 0, .3 + .16 * q), rot=(HALF, 0, 0), scale=(1, .3, 1)) for q in range(2)]), (-.12, -.36, -.06), (0, .6, 0), .66), crow((.36, -.3, .4), .8, .3, True)))
    return J


# ------------------------------------------------------------------ two places
def muster(w, h):
    """a hilltop after dark: a fire, four places round it, and whatever it is, a long way off"""
    from . import places as L
    L.set_fog(('#3a4470', 10, 60, .85)), L.world('#4a5690', .6), sun((1.1, 0, 2.5), 1.7, '#9ab0f0', .05)
    H = lambda X, Y_: .3 * L.noise2(X, Y_, 4, 4, .16) * np.clip((np.hypot(X, Y_ - 3) - 2.4) / 3, 0, 1) - .9 * np.clip((Y_ - 9) / 8, 0, 1) + 5.5 * np.clip((Y_ - 24) / 20, 0, 1) * L.noise2(X, Y_, 8, 4, .08, True) - .03
    L.land(H, mat('#3f5a3a', 0, .95, '#2c402c', .6, wear='#8aa068', bump=[('noise', 4, .8)]), (-34, 34), (-5, 52))
    st = mat('#7a766e', 0, .92, '#4c4a46', 2, bump=[('noise', 7, .7)], wear='#c0b8a8')
    for q in range(12):
        a = TAU * q / 12
        rock(.17, st, q, 2, loc=(.62 * math.cos(a), 3 + .6 * math.sin(a), .06), flat=(1.1, .9, .8))
    for q in range(6):
        a = TAU * q / 6 + .3
        tube([(.5 * math.cos(a), 3 + .48 * math.sin(a), .04), (0, 3, .6)], .07, wood('oak'), 8)
    B.flames((0, 3, .16), 1.25, .42, '#ff7a18', '#ffe490', 20, 2, 7)
    point((0, 2.6, 1.1), 420, '#ff9a40', .35), point((0, 1.2, .8), 90, '#ff9a40', .3)
    lg = mat('#6a4a30', 0, .85, '#4a3220', 3, bump=[('grain', 5, .9)], wear='#c09868')
    for x, y, a in ((-2.2, 2.9, 1.5), (2.2, 3.0, -1.5), (-1.25, 4.9, .5), (1.35, 4.85, -.5)):
        d = Vector((math.cos(a + HALF), math.sin(a + HALF), 0)) * .8
        tube([Vector((x, y, .24)) - d, Vector((x, y, .24)) + d], .24, lg, 14)
    # what each of the four has put down
    put(lambda: G.shield('steel'), (-2.75, 2.3, .62), (-.25, 0, .5), .56), put(lambda: G.sword('steel'), (-1.75, 1.95, .62), (0, math.pi - .12, .2), .52)
    put(lambda: G.bow('yew', True), (2.72, 2.35, .8), (0, .16, -.4), .6), put(lambda: G.staff(tier('runic'), 'magic', 0), (-1.6, 5.5, 1.0), (.06, .1, 0), .7)
    put(lambda: Q.charm('#fff0c0', '#ffc050', 'lantern'), (1.6, 4.75, .8), (0, 0, 0), .42), point((1.5, 4.4, 1.0), 26, '#ffc060', .2)
    put(horn, (2.05, 2.75, .62), (0, .1, -.3), .32)
    # a banner with a horn on it
    tube([(-3.5, 4.6, -.2), (-3.5, 4.6, 4.2)], .06, wood('oak'), 10), ball(.1, gold(), loc=(-3.5, 4.6, 4.25)), tube([(-3.52, 4.55, 3.95), (-2.1, 4.55, 3.95)], .04, wood('oak'), 8)
    plate([(0, 0), (1.3, 0), (1.3, 2.0), (.65, 1.6), (0, 2.0)][::1], .03, mat('#8a2c28', 0, .85, '#6a1c1c', 2, bump=[('weave', 40, .3)]), .005, 1, dome=.05, loc=(-2.14, 4.55, 3.92), rot=(0, math.pi, 0))
    put(horn, (-2.8, 4.44, 3.1), (0, 0, 0), .4)
    # something very large, on the next hill
    s_ = mat('#141a30', 0, 1)
    sk = Clay((-4.4, -1.6, 0), (4.4, 1.6, 9), 100, .5)
    sk.ball((0, 0, 4.0), (1.9, 1.1, 2.2)).ball((0, -.2, 6.7), 1.05).limb((-1.5, 0, 5.2), (-3.3, 0, 3.2), .62, .5).limb((1.5, 0, 5.2), (3.4, 0, 6.6), .62, .46).limb((-.8, 0, 2.4), (-1.0, 0, 0), .8, .7).limb((.8, 0, 2.4), (1.1, 0, 0), .8, .7)
    sk.limb((-.6, 0, 7.3), (-1.3, 0, 8.5), .26, .08).limb((.6, 0, 7.3), (1.3, 0, 8.5), .26, .08)
    sk.mesh(s_, loc=(6.6, 30, .4))
    for x in (6.24, 6.96):
        ball(.17, glow('#ffd060', 26), loc=(x, 28.6, 7.25))
    L.scatter([L.proto(L.pine, '#22382c', '#16261f', 4.4, None, q) for q in range(3)], 80, (-26, 26), (12, 34), H, 4, (.7, 1.5))
    L.scatter([L.proto(L.tuft, '#5a7a48', 16, .4, q) for q in range(3)], 240, (-8, 8), (-2.5, 8), H, 6, (.6, 1.3), keep=lambda x, y: math.hypot(x, y - 3) > 1.3)
    r = R_(2)
    for q in range(26):
        ball(.018, glow('#ffb050', 16), 8, 6, loc=(r.uniform(-.8, .8), 3 + r.uniform(-.5, .5), r.uniform(1.3, 3.8)))
    L.cam((0, -5.0, 1.95), (0, 4.4, 1.75), 27)
    return L.sky_img(w, h, '#0a1030', '#24346c', '#6a6aa0', ('#28345c', '#7a7ab0'), 9, .42, 2.6, stars=700, disc=(-.42, .3, .03, '#f4f0ff', 1.2)), dict(exposure=1.25, bloom=.65)


def warfield(w, h):
    """two camps on two hills, a great many flags, and lunch in between"""
    from . import places as L
    from . import lands as Y
    L.set_fog(('#e8d0b0', 16, 80, .7)), L.world('#a8bce8', .6), sun((1.0, 0, .8), 4.8, '#ffe0b0', .03)
    H = lambda X, Y_: 2.3 * np.exp(-((np.abs(X) - 9) / 4.4) ** 2) * np.clip((Y_ - 1) / 8, 0, 1) + .35 * L.noise2(X, Y_, 6, 4, .14) + 5 * np.clip((Y_ - 26) / 18, 0, 1) * L.noise2(X, Y_, 9, 4, .08, True) - .05
    L.land(H, mat('#7a9a42', 0, .92, '#5a7a30', .5, wear='#d0d880', bump=[('noise', 3, .6)]), (-36, 36), (-5, 56))
    zat = lambda x, y: float(H(np.array([[x]]), np.array([[y]]))[0, 0])
    def tent(c, c2):
        n = 10
        a = [TAU * q / n for q in range(n)]
        m = [mat(k, 0, .85, bump=[('weave', 30, .3)], sheen=.2) for k in (c, c2)]
        for q in range(n):
            p0, p1 = (math.cos(a[q]), math.sin(a[q])), (math.cos(a[(q + 1) % n]), math.sin(a[(q + 1) % n]))
            obj([(1.0 * p0[0], 1.0 * p0[1], 0), (1.0 * p1[0], 1.0 * p1[1], 0), (1.12 * p1[0], 1.12 * p1[1], 1.05), (1.12 * p0[0], 1.12 * p0[1], 1.05)], [(0, 1, 2, 3)], m[q % 2])
            obj([(1.22 * p0[0], 1.22 * p0[1], 1.0), (1.22 * p1[0], 1.22 * p1[1], 1.0), (0, 0, 2.3)], [(0, 1, 2)], m[(q + 1) % 2])
        plate([(-.26, 0), (.26, 0), (.12, .95), (-.12, .95)], .03, dark(), .005, 1, loc=(0, -1.04, 0))
        tube([(0, 0, 2.2), (0, 0, 3.0)], .03, wood('oak'), 6)
        plate([(0, 0), (.62, .12), (0, .3)], .02, m[0], .004, 1, loc=(0, 0, 2.66))
    def flag(c, tall):
        tube([(0, 0, 0), (0, 0, tall)], .045, wood('oak'), 8), ball(.08, gold(), loc=(0, 0, tall))
        plate(spline([(0, 0), (.5, .06), (1.0, -.04), (1.34, .06), (1.1, .34), (1.34, .66), (.9, .6), (.45, .7), (0, .64)], 50, True), .025, mat(c, 0, .85, bump=[('weave', 40, .3)], sheen=.3), .005, 1, loc=(0, 0, tall - .74))
    r = R_(4)
    folk = Y.folkset()
    for s, c, c2 in ((-1, '#b83a34', '#f0dcc0'), (1, '#2f62a8', '#f0dcc0')):
        T = L.proto(tent, c, c2)
        for x, y, k in ((8.6, 11, 1.25), (6.0, 13.5, 1.0), (11.2, 13, 1.0), (8.4, 16.5, 1.1), (5.6, 9.0, .8)):
            L.clone(T, (s * x, y, zat(s * x, y) - .05), 0, k)
        F_ = [L.proto(flag, c if q % 2 else ('#e8c050' if s < 0 else '#e8e8f4'), 2.7 + .5 * q) for q in range(3)]
        for q in range(15):
            x, y = s * r.uniform(3.4, 12.5), r.uniform(5.5, 17)
            L.clone(F_[q % 3], (x, y, zat(x, y) - .05), r.uniform(-.35, .35), r.uniform(.8, 1.15))
        for q in range(46):
            x, y = s * r.uniform(2.2, 10.5), r.uniform(4.6, 13)
            L.clone(folk[r.randrange(len(folk))], (x, y, zat(x, y)), r.uniform(-.6, .6), r.uniform(1.0, 1.35))
    # the table in the middle, with the cup on it
    wd = mat('#8a5c38', 0, .8, '#6a4428', 4, bump=[('grain', 4, .7)], wear='#e0b888')
    box((2.5, 1.0, .1), wd, .02, loc=(0, 2.8, .92)), box((2.6, 1.1, .04), mat('#f4ecd8', 0, .9, bump=[('weave', 40, .2)]), .01, loc=(0, 2.8, .98))
    for x in (-1.05, 1.05):
        for y in (2.45, 3.15):
            tube([(x, y, 0), (x, y, .9)], .06, wd, 8)
    put(lambda: warcup(2), (0, 2.8, 1.62), (0, 0, .1), .52)
    put(Q.bread, (-.8, 2.62, 1.12), (0, 0, .3), .2), put(lambda: Q.pie(), (.82, 2.65, 1.1), (.3, 0, 0), .24)
    L.scatter([L.proto(L.broad, '#8aa040', 3.2, 4), L.proto(L.broad, '#e0a040', 3.0, 6), L.proto(L.pine, seed=2)], 60, (-30, 30), (20, 46), H, 5)
    L.scatter([L.proto(L.tuft, '#8aa040', 16, .4, q) for q in range(3)], 260, (-10, 10), (-2.5, 6), H, 6, (.6, 1.2), keep=lambda x, y: abs(x) > 1.5 or y < 1)
    L.cam((0, -5.2, 2.7), (0, 7, 2.2), 27)
    return L.sky_img(w, h, '#3a74c0', '#98c4e0', '#fff0cc', ('#c8b8b0', '#ffffff'), 11, .5, 2.6, disc=(.6, .4, .035, '#ffe8a8', 1.3)), dict(exposure=1.05)


def scenes():
    from .places import scene
    return {'halls/raid': scene(muster, (1024, 576), 22), 'halls/war': scene(warfield, (1024, 576), 22)}


DIAG = (0, math.radians(45), 0)
GEAR = {
    'stook_hat': (straw_hat, dict(rot=(0, 0, .3), tilt=.22)), 'harvest_coat': (lambda: (G.tunic(cloth('#a8642c', '#d8b058', '#e8b878'), 2), [sheaf((s * .72, -.1, .52), (s * .6, -.3, .7), .34, .06, straw(), 14, 3 + s) for s in (-1, 1)], poppy((.34, -.58, .3), .1)), dict(rot=(0, 0, .28), tilt=.1)),
    'harvest_breeches': (lambda: (G.chaps(cloth('#7a5a34', '#c89a48', '#d0a870'), 1), [sheaf((s * .34, -.1, -.86), (s * .1, -.2, -1), .3, .12, straw(), 20, 5 + s) for s in (-1, 1)]), dict(rot=(0, 0, .32), tilt=.1)),
    'last_resort': (hayfork, dict(rot=DIAG)), 'crowscarer': (crowscarer, dict(rot=(0, math.radians(-42), 0))), 'lantern_stick': (lantern_stick, dict(rot=(0, math.radians(20), 0), bloom=.7)),
    'figurehead': (figurehead, dict(rot=(0, 0, .45), tilt=.12)), 'barnacle_coat': (barnacle_coat, dict(rot=(0, 0, .28), tilt=.1)), 'sea_legs': (sea_legs, dict(rot=(0, 0, .32), tilt=.1)),
    'kedge': (kedge, dict(rot=DIAG)), 'used_harpoon': (harpoon, dict(rot=DIAG)), 'bottled_storm': (bottled_storm, dict(rot=(0, math.radians(35), 0), bloom=.7)),
    'dustveil': (dustveil, dict(rot=(0, 0, .3), tilt=.12)), 'wednesday_best': (wednesday_best, dict(rot=(0, 0, .22), tilt=.08)), 'motheaten': (motheaten, dict(rot=(0, 0, .2), tilt=.08)),
    'minute_hand': (minute_hand, dict(rot=DIAG)), 'second_hand': (second_hand, dict(rot=(0, math.radians(-42), 0))), 'hour_hand': (hour_hand, dict(rot=(0, math.radians(35), 0), bloom=.6)),
    'half_crown': (half_crown, dict(rot=(0, 0, .0), tilt=.3)), 'good_side': (good_side, dict(rot=(0, 0, .28), tilt=.12)), 'plinth_greaves': (plinth, dict(rot=(0, 0, .32), tilt=.1)),
    'last_chisel': (last_chisel, dict(rot=DIAG)), 'negative_space': (negative, dict(rot=(0, math.radians(-42), 0), bloom=.7)), 'other_face': (other_face, dict(rot=(0, math.radians(35), 0), bloom=.6)),
    'muster_coin': (muster_coin, dict(rot=(0, 0, .2), tilt=.08)),
}


def icons(K_):
    """K_(key, build, **kw) with the full key"""
    from .callers import badge
    for k, (f, kw) in GEAR.items():
        K_('items/' + k, f, **kw)
    K_('raids/horn', horn, rot=(0, .1, .2), tilt=.1)
    for k, (c, f) in moves().items():
        K_('raids/' + k, lambda c=c, f=f: badge(c, f), bloom=.35)
    for k, (c, f) in fronts().items():
        K_('wars/' + k, lambda c=c, f=f: badge(c, f), bloom=.35)
    K_('wars/cup_1', lambda: warcup(1), tilt=.14), K_('wars/cup_2', lambda: warcup(2), tilt=.14, bloom=.6), K_('wars/spoon', spoon, rot=(0, .5, .12))
