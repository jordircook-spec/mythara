"""The Brasswork, the Sunken Reach, Farfall and the fair: who lives there. Also the farmyard and the later pets."""
from .core import *
from . import gear as G
from . import goods as Q
from . import arms as W
from . import wares as V
from .gear import tier, leather, wood, HALF, blade, edge_rows
from .legends import gold, dark, curl
from .arms import lit, glassy, cogwheel
from .beasts import (P_, put, glow, skin, hair, eyes, body, fingers, hold, loin, bracer, greave, plates, face, skullhead, helm_on, robe, cowl, cloak, rocks_on,
                     flames, beast, facing, spider, wraith, dragon, serpent, golem, seraph, horror, wing, horns, claws, made, group, undead, bandit, BONE, OLDBONE)

BRASS = lambda: mat('#b8863c', 1, .32, '#6a8a6a', 4, (.52, .7), wear='#fff0a8', bump=[('noise', 9, .2)])
TIN = lambda: mat('#a8b0b8', 1, .3, '#7a5a40', 5, (.6, .72), wear='#ffffff', bump=[('noise', 8, .15)])
IRONK = lambda: mat('#3a3640', 1, .4, wear='#a8a0b0')
RUST = lambda: mat('#8a4a2c', .8, .6, '#4a3a38', 5, (.4, .6), wear='#e0a070', bump=[('noise', 10, .6)])


def feathers(p0, dirs, m, L=.5, w=.12):
    for i, (p, rot, k) in enumerate(dirs):
        plate(spline([(0, 0), (w, -L * .35), (w * .5, -L * .9), (0, -L), (-w * .5, -L * .9), (-w, -L * .35)], 22, True), .02, m[i % len(m)], .006, 1, dome=.03, loc=tuple(Vector(p0) + Vector(p)), rot=rot, scale=(k, k, k))


def bird(c, c2, bill='#e08a20', kind='goose', eye='#201008', S=1.0, crest=None, legs=True):
    """geese, hens, gulls: side on, facing left"""
    m = mat(c, 0, .8, c2, 5, (.55, .7), bump=[('scales', 14, .6)], sheen=.5)
    k = Clay((-1.3, -.7, -.05), (1.3, .7, 2.2), 125, .09)
    tall = kind == 'goose'
    k.ball((0, 0, .72), (.52, .33, .36)).ball((.42, 0, .84), (.3, .2, .2)).limb((.6, 0, .92), (.86, 0, 1.04), .13, .05)
    if tall:
        k.path([(-.36, 0, .82), (-.6, 0, 1.12), (-.5, 0, 1.45), (-.62, 0, 1.72)], [.2, .125, .1, .12], n=16)
        H = Vector((-.66, 0, 1.74))
        k.ball(H, (.17, .13, .13))
    else:
        k.limb((-.3, 0, .85), (-.48, 0, 1.12), .24, .15)
        H = Vector((-.52, 0, 1.18))
        k.ball(H, (.17, .145, .15))
    k.mesh(m)
    b = mat(bill, 0, .35, coat=.4)
    L = .3 if tall else .2 if kind == 'gull' else .15
    for dz, l in ((0, L), (-.05, L * .85)):
        tube([H + Vector((-.13, 0, dz)), H + Vector((-.13 - l * .6, 0, dz - .02)), H + Vector((-.13 - l, 0, dz - .05))], lambda t: .06 * (1 - .75 * t), b, 10, flat=.8)
    for s in (-1, 1):
        ball(.028, mat(eye, 0, .05, coat=1, emit=eye, emit_s=.6 if eye != '#201008' else 0), 14, 10, loc=tuple(H + Vector((-.07, s * .115, .045))))
        fm = [mat(c, 0, .8, bump=[('grain', 12, .5)]), mat(c2, 0, .8, bump=[('grain', 12, .5)])]
        for r_ in range(3):
            for q in range(6):
                plate(spline([(0, .06), (.34, .03), (.4, -.04), (.3, -.09), (0, -.08)], 20, True), .025, fm[(q + r_) % 2 if r_ else 0], .008, 1, dome=.02, loc=(-.2 + q * .1 + r_ * .08, s * (.32 + .015 * q), .92 - r_ * .13 - .012 * q), rot=(s * .12, .28, 0))
        if legs:
            tube([(.02, s * .14, .42), (.0, s * .15, .06)], .035, b, 8)
            if kind != 'hen':
                plate([(0, 0), (-.28, .13), (-.3, 0), (-.28, -.13)], .02, b, .006, 1, loc=(.04, s * .15, .035), rot=(HALF, 0, 0))
            else:
                for a in (-.4, 0, .4):
                    tube([(0, s * .15, .04), (-.2 * math.cos(a), s * .15 + .2 * math.sin(a), .025)], lambda t: .024 * (1 - .6 * t), b, 6)
    if kind == 'hen':
        r_ = mat(crest or '#d82a20', 0, .5, sss=.2, sss_col='#ff4030')
        for q in range(4):
            ball(.055 + .012 * (q == 1), r_, loc=tuple(H + Vector((-.09 + q * .065, 0, .16 + .02 * (q == 1)))), scale=(.8, .35, 1.3))
        ball(.05, r_, loc=tuple(H + Vector((-.15, 0, -.1))), scale=(.6, .6, 1.3))
        for q in range(5):
            plate(spline([(0, -.08), (.4, .1), (.42, .2), (0, .08)], 20, True), .03, fm[q % 2], .01, 1, loc=(.62, (q - 2) * .05, .98 + .02 * q), rot=(0, -.5 - .1 * q, 0))
    return H


def sheep(c, face_, horn=None, e=None, curly=True, S=1.0, wingm=None):
    """a woolly body on four legs"""
    w = V.woolly(c, None, e)
    f = skin(face_)
    r = random.Random(3)
    k = Clay((-1.1, -.75, .1), (1.1, .75, 1.7), 130, .07)
    k.ball((.1, 0, .82), (.62, .4, .42))
    for q in range(60):
        a, b = r.uniform(0, TAU), r.uniform(-1, 1)
        s = math.sqrt(1 - b * b)
        k.ball((.1 + .62 * s * math.cos(a), .4 * s * math.sin(a), .84 + .4 * b), r.uniform(.12, .19))
    k.rough(.015, 13, 2)
    k.mesh(w)
    h = Clay((-1.3, -.5, .5), (-.2, .5, 1.6), 80, .05)
    h.ball((-.62, 0, 1.12), (.17, .14, .17)).limb((-.68, 0, 1.08), (-.92, 0, .92), .125, .085)
    h.mesh(f)
    dk = mat('#14100c', 0, .1, coat=1)
    for s in (-1, 1):
        ball(.03, glow(e, 4) if e else dk, 12, 8, loc=(-.74, s * .115, 1.16))
        plate(spline([(0, 0), (.08, .1), (.02, .24), (-.05, .1)], 18, True), .03, f, .008, 1, loc=(-.58, s * .13, 1.16), rot=(-s * 1.7, 0, 0))
        for x in (-.32, .5):
            tube([(x, s * .22, .5), (x, s * .22, .08)], .065, f, 10)
            box((.13, .11, .09), dk, .03, loc=(x - .01, s * .22, .045))
        if horn:
            hm = mat(horn, 0, .4, tuple(x * .5 for x in srgb(horn)[:3]), 3, bump=[('noise', 9, .4)], wear='#fff4d8', **(dict(emit=e, emit_s=.4) if e else {}))
            tube([(-.6 + .02 * a + .26 * math.exp(-.1 * a) * math.sin(a), s * (.14 + .035 * a), 1.12 + .24 * math.exp(-.1 * a) * math.cos(a)) for a in np.linspace(0, 5.6, 46)], lambda t: .085 * (1 - t) ** .7 + .008, hm, 10)
        if wingm:
            wing(s, None, f, 1.1, .8, 1.2, .1, feathers=wingm)
    for q in range(9):
        ball(.085, w, 12, 8, loc=(-.6 + r.uniform(-.1, .1), r.uniform(-.1, .1), 1.3 + r.uniform(-.03, .05)))
    if e:
        for q in range(9):
            ball(.02, lit('#ffffff', 5), 8, 6, loc=(r.uniform(-.5, .7), r.choice((-.52, .52)), r.uniform(.6, 1.2)))


# ------------------------------------------------------------------ monsters
def gander():
    H = bird('#eceae4', '#b8b4b0', '#e88a18', 'goose', '#3050c0')
    m = [mat('#f4f2ec', 0, .8, bump=[('grain', 12, .5)]), mat('#a8a4a4', 0, .8, bump=[('grain', 12, .5)])]
    for s in (-1, 1):
        wing(s, None, mat('#eceae4', 0, .8), .95, .8, 1.0, .1, feathers=m[0])
    for s in (-1, 1):  # a very cross brow
        tube([tuple(H + Vector((-.14, s * .09, .075))), tuple(H + Vector((-.02, s * .125, .12)))], .02, mat('#6a6660', 0, .8), 6)
    tube(spline([H + Vector((-.2, 0, -.03)), H + Vector((-.36, 0, -.05)), H + Vector((-.44, 0, -.0))], 10), .018, mat('#d02840', 0, .4), 6)


def mimic(grand=False):
    w, m = ('#6a4426', gold()) if not grand else ('#5a1c34', gold())
    Wd = mat(w, 0, .6, tuple(x * .5 for x in srgb(w)[:3]), 4, stretch=(.2, 1, 1), bump=[('grain', 4, .7, (.1, 1, 1))], wear='#d8a870')
    k = Clay((-1.2, -.95, -.05), (1.2, .95, 1.0), 110, .04)
    k.box((0, 0, .5), (.95, .62, .42), .06)
    k.box((0, 0, .95), (.8, .48, .3), .04, sub=True)
    k.mesh(Wd)
    lid = []
    k2 = Clay((-1.1, -.75, -.1), (1.1, .75, .8), 110, .04)
    k2.d = np.maximum(np.maximum(np.abs(k2.X) - .95, (np.sqrt((k2.Z / .62) ** 2 + (k2.Y / .62) ** 2) - 1) * .62), -k2.Z).astype('f')
    k2.ball((0, 0, 0), (.82, .5, .46), sub=True)
    lid.append(k2.mesh(Wd))
    for x in (-.78, 0, .78):
        lid.append(tube([(x, .65 * math.cos(a), .65 * math.sin(a)) for a in np.linspace(0, math.pi, 26)], .055, m, 8, flat=.6))
    T = mat('#f6efd8', 0, .25, '#c8b080', 5)
    n = 9
    for q in range(n):
        x = -.84 + 1.68 * q / (n - 1)
        lid.append(cone(.085, 0, .32 if q % 2 else .22, T, 7, loc=(x, -.56, .02), rot=(math.pi, 0, 0)))
        cone(.085, 0, .28 if q % 2 == 0 else .2, T, 7, loc=(x, -.56, .9))
    for s in (-1, 1):
        for y in (-.3, .05):
            lid.append(cone(.07, 0, .24, T, 7, loc=(s * .88, y, .02), rot=(math.pi, 0, 0)))
            cone(.07, 0, .22, T, 7, loc=(s * .88, y, .9))
        e = ball(.15, mat('#fff4d0', 0, .08, coat=1, emit='#ffc040', emit_s=1.4), loc=(s * .34, -.34, .16))
        lid += [e, ball(.06, dark(), loc=(s * .33, -.48, .16), scale=(.55, .5, 1.5))]
    group(lid, loc=(0, .1, 1.02), rot=(-.62, 0, .0))
    for x in (-.78, 0, .78):
        box((.13, 1.3, .1), m, .03, loc=(x, 0, .12)), box((.13, .08, .8), m, .03, loc=(x, -.63, .5))
    tg = mat('#d8507a', 0, .2, '#a02850', 3, coat=1, sss=.3, sss_col='#ff4060')
    tube(spline([(.1, .1, .8), (.15, -.5, 1.02), (.3, -.95, .8), (.62, -1.2, .3), (1.0, -1.3, .12), (1.2, -1.15, .3)], 44), lambda t: .23 * (1 - .8 * t), tg, 14, flat=.45)
    g = mat('#f0b830', 1, .25, wear='#fff4c0')
    r = random.Random(3)
    for q in range(26 if not grand else 60):
        lathe([(0, -.02), (.09, -.02), (.09, .02), (0, .02)], g, 16, loc=(r.uniform(-.75, .75), r.uniform(-.4, .4), r.uniform(.72, .92)), rot=(r.uniform(-.8, .8), r.uniform(-.8, .8), 0))
    for q in range(12):
        lathe([(0, -.02), (.09, -.02), (.09, .02), (0, .02)], g, 16, loc=(r.uniform(-1.1, .9), r.uniform(-1.2, -.75), .03), rot=(r.uniform(-.3, .3), 0, 0))
    for s in (-1, 1):  # legs it would rather you had not noticed
        for y in (-.5, .4):
            tube(spline([(s * .8, y, .2), (s * 1.1, y - .05, .3), (s * 1.12, y - .1, .02)], 12), lambda t: .1 * (1 - .4 * t), Wd, 8)
    if grand:
        put(G.crown, (0, .32, 1.78), (-.35, 0, 0), .42, 'celestial', 7, .8)
        for q in range(5):
            gem(.09, .07, G.gem_mat(['ruby', 'sapphire', 'emerald', 'diamond', 'ruby'][q], .8), loc=(-.5 + q * .25, -.68, .42))
        for s in (-1, 1):
            for q in range(3):
                tube(spline([(s * .7, .3, .7), (s * (1.2 + .15 * q), .2, .9 + .35 * q), (s * (1.35 + .1 * q), -.3, 1.2 + .4 * q), (s * (1.05 + .2 * q), -.5, 1.4 + .3 * q)], 26), lambda t: .1 * (1 - .9 * t), tg, 10)


def tin_soldier():
    rd, bl = mat('#b8302c', .5, .3, wear='#ffd0c0', coat=.6), mat('#24407a', .5, .3, wear='#c0d8ff', coat=.6)
    A = body(TIN(), 1.0, .9, pose='ready', neck=False, rough=0)
    lathe([(.24, -.36), (.32, -.18), (.36, .1), (.3, .24), (.12, .3)], rd, 30, loc=(0, 0, 1.36), scale=(1, .72, 1), smooth=40)
    for q in range(4):
        for s in (-1, 1):
            ball(.028, gold(), loc=(s * .09, -.25 + .012 * q, 1.2 + q * .1))
        tube([(-.09, -.265, 1.2 + q * .1), (.09, -.265, 1.2 + q * .1)], .012, gold(), 6)
    for i in (0, 1):
        tube([A['knee'][i], A['foot'][i] + Vector((0, .2, .08))], .1, dark(), 12)
        ball(.15, gold(), loc=tuple(A['sh'][i] + Vector((0, 0, .04))), scale=(1.2, 1, .5))
        for q in range(8):
            a = TAU * q / 8
            tube([A['sh'][i] + Vector((.15 * math.cos(a), .12 * math.sin(a), .02)), A['sh'][i] + Vector((.17 * math.cos(a), .14 * math.sin(a), -.09))], .016, gold(), 5)
    p = A['top']
    ball(.17, mat('#d8c0a8', .2, .3, coat=.8), loc=(0, p.y, p.z + .1), scale=(1, 1, 1.12))
    for s in (-1, 1):
        ball(.027, mat('#101018', 0, .1, coat=1), loc=(s * .06, p.y - .155, p.z + .13))
        ball(.04, mat('#e06050', 0, .5), loc=(s * .095, p.y - .13, p.z + .05), scale=(1, .4, 1))
    tube(spline([(-.09, p.y - .16, p.z + .06), (0, p.y - .185, p.z + .075), (.09, p.y - .16, p.z + .06)], 10), .018, mat('#3a2418', 0, .6), 6)
    lathe([(.17, 0), (.19, .02), (.2, .36), (.17, .4), (0, .42)], dark(), 30, loc=(0, p.y, p.z + .2), smooth=40)
    plate([(-.09, -.07), (.09, -.07), (.09, .05), (0, .12), (-.09, .05)], .03, gold(), .01, 1, loc=(0, p.y - .2, p.z + .4))
    for q in range(8):
        tube(spline([(0, p.y - .1, p.z + .6), (.03 * (q - 4), p.y - .12, p.z + .75), (.05 * (q - 4), p.y - .14, p.z + .7)], 8), .02, rd, 5)
    hold(A, G.sword, 1, (-.4, .3, 0), .46, (0, 0, .03), 'steel')
    group([tube([(0, 0, 0), (0, .26, 0)], .035, gold(), 8), ring(.1, .035, gold(), 20, 8, loc=(.09, .32, 0), rot=(0, 0, HALF)), ring(.1, .035, gold(), 20, 8, loc=(-.09, .32, 0), rot=(0, 0, HALF))], loc=(0, .24, 1.35))


def rust_hound():
    def f():
        ru, br = RUST(), BRASS()

        def ex(P, S, feet):
            for q in range(4):
                cogwheel(.13 - .015 * q, 10, br, .06, loc=(-.35 + q * .26, -.25, .92 - .02 * q))
                cogwheel(.13 - .015 * q, 10, br, .06, loc=(-.35 + q * .26, .25, .92 - .02 * q), rot=(0, 0, math.pi))
            for q in range(9):
                box((.13, .16, .05), br, .015, loc=(-.4 + q * .13, 0, 1.12), rot=(0, .1, 0))
            for s in (-1, 1):
                cone(.05, 0, .24, ru, 4, loc=tuple(P + Vector((.03, s * .1, .16))))
            tube([P + Vector((.02, 0, .15)), P + Vector((.02, 0, .4))], .014, br, 5)
            ball(.035, lit('#ff9030', 6), loc=tuple(P + Vector((.02, 0, .42))))
        beast(ru, 1.02, .82, .92, .1, 'hound', 'whip', '#ffb030', None, None, hs=1.1, es=7, claw='#b8863c', extra=ex)
    return facing(f, .92)


def cog_spider():
    br, dk = BRASS(), IRONK()
    ball(.5, br, loc=(0, .5, .85), scale=(1, 1.15, .85))
    cogwheel(.42, 16, br, .1, loc=(0, .5, 1.3), rot=(-HALF, 0, 0))
    cogwheel(.22, 10, dk, .1, loc=(.08, .42, 1.38), rot=(-HALF, 0, 0))
    ball(.3, dk, loc=(0, -.2, .66), scale=(1, 1.1, .8))
    lathe([(0, -.04), (.2, -.04), (.23, 0), (0, .03)], glow('#50d8ff', 5), 30, 'Y', loc=(0, -.52, .7))
    ring(.23, .045, br, 40, 8, loc=(0, -.52, .7))
    for s in (-1, 1):
        for x, z in ((.2, .84), (.27, .66)):
            ball(.04, glow('#50d8ff', 5), loc=(s * x, -.4, z))
        for q in range(4):
            a = -.95 + q * .62
            y0 = -.35 + q * .16
            d = Vector((s * math.cos(a * .85), math.sin(a * .85), 0))
            p0 = Vector((s * .22, y0, .64))
            J = [p0, p0 + d * .55 + Vector((0, 0, .55)), p0 + d * 1.05 + Vector((0, 0, -.02)), p0 + d * 1.25 + Vector((0, 0, -.62))]
            for i in range(3):
                tube([J[i], J[i + 1]], lambda t, i=i: .06 - .015 * i - .01 * t if i < 2 else .035 * (1 - .9 * t) + .003, br if i % 2 else dk, 8)
                if i:
                    b = ball(.08, br, loc=tuple(J[i]))
    group([tube([(0, 0, 0), (0, .3, 0)], .04, br, 8), ring(.13, .045, br, 24, 8, loc=(.12, .38, 0), rot=(0, 0, HALF)), ring(.13, .045, br, 24, 8, loc=(-.12, .38, 0), rot=(0, 0, HALF))], loc=(0, 1.0, .95), rot=(.3, 0, 0))


def boiler():
    ir, br = mat('#4a4648', 1, .45, '#6a3a28', 4, (.5, .66), wear='#c8b8b0', bump=[('noise', 8, .4)]), BRASS()
    lathe([(0, .35), (.55, .35), (.72, .5), (.74, 1.45), (.6, 1.66), (.3, 1.76), (0, 1.78)], ir, 44, smooth=40)
    for z in (.55, 1.05, 1.46):
        ring(.745, .05, br, 70, 8, loc=(0, 0, z), rot=(HALF, 0, 0))
        for q in range(16):
            a = TAU * q / 16
            ball(.03, ir, 8, 6, loc=(.79 * math.cos(a), .79 * math.sin(a), z))
    f = [(.36 * math.cos(a), .3 * math.sin(a)) for a in np.linspace(0, TAU, 40, endpoint=False)]
    plate(f, .06, lit('#ff6a18', 5), .01, 1, loc=(0, -.72, .84))
    flames((0, -.74, .62), .4, .22, '#ff8a20', '#ffe080', 8, 2, 4)
    ring(.36, .06, br, 50, 8, loc=(0, -.76, .84), scale=(1, 1, .85))
    for q in range(5):
        tube([(-.24 + q * .12, -.8, .58), (-.24 + q * .12, -.8, 1.1)], .026, ir, 6)
    for s in (-1, 1):
        lathe([(0, -.03), (.1, -.03), (.1, .02), (0, .02)], lit('#ffc040', 6), 20, 'Y', loc=(s * .2, -.72, 1.38))
        ring(.11, .03, br, 24, 8, loc=(s * .2, -.735, 1.38))
        lathe([(0, 0), (.1, 0), (.12, .5), (.16, .52), (.16, .6), (0, .6)], ir, 20, loc=(s * .3, .2, 1.6))
        for q in range(4):
            ball(.1 + .04 * q, mat('#c8c4cc', 0, 1, alpha=.4, dirt=0), 16, 10, loc=(s * (.3 + .05 * q), .2, 2.3 + .17 * q))
        a, b, c = Vector((s * .72, 0, 1.3)), Vector((s * 1.18, -.1, .98)), Vector((s * 1.22, -.5, .74))
        ball(.2, br, loc=tuple(a)), ball(.15, br, loc=tuple(b))
        tube([a, b], .12, ir, 14), tube([b, c], .13, ir, 14)
        for q in range(3):
            tube(spline([c, c + Vector((s * (q - 1) * .12, -.18, .04)), c + Vector((s * (q - 1) * .1, -.24, -.14))], 10), lambda t: .065 * (1 - .4 * t), br, 8)
        tube([(s * .32, 0, .45), (s * .38, -.05, .1)], .16, ir, 14)
        box((.34, .5, .14), br, .05, loc=(s * .4, -.1, .07))
    cogwheel(.17, 12, br, .05, loc=(.42, -.7, 1.18))
    point((0, -1.3, .8), 22, '#ff8030')


def brass_knight():
    A = body(IRONK(), 1.2, 1.1, pose='ready')
    plates(A, 'ancient', 4)
    helm_on(A, 'ancient', 2, .36)
    M = dict(tier('ancient'), m=BRASS())
    bracer(A, BRASS(), M['t']), greave(A, BRASS(), M['t'])
    for i, s in ((0, -1), (1, 1)):
        cogwheel(.17, 12, BRASS(), .07, loc=tuple(A['sh'][i] + Vector((s * .05, -.24, .02))))
    cogwheel(.16, 12, gold(), .07, loc=(0, A['chest'].y - .1, 1.32))
    ball(.06, glow('#ff9030', 6), loc=(0, A['chest'].y - .16, 1.32))
    loin(A, '#5a2418', .6, M['t'])
    hold(A, W.halberd, 1, (-.12, .12, 0), .62, (0, 0, .1), 'ancient')
    hold(A, G.shield, -1, (0, 0, -.4), .5, (-.05, -.1, .02), 'ancient')


def reef_stalker():
    sk = skin('#3f7a78', '#c85a44', .45, .5, .15, 3)
    A = body(sk, 1.1, 1.0, pose='claw', hunch=.4, seed=3)
    fingers(A, sk, .032, .14, 4, mat('#f0dcc0', 0, .3), .1)
    p = A['top']
    k = Clay((-.6, -.95, -.45), (.6, .6, .7), 90, .06)
    k.ball((0, 0, .1), (.27, .3, .24)).limb((0, -.18, .04), (0, -.42, -.02), .2, .15).limb((0, -.1, -.1), (0, -.36, -.17), .17, .13)
    k.ball((0, -.5, -.06), (.17, .16, .035), sub=True, k=.02)
    h = [k.mesh(sk)]
    for s in (-1, 1):
        h.append(ball(.075, glow('#ffd040', 3), loc=(s * .2, -.24, .2)))
        h.append(ball(.035, dark(), loc=(s * .22, -.305, .2), scale=(.5, .5, 1.6)))
        for q in range(5):
            h.append(cone(.02, 0, .09, mat('#fff4e0', 0, .3), 6, loc=(s * (.03 + .035 * q), -.52 + .03 * q, -.0), rot=(math.pi, 0, 0)))
    fn = mat('#e07a50', 0, .35, '#8a2c3a', 4, sss=.4, sss_col='#ff8060', coat=.5)
    for q in range(6):
        h.append(plate([(-.03, 0), (.05, 0), (.02, .34 - .04 * abs(q - 2))], .02, fn, .005, 1, loc=(0, -.12 + q * .1, .28 - .012 * q * q), rot=(-.3 + .18 * q, 0, HALF)))
    group(h, loc=tuple(p + Vector((0, -.02, .02))), rot=(.12, 0, .1))
    for q in range(5):
        put(lambda q=q: V.coral('#d84a34', '#ffa080', None, q + 2), tuple(A['sh'][q % 2] + Vector((0, .1, .12 + .05 * q))), (.2, .3 * (-1) ** q, q), .22)
    loin(A, '#2c4a44', .55)
    hold(A, W.spear, 1, (-.12, .14, 0), .6, (0, 0, .15), 'tide')


def choir_siren():
    A = body(skin('#a8c0c0', '#5a8a90'), .92, .85, thin=True, pose='cast')
    robe(A, '#2c5058', '#d8c890', '#60ffe8', flare=.5, ragged=.6, seed=5)
    fingers(A, skin('#a8c0c0'), .022, .1)
    face('zombie', A, skin('#a8c0c0', '#5a8a90'), .95, '#70fff0', 6, hair='#1c3a44')
    ring(.3, .02, glow('#70fff0', 4), 60, 8, loc=tuple(A['top'] + Vector((0, .15, .4))), rot=(.25, 0, 0))
    ball(.055, dark(), loc=tuple(A['top'] + Vector((0, -.23, -.02))), scale=(.8, .4, 1.4))
    put(lambda: Q.charm('#2a5a66', '#60ffe0', 'book'), tuple(A['hand'][0] + Vector((0, -.12, .08))), (-.5, 0, -.2), .26)
    r = random.Random(4)
    for q in range(8):
        a = -.4 + q * .55
        x, z = 1.0 * math.cos(a) * (1 + .06 * q), 1.45 + .55 * math.sin(a * 1.3)
        ball(.045, glow('#a0fff4', 4), loc=(x, -.4, z), scale=(1.3, .7, 1))
        tube([(x + .05, -.4, z), (x + .05, -.4, z + .24)], .011, glow('#a0fff4', 4), 5)
    for q in range(6):
        curl([(-.3 + q * .12, .1, .3), (-.5 + q * .2, -.1, .1), (-.4 + q * .16, -.3, .02)], .05, mat('#3a6a40', 0, .4, coat=.6), flat=.4)


def lantern_ray():
    m = mat('#2c3a5a', .1, .3, '#5a6a9a', 3, coat=.8, runes=('#80fff0', 4, 9), sss=.2)
    o = spline([(0, -.7), (.35, -.6), (.9, -.2), (1.5, .1), (1.1, .3), (.4, .5), (0, .7), (-.4, .5), (-1.1, .3), (-1.5, .1), (-.9, -.2), (-.35, -.6)], 90, True)
    obs = [plate(o, .16, m, .05, 2, dome=.3)]
    group(obs, loc=(0, 0, 1.0), rot=(-.85, 0, 0))
    tube(spline([(0, .55, 1.4), (.2, .9, 1.3), (-.1, 1.2, .9), (.3, 1.2, .4)], 30), lambda t: .07 * (1 - .92 * t), m, 8)
    for s in (-1, 1):
        ball(.07, glow('#fff0a0', 5), loc=(s * .24, -.62, 1.02))
        tube(spline([(s * .12, -.72, .75), (s * .2, -.9, .6), (s * .1, -.98, .5)], 12), lambda t: .05 * (1 - .8 * t), m, 8)
    tube(spline([(0, -.35, 1.3), (0, -.7, 1.8), (0, -1.15, 1.75), (0, -1.25, 1.45)], 26), lambda t: .04 * (1 - .5 * t), m, 8)
    put(lambda: Q.charm('#ffe0a0', '#ffd070', 'lantern'), (0, -1.25, 1.15), (0, 0, 0), .3)
    point((0, -1.6, 1.1), 20, '#ffd890')
    for q in range(8):
        ball(.03 + .012 * (q % 3), glassy('#c0f8ff', .5), 12, 8, loc=(-1.0 + .3 * q, -.3, .4 + .22 * math.sin(q * 2)))


def coral_golem():
    golem('#6a8a88', '#60ffe0', kind='stone', seed=5)
    for q, (x, y, z, s, a) in enumerate(((-.62, .0, 1.62, .42, -.35), (.62, .0, 1.62, .42, .35), (0, .15, 1.9, .34, 0), (-.95, -.05, .95, .24, -.7), (.95, -.05, .95, .24, .7))):
        put(lambda q=q: V.coral(['#e0503c', '#e8a040', '#d86a9a'][q % 3], ['#ffa080', '#ffe0a0', '#ffc0e0'][q % 3], None, q + 3), (x, y, z), (0, a, q), s)
    for x, z, w in ((-.16, 1.1, .1), (.16, 1.1, .1), (0, .8, .12)):  # it was a town hall
        box((w * 1.4, .06, w * 2), lit('#ffc860', 2.5), .02, loc=(x, -.5, z))
    lathe([(0, .3), (.2, .0), (.22, -.02), (0, -.02)], mat('#8a3a34', .1, .6), 6, loc=(0, .1, 1.98), smooth=10)


def bell_diver():
    A = body(mat('#5a4a34', 0, .8, '#3a3024', 4, bump=[('weave', 22, .5)]), 1.2, 1.25, pose='claw', hunch=.3)
    fingers(A, mat('#5a3a24', 0, .7), .045, .1, 3)
    put(lambda: V.diver('helm'), tuple(A['top'] + Vector((0, 0, .1))), (.08, 0, .1), .52)
    br = BRASS()
    for i in (0, 1):
        ring(.12, .04, br, 24, 8, loc=tuple(A['hand'][i].lerp(A['elbow'][i], .25)), rot=(HALF, 0, 0))
        box((.3, .5, .16), IRONK(), .05, loc=tuple(A['foot'][i] + Vector((0, 0, .06))))
        for q in range(3):
            curl([tuple(A['hand'][i]), tuple(A['hand'][i] + Vector((.12 * (q - 1), -.14, -.12))), tuple(A['hand'][i] + Vector((.18 * (q - 1), -.04, -.42)))], .04, mat('#3a6a40', 0, .4, coat=.6), flat=.4)
    box((.5, .16, .36), IRONK(), .05, loc=(0, A['chest'].y - .1, 1.2))
    tube(spline([A['top'] + Vector((0, .2, .5)), A['top'] + Vector((.4, .5, .7)), (1.1, .5, 1.6), (1.0, .4, .5), (.6, .6, .05)], 40), .05, mat('#2c3038', 0, .6, bump=[('grain', 14, .8, (1, 1, 4))]), 8)
    eyes(.1, -.62, A['top'].z + .26, .045, '#70fff0', 7, False)
    point((0, -1.1, A['top'].z + .2), 9, '#70fff0')


def ash_comet():
    ro = mat('#3a3238', .1, .6, '#5a4a50', 3, cracks=(2.2, '#ff8a40', 8, .07), wear='#a89098', bump=[('noise', 6, .8)])
    rock(.72, ro, 5, 4, .16, loc=(0, 0, 1.0), facets=False)
    for s in (-1, 1):  # it is very tired
        ball(.15, mat('#fff4e0', 0, .1, coat=1, emit='#ffd0a0', emit_s=.7), loc=(s * .24, -.6, 1.1))
        ball(.155, ro, loc=(s * .24, -.6, 1.17), scale=(1.05, 1.02, .72))
        ball(.05, dark(), loc=(s * .24, -.74, 1.05))
        tube(spline([(s * .5, -.2, .8), (s * .75, -.4, .6), (s * .7, -.55, .4)], 12), lambda t: .1 * (1 - .3 * t), ro, 8)
    tube(spline([(-.14, -.72, .76), (0, -.75, .8), (.14, -.72, .76)], 10), .024, dark(), 6)
    r = random.Random(2)
    for q in range(16):
        a = r.uniform(-.5, .5)
        L = r.uniform(.8, 1.5)
        tube(spline([(a * .8, .5, 1.3), (a * 1.4 + .3, .7, 1.3 + L * .5), (a * 1.8 + .75, .8, 1.3 + L)], 16), lambda t: .13 * (1 - t) ** .7 + .004, glow(['#ff7a28', '#ffc060', '#a0b0ff', '#ff9a50'][q % 4], 2.4), 7)
    for q in range(20):
        ball(r.uniform(.015, .035), glow('#ffc890', 4), 8, 6, loc=(r.uniform(-1, 1.6), r.uniform(-.4, .6), r.uniform(.3, 2.6)))


def night_herald():
    A = seraph('celestial', '#a0b0ff', weapon=None, style=8, featherc='#3a4488')
    cloak(A, '#1c2250', 1.35, .3, 2)
    g = gold()

    def horn_():
        tube(spline([(0, 0, -.5), (0, 0, .3), (.0, 0, .9)], 20), lambda t: .05 + .03 * t, g, 14)
        lathe([(.07, 0), (.12, .15), (.34, .42), (.32, .42), (.1, .16)], g, 40, loc=(0, 0, .85), smooth=60, caps=False)
        plate(spline([(0, 0), (.5, -.08), (.46, -.6), (.24, -.5), (0, -.62)], 30, True), .02, mat('#2c3a8a', 0, .7, sheen=.4), .005, 1, loc=(.03, 0, .5), dome=.05)
    hold(A, horn_, 1, (-1.1, .5, 0), .72, (0, -.05, .1))
    put(lambda: Q.scroll('#d8dcf4', '#8090ff', '#a0b0ff'), tuple(A['hand'][0] + Vector((0, -.12, .16))), (0, .2, .1), .24)


def dusk_stag():
    def f():
        m = mat('#3a2c5a', .1, .35, '#c0607a', 2, (.42, .7), runes=('#ffe0c0', 4, 8), sheen=.4)

        def ex(P, S, feet):
            h = mat('#e8b080', .2, .3, '#a0608a', 3, emit='#ff9060', emit_s=.45)
            group(made(horns, 'antler', h, 0, .06, .9), tuple(P + Vector((.02, 0, .1))), (0, 0, -HALF))
            for q in range(9):
                a = q * .7
                ball(.035, glow(['#ffc080', '#ff80a0', '#a080ff'][q % 3], 4), loc=tuple(P + Vector((.1 + .5 * math.sin(a), .7 * math.cos(a * 1.3), .5 + .09 * q))))
        beast(m, .98, .98, .85, .5, 'stag', 'stub', '#ffd0a0', None, None, hs=1.05, leg=.75, es=6, claw='#1c1430', extra=ex)
        r = random.Random(5)
        for q in range(14):  # evening, following
            z = r.uniform(.05, .6)
            tube(spline([(r.uniform(-.6, .8), r.uniform(-.4, .4), z), (r.uniform(.6, 1.2), r.uniform(-.4, .4), z + .1), (r.uniform(1.2, 1.7), r.uniform(-.3, .3), z + r.uniform(-.1, .3))], 14), lambda t: .09 * math.sin(math.pi * (.1 + .9 * t)), mat(['#c0607a', '#5a4a9a', '#e09060'][q % 3], 0, 1, alpha=.28, emit=['#c0607a', '#5a4a9a', '#e09060'][q % 3], emit_s=.5, dirt=0), 8)
    return facing(f, .92)


def lost_warden():
    A = body(mat('#8a94b0', .1, .3, '#5a6488', 3, trans=.25, emit='#a0b8ff', emit_s=.12), 1.08, 1.0, pose='ready')
    plates(A, 'frost', 2, True, True)
    cowl(A, '#6a7498', '#d0e0ff', .37, '#c0c8e0')
    bracer(A, tier('frost')['m'], tier('frost')['t']), greave(A, tier('frost')['m'], tier('frost')['t'])
    cloak(A, '#5a6488', 1.4, .9, 6)
    loin(A, '#4a5478', .6)
    hold(A, G.sword, 1, (-.5, .35, 0), .52, (0, 0, .03), 'frost')
    put(lambda: Q.charm('#d0e4ff', '#a0c8ff', 'lantern'), tuple(A['hand'][0] + Vector((0, -.05, -.26))), (0, 0, 0), .26)
    r = random.Random(7)
    for q in range(26):  # coming apart at the edges
        a = r.uniform(0, TAU)
        ball(r.uniform(.012, .035), glow('#d0e0ff', 3), 8, 6, loc=(r.uniform(.5, .95) * math.cos(a), .3 * math.sin(a), r.uniform(.2, 2.1)))
    point(tuple(A['hand'][0] + Vector((0, -.3, -.2))), 10, '#c0d8ff')


def hush_dragon():
    H = dragon(mat('#c8c8d8', .1, .3, '#8a8aa8', 3, bump=[('scales', 10, .5)], coat=.4, wear='#ffffff'), mat('#f0f0f8', .1, .4), mat('#a8a8c8', 0, .5, sss=.4, sss_col='#ffffff'), '#4a4aff', '#5a5a78', headh='back', span=1.7)
    for q in range(4):  # silence, going in
        ring(.16 + .16 * q, .012, glow('#e0e4ff', 2.2), 60, 6, loc=tuple(H + Vector((0, -.75 - .2 * q, -.18))), rot=(.2, 0, 0))


# ------------------------------------------------------------------ bosses
def crooked_hind():
    def f():
        m = mat('#6a5a34', 0, .75, '#4a6a34', 2, (.45, .6), bump=[('grain', 6, .6)], sheen=.4)

        def ex(P, S, feet):
            b = mat('#5a4030', 0, .7, '#7a8a4a', 4, bump=[('grain', 5, .7)], wear='#c8b080')
            for s in (-1, 1):  # branches, none of them straight
                pts = [P + Vector((.02, s * .06, .1)), P + Vector((.1, s * .3, .38)), P + Vector((-.1, s * .42, .7)), P + Vector((.12, s * .75, .92)), P + Vector((0, s * .7, 1.35))]
                pl = spline(pts, 40)
                tube(pl, lambda t: .075 * (1 - .85 * t), b, 9)
                for i, (dx, dy, dz) in ((9, (-.2, .1, .34)), (16, (.25, .3, .12)), (22, (-.22, -.12, .4)), (28, (.1, .36, .18)), (34, (-.2, .1, .26))):
                    a = Vector(tuple(pl[i]))
                    tube(spline([a, a + Vector((dx * .7, s * dy * .4, dz * .4)), a + Vector((dx * .5, s * dy, dz))], 12), lambda t: .042 * (1 - .9 * t), b, 7)
                    for q in range(4):
                        plate(spline([(0, 0), (.06, .09), (0, .21), (-.06, .09)], 16, True), .012, mat(['#8aa83c', '#c8902c', '#6a8a34', '#b05a24'][(i + q) % 4], 0, .6, sss=.3, sss_col='#e0ff60'), .003, 1, loc=tuple(a + Vector((dx * .5, s * dy, dz)) + Vector((.05 * math.cos(q * 2), .05 * math.sin(q * 2), .03 * q))), rot=(q, q * 1.3, q * .7))
            for q in range(9):
                ball(.03, glow('#e0ff80', 5), loc=(-1.1 + q * .28, .5 * math.sin(q * 2), 1.3 + .4 * math.cos(q * 1.7)))
        beast(m, 1.05, 1.1, .82, .62, 'stag', 'stub', '#e0ff60', '#5a5030', None, hs=1.12, leg=.72, es=6, fl=.06, extra=ex, claw='#3a2c1c')
    return facing(f, .92)


def ringmaster():
    A = body(mat('#c8202c', 0, .6, '#8a1420', 4, sheen=.5, bump=[('weave', 34, .2)]), 1.0, .95, pose='raise', armlen=1.12)
    wh = mat('#f0ece8', 0, .6)
    fingers(A, wh, .026, .13)
    for i in (0, 1):
        ring(.085, .03, gold(), 24, 8, loc=tuple(A['hand'][i].lerp(A['elbow'][i], .2)), rot=(HALF, 0, 0))
        tube([A['knee'][i] + Vector((0, 0, .05)), A['foot'][i] + Vector((0, .15, .06))], .12, dark(), 14)
    plate(spline([(-.13, .3), (.13, .3), (.1, -.1), (0, -.22), (-.1, -.1)], 30, True), .03, mat('#f4f0e4', 0, .7), .01, 1, loc=(0, A['chest'].y - .09, 1.3), rot=(.1, 0, 0))
    for q in range(3):
        ball(.024, gold(), loc=(0, A['chest'].y - .13, 1.18 + q * .12))
    for s in (-1, 1):
        plate(spline([(0, 0), (.16, .04), (.18, .13), (.02, .1)], 20, True)[::s], .04, dark(), .01, 1, loc=(0, A['chest'].y - .12, 1.54), scale=(s, 1, 1)) if s > 0 else plate(spline([(0, 0), (-.16, .04), (-.18, .13), (-.02, .1)], 20, True)[::-1], .04, dark(), .01, 1, loc=(0, A['chest'].y - .12, 1.54))
    p = A['top']
    pale = mat('#e8e4ec', 0, .35, coat=.5, sss=.1)
    k = Clay((-.45, -.5, -.4), (.45, .45, .6), 80, .04)
    k.ball((0, 0, .1), (.17, .19, .23)).limb((0, -.05, -.02), (0, -.09, -.16), .11, .05)
    k.limb((0, -.18, .08), (0, -.26, .02), .03, .03)
    h = [k.mesh(pale)]
    for s in (-1, 1):
        h.append(ball(.045, dark(), loc=(s * .075, -.16, .12), scale=(1, .5, 1.3)))
        h.append(ball(.018, glow('#ff3040', 8), loc=(s * .075, -.185, .12)))
        h.append(tube([(s * .075, -.175, .2), (s * .075, -.18, .03)], lambda t: .014 * math.sin(math.pi * t) + .002, mat('#c8202c', 0, .5), 6))
        h.append(tube(spline([(0, -.2, -.02), (s * .12, -.22, -.03), (s * .2, -.18, .05), (s * .17, -.17, .09)], 18), lambda t: .022 * (1 - .7 * t), dark(), 7))
    h.append(tube(spline([(-.13, -.16, -.04), (0, -.19, -.1), (.13, -.16, -.04)], 14), .012, mat('#c8202c', 0, .4), 6))
    h.append(put(V.hat, (0, .02, .5), (-.06, .1, 0), .36, 'ring'))
    group([o for o in h if o.parent is None], loc=tuple(p + Vector((0, -.01, .1))), rot=(.0, 0, .1), scale=1.12)
    cloak(A, '#1c1420', 1.35, .15, 3)

    def cane():
        tube([(0, 0, -1.5), (0, 0, .75)], .05, dark(), 12)
        ball(.13, gold(), loc=(0, 0, .85))
    hold(A, cane, 1, (-.2, .5, 0), .62, (0, 0, .1))
    for q in range(9):  # cards in the air
        a = 2.9 - q * .34
        obs = [plate([(-.09, -.13), (.09, -.13), (.09, .13), (-.09, .13)], .012, mat('#f8f4ea', 0, .6), .004, 1), gem(.045, .02, mat('#c8202c' if q % 2 else '#1c1420', 0, .4), 4, loc=(0, -.012, 0))]
        group(obs, loc=(-.35 + 1.05 * math.cos(a), -.2, 1.75 + .62 * math.sin(a)), rot=(.3 * math.sin(q), a - HALF, .5 * math.cos(q * 2)))


def foreman():
    ir, br = mat('#4a4648', 1, .4, '#6a3a28', 4, (.5, .66), wear='#d8c8b8', bump=[('noise', 8, .35)]), BRASS()
    A = body(ir, 1.6, 1.5, pose='ready', neck=False, rough=0, sh=1.6)
    lathe([(.34, -.5), (.56, -.25), (.62, .1), (.5, .34), (.16, .42)], br, 36, loc=(0, 0, 1.42), scale=(1, .74, 1), smooth=40)
    f = [(.2 * math.cos(a), .2 * math.sin(a)) for a in np.linspace(0, TAU, 30, endpoint=False)]
    plate(f, .05, mat('#f8f0d8', 0, .4, coat=.6), .01, 1, loc=(0, -.47, 1.42))
    ring(.21, .045, ir, 44, 8, loc=(0, -.48, 1.42))
    for a, L in ((.6, .12), (2.3, .17)):
        tube([(0, -.51, 1.42), (L * math.sin(a), -.51, 1.42 + L * math.cos(a))], .013, dark(), 6)
    for q in range(12):
        a = TAU * q / 12
        ball(.012, dark(), 6, 4, loc=(.165 * math.cos(a), -.5, 1.42 + .165 * math.sin(a)))
    for i, s in ((0, -1), (1, 1)):
        cogwheel(.3, 14, br, .12, loc=tuple(A['sh'][i] + Vector((s * .1, -.2, .04))))
        ball(.2, ir, loc=tuple(A['elbow'][i])), ball(.2, ir, loc=tuple(A['knee'][i]))
        tube([A['knee'][i], A['foot'][i] + Vector((0, .2, .08))], .15, br, 14)
        lathe([(0, 0), (.1, 0), (.12, .55), (.17, .58), (.17, .68), (0, .68)], ir, 20, loc=(s * .42, .35, 1.75), rot=(-.1, s * .1, 0))
        for q in range(4):
            ball(.11 + .05 * q, mat('#b8b4bc', 0, 1, alpha=.4, dirt=0), 16, 10, loc=(s * (.5 + .1 * q), .4, 2.55 + .18 * q))
    z = 2.02
    lathe([(0, -.22), (.21, -.2), (.25, 0), (.22, .2), (0, .24)], br, 24, loc=(0, -.05, z), smooth=30)
    for s in (-1, 1):
        lathe([(0, -.03), (.075, -.03), (.075, .02), (0, .02)], glow('#ff8a20', 9), 20, 'Y', loc=(s * .1, -.29, z + .04))
        ring(.085, .025, ir, 24, 8, loc=(s * .1, -.3, z + .04))
    for q in range(6):
        box((.035, .05, .1), dark(), .008, loc=(-.11 + q * .044, -.285, z - .1))
    lathe([(0, .3), (.2, .28), (.27, .14), (.27, .04), (.38, .0), (.38, -.03), (0, -.03)], dark(), 30, loc=(0, -.05, z + .22), smooth=40)  # a very old bowler
    hold(A, W.handshake, 1, (-.5, .4, 0), .86, (0, 0, .1))
    ball(.14, br, loc=tuple(A['hand'][0]))
    put(V.punchcard, tuple(A['hand'][0] + Vector((0, -.2, .1))), (-.2, .2, -.1), .22)
    loin(A, '#5a3a20', .7)
    point((0, -1.2, 1.2), 14, '#ff9040')


def old_fathom():
    m = mat('#2c5a68', .1, .3, '#163440', 3, coat=.8, bump=[('noise', 7, .5), ('cells', 14, .3)], wear='#a0e8e0', cracks=(2.0, '#40ffe0', 1.4, .025))
    k = Clay((-1.3, -1.2, .0), (1.3, 1.0, 2.7), 135, .12)
    k.ball((0, .15, 1.75), (.62, .72, .8)).ball((0, -.1, 1.15), (.6, .56, .45)).ball((0, .3, 2.2), (.44, .55, .45))
    k.ball((0, -.62, .92), (.24, .3, .16), sub=True, k=.06)
    k.rough(.02, 5, 3)
    k.mesh(m)
    for s in (-1, 1):
        ball(.15, glow('#ffe070', 4), loc=(s * .42, -.48, 1.32))
        ball(.07, dark(), loc=(s * .45, -.61, 1.32), scale=(1.5, .5, .55))
        k2 = Clay((-.6, -.6, -.4), (.6, .6, .4), 40)
        ball(.19, m, loc=(s * .42, -.4, 1.42), scale=(1.1, 1, .7))
    T = mat('#f0e8d0', 0, .3, '#c0b080', 5)
    for q in range(14):
        a = TAU * q / 14
        cone(.035, 0, .18, T, 6, loc=(.21 * math.cos(a), -.66, .92 + .14 * math.sin(a)), rot=(HALF, 0, 0) if False else (0, HALF - a + math.pi, 0))
    r = random.Random(5)
    for q in range(10):
        a = math.pi * (1.02 + .96 * q / 9)
        d = Vector((math.cos(a), math.sin(a) * .7, 0))
        L = r.uniform(1.1, 1.5)
        up = q % 3 == 1
        P = [d * .35 + Vector((0, 0, .95)), d * .8 * L + Vector((0, 0, .5)), d * 1.2 * L + Vector((0, 0, .15 if not up else .9)), d * 1.35 * L + Vector((.2 * math.cos(q * 2), -.1, .1 if not up else 1.5)), d * (1.1 if not up else 1.0) * L + Vector((.35 * math.cos(q * 2), -.15, .08 if not up else 1.8))]
        PS = spline(P, 40)
        tube(PS, lambda t: .2 * (1 - .9 * t), m, 12)
        for i in range(8, 38, 4):
            p = PS[i]
            ring(.05 * (1 - i / 50), .018, mat('#e0b0a0', 0, .4), 14, 6, loc=(p[0], p[1] - .15 * (1 - i / 44), p[2]), rot=(.2, 0, 0))
    put(lambda: G.crown('tide', 9, .9), (0, .18, 2.62), (-.15, .08, 0), .42)
    for q in range(5):  # the town he lay down on
        x = -1.1 + q * .55
        lathe([(0, 0), (.12, 0), (.12, .32 + .1 * (q % 2)), (.16, .34 + .1 * (q % 2)), (0, .6 + .1 * (q % 2))], mat('#7a8a88', 0, .9, wear='#c0d8d0'), 6, loc=(x, -.95 + .12 * abs(q - 2), 0), rot=(0, .15 * (-1) ** q, 0), smooth=10)
    point((0, -1.7, 1.6), 24, '#60ffe0')


def ashmother():
    H = dragon(mat('#4a2c28', .2, .4, '#241614', 3, cracks=(2.2, '#ff6a18', 7, .06), bump=[('scales', 9, .7)], wear='#d88a60'), mat('#d88a40', .1, .4, emit='#ff6010', emit_s=.35), mat('#7a2414', 0, .5, '#3a100c', 3, sss=.5, sss_col='#ff6020', emit='#ff3a08', emit_s=.12), '#ffe060', '#e0c8a0', headh='up', span=2.0, breath='#ffa040')
    r = random.Random(2)
    for q, (x, y) in enumerate(((-.85, -.75), (-.35, -1.0), (.3, -1.05), (.85, -.8))):
        pr = [(.2 * math.sin(a) * (1 + .12 * math.cos(a)), -.26 * math.cos(a)) for a in np.linspace(0, math.pi, 26)]
        lathe(pr, mat('#6a2a1c', 0, .5, '#3a1410', 5, cracks=(4, '#ff8a20', 6, .06)), 30, loc=(x, y, .24), rot=(.1, .2 * (-1) ** q, 0), smooth=80)
    for q in range(34):
        ball(r.uniform(.05, .12), mat('#3a3230', 0, .95, cracks=(5, '#ff5a10', 4, .05)), 10, 6, loc=(r.uniform(-1.3, 1.3), r.uniform(-1.2, -.6), r.uniform(.02, .08)), scale=(1, 1, .6))
    for q in range(26):
        ball(r.uniform(.012, .03), glow(['#ff9030', '#ffd080', '#ff5a20'][q % 3], 4), 8, 6, loc=(r.uniform(-1.5, 1.5), r.uniform(-.8, .8), r.uniform(.4, 2.9)))
    point((0, -1.6, .8), 30, '#ff7a30')


def uncounted():
    """a tall figure made out of a great many small ones"""
    v = mat('#0c0c1c', .1, .4, '#1c1c3a', 3, dirt=0, fres=('#8090ff', .9), runes=('#d0d8ff', 5, 5))
    A = body(v, 1.15, 1.0, pose='cast', armlen=1.15, sh=1.7)
    robe(A, '#10102a', None, '#c0d0ff', z0=1.55, flare=.75, ragged=.5, cr=False, seed=9)
    fingers(A, v, .026, .2, 4)
    r = random.Random(12)

    def small(p, s, c):
        o = [ball(.05 * s, c, 10, 8, loc=tuple(Vector(p) + Vector((0, 0, .15 * s)))), tube([Vector(p) + Vector((0, 0, -.1 * s)), Vector(p) + Vector((0, 0, .1 * s))], lambda t: (.075 - .04 * t) * s, c, 8)]
        return o
    cs = [mat(k, 0, .6, emit=k, emit_s=e, dirt=.2) for k, e in (('#c0ccff', .5), ('#e0d0f0', .4), ('#8090d0', .35), ('#ffe8c0', .9))]
    for q in range(120):  # a robe of people
        a = r.uniform(math.pi, TAU)
        z = r.uniform(.05, 1.5)
        w = .34 + .5 * (1 - z / 1.6)
        small((w * math.cos(a), w * .62 * math.sin(a) - .04, z), r.uniform(.8, 1.3), cs[q % 4 if q % 9 else 3])
    p = A['top']
    ball(.23, v, loc=(0, p.y, p.z + .12), scale=(1, .95, 1.2))
    for q in range(13):  # where a face would be: candles
        a = q * 2.4
        d = .035 * math.sqrt(q)
        ball(.021, glow('#fff0c0', 8), loc=(d * math.cos(a) * 1.4, p.y - .215 + .3 * d * d, p.z + .13 + d * math.sin(a) * 1.7))
    ring(.52, .014, glow('#d0d8ff', 5), 90, 6, loc=(0, p.y + .15, p.z + .2))
    for q in range(24):
        a = TAU * q / 24
        L = .1 + .1 * (q % 3 == 0)
        tube([(.55 * math.cos(a), p.y + .15, p.z + .2 + .55 * math.sin(a)), ((.55 + L) * math.cos(a), p.y + .15, p.z + .2 + (.55 + L) * math.sin(a))], .01, glow('#ffe8c0' if q % 3 == 0 else '#d0d8ff', 4), 5)
    for i in (0, 1):
        for q in range(5):
            h = A['hand'][i] + Vector((r.uniform(-.14, .14), r.uniform(-.2, 0), .08 + r.uniform(0, .3)))
            small(h, .8, cs[3])
    point((0, -1.4, 2.0), 16, '#c0d0ff')


def monsters():
    D = {}
    A = D.__setitem__
    A('gander', P_(facing(gander, .9), 0))
    A('mimic', P_(lambda: mimic(), .32, .14))
    A('grand_mimic', P_(lambda: mimic(True), .3, .12))
    A('tin_soldier', P_(tin_soldier, .28))
    A('rust_hound', P_(rust_hound(), 0))
    A('cog_spider', P_(cog_spider, .35, .2))
    A('boiler_golem', P_(boiler, .25))
    A('brass_knight', P_(brass_knight, .28))
    A('reef_stalker', P_(reef_stalker, .3))
    A('choir_siren', P_(choir_siren, .22))
    A('lantern_ray', P_(lantern_ray, .3, .1))
    A('coral_golem', P_(coral_golem, .25))
    A('bell_diver', P_(bell_diver, .3))
    A('ash_comet', P_(ash_comet, .2))
    A('night_herald', P_(night_herald, .25))
    A('dusk_stag', P_(dusk_stag(), 0))
    A('lost_warden', P_(lost_warden, .28))
    A('hush_dragon', P_(hush_dragon, .3, 0))
    return D


def bosses():
    return {'crooked_hind': P_(crooked_hind(), 0), 'ringmaster': P_(ringmaster, .22), 'foreman': P_(foreman, .25), 'old_fathom': P_(old_fathom, .2, .05), 'ashmother': P_(ashmother, .28, .02), 'uncounted': P_(uncounted, .15)}


# ------------------------------------------------------------------ people: all of them animals, like everyone else in the vale
def npcs(person, animal, mask):
    D = {}
    hat = lambda c, r=.36, h=.2: (lambda A: put(lambda: lathe([(0, h), (r * .5, h), (r * .56, .03), (r, 0), (r, -.025), (r * .5, -.02)], mat(c, 0, .8, bump=[('weave', 24, .7)]), 44, smooth=40), tuple(A['top'] + Vector((0, -.02, .36))), (.08, .06, 0), 1.0))
    at = lambda A, s=0, v=(0, -.12, .12): tuple(A['hand'][s] + Vector(v))
    D['hob'] = P_(lambda: person('#c89a3c', None, animal('badger', '#7a6248', 1.0, '#3a2c20'), props=lambda A: (put(V.veil, tuple(A['top'] + Vector((0, 0, .36))), (.05, .05, 0), .42) if False else hat('#d8b868', .44)(A), put(lambda: V.jar('#e8a020', '#ffb030', '#5a9a50'), at(A), (0, 0, 0), .2), hold(A, lambda: V.smoker('steel'), 1, (0, 0, .3), .24, (0, -.05, -.08)))), .25)
    D['dorrit'] = P_(lambda: person('#8a5a44', None, animal('hare', '#8a6a4c', 1.0, '#c8a880'), props=lambda A: (cloak(A, '#ece4d4', 1.1, .2, 3), hold(A, lambda: tube(spline([(0, 0, -1.5), (0, 0, .9), (.1, 0, 1.25), (.36, 0, 1.3), (.42, 0, 1.0)], 40), .05, wood('oak'), 10), 1, (-.06, .06, 0), .72, (0, 0, .1)))), .25)
    D['marlowe'] = P_(lambda: person('#24406a', None, animal('fox', '#a8482c', 1.0, '#f0dcc0'), trim='#e8c050', w=1.05, props=lambda A: (cloak(A, '#1c2c4a', 1.3, 0, 1), put(lambda: plate(spline([(-.42, 0), (-.3, .1), (0, .32), (.3, .1), (.42, 0), (.2, -.03), (0, .03), (-.2, -.03)], 50, True), .22, mat('#1c2438', 0, .7, wear='#e8c050', sheen=.3), .05, 2), tuple(A['top'] + Vector((0, -.05, .32))), (.05, 0, 0), 1.05), hold(A, lambda: V.telescope(0), 1, (-.6, .6, 0), .3, (0, 0, .1)))), .28)
    D['pell'] = P_(lambda: person('#3a7a88', None, animal('bear', '#5a6a78', .98, '#a8b8c0'), trim='#80e0d8', robe_=False, props=lambda A: (put(G.tunic, (0, 0, 1.3), (0, 0, 0), (.5, .48, .43), G.hide_mats('voidhide')[0], 1), loin(A, '#24505a', .5), put(lambda: V.diver('helm'), at(A, 0, (-.05, -.1, -.05)), (0, 0, .2), .24), hold(A, W.spear, 1, (-.08, .1, 0), .56, (0, 0, .1), 'tide'))), .28)
    D['wenna'] = P_(lambda: person('#2c3474', None, animal('owl', '#8a7a9a', 1.0, '#e0d8f0'), trim='#c0c8ff', props=lambda A: (cloak(A, '#1c2250', 1.35, 0, 4), put(lambda: V.telescope(2), at(A, 1, (0, -.1, .15)), (0, .9, .2), .26), put(lambda: V.chart(True), at(A, 0, (.05, -.14, .05)), (-.5, 0, 0), .24))), .22)
    D['tack'] = P_(lambda: person('#8a2c54', None, animal('raven', '#2c2430', 1.0, '#5a4a6a'), trim='#f0c0d0', props=lambda A: (tube(spline([tuple(A['chest'] + Vector((-.25, -.1, .3))), tuple(A['chest'] + Vector((-.2, -.25, -.1))), tuple(A['chest'] + Vector((-.24, -.22, -.4)))], 20), .03, mat('#f0d040', 0, .6), 6, flat=.4), hold(A, lambda: put(W.last_stitch, (0, 0, 0), (0, 0, 0), 1) if False else V.shears('mithril'), 1, (-.3, .3, 0), .3, (0, 0, .1)), put(lambda: V.bolt('#a8b8f0', '#e8ecff', '#a0b8ff'), at(A), (-.3, 0, .3), .24))), .25)
    D['jack'] = P_(lambda: person('#5a4a2c', None, animal('bear', '#8a5a34', 1.05, '#c8a070'), w=1.35, b=1.4, robe_=False, props=lambda A: (put(G.tunic, (0, 0, 1.3), (0, 0, 0), (.66, .64, .43), G.hide_mats('leather')[0], 1), loin(A, '#c8b48c', .8), put(lambda: V.mug('#d8a030', '#fff8e4', 'oak'), at(A, 0, (0, -.12, .1)), (0, 0, .2), .2), put(lambda: V.mug('#d8a030', '#fff8e4', 'oak'), at(A, 1, (0, -.12, .1)), (0, 0, -.2), .2))), .22)
    D['sable'] = P_(lambda: person('#2c2c34', '#3a3a44', None, '#ffb060', tn='steel', trim='#ff9040', props=lambda A: (hold(A, lambda: (tube([(0, 0, -1.4), (0, 0, 1.0)], .035, tier('steel')['t'], 8), ball(.28, glassy('#ff9040', 1.6, .6), loc=(0, 0, 1.22), scale=(1, 1, 1.2))), 1, (-.12, .3, 0), .62, (0, 0, .1)), put(lambda: V.glassrose(), at(A), (0, 0, 0), .2))), .25)
    D['nim'] = P_(lambda: person('#5a3a9a', None, animal('hare', '#e8e4f0', .92, '#c0b8d8'), trim='#e0a0ff', props=lambda A: ([put(lambda k=k: V.sigil(k), (-.75 + q * .5, -.42, 1.5 + .25 * math.sin(q * 1.4)), (0, .1, .1), .15) for q, k in enumerate(('luck', 'mind', 'haste', 'aim'))], cloak(A, '#3a2468', 1.3, 0, 2))), .2)
    D['tamsin'] = P_(lambda: person('#7a4a2c', None, animal('badger', '#9a8a7a', .96, '#4a3a30'), robe_=False, props=lambda A: (put(G.tunic, (0, 0, 1.3), (0, 0, 0), (.52, .5, .43), G.hide_mats('boarhide')[0], 1), loin(A, '#5a3a24', .7), [ (ring(.09, .025, gold(), 24, 8, loc=tuple(A['top'] + Vector((s * .1, -.24, .28))), rot=(.4, 0, 0)), ball(.075, glassy('#a0e0ff', .3), loc=tuple(A['top'] + Vector((s * .1, -.235, .28))), scale=(1, .4, 1))) for s in (-1, 1)], hold(A, lambda: (tube([(0, 0, -.9), (0, 0, .6)], .07, tier('steel')['m'], 8), ring(.2, .075, tier('steel')['m'], 30, 8, loc=(0, 0, .8))), 1, (-.4, .3, 0), .5, (0, 0, .1)), put(lambda: V.clockheart(), at(A), (0, 0, 0), .2))), .25)
    D['quire'] = P_(lambda: person('#4a4038', '#5a4c40', None, '#ffe8c0', trim='#c8b080', props=lambda A: (put(lambda: Q.scroll(), at(A), (0, .2, .1), .24), hold(A, lambda: put(W.final_word, (0, 0, .4), (0, 0, 0), .6), 1, (0, .3, 0), .5, (0, 0, .05)))), .22)
    D['finch'] = P_(lambda: person('#a8342c', None, animal('fox', '#e0a040', .98, '#fff0d8'), trim='#f0d060', props=lambda A: (cloak(A, '#1f6a4a', 1.25, 0, 3), put(lambda: V.hat('minstrel'), tuple(A['top'] + Vector((0, .0, .38))), (.1, .12, .2), .34), put(V.lute, (.12, A['chest'].y - .34, 1.08), (0, -1.05, .1), .46))), .28)
    D['pompery'] = P_(lambda: person('#c8202c', None, animal('owl', '#c89060', 1.08, '#f8e8d0'), trim='#f0d060', w=1.15, b=1.15, props=lambda A: (cloak(A, '#6a1c5a', 1.35, 0, 4), put(lambda: V.hat('ring'), tuple(A['top'] + Vector((0, .0, .56))), (.05, .1, 0), .28), [put(V.ticket, at(A, 0, (-.08 + q * .08, -.14 - q * .02, .12)), (0, .3 * (q - 1), 0), .15) for q in range(3)])), .22)
    D['pim'] = P_(pim, .15)
    return D


def pim():
    """a small star, out of place, in a borrowed coat"""
    A = body(mat('#8a6a4a', 0, .85, '#6a4c34', 4, bump=[('weave', 26, .5)]), .8, .85, pose='ready', sh=1.1, st=.8) if False else None
    c = mat('#4a5a8a', 0, .85, '#34406a', 4, bump=[('weave', 26, .5)], sheen=.4)
    k = Clay((-1.0, -.8, -.05), (1.0, .8, 1.5), 110, .08)
    k.limb((0, 0, .3), (0, 0, .85), .46, .28)
    for s in (-1, 1):
        k.limb((s * .26, 0, .85), (s * .56, -.2, .48), .15, .16)
    k.box((0, 0, .02), (2, 2, .1), sub=True)
    k.mesh(c)
    g = mat('#fff0b8', 0, .3, '#ffd070', 2, coat=.6, emit='#ffd880', emit_s=1.0)
    o = [(math.cos(a) * (.62 if i % 2 == 0 else .34), math.sin(a) * (.62 if i % 2 == 0 else .34)) for i, a in enumerate(np.linspace(HALF, HALF + TAU, 10, endpoint=False))]
    h = [plate(spline(o, 90, True), .36, g, .14, 3)]
    for s in (-1, 1):
        h.append(ball(.06, mat('#1c1430', 0, .05, coat=1), loc=(s * .15, -.24, .02), scale=(1, .5, 1.3)))
        h.append(ball(.018, glow('#ffffff', 6), loc=(s * .15 + .02, -.28, .06)))
        h.append(ball(.055, mat('#ff9a70', 0, .5, emit='#ff8060', emit_s=.4), loc=(s * .27, -.22, -.09), scale=(1.2, .3, .8)))
    h.append(tube(spline([(-.08, -.25, -.1), (0, -.265, -.15), (.08, -.25, -.1)], 12), .018, mat('#7a3a20', 0, .5), 6))
    group(h, loc=(0, -.02, 1.38), rot=(.05, .08, .05))
    tube(spline([(-.34, -.1, .92), (0, -.34, .86), (.34, -.1, .92), (.0, .26, .95), (-.34, -.1, .92)], 40), .09, mat('#c84a34', 0, .9, '#f0d8a0', 1.4, (.49, .51), stretch=(6, 0, 0), sheen=.5), 10)
    plate([(-.09, 0), (.09, 0), (.11, -.42), (-.07, -.4)], .05, mat('#c84a34', 0, .9, sheen=.5), .015, 1, loc=(.14, -.34, .84), rot=(.1, 0, 0))
    for q in range(3):
        ball(.04, mat('#6a4a2c', 0, .5), loc=(0, -.42 + .03 * q, .68 - q * .17), scale=(1, .4, 1))
    for s in (-1, 1):
        ball(.13, g, loc=(s * .6, -.24, .42))
        ball(.19, mat('#5a3a20', 0, .6), loc=(s * .2, -.12, .09), scale=(1, 1.4, .6))
    r = random.Random(4)
    for q in range(12):
        ball(.018, glow('#fff0c0', 5), 8, 6, loc=(r.uniform(-.9, .9), r.uniform(-.4, .2), r.uniform(.6, 2.2)))
    point((0, -.9, 1.5), 10, '#ffe0a0')


# ------------------------------------------------------------------ the farmyard and the pets
def pets():
    S = {}
    b = lambda m, *a, **k: facing(lambda: beast(m(), *a, **k), .9)
    f = lambda fn, a=.9: facing(fn, a)
    S['herd_hens'] = P_(f(lambda: bird('#b85a28', '#7a3018', '#e0a030', 'hen')), 0)
    S['herd_geese'] = P_(f(lambda: bird('#f0eee8', '#c0bcb8')), 0)
    S['herd_goats'] = P_(b(lambda: skin('#c8b8a0'), .78, .74, .92, .34, 'stag', 'stub', '#201008', '#d8c8b0', hs=1.15, leg=.85, es=.3, fl=.06, extra=lambda P, S_, ft: (group(made(horns, 'back', mat('#8a7a60', 0, .5, '#4a3a2c', 4), 0, .06, .8), tuple(P + Vector((.02, 0, .1))), (0, 0, -HALF)), cone(.05, 0, .24, mat('#e8dcc8', 0, .9), 8, loc=tuple(P + Vector((-.26, 0, -.24))), rot=(math.pi, .2, 0)))), 0)
    S['herd_sheep'] = P_(f(lambda: sheep('#ece4d4', '#2c2420')), 0)
    S['herd_pigs'] = P_(b(lambda: skin('#e0a090', '#c88070'), .8, .5, 1.4, .02, 'boar', 'stub', '#201008', None, hs=1.1, leg=.9, es=.3), 0)
    S['herd_cattle'] = P_(b(lambda: mat('#8a5030', 0, .75, '#f0e8dc', 1.4, (.5, .53), sheen=.3), 1.05, .88, 1.3, .12, 'boar', 'whip', '#201008', '#8a5a3a', hs=1.15, leg=.95, es=.3, fl=.035, extra=lambda P, S_, ft: group(made(horns, 'bull', mat('#e8dcc0', 0, .4, '#5a4a3a', 4), 0, .1, .8), tuple(P + Vector((.02, 0, .1))), (0, 0, -HALF))), 0)
    S['herd_moonsheep'] = P_(f(lambda: sheep('#b8c4f0', '#3a4478', None, '#c0d0ff')), 0)
    S['herd_firehens'] = P_(f(lambda: (bird('#e05a18', '#7a1c10', '#ffc040', 'hen', '#ffe040', crest='#ffb020'), [flames((.85 + .06 * q, (q - 1) * .08, 1.0 + .06 * q), .5, .09, '#ff7a18', '#ffe080', 5, q, 4) for q in range(3)])), 0)
    S['herd_griffins'] = P_(b(lambda: skin('#c89a5c', '#8a6034'), .95, .85, 1.05, .25, 'cat', 'whip', '#ffd040', '#c89a5c', hs=1.05, leg=1.0, fl=.05, extra=lambda P, S_, ft: ([wing(s, None, mat('#8a6034', 0, .7), 1.25, 1.0, 1.0, .1, feathers=mat('#e0c898', 0, .7, '#8a6034', 4, bump=[('grain', 12, .4)])) for s in (-1, 1)] if False else None, tube(spline([P + Vector((-.16, 0, .02)), P + Vector((-.36, 0, .02)), P + Vector((-.42, 0, -.12))], 14), lambda t: .1 * (1 - .9 * t), mat('#e0a030', 0, .3, coat=.6), 12), [plate(spline([(0, 0), (.5, .3), (1.1, .9), (.8, .3), (.5, -.1)], 26, True), .05, mat('#e0c898', 0, .7, '#8a6034', 5, bump=[('grain', 9, .6, (3, 1, 1))]), .015, 1, loc=(-.3, s * .3, .95), rot=(-s * .5, 0, 0)) for s in (-1, 1)], [plate([(0, 0), (.07, .02), (.05, .24)], .03, mat('#e0c898', 0, .7), .008, 1, loc=tuple(P + Vector((.02, s * .1, .12))), rot=(-s * .2, 0, 0)) for s in (-1, 1)])), 0)
    S['herd_starrams'] = P_(f(lambda: sheep('#4a4c9a', '#1c1c40', '#ffe0a0', '#e0e8ff')), 0)

    def bee():
        k = Clay((-.8, -.9, -.6), (.8, .8, .8), 90, .06)
        k.ball((0, .15, 0), (.5, .52, .47)).ball((0, -.42, .1), (.3, .28, .28))
        o = k.mesh(mat('#e8a820', 0, .9, '#2c1c10', 1, (.49, .51), stretch=(0, 5, 0), sheen=.6))
        hair(o, '#f0c050', .09, 9000, 2, (0, .05, 0), '#3a2414', .012)
        for s in (-1, 1):
            ball(.11, mat('#140c08', 0, .04, coat=1), loc=(s * .15, -.62, .16), scale=(.8, .6, 1.2))
            tube(spline([(s * .08, -.6, .34), (s * .16, -.78, .55), (s * .26, -.84, .52)], 12), .018, dark(), 6), ball(.035, dark(), loc=(s * .26, -.84, .52))
            for q in range(2):
                plate(spline([(0, 0), (.3, .24), (.72, .3), (.66, .04), (.2, -.05)], 30, True) if s > 0 else spline([(0, 0), (-.3, .24), (-.72, .3), (-.66, .04), (-.2, -.05)], 30, True)[::-1], .014, mat('#ffffff', 0, .06, trans=.7, coat=1, emit='#fff0c0', emit_s=.12, dirt=0), .004, 1, loc=(s * .2, .05 + q * .16, .36 - .1 * q), rot=(-.4, 0, 0))
            for q in range(3):
                tube([(s * .2, -.2 + q * .2, -.36), (s * .32, -.26 + q * .2, -.55)], .03, dark(), 6)
    S['pet_bee'] = P_(bee, .3, .06)
    S['pet_lamb'] = P_(f(lambda: sheep('#fbf6ea', '#f0dcc8')), 0)

    def seal():
        m = mat('#a8b4c0', 0, .35, '#6a7888', 4, (.56, .7), coat=.6)
        k = Clay((-1.3, -.7, -.05), (1.4, .7, 1.4), 120, .1)
        k.path([(-.5, 0, .85), (-.35, 0, .45), (.2, 0, .32), (.8, 0, .22), (1.1, 0, .22)], [.24, .34, .34, .2, .06], n=18)
        k.ball((-.58, 0, 1.0), (.27, .25, .25)).ball((-.78, 0, .93), (.14, .15, .12))
        k.mesh(m)
        for s in (-1, 1):
            plate(spline([(0, 0), (.1, -.02), (.4, -.32), (.2, -.36), (-.04, -.12)], 22, True), .06, m, .02, 1, loc=(-.2, s * .32, .32), rot=(s * .9, 0, 0))
            plate(spline([(0, 0), (.32, .1), (.3, -.08)], 18, True), .05, m, .015, 1, loc=(1.05, s * .06, .22), rot=(HALF, 0, s * .4))
            ball(.055, mat('#0c0a10', 0, .03, coat=1), loc=(-.74, s * .145, 1.07))
            for q in range(3):
                tube([(-.88, s * .06, .92), (-.92, s * .3, .96 - q * .07)], .006, mat('#fff', 0, .5), 4)
        ball(.045, mat('#1c1418', 0, .1, coat=1), loc=(-.92, 0, .97), scale=(.7, 1.2, .8))
    S['pet_seal'] = P_(f(seal), 0)

    def moth():
        k = Clay((-.5, -.6, -.7), (.5, .6, .8), 80, .06)
        k.limb((0, 0, .1), (0, .05, -.45), .2, .09).ball((0, -.08, .32), (.18, .17, .17))
        hair(k.mesh(mat('#c8d0f0', 0, .9)), '#e8ecff', .09, 7000, 1, (0, .02, -.04), None, .011)
        mw = mat('#6a78c0', 0, .5, '#c0c8f4', 2.4, (.45, .6), sheen=.6, emit='#8090ff', emit_s=.25, bump=[('grain', 10, .4)])
        for s in (-1, 1):
            up = [(0, 0), (.3, .5), (.95, .85), (1.25, .7), (1.0, .2), (.5, -.05)]
            dn = [(0, 0), (.5, -.02), (.85, -.3), (.75, -.75), (.4, -.7), (.12, -.3)]
            for o, y in ((up, .06), (dn, .1)):
                oo = spline(o, 40, True)
                plate([(s * x, z) for x, z in (oo if s > 0 else oo[::-1])], .025, mw, .008, 1, dome=.08, loc=(s * .08, y, .05))
            lathe([(0, -.02), (.13, -.02), (.13, .02), (0, .02)], glow('#fff0c0', 2.4), 24, 'Y', loc=(s * .82, -.05, .56))
            lathe([(0, -.03), (.06, -.03), (.06, .02), (0, .02)], dark(), 20, 'Y', loc=(s * .82, -.06, .56))
            ball(.065, mat('#1c1430', 0, .04, coat=1), loc=(s * .08, -.22, .36))
            for q in range(7):
                tube([(s * (.05 + .035 * q), -.12, .46 + .05 * q), (s * (.12 + .035 * q), -.14, .44 + .05 * q)], .009, mat('#e8d8a0', 0, .7), 4)
            tube(spline([(s * .04, -.1, .45), (s * .16, -.12, .62), (s * .3, -.12, .8)], 12), .014, mat('#e8d8a0', 0, .7), 5)
    S['pet_moth'] = P_(moth, .25)
    S['pet_gull'] = P_(f(lambda: bird('#f4f4f2', '#8a96a4', '#f0b020', 'gull')), 0)

    def rag(c='#c8a888', c2='#8a5a7a'):
        m = mat(c, 0, .95, c2, 1.6, (.5, .52), bump=[('weave', 20, .8)], sheen=.4)
        k = Clay((-.8, -.6, -.05), (.8, .6, 1.9), 110, .05)
        k.ball((0, 0, .45), (.33, .27, .36)).ball((0, -.02, .98), (.3, .26, .27))
        for s in (-1, 1):
            k.limb((s * .26, 0, .62), (s * .5, -.1, .36), .1, .11).limb((s * .16, -.05, .2), (s * .24, -.36, .12), .13, .12)
            k.path([(s * .13, 0, 1.18), (s * .2, .02, 1.5), (s * (.2 if s < 0 else .42), .0, 1.78 if s < 0 else 1.6)], [.09, .1, .06], n=8)
        k.mesh(m)
        ball(.055, dark(), loc=(-.11, -.26, 1.04), scale=(1, .4, 1))
        lathe([(0, -.02), (.07, -.02), (.07, .02), (0, .02)], mat('#3a6ab0', 0, .3, coat=.6), 20, 'Y', loc=(.12, -.26, 1.04))
        for a in (0, HALF):
            tube([(.12 - .03 * math.cos(a), -.29, 1.04 - .03 * math.sin(a)), (.12 + .03 * math.cos(a), -.29, 1.04 + .03 * math.sin(a))], .007, mat('#fff', 0, .6), 4)
        tube(spline([(-.07, -.285, .9), (0, -.295, .87), (.07, -.285, .9)], 8), .01, dark(), 5)
        ball(.035, mat('#c84a5a', 0, .6), loc=(0, -.295, .96), scale=(1.2, .6, .9))
        h = [(0, -.1), (-.12, .02), (-.1, .1), (-.03, .11), (0, .06), (.03, .11), (.1, .1), (.12, .02)]
        plate(spline(h, 30, True), .04, mat('#d83a4a', 0, .8, bump=[('weave', 30, .5)]), .01, 1, loc=(0, -.28, .5))
        for q in range(7):
            tube([(-.24 + q * .02, -.2 - .01 * q, .72 - q * .07), (-.17 + q * .02, -.23 - .01 * q, .72 - q * .07)], .008, dark(), 4)
    S['pet_ragrabbit'] = P_(rag, .25)

    def toad():
        m = mat('#7a7a3c', 0, .5, '#5a4a28', 4, coat=.5, bump=[('hammer', 9, 1), ('noise', 12, .5)], wear='#c8c070')
        k = Clay((-1.0, -.9, -.05), (1.0, .9, 1.2), 110, .1)
        k.ball((0, .1, .42), (.62, .6, .42)).ball((0, -.42, .5), (.5, .36, .28))
        for s in (-1, 1):
            k.ball((s * .28, -.42, .76), (.15, .16, .15)).limb((s * .5, .2, .4), (s * .8, -.1, .2), .2, .12).limb((s * .8, -.1, .2), (s * .72, -.4, .06), .1, .08).limb((s * .36, -.4, .3), (s * .44, -.62, .06), .11, .07)
        k.mesh(m)
        for s in (-1, 1):
            ball(.12, mat('#f0b020', 0, .05, coat=1, emit='#f0a010', emit_s=.3), loc=(s * .29, -.5, .8)), ball(.05, dark(), loc=(s * .3, -.605, .8), scale=(1.7, .5, .6))
        tube(spline([(-.42, -.66, .5), (0, -.8, .42), (.42, -.66, .5)], 20), .02, dark(), 6)
        put(lambda: V.mug('#d8a030', '#fff8e4', 'oak'), (.05, .25, 1.0), (-.1, .2, 0), .26)
    S['pet_toad'] = P_(toad, .3, .12)

    def glassbird():
        gl = lambda c, e=.3: glassy(c, e, .75)
        k = Clay((-.9, -.5, -.5), (.9, .5, .8), 90, .08)
        k.ball((0, 0, 0), (.42, .3, .32)).ball((-.36, 0, .3), (.22, .2, .2)).limb((.3, 0, .02), (.8, 0, .12), .15, .03)
        k.mesh(gl('#80d8ff'))
        cone(.05, 0, .2, mat('#ffd060', .2, .1, coat=1), 8, loc=(-.55, 0, .3), rot=(0, -HALF, 0))
        for s in (-1, 1):
            ball(.03, dark(), loc=(-.44, s * .17, .36))
            for q in range(4):
                plate(spline([(0, 0), (.3, .1), (.62 - .08 * q, .02), (.3, -.08)], 20, True), .03, gl(['#ff90c0', '#ffd060', '#90ffb0', '#b090ff'][q], .5), .01, 1, loc=(-.05, s * (.3 + .02 * q), .14 - q * .09), rot=(-s * .3, -.3 + .1 * q, 0))
            tube([(0, s * .1, -.3), (.0, s * .1, -.5)], .02, gold(), 6)
        tube([(-.3, 0, -.52), (.35, 0, -.52)], .035, wood('oak'), 8)
    S['pet_glassbird'] = P_(f(glassbird), 0)

    def teapot(bird_=False):
        ch, bl = mat('#f8f6f0', 0, .1, coat=1, sss=.1), mat('#5a3ab0', 0, .2, coat=1)
        lathe(spline([(0, .1), (.36, .1), (.62, .42), (.56, .78), (.3, .94), (.28, .98)], 44), ch, 50, smooth=60)
        lathe([(.3, .98), (.2, 1.1), (0, 1.14)], ch, 40, smooth=60), ball(.075, gold(), loc=(0, 0, 1.2))
        tube(spline([(-.5, 0, .4), (-.8, 0, .52), (-.88, 0, .84), (-1.02, 0, .95)], 24), lambda t: .13 * (1 - .5 * t), ch, 14)
        tube(spline([(.54, 0, .74), (.92, 0, .8), (.92, 0, .4), (.58, 0, .32)], 24), .06, ch, 10)
        ring(.6, .02, gold(), 70, 6, loc=(0, 0, .56), rot=(HALF, 0, 0))
        for s in (-1, 1):
            ball(.055, dark(), loc=(s * .17, -.54, .64), scale=(1, .4, 1.3)), ball(.016, glow('#fff', 6), loc=(s * .17 + .02, -.565, .68))
            tube([(s * .3, -.1, .18), (s * .34, -.18, 0)], .055, gold(), 8)
            curl([(s * .1, -.5, .5), (s * .24, -.56, .47), (s * .32, -.5, .53)], .03, mat('#5a3a20', 0, .7))
        for q in range(4):
            tube([(-1.04 - .06 * q + .05 * math.sin(t * 6 + q), 0, 1.0 + t * (.5 + .1 * q)) for t in np.linspace(0, 1, 16)], lambda t: .05 * math.sin(math.pi * t) + .003, mat('#e0d0ff', 0, 1, alpha=.4, emit='#c0a0ff', emit_s=.8, dirt=0), 6)
        plate([(math.cos(a) * (.13 if i % 2 == 0 else .05), math.sin(a) * (.13 if i % 2 == 0 else .05)) for i, a in enumerate(np.linspace(HALF, HALF + TAU, 10, endpoint=False))], .02, bl, .004, 1, loc=(0, -.6, .36))
    S['pet_teapot'] = P_(teapot, .3, .08)

    def clockmouse():
        m, br = TIN(), BRASS()
        k = Clay((-1.0, -.6, -.05), (1.0, .6, 1.0), 100, .05)
        k.ball((.15, 0, .4), (.5, .32, .34)).limb((-.2, 0, .42), (-.72, 0, .3), .24, .08)
        k.mesh(m)
        for s in (-1, 1):
            lathe([(0, -.03), (.2, -.03), (.22, 0), (0, .03)], br, 30, 'X', loc=(-.2, s * .24, .74), rot=(0, 0, HALF * .8 * s))
            ball(.045, glow('#50d8ff', 5), loc=(-.52, s * .15, .46))
            cogwheel(.16, 10, br, .06, loc=(.4, s * .3, .16), rot=(0, 0, 0 if s < 0 else math.pi)), cogwheel(.12, 9, br, .06, loc=(-.2, s * .26, .12), rot=(0, 0, 0 if s < 0 else math.pi))
        ball(.05, dark(), loc=(-.79, 0, .29))
        tube([(.62 + .3 * t + .06 * math.cos(t * 40), .06 * math.sin(t * 40), .42 + .3 * t) for t in np.linspace(0, 1, 90)], .022, br, 6)
        group([tube([(0, 0, 0), (0, 0, .28)], .035, br, 8), ring(.11, .04, br, 24, 8, loc=(.1, 0, .36)), ring(.11, .04, br, 24, 8, loc=(-.1, 0, .36))], loc=(.2, 0, .7))
    S['pet_clockmouse'] = P_(f(clockmouse, .7), 0)

    def book():
        put(lambda: Q.charm('#7a2c34', '#ffd060', 'book'), (0, 0, .75), (.2, -.1, 0), .72)
        for s in (-1, 1):
            ball(.13, mat('#fff8e8', 0, .06, coat=1), loc=(s * .2, -.36, 1.02)), ball(.055, dark(), loc=(s * .18, -.48, 1.0))
            tube([(s * .24, -.05, .16), (s * .3, -.12, 0)], .055, mat('#5a2028', 0, .6), 8)
        T = mat('#fff8e0', 0, .3)
        for q in range(7):
            cone(.045, 0, .13, T, 6, loc=(-.33 + q * .11, -.36, .68), rot=(math.pi, 0, 0))
        tube(spline([(.1, -.3, .5), (.18, -.55, .4), (.2, -.62, .14)], 12), .07, mat('#c8202c', 0, .5, sheen=.4), 8, flat=.3)
    S['pet_book'] = P_(book, .3, .06)

    def songbird():
        bird('#4a90d0', '#e8a04a', '#3a3a3a', 'gull', '#201008', legs=True)
        for q, (x, z) in enumerate(((-1.0, 1.5), (-1.15, 1.85), (-.8, 1.95))):
            ball(.055, glow('#ffd870', 3), loc=(x, -.1, z), scale=(1.3, .7, 1)), tube([(x + .06, -.1, z), (x + .06, -.1, z + .26)], .014, glow('#ffd870', 3), 5)
    S['pet_songbird'] = P_(f(songbird), 0)
    S['pet_goose'] = P_(f(lambda: bird('#f0c040', '#d08a18', '#f08020', 'goose')), 0)
    S['pet_dapple_fawn'] = P_(b(lambda: mat('#8a7a44', 0, .8, '#f0e8c8', 9, (.66, .7), sheen=.4), .62, .72, .7, .4, 'stag', 'stub', '#201008', '#8a7a48', hs=1.25, leg=.75, es=.3, fl=.035, extra=lambda P, S_, ft: [plate(spline([(0, 0), (.05, .08), (0, .19), (-.05, .08)], 14, True), .012, mat(['#8ab83c', '#d09a30'][q % 2], 0, .6, sss=.3), .003, 1, loc=tuple(P + Vector((.02 + .05 * math.cos(q * 2), .08 * math.sin(q * 2), .14))), rot=(q, q * .8, q)) for q in range(7)]), 0)
    S['pet_white_rabbit'] = P_(b(lambda: skin('#f4f0f0'), .5, .36, 1.2, .1, 'hare', 'stub', '#e02040', '#ffffff', hs=1.25, leg=.85, es=3, fl=.05, extra=lambda P, S_, ft: put(lambda: V.hat('ring') if False else plate(spline([(-.2, .1), (0, .02), (.2, .1), (.2, -.1), (0, -.02), (-.2, -.1)], 26, True), .06, mat('#c8202c', 0, .5, sheen=.5), .02, 1), tuple(P + Vector((-.06, 0, -.26))), (0, 0, HALF), .8)), 0)

    def tinrobin():
        m, rd = TIN(), mat('#d8402c', .6, .25, wear='#ffd0c0', coat=.8)
        ball(.4, m, loc=(0, .05, .55), scale=(1, 1, 1.05)), ball(.33, rd, loc=(0, -.12, .5), scale=(1, .95, .95)), ball(.27, m, loc=(0, -.05, 1.0))
        ball(.17, rd, loc=(0, -.2, .93))
        cone(.05, 0, .2, BRASS(), 6, loc=(0, -.3, 1.0), rot=(HALF, 0, 0))
        for s in (-1, 1):
            lathe([(0, -.03), (.055, -.03), (.055, .02), (0, .02)], glow('#ffc040', 4), 16, 'Y', loc=(s * .11, -.28, 1.08))
            plate(spline([(0, .1), (s * .16, .0), (s * .12, -.4), (0, -.5)], 24, True)[::s], .05, m, .015, 1, loc=(s * .37, .05, .72), rot=(0, 0, s * 1.2))
            tube([(s * .12, 0, .2), (s * .12, -.02, .02)], .024, BRASS(), 6)
            for q in range(5):
                ball(.02, BRASS(), 8, 6, loc=(s * (.3 - .02 * q), -.18 + .02 * q, .72 - .09 * q))
        group([tube([(0, 0, 0), (0, .24, 0)], .035, BRASS(), 8), ring(.1, .035, BRASS(), 24, 8, loc=(.09, .32, 0), rot=(0, 0, HALF)), ring(.1, .035, BRASS(), 24, 8, loc=(-.09, .32, 0), rot=(0, 0, HALF))], loc=(0, .4, .6))
    S['pet_tin_robin'] = P_(tinrobin, .35, .06)

    def squid():
        m = mat('#c06a8a', 0, .3, '#7a3a7a', 4, coat=.8, sss=.3, sss_col='#ff80c0', runes=('#ffe0f0', 7, 1.2))
        k = Clay((-.8, -.7, -.2), (.8, .7, 1.8), 100, .08)
        k.ball((0, 0, .9), (.42, .4, .55)).ball((0, 0, .5), (.38, .36, .24))
        k.mesh(m)
        for s in (-1, 1):
            plate(spline([(0, 0), (s * .3, .1), (s * .26, .42), (0, .5)], 24, True)[::s], .05, m, .02, 1, loc=(s * .22, .05, 1.05))
            ball(.13, mat('#fff4e0', 0, .05, coat=1, emit='#ffe0a0', emit_s=.3), loc=(s * .19, -.32, .6)), ball(.065, dark(), loc=(s * .2, -.43, .6), scale=(1.2, .5, .8))
        for q in range(8):
            a = TAU * q / 8 + .2
            tube(spline([(.2 * math.cos(a), .2 * math.sin(a), .4), (.45 * math.cos(a), .4 * math.sin(a), .15), (.6 * math.cos(a), .5 * math.sin(a), .1), (.7 * math.cos(a + .3), .6 * math.sin(a + .3), .3)], 18), lambda t: .08 * (1 - .85 * t), m, 8)
    S['pet_squid'] = P_(squid, .25, .06)
    S['pet_ash_hatchling'] = P_(lambda: dragon(mat('#4a3430', .1, .4, '#241614', 3, cracks=(2.4, '#ff7a20', 6, .05), bump=[('scales', 10, .6)], wear='#e0a080'), mat('#e09a50', .1, .4, emit='#ff7010', emit_s=.25), mat('#8a3420', 0, .5, sss=.4, sss_col='#ff6020'), '#ffe060', '#e8d0a8', span=1.0), .3)

    def someone():
        v = mat('#1c1c40', .1, .4, '#3a3a7a', 3, fres=('#a0b0ff', .8), runes=('#e0e8ff', 6, 5))
        k = Clay((-.7, -.6, -.05), (.7, .6, 1.5), 100, .1)
        k.limb((0, 0, .2), (0, 0, .7), .32, .2).ball((0, 0, 1.0), (.27, .25, .28))
        for s in (-1, 1):
            k.limb((s * .22, 0, .65), (s * .42, -.12, .4), .08, .09)
        k.box((0, 0, 0), (2, 2, .08), sub=True)
        k.mesh(v)
        for s in (-1, 1):
            ball(.04, glow('#fff0c0', 7), loc=(s * .09, -.24, 1.04))
        ball(.09, glow('#ffe8b0', 5), loc=(-.42, -.24, .48))
        ring(.36, .01, glow('#d0d8ff', 4), 60, 6, loc=(0, .08, 1.1))
        point((-.4, -.6, .6), 4, '#ffe0a0')
    S['pet_someone'] = P_(someone, .2)

    def bear():
        m = mat('#e8b060', 0, .95, '#c88a40', 5, sheen=.7, bump=[('noise', 20, .8)])
        k = Clay((-.9, -.8, -.05), (.9, .7, 1.8), 110, .07)
        k.ball((0, 0, .5), (.42, .36, .42)).ball((0, -.03, 1.12), (.36, .33, .32)).ball((0, -.3, 1.03), (.16, .13, .12))
        for s in (-1, 1):
            k.ball((s * .28, 0, 1.4), (.13, .07, .13), k=.04).limb((s * .34, -.02, .72), (s * .62, -.2, .5), .13, .14).limb((s * .22, -.1, .2), (s * .36, -.45, .16), .16, .17)
        hair(k.mesh(m), '#f0c078', .045, 9000, 1, (0, .02, -.03), '#c88a40', .01)
        for s in (-1, 1):
            ball(.045, dark(), loc=(s * .13, -.33, 1.18))
            ball(.11, mat('#f8e0b0', 0, .9), loc=(s * .37, -.6, .17), scale=(1, .35, 1))
        ball(.045, dark(), loc=(0, -.44, 1.07), scale=(1.3, .7, .9))
        tube(spline([(-.07, -.4, .97), (0, -.42, .95), (.07, -.4, .97)], 8), .012, dark(), 5)
        for s in (-1, 1):
            plate(spline([(0, 0), (s * .2, .12), (s * .22, -.12)], 20, True)[::s], .07, mat('#d8283c', 0, .4, sheen=.6), .025, 1, loc=(0, -.36, .8))
        lathe([(0, -.03), (.16, -.03), (.16, .03), (0, .03)], mat('#c8d0dc', 1, .2, wear='#fff'), 30, 'Y', loc=(.2, -.42, .48))
        for s in (-1, 1):
            plate([(-.05, 0), (.05, 0), (.06, -.26), (0, -.2), (-.06, -.26)], .02, mat('#3a5ab0', 0, .6), .005, 1, loc=(.2 + s * .06, -.4, .38), rot=(0, -s * .2, 0))
    S['pet_bear_plush'] = P_(bear, .28, .05)
    return S
