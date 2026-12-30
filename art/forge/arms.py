"""Spears, maces, claws, halberds, crossbows, chakrams and wands, and the one-off weapons that belong with them."""
from .core import *
from . import gear as G
from .gear import tier, leather, wood, blade, edge_rows, haft, axe_head, SPEC, METALS, HALF
from .legends import curl, shine, collar, motes, gold, dark


def lit(c, s=3):
    return mat(c, 0, .4, emit=c, emit_s=s, dirt=0)


def glassy(c, e=.5, t=.7):
    return mat(c, 0, .05, trans=t, ior=1.45, coat=1, emit=c, emit_s=e, dirt=0)


# ------------------------------------------------------------------ metal tiers
def spear(tn):
    M = tier(tn)
    i = METALS.index(tn) if tn in METALS else 6
    haft(M, -1.75, .85, .05)
    k = ['leaf', 'taper', 'waist', 'winged', 'broad', 'taper', 'barbed', 'leaf', 'winged', 'flame'][i % 10]
    blade(edge_rows(.95, .2 if i != 4 else .24, k, n=46, z0=.9, tip=.45), M['m'], .06, .45)
    lathe([(.05, -.16), (.1, -.12), (.115, .0), (.09, .1), (.05, .16)], M['t'], 20, loc=(0, 0, .86))
    if i in (3, 5, 6, 8, 9):
        for s in (-1, 1):
            curl([(s * .05, 0, .84), (s * .3, 0, .92), (s * .36, 0, 1.18 + .05 * (i % 3))], .06, M['t'])
    if i in (1, 2, 4, 7):
        fl = mat(['#7a2a20', '#24407a', '#24407a', '#1f6a44', '#1f6a44', '#1f6a44', '#1f6a44', '#7a3a18'][i], 0, .8, sheen=.5, bump=[('grain', 12, .7)])
        for q in range(7):
            a = TAU * q / 7
            curl([(.05 * math.cos(a), .05 * math.sin(a), .72), (.2 * math.cos(a), .2 * math.sin(a), .56), (.13 * math.cos(a), .13 * math.sin(a), .3)], .055, fl)
    if SPEC[tn][3]:
        G.gem(.075, .06, M['g'], loc=(0, -.12, .86))
    if SPEC[tn][4]:
        G.glow_strip(M, .5, 1.0, .018)
    cone(.05, 0, .26, M['t'], 8, loc=(0, 0, -1.75), rot=(math.pi, 0, 0))


def mace(tn):
    M = tier(tn)
    i = METALS.index(tn) if tn in METALS else 6
    haft(M, -1.2, .6, .062)
    z = .9
    if i == 0:
        ball(.36, M['m'], loc=(0, 0, z))
        for q in range(14):
            a, b = q * 2.4, math.acos(1 - 2 * (q + .5) / 14)
            v = Vector((math.sin(b) * math.cos(a), math.sin(b) * math.sin(a), math.cos(b)))
            ball(.075, M['t'], loc=tuple(Vector((0, 0, z)) + v * .35))
    elif i in (1, 6, 9):
        ball(.3, M['m'], loc=(0, 0, z), scale=(1, 1, 1.1))
        for q in range(18):
            a, b = q * 2.4, math.acos(1 - 2 * (q + .5) / 18)
            v = Vector((math.sin(b) * math.cos(a), math.sin(b) * math.sin(a), math.cos(b)))
            c = cone(.085, 0, .34 if i != 1 else .24, M['t'] if i == 1 else M['m'], 6 if i != 9 else 4, loc=tuple(Vector((0, 0, z)) + v * .25))
            c.rotation_euler = v.to_track_quat('Z', 'Y').to_euler()
    else:
        n = {2: 6, 3: 6, 4: 7, 5: 8, 7: 6, 8: 8}[i]
        o = {2: [(0, -.36), (.2, -.3), (.36, 0), (.2, .32), (0, .38)], 3: [(0, -.4), (.16, -.3), (.42, .12), (.2, .16), (.1, .42), (0, .44)], 4: [(0, -.36), (.3, -.32), (.4, -.12), (.4, .12), (.3, .32), (0, .36)],
             5: [(0, -.38), (.3, -.24), (.2, -.08), (.4, .06), (.16, .3), (0, .42)], 7: [(0, -.34), (.34, -.2), (.4, .1), (.26, .26), (0, .3)], 8: [(0, -.44), (.18, -.26), (.4, .3), (.18, .2), (0, .46)]}[i]
        lathe([(.0, -.36), (.13, -.34), (.16, 0), (.13, .34), (0, .36)], M['t'], 24, loc=(0, 0, z))
        for a in range(n):
            q = TAU * (a + .5) / n
            plate(o, .075, M['m'], .026, 1, loc=(.1 * math.cos(q), .1 * math.sin(q), z), rot=(0, 0, q))
    collar(M['t'], z - .4, .1, .08)
    if i >= 2:
        cone(.09, 0, .26, M['t'], 8, loc=(0, 0, z + .34))
    if SPEC[tn][3]:
        ball(.1, M['g'], loc=(0, 0, z + .46))


def claws(tn):
    """a pair of hand claws, one behind the other"""
    M = tier(tn)
    i = METALS.index(tn) if tn in METALS else 6
    n = 3 if i < 6 else 4
    for h, (ox, oy, rz, s) in enumerate(((-.42, .45, -.34, .92), (.3, -.1, .2, 1.0))):
        obs = []
        for q in range(n):
            x = (q - (n - 1) / 2) * .25
            L = 1.15 - .12 * abs(q - (n - 1) / 2)
            P = spline([(x, 0, .1), (x * 1.12, -.08, .1 + L * .45), (x * 1.24, .02, .1 + L * .8), (x * 1.3, .2, .1 + L)], 26)
            obs.append(tube(P, lambda t: .088 * (1 - t ** 2.2) + .004, M['m'], 8, 30, flat=.42))
            if i in (4, 6, 9):
                obs.append(cone(.045, 0, .2, M['t'], 6, loc=(x + .07, -.02, .45), rot=(0, 1.1, 0)))
            if SPEC[tn][4]:
                obs.append(tube([P[2] + Vector((0, -.045, 0)), P[16] + Vector((0, -.04, 0))], .016, lit(M['glow'], 5), 6))
        w = .25 * n * .5 + .08
        obs.append(box((w * 2, .2, .22), M['t'], .05, loc=(0, 0, .02)))
        obs.append(tube(spline([(-w * .9, 0, -.05), (-w * .95, .04, -.4), (0, .06, -.5), (w * .95, .04, -.4), (w * .9, 0, -.05)], 30), .06, M['t'], 10))
        obs.append(tube([(-w * .8, .05, -.34), (w * .8, .05, -.34)], .075, M['l'], 12))
        for s_ in (-1, 1):
            obs.append(tube([(s_ * w * .6, .05, -.5), (s_ * w * .5, .1, -.95)], .05, M['l'], 8, flat=.5))
        obs.append(ring(w * .55, .05, M['l'], 30, 8, loc=(0, .1, -.95), rot=(HALF, 0, 0)))
        if SPEC[tn][3]:
            obs.append(gem(.085, .07, M['g'], loc=(0, -.12, .03)))
        group(obs, loc=(ox, oy, -.18 + .1 * h), rot=(0, rz, 0), scale=s)


def halberd(tn):
    M = tier(tn)
    i = METALS.index(tn) if tn in METALS else 6
    haft(M, -2.0, .95, .055)
    axe_head(M, i, 1, .85, z=.95)
    blade(edge_rows(.85, .13, 'leaf' if i % 2 else 'taper', n=40, z0=1.18, tip=.5), M['m'], .055, .4)
    if i in (0, 1):
        cone(.1, 0, .5, M['m'], 4, loc=(-.06, 0, .95), rot=(0, -HALF, 0))
    else:
        o = [(0, .12), (-.3, .16), (-.62, -.02), (-.72, -.3), (-.46, -.12), (-.2, -.1), (0, -.12)]
        plate(o, .09, M['m'], .034, 1, loc=(0, 0, .95), smooth=20)
    box((.2, .18, .46), M['t'], .04, loc=(0, 0, .97))
    if SPEC[tn][3]:
        gem(.085, .07, M['g'], loc=(0, -.11, .97))
    if i in (2, 4, 7, 8):
        c = mat({2: '#28468a', 4: '#8a6a20', 7: '#1f6a50', 8: '#d8d0f0'}[i], 0, .8, bump=[('weave', 20, .4)], sheen=.3)
        plate(spline([(0, 0), (-.42, -.1), (-.38, -.5), (-.5, -.9), (-.2, -.66), (0, -.7)], 40, True), .03, c, .008, 1, loc=(-.03, 0, .62), dome=.04)
    if SPEC[tn][4]:
        G.glow_strip(M, .45, 1.26, .016)


# ------------------------------------------------------------------ crossbows
def crossbow(w, tn, size=1.0, twin=False, style=0):
    """stock along z, pointing up; the bow lies across"""
    M = tier(tn)
    W = wood(w) if w in G.WOODS else tier(w)['m']
    L = 1.7 * size
    k = Clay((-.35, -.3, -L), (.35, .6, .9), 100, .06)
    k.box((0, 0, 0), (.09, .1, .78), .05)
    k.limb((0, .02, -.55), (0, .16, -L + .15), .12, .1).ball((0, .2, -L + .14), (.12, .2, .16))
    k.limb((0, .08, -.5), (0, .36, -.72), .07, .06)
    k.mesh(W)
    box((.07, .05, 1.5), M['t'], .015, loc=(0, -.12, .02))
    half = .95 * size
    P = spline([(-half, .02, .28), (-half * .62, 0, .6), (0, 0, .78), (half * .62, 0, .6), (half, .02, .28)], 60)
    tube(P, lambda t: .03 + .06 * math.sin(math.pi * t) ** .7, M['m'], 8, 30, flat=.65)
    st = mat('#e0d8c4', 0, .6, dirt=0) if style < 3 else lit(M['glow'], 2)
    tube([P[0], (0, -.12, -.18), P[-1]], .016, st, 6)
    box((.24, .24, .2), M['t'], .04, loc=(0, 0, .74))
    for s in (-1, 1):
        ball(.05, M['t'], loc=tuple(P[0 if s < 0 else -1]))
        if style >= 2:
            curl([(s * half * .4, 0, .7), (s * half * .55, 0, .95), (s * half * .4, 0, 1.12)], .055, M['t'])
    for y in ((-.17,) if not twin else (-.17, -.3)):
        tube([(0, y, -.18), (0, y, .92)], .026, mat('#a87c4a', 0, .6), 8)
        plate([(0, .3), (.09, 0), (0, .05), (-.09, 0)], .05, M['m'], .015, 1, loc=(0, y, .92))
    if twin:
        P2 = [p + Vector((0, -.13, -.16)) for p in P]
        tube(P2, lambda t: .026 + .05 * math.sin(math.pi * t) ** .7, M['m'], 8, 30, flat=.65)
        tube([P2[0], (0, -.26, -.3), P2[-1]], .014, st, 6)
    ring(.13, .03, M['t'], 24, 8, loc=(0, .16, -.3), rot=(0, 0, HALF))
    ring(.16, .035, M['t'], 28, 8, loc=(0, -.02, 1.0), rot=(0, 0, 0))
    if style >= 1:
        for s in (-1, 1):
            lathe([(0, -.03), (.13, -.03), (.13, .03), (0, .03)], M['t'], 14, 'X', loc=(s * .13, .02, -.32), smooth=20)
            tube([(s * .16, .02, -.32), (s * .2, -.05, -.62)], .024, M['t'], 6)
    if style >= 2:
        gem(.085, .07, M['g'], loc=(0, -.16, .74))
    if style >= 3:
        for q in range(5):
            tube([(-.05, -.155, -.6 + q * .2), (.05, -.155, -.52 + q * .2)], .014, lit(M['glow'], 5), 6)


# ------------------------------------------------------------------ chakrams
def chakram(tn, style=0):
    M = tier(tn)
    R_ = .82
    if style != 5:
        lathe([(R_ * .74, -.045), (R_ * .8, -.075), (R_ * .9, -.05), (R_ * 1.1, 0), (R_ * .9, .05), (R_ * .8, .075), (R_ * .74, .045)], M['m'], 90, 'Y', 30, caps=False)
        ring(R_ * .77, .05, M['t'], 80, 10)
    n = [0, 4, 6, 8, 10, 5, 12][style]
    if style in (1, 2, 3, 4, 6):
        for q in range(n):
            a = TAU * q / n
            o = {1: [(-.12, 0), (.16, .02), (.3, .26), (.02, .16)], 2: [(-.1, 0), (.12, 0), (.02, .3)], 3: [(-.16, 0), (.12, 0), (.3, .22), (.1, .15), (-.04, .3)], 4: [(-.12, 0), (.12, 0), (0, .22)], 6: [(-.07, 0), (.07, 0), (.1, .34), (-.02, .2)]}[style]
            plate(o, .07, M['m'], .024, 1, loc=(R_ * 1.0 * math.cos(a), 0, R_ * 1.0 * math.sin(a)), rot=(0, HALF - a, 0))
    if style == 5:
        g = glassy(M['glow'], 1.2)
        for q in range(3):
            tube([(R_ * math.cos(a), .06 * math.sin(3 * a + q * 2), R_ * math.sin(a)) for a in np.linspace(q * TAU / 3, q * TAU / 3 + 1.75, 40)], lambda t: .11 * math.sin(math.pi * (t * .94 + .03)) + .006, M['m'], 8, 30, flat=.5)
            tube([(R_ * .8 * math.cos(a), 0, R_ * .8 * math.sin(a)) for a in np.linspace(q * TAU / 3 + .3, q * TAU / 3 + 1.9, 30)], lambda t: .04 * math.sin(math.pi * (t * .94 + .03)) + .004, lit(M['glow'], 5), 6)
        ball(.16, g)
    lth = M['l']
    tube([(R_ * .77 * math.cos(a), 0, R_ * .77 * math.sin(a)) for a in np.linspace(-2.2, -.94, 24)], .088, lth, 12)
    for q in range(9):
        a = -2.15 + q * .145
        ring(.09, .02, lth, 18, 6, loc=(R_ * .77 * math.cos(a), 0, R_ * .77 * math.sin(a)), rot=(0, -a, 0))
    if style >= 2 and style != 5:
        for q in range(4):
            a = math.pi / 4 + q * HALF
            gem(.06, .05, M['g'], loc=(R_ * .88 * math.cos(a), -.08, R_ * .88 * math.sin(a)))
    if style >= 3 and style != 5:
        for q in range(16):
            a = TAU * q / 16
            tube([(R_ * .9 * math.cos(a), -.062, R_ * .9 * math.sin(a)), (R_ * .97 * math.cos(a + .06), -.045, R_ * .97 * math.sin(a + .06))], .012, lit(M['glow'], 5), 6)


# ------------------------------------------------------------------ wands
def wand(kind):
    g = gold()
    P = lambda a=.05: spline([(0, 0, -1.15), (a, 0, -.5), (-a * .7, 0, .1), (0, 0, .62)], 40)
    r = lambda t: .085 - .045 * t
    band = lambda z, m=None: collar(m or g, z, .085, .06)
    if kind == 'hedge':
        w = wood('willow')
        tube(spline([(0, 0, -1.15), (.1, 0, -.6), (-.09, 0, .0), (.04, 0, .62)], 40), lambda t: r(t) + .012 * math.sin(t * 22), w, 9)
        curl([(-.05, 0, .0), (-.24, 0, .12), (-.28, 0, .32)], .04, w)
        for a, z in ((.4, .34), (-.5, .2)):
            plate(spline([(0, 0), (.09, .1), (0, .28), (-.09, .1)], 24, True), .015, mat('#7ab04a', 0, .6, sss=.3, sss_col='#c0ff60'), .004, 1, loc=(-.27, 0, z), rot=(0, a, 0))
        ball(.15, glassy('#80e0a0', .7), loc=(.04, 0, .76))
        ring(.1, .022, w, 20, 6, loc=(.04, 0, .64), rot=(HALF, 0, 0))
    elif kind == 'pearl':
        tube(P(.03), r, mat('#e8e0ec', .2, .15, '#b8c8e0', 3, coat=1), 14)
        for z in (-1.05, -.55, .5):
            band(z, mat('#d8dce8', 1, .18))
        for a in range(5):
            q = TAU * a / 5
            curl([(.05 * math.cos(q), .05 * math.sin(q), .55), (.26 * math.cos(q), .26 * math.sin(q), .72), (.2 * math.cos(q), .2 * math.sin(q), 1.0)], .055, mat('#d8dce8', 1, .18))
        ball(.2, mat('#fff4f8', .1, .08, '#d0e0ff', 2, coat=1, emit='#ffe8f4', emit_s=.35), loc=(0, 0, .86))
    elif kind == 'amber':
        tube(P(.04), r, wood('maple'), 12)
        for z in (-1.0, -.45, .5):
            band(z)
        crystal(.17, .62, glassy('#ffa020', .8), 6, .5, loc=(0, 0, .56))
        ball(.035, mat('#2a1408', 0, .5), loc=(.0, -.02, .82), scale=(1, .7, 1.8))
        for s in (-1, 1):
            curl([(0, 0, .5), (s * .24, 0, .62), (s * .2, 0, .95)], .05, g)
    elif kind == 'coral':
        m = mat('#e0503c', 0, .45, '#ffb090', 6, bump=[('noise', 16, .6)], sss=.2, sss_col='#ff8060')
        tube(P(.05), r, m, 10)
        for a, z, L in ((.7, .2, .5), (-.8, .4, .5), (.35, .55, .55), (-.3, .6, .6), (.9, .55, .35)):
            p = spline([(0, 0, z), (math.sin(a) * L * .6, 0, z + L * .5), (math.sin(a) * L * .8, 0, z + L)], 12)
            tube(p, lambda t: .05 * (1 - .55 * t), m, 8)
            ball(.035, m, loc=tuple(p[-1]))
        ball(.1, glassy('#60fff0', 1.4), loc=(0, -.05, .66))
        band(-.95, mat('#3f8f96', 1, .3)), band(-.35, mat('#3f8f96', 1, .3))
    elif kind == 'starglass':
        tube(P(.02), r, glassy('#a8c8ff', .35, .85), 14)
        tube(P(.02), .022, lit('#e0f0ff', 3), 8)
        for z in (-1.05, -.2, .5):
            band(z, mat('#e8d090', 1, .2))
        o = [(math.cos(a) * (.34 if q % 2 == 0 else .13), math.sin(a) * (.34 if q % 2 == 0 else .13)) for q, a in enumerate(np.linspace(HALF, HALF + TAU, 10, endpoint=False))]
        plate(o, .14, glassy('#d0e4ff', .8), .05, loc=(0, 0, .86))
    elif kind == 'comet':
        tube(P(.03), r, mat('#2a3468', .7, .2, '#4a3a8a', 3, runes=('#a0d0ff', 5, 6)), 12)
        for z in (-1.05, .5):
            band(z, mat('#d8e8ff', 1, .18))
        rock(.2, mat('#d8f0ff', 0, .1, '#80b8e8', 3, emit='#80d0ff', emit_s=.9, coat=1), 4, 3, loc=(0, 0, .82))
        for q in range(6):
            tube(spline([(0, 0, .82), (-.3 - .1 * q, .03 * q, .62 - .09 * q + .06 * (q % 2)), (-.75 - .05 * q, 0, .38 - .13 * q + .16 * (q % 2))], 18), lambda t: .07 * (1 - t) + .003, lit(['#e0f8ff', '#80d0ff', '#5080ff'][q % 3], 3), 6)
    elif kind == 'eclipse':
        tube(P(.03), r, mat('#1c1624', .6, .3, wear='#8a70a0'), 12)
        for z in (-1.05, -.3, .48):
            band(z)
        ball(.24, mat('#07060a', .2, .3, dirt=0), loc=(0, 0, .86))
        ring(.27, .03, lit('#ffb040', 9), 60, 8, loc=(0, .02, .86))
        for q in range(12):
            a = TAU * q / 12
            cone(.03, 0, .22 if q % 2 else .13, lit('#ffd080', 5), 6, loc=(.29 * math.cos(a), .02, .86 + .29 * math.sin(a)), rot=(0, HALF - a, 0))
    elif kind == 'choir':
        tube(P(.05), r, mat('#2a5a66', .4, .35, '#6a4a5a', 4, wear='#a0e8e0', bump=[('noise', 10, .4)]), 12)
        sh = mat('#e8c8b8', 0, .25, '#c08898', 4, coat=.8)
        tube([(.26 * math.exp(-.22 * a) * math.cos(a) * (1 + 0), -.02 * a, .92 + .3 * math.exp(-.22 * a) * math.sin(a)) for a in np.linspace(0, 11, 90)], lambda t: .15 * (1 - t) + .01, sh, 12)
        for q in range(3):
            a = .5 + q * .42
            tube([(.3 * math.cos(b) * (1 + q * .28), -.05, .95 + .3 * math.sin(b) * (1 + q * .28)) for b in np.linspace(a - .5, a + .35, 14)], .014, lit('#70ffe8', 3), 6)
        band(-1.0, mat('#c2a254', 1, .35)), band(.45, mat('#c2a254', 1, .35))


# ------------------------------------------------------------------ one-off weapons
def hindhorn():
    """a spear with an antler tine for a head"""
    M = tier('thorn')
    an = mat('#d8c098', 0, .45, '#8a6440', 4, wear='#fff0d0', bump=[('noise', 9, .4)])
    haft(M, -1.7, .7, .05, m=wood('ancientwood'))
    tube(spline([(0, 0, .6), (.08, 0, 1.1), (-.02, 0, 1.55), (-.14, 0, 1.98)], 30), lambda t: .1 * (1 - t) + .008, an, 12)
    curl([(.05, 0, .95), (.36, 0, 1.12), (.46, 0, 1.48)], .062, an)
    curl([(0, 0, .82), (-.3, 0, .92), (-.42, 0, 1.22)], .055, an)
    curl([(.04, 0, 1.3), (.22, 0, 1.45), (.24, 0, 1.68)], .042, an)
    lf = [mat(c, 0, .6, sss=.3, sss_col='#ffd060') for c in ('#7a9a34', '#c08a2c', '#a8501c')]
    for q in range(9):
        a = q * 2.4
        plate(spline([(0, 0), (.1, .12), (0, .32), (-.1, .12)], 24, True), .015, lf[q % 3], .004, 1, loc=(.09 * math.cos(a), .09 * math.sin(a), .66 - q * .035), rot=(.3 * math.sin(a), 1.6 * math.cos(a) + math.pi * .8, 0))
    ring(.09, .03, mat('#8a6a34', 0, .8), 20, 8, loc=(0, 0, .62), rot=(HALF, 0, 0))


def knife_wheel():
    M = tier('blood')
    rd, cr = mat('#b8281c', .1, .4, wear='#ffb090'), mat('#f0e6cc', .1, .45)
    for q in range(12):
        a = TAU * q / 12
        plate([(.26 * math.cos(a), .26 * math.sin(a)), (.74 * math.cos(a), .74 * math.sin(a)), (.74 * math.cos(a + TAU / 12), .74 * math.sin(a + TAU / 12)), (.26 * math.cos(a + TAU / 12), .26 * math.sin(a + TAU / 12))], .08, rd if q % 2 else cr, .012, 1)
    ring(.75, .06, gold(), 80, 10)
    ring(.26, .05, gold(), 50, 10)
    ball(.18, gold(), scale=(1, .6, 1))
    for q in range(6):
        a = TAU * q / 6 + .26
        obs = [blade(edge_rows(.52, .1, 'leaf', 30, tip=.5), tier('steel')['m'], .03, .3), box((.24, .07, .06), gold(), .02), tube([(0, 0, 0), (0, 0, -.2)], .035, leather('#5a1410'), 10)]
        group(obs, loc=(.82 * math.cos(a), -.06, .82 * math.sin(a)), rot=(0, HALF - a, 0))


def handshake():
    """a brass hand, on a haft"""
    br = mat('#b8863c', 1, .3, '#7a8a5a', 5, (.55, .7), wear='#fff0a8', bump=[('noise', 9, .2)])
    dk = tier('iron')['t']
    haft(tier('bronze'), -1.4, .3, .075)
    lathe([(.1, -.2), (.2, -.16), (.24, .1), (.2, .2), (.0, .2)], dk, 12, loc=(0, 0, .42), smooth=20)
    k = Clay((-.6, -.4, .5), (.6, .4, 1.6), 90, .05)
    k.box((0, 0, .92), (.27, .14, .28), .09)
    k.limb((0, 0, .6), (0, 0, .75), .17, .2)
    k.mesh(br)
    for q in range(4):
        x = -.2 + q * .135
        for s, (a, b) in enumerate((((x, -.02, 1.18), (x, -.2, 1.3)), ((x, -.2, 1.3), (x, -.34, 1.08)))):
            tube([a, b], .07 - .006 * s, br, 10)
            ball(.075, dk, loc=a, scale=(1, 1, 1))
    tube(spline([(.26, -.05, .85), (.4, -.2, .98), (.2, -.36, 1.02)], 14), .07, br, 10)
    lathe([(0, -.03), (.12, -.03), (.12, .02), (0, .02)], lit('#ff9030', 2.5), 20, 'Y', loc=(0, -.15, .84))
    for q in range(4):
        a = TAU * q / 4 + .7
        ball(.03, dk, loc=(.18 * math.cos(a), -.15, .84 + .18 * math.sin(a)))


def fathoms_tooth():
    M = tier('tide')
    T = mat('#e8e0c8', 0, .25, '#a8a088', 4, coat=.6, grad=('Z', -.2, 1.6, '#ffffff'))
    tube(spline([(0, 0, .0), (.12, 0, .7), (-.02, 0, 1.4), (-.36, 0, 2.0)], 44), lambda t: (.23 * (1 - t) ** .75 + .006), T, 16, 50, flat=.6)
    for q in range(12):
        t = .1 + q * .065
        cone(.04 * (1 - t * .5), 0, .11, T, 5, loc=(.1 * math.sin(t * 3) + .2 * (1 - t) + .02, 0, t * 1.9), rot=(0, 1.2, 0))
    G.guard(M, 'crescent', .36)
    G.grip(M, .6, pommel='moon')
    ball(.09, M['g'], loc=(0, -.12, .0))
    for q in range(4):
        curl([(-.1 + q * .07, 0, -.08), (-.3 + q * .2, -.1, -.3), (-.25 + q * .15, 0, -.6)], .035, mat('#3a6a4a', 0, .5, coat=.5))


def ashfall():
    M = tier('ember')
    haft(M, -1.95, .8, .06, m=mat('#1c1614', .1, .6, wear='#8a5a40'))
    c = Clay((-1.2, -.3, .2), (1.2, .3, 1.9), 120, .05)
    c.ball((.0, 0, .95), (.3, .2, .34))
    c.mesh(M['t'])
    o = [(.05, .3), (.34, .22), (.5, .74), (.72, .36), (1.02, .3), (.8, -.04), (.98, -.4), (.6, -.44), (.4, -.86), (.28, -.26), (.05, -.24)]
    plate([(x, z + .95) for x, z in o], .13, M['m'], .05, 1, smooth=20)
    plate([(-x * .7, z * .7 + .95) for x, z in o][::-1], .12, M['m'], .045, 1, smooth=20)
    blade(edge_rows(.9, .15, 'flame', 40, 1.2, tip=.5), M['m'], .06, .4)
    gem(.12, .1, M['g'], loc=(0, -.2, .95))
    r = random.Random(3)
    for q in range(18):
        ball(r.uniform(.012, .034), lit(['#ff8a30', '#ffd080', '#8a8480'][q % 3], [3, 4, .2][q % 3]), 10, 6, loc=(r.uniform(-1, 1.2), r.uniform(-.2, .1), r.uniform(.0, 1.9)))


def dragonthroat():
    crossbow('dragon', 'dragon', 1.05, False, 2)
    B = mat('#d8c8a0', 0, .45, '#8a6a44', 4)
    k = Clay((-.4, -.55, .7), (.4, .4, 1.6), 90, .05)
    k.ball((0, -.05, 1.0), (.2, .22, .2)).limb((0, -.1, 1.05), (0, -.14, 1.38), .15, .09).limb((0, -.24, 1.0), (0, -.32, 1.26), .09, .06)
    k.mesh(mat('#a02c20', .1, .35, '#5a1410', 4, bump=[('scales', 11, .6)], coat=.5, wear='#ffb090'))
    for s in (-1, 1):
        curl([(s * .12, .05, .95), (s * .34, .12, .8), (s * .36, .16, .5)], .055, B)
        ball(.034, lit('#ffd030', 6), loc=(s * .13, -.2, 1.12))
        for q in range(3):
            cone(.018, 0, .09, B, 6, loc=(s * .06, -.2, 1.42 - q * .08), rot=(-HALF * 1.2, 0, 0))
    ball(.075, lit('#ff8a20', 8), loc=(0, -.22, 1.36))
    for q in range(5):
        tube(spline([(0, -.22, 1.38), ((q - 2) * .06, -.24, 1.6), ((q - 2) * .13, -.22, 1.78 + .06 * (q % 2))], 12), lambda t: .05 * (1 - t) + .003, lit(['#ff7a18', '#ffd060'][q % 2], 4), 6)


def nought():
    """a greatsword that is mostly an outline"""
    rim = lit('#d8c8ff', 3.2)
    R_ = edge_rows(2.6, .3, 'winged', 70, tip=.2)
    v = mat('#05040a', .1, .35, dirt=0, fres=('#7a50d0', 1.2))
    blade(R_, v, .07, .4)
    for q in (1, 2):
        tube([(r[q], 0, r[0]) for r in R_], .016, rim, 6)
    ring(.24, .04, tier('abyssal')['m'], 50, 10, loc=(0, 0, -.12))
    ball(.15, v, loc=(0, 0, -.12))
    ring(.17, .012, rim, 50, 6, loc=(0, -.05, -.12))
    for s in (-1, 1):
        curl([(s * .22, 0, -.12), (s * .55, 0, -.1), (s * .72, 0, .2)], .075, tier('abyssal')['t'])
    G.grip(tier('abyssal'), .95, .06, z=-.34, pommel='moon', pr=.12)
    r = random.Random(5)
    for q in range(26):
        t = r.random()
        ball(r.uniform(.008, .02), lit('#ffffff', 5), 8, 6, loc=(r.uniform(-.2, .2), -.075, .2 + 2.0 * t))


def comet_wheel():
    M = tier('star')
    chakram('star', 6)
    ice = mat('#d8f0ff', 0, .1, '#80b8e8', 3, emit='#80d0ff', emit_s=.8, coat=1)
    rock(.2, ice, 4, 3, loc=(.62, -.1, .62))
    for q in range(5):
        tube([((.88 + .04 * q) * math.cos(a), -.08 + .03 * q, (.88 + .04 * q) * math.sin(a)) for a in np.linspace(.8, 2.6 + .2 * q, 40)], lambda t: .07 * (1 - t) + .003, lit(['#e8faff', '#90d8ff', '#5a8aff'][q % 3], 3), 6)


# ------------------------------------------------------------------ level 200
def queens_sting():
    g, br = gold(), mat('#2c1a10', 0, .5, wear='#8a5a34')
    M = dict(tier('sun'), l=mat('#2c1a10', 0, .6, '#e0a020', 1.0, (.49, .51), stretch=(0, 0, 6)))
    blade(edge_rows(1.55, .15, 'taper', 60, tip=.7), glassy('#ffb020', .7, .5), .06, .4)
    tube([(0, -.07, .1), (0, -.03, 1.2)], lambda t: .03 * (1 - t) + .004, lit('#fff0a0', 5), 8)
    for s in (-1, 1):
        for q in range(2):
            o = spline([(0, 0), (.3, .18 - q * .1), (.86 - q * .16, .22 - q * .34), (.92 - q * .18, .04 - q * .42), (.4, -.08 - q * .14)], 40, True)
            pl = plate([(s * x, z) for x, z in (o if s > 0 else o[::-1])], .02, mat('#fff2d0', 0, .08, trans=.7, coat=1, emit='#ffd060', emit_s=.35, bump=[('noise', 12, .3)]), .004, 1, loc=(0, .02 + q * .03, .02))
            tube([(s * x, .02 + q * .03, z + .02) for x, z in o] + [(s * o[0][0], .02 + q * .03, o[0][1] + .02)], .014, g, 6)
    ball(.19, mat('#1c120c', .2, .3, coat=.8), loc=(0, -.03, 0), scale=(1, .9, 1.1))
    G.grip(M, .62, .065, pommel='ball', pr=.12)
    for q in range(6):
        a = TAU * q / 6 + .52
        lathe([(.06, -.02), (.085, 0), (.06, .02)], g, 6, 'Y', loc=(.1 * math.cos(a), -.2, .1 * math.sin(a)), smooth=10)


def bellwether():
    """a great curled ram's-horn hammer hung with a bell"""
    g = gold()
    hn = mat('#d8c090', 0, .4, '#8a6a40', 3, bump=[('ridges' if False else 'noise', 8, .4)], wear='#fff4d8')
    haft(tier('ancient'), -1.4, .8, .062)
    for s in (-1, 1):
        P = [(s * (.12 + .5 * math.exp(-.12 * a) * math.sin(a)), -.03 * a, 1.02 + .46 * math.exp(-.12 * a) * math.cos(a) - .05) for a in np.linspace(0, 6.4, 70)]
        tube(P, lambda t: .2 * (1 - t) ** .8 + .012, hn, 14)
        for q in range(9):
            p, p2 = Vector(P[4 + q * 6]), Vector(P[6 + q * 6])
            r = ring(.2 * (1 - (4 + q * 6) / 70) ** .8 + .018, .014, g, 26, 6, loc=tuple(p))
            r.rotation_euler = (p2 - p).to_track_quat('Y', 'Z').to_euler()
    ball(.22, g, loc=(0, 0, 1.12), scale=(1, 1, 1.2))
    gem(.1, .08, mat('#ffe080', 0, .1, emit='#ffc030', emit_s=2), loc=(0, -.22, 1.14))
    lathe([(.03, .34), (.1, .32), (.15, .1), (.24, -.02), (.26, -.06), (.2, -.06)], g, 40, loc=(0, -.14, .42))
    ball(.055, dark(), loc=(0, -.14, .34))
    wl = mat('#f4ecd8', 0, .95, sheen=.6, bump=[('noise', 14, .9)])
    for q in range(14):
        a = TAU * q / 14
        ball(.085, wl, 14, 10, loc=(.13 * math.cos(a), .13 * math.sin(a), .72 + .035 * (q % 2)))


def fathomless():
    """a trident round a drop of the deepest water"""
    m = mat('#1c5a78', 1, .22, '#123048', 3, wear='#a0f0ff', bump=[('scratch', 13, .1)])
    g, w = mat('#7ad8d8', 1, .2, wear='#ffffff'), shine('#40e0ff', 4)
    haft(tier('tide'), -1.9, .55, .055, m=mat('#12303c', .5, .35, '#1c5058', 4, wear='#70d0d8'))
    for s in (-1, 0, 1):
        x = s * .42
        blade([(z, a + x * (1 if z > 1.0 else 1), b + x) for z, a, b in edge_rows(.95 if s else 1.2, .11, 'barbed', 40, 1.0, tip=.4)], m, .06, .4)
        tube([(x, -.055, 1.05), (x, -.02, 1.6)], lambda t: .02 * (1 - t) + .003, w, 6)
    tube(spline([(-.42, 0, 1.05), (-.42, 0, .8), (-.2, 0, .62), (0, 0, .58), (.2, 0, .62), (.42, 0, .8), (.42, 0, 1.05)], 50), .075, g, 10)
    for s in (-1, 1):
        curl([(s * .3, 0, .68), (s * .62, 0, .62), (s * .66, 0, .9)], .055, g)
    ball(.18, mat('#0a2a50', 0, .03, trans=.6, coat=1, emit='#1070d0', emit_s=.8), loc=(0, -.08, .74), scale=(1, .9, 1.1))
    ring(.2, .022, w, 40, 6, loc=(0, -.12, .74))
    for q in range(7):
        ball(.02 + .01 * (q % 3), glassy('#b0f0ff', .8), 12, 8, loc=(-.2 + .33 * math.sin(q * 2.2), -.15, .95 + q * .13))


def long_look():
    """a staff that is a telescope"""
    g, bl = gold(), mat('#1c2450', .6, .25, '#3a2a6a', 3, wear='#a0b0ff', runes=('#c0d8ff', 5, 5))
    z = -1.6
    for L, r in ((.95, .075), (.85, .11), (.75, .15), (.62, .2)):
        lathe([(0, 0), (r, 0), (r, L), (0, L)], bl, 28, loc=(0, 0, z), smooth=30)
        lathe([(r * .95, -.04), (r * 1.22, -.03), (r * 1.22, .05), (r * .95, .06)], g, 28, loc=(0, 0, z + L - .02))
        z += L
    lathe([(.2, 0), (.3, .08), (.32, .22), (.27, .24), (.25, .12), (0, .12)], g, 32, loc=(0, 0, z))
    ball(.25, mat('#80a0ff', 0, .03, trans=.6, coat=1, emit='#5070ff', emit_s=.9), loc=(0, 0, z + .14), scale=(1, 1, .5))
    ring(.62, .024, g, 80, 8, loc=(0, 0, z - .3), rot=(0, 0, .5))
    ring(.5, .018, g, 80, 8, loc=(0, 0, z - .3), rot=(.7, 0, -.4))
    for q in range(5):
        a = q * 1.26
        ball(.05, shine(['#ffe080', '#a0d0ff', '#ffb0a0'][q % 3], 4), loc=(.62 * math.cos(a) * math.cos(.5), .62 * math.cos(a) * math.sin(.5), z - .3 + .62 * math.sin(a)))


def anchorfall():
    m = mat('#4a5a68', 1, .4, '#6a4a34', 4, (.52, .68), wear='#d8e8f0', bump=[('hammer', 10, .3)])
    g = gold()
    tube([(0, 0, -1.4), (0, 0, 1.2)], .085, m, 14)
    tube(spline([(-1.0, 0, .55), (-.82, 0, .95), (-.4, 0, 1.24), (0, 0, 1.3), (.4, 0, 1.24), (.82, 0, .95), (1.0, 0, .55)], 60), lambda t: .07 + .09 * math.sin(math.pi * t), m, 10, 30)
    for s in (-1, 1):
        plate([(0, .34), (.26, -.22), (.05, -.12), (-.05, -.12), (-.26, -.22)][::1], .13, m, .045, 1, loc=(s * 1.02, 0, .5), rot=(0, math.pi + s * .35, 0))
    box((.95, .13, .13), wood('yew'), .03, loc=(0, 0, -.9))
    for s in (-1, 1):
        ball(.09, g, loc=(s * .5, 0, -.9))
    ring(.2, .05, g, 40, 10, loc=(0, 0, -1.6))
    rp = mat('#c8a870', 0, .9, bump=[('grain', 9, .8, (1, 1, 3))])
    tube([(.13 * math.cos(a), .13 * math.sin(a), -.55 + a * .036) for a in np.linspace(0, 26, 130)], .032, rp, 8)
    gem(.14, .1, mat('#60c0ff', 0, .06, emit='#3090ff', emit_s=1.6, coat=1), loc=(0, -.18, 1.28))
    for s in (-1, 1):
        tube([(s * .2, -.13, 1.26), (s * .6, -.12, 1.08)], .02, shine('#70d0ff', 4), 6)


def last_stitch():
    """a needle as long as a sword, with its thread"""
    m = mat('#e8ecf8', 1, .1, wear='#ffffff')
    lathe([(0, 0), (.02, .1), (.055, .9), (.06, 2.2), (.05, 2.35), (0, 2.4)], m, 20, loc=(0, 0, -1.0), flat=1) if False else tube([(0, 0, 1.55), (0, 0, -1.0)], lambda t: .062 * (1 - (max(0, .72 - (1 - t)) * 0)) * (1 if t > .55 else (.12 + 1.6 * t)), m, 16)
    ring(.13, .045, m, 40, 10, loc=(0, 0, -1.12), scale=(.62, 1, 1.45))
    th = shine('#a0b8ff', 2.6)
    tube(spline([(0, -.05, -1.12), (.42, -.1, -1.0), (.5, -.14, -.45), (0, -.16, -.2), (-.44, -.12, .1), (-.2, -.16, .5), (.34, -.12, .55), (.42, -.1, .95), (.12, -.1, 1.15)], 120), lambda t: .022, th, 8)
    tube(spline([(0, .05, -1.12), (-.4, .1, -1.15), (-.55, .1, -.7), (-.3, .1, -.35)], 40), .02, shine('#ffc0f0', 2.6), 8)
    g = gold()
    G.guard(dict(t=g), 'star', .3)
    for q in range(6):
        ring(.075, .018, g, 20, 6, loc=(0, 0, -.12 - q * .06), rot=(HALF, 0, 0))
    r = random.Random(8)
    for q in range(10):
        ball(.02, shine('#ffffff', 5), 8, 6, loc=(r.uniform(-.6, .6), -.1, r.uniform(-1, 1.2)))


def last_orders():
    """a pub bell on a haft"""
    g = mat('#d89a34', 1, .2, '#a86a1c', 3, wear='#fff0b0')
    haft(tier('ancient'), -1.35, .25, .07, m=wood('oak'))
    lathe([(0, 1.0), (.14, .98), (.24, .86), (.3, .55), (.4, .28), (.58, .1), (.62, .0), (.54, -.02), (.46, .1), (.0, .4)], g, 50, loc=(0, 0, .32))
    for z in (.42, .78, 1.08):
        ring({.42: .6, .78: .36, 1.08: .28}[z], .022, tier('ancient')['m'], 60, 8, loc=(0, 0, z), rot=(HALF, 0, 0))
    ball(.13, dark(), loc=(0, 0, .2))
    tube([(0, 0, .3), (0, 0, .7)], .03, dark(), 8)
    ring(.13, .04, g, 30, 8, loc=(0, 0, 1.42))
    hp = mat('#a8c850', 0, .7, sss=.3, sss_col='#e0ff80')
    for q in range(7):
        a = TAU * q / 7
        for j in range(3):
            ball(.07 - .012 * j, hp, 12, 8, loc=(.14 * math.cos(a), .14 * math.sin(a), .22 - j * .075), scale=(1, 1, 1.2))
    for s in (-1, 1):
        for q in range(3):
            tube([(s * (.74 + q * .14) * math.cos(b), 0, .6 + (.62 + q * .14) * math.sin(b)) for b in np.linspace(-.5, .5, 18)], lambda t: .022 * math.sin(math.pi * t) + .004, shine('#ffd870', 3), 6)


def breath_of_glass():
    cs = ['#60d0ff', '#ff90c0', '#ffd060', '#90ffb0', '#b090ff']
    for h, (ox, oy, rz, s) in enumerate(((-.46, .45, -.36, .94), (.34, -.1, .22, 1.0))):
        obs = []
        for q in range(5):
            x = (q - 2) * .2
            L = 1.35 - .12 * abs(q - 2)
            P = spline([(x, 0, .1), (x * 1.15, -.1, .1 + L * .45), (x * 1.35, .0, .1 + L * .8), (x * 1.45, .2, .1 + L)], 30)
            obs.append(tube(P, lambda t: .075 * (1 - t ** 2) + .004, glassy(cs[(q + h * 2) % 5], .55, .8), 12, 60))
            obs.append(tube(P[:22], .012, shine('#ffffff', 3), 6))
        obs.append(tube(spline([(-.5, 0, .1), (-.2, -.08, .0), (.2, -.08, .0), (.5, 0, .1)], 30), .1, gold(), 12))
        for q in range(5):
            obs.append(ball(.06, glassy(cs[q], 1.2), loc=((q - 2) * .2, -.14, .03)))
        obs.append(tube(spline([(-.48, 0, .05), (-.46, .06, -.4), (0, .08, -.52), (.46, .06, -.4), (.48, 0, .05)], 30), .05, gold(), 10))
        obs.append(tube([(-.42, .06, -.36), (.42, .06, -.36)], .075, leather('#3a2a5a', '#8a70c0'), 12))
        group(obs, loc=(ox, oy, -.3 + .08 * h), rot=(0, rz, 0), scale=s)


def ninefold():
    g = gold()
    tube(spline([(0, 0, -1.6), (.03, 0, -.6), (-.03, 0, .3), (0, 0, .95)], 40), lambda t: .062 - .01 * t, mat('#3a2450', .2, .35, '#5a2f7a', 3, wear='#d0a0ff', runes=('#e0a0ff', 6, 8)), 14)
    for q in range(9):
        a = TAU * q / 9 + HALF
        c = ['#ff6060', '#ff9a40', '#ffe050', '#80f060', '#40e8b0', '#40c8ff', '#6080ff', '#a060ff', '#ff70d0'][q]
        gem(.105, .1, mat(c, 0, .06, emit=c, emit_s=1.5, coat=1), loc=(.52 * math.cos(a), -.04, 1.42 + .52 * math.sin(a)))
        tube(spline([(.0, 0, 1.42), (.24 * math.cos(a + .5), 0, 1.42 + .24 * math.sin(a + .5)), (.45 * math.cos(a), 0, 1.42 + .45 * math.sin(a))], 14), lambda t: .032 * (1 - .4 * t), g, 8)
    ring(.52, .02, g, 80, 8, loc=(0, .02, 1.42))
    ball(.16, mat('#ffffff', 0, .05, trans=.4, emit='#f0d8ff', emit_s=2.2), loc=(0, -.04, 1.42))
    for z in (-1.5, -.5, .8):
        collar(g, z, .07, .06)
    curl([(0, 0, .85), (.2, 0, .92), (.24, 0, 1.0)], .05, g), curl([(0, 0, .85), (-.2, 0, .92), (-.24, 0, 1.0)], .05, g)


def cogwheel(R_, n, m, thick=.12, hole=.3, loc=(0, 0, 0), rot=(0, 0, 0)):
    o = []
    for q in range(n):
        a = TAU * q / n
        w = TAU / n
        for da, rr in ((-.32, .86), (-.2, 1.0), (.2, 1.0), (.32, .86)):
            o.append((R_ * rr * math.cos(a + da * w), R_ * rr * math.sin(a + da * w)))
    ob = plate(o, thick, m, .02, 1, loc=loc, rot=rot)
    ring(R_ * .62, R_ * .05, m, 50, 8, loc=(loc[0], loc[1] - thick * .5, loc[2]), rot=rot)
    ball(R_ * hole * .8, tier('steel')['t'], loc=(loc[0], loc[1] - thick * .4, loc[2]), scale=(1, .5, 1))
    return ob


def perpetua():
    """a wheel of blades that winds itself"""
    g, st = gold(), mat('#c8d4e8', 1, .16, wear='#fff')
    cogwheel(.56, 16, g, .16)
    cogwheel(.27, 10, mat('#c86a3c', 1, .28, wear='#ffd0a0'), .1, loc=(.38, -.14, .34))
    cogwheel(.2, 9, st, .1, loc=(-.4, -.14, -.28))
    for q in range(8):
        a = TAU * q / 8
        plate([(-.1, 0), (.1, 0), (.24, .3), (.2, .66), (.02, .36)], .06, st, .024, 1, loc=(.54 * math.cos(a), 0, .54 * math.sin(a)), rot=(0, HALF - a, 0))
    tube([((.05 + .017 * a) * math.cos(a), -.13, (.05 + .017 * a) * math.sin(a)) for a in np.linspace(0, 18, 140)], .014, shine('#80e0ff', 3), 6)
    ball(.1, shine('#c0f4ff', 5), loc=(0, -.14, 0))


def final_word():
    """a pen, for people who need to get to the point"""
    g = gold()
    fe = [mat(c, 0, .7, bump=[('grain', 10, .5, (3, 1, .3))], sss=.2, sss_col=c) for c in ('#2c2f4a', '#4a4f7a')]
    P = spline([(0, 0, -.35), (.1, 0, .4), (.02, 0, 1.2), (-.3, 0, 1.9)], 60)
    tube(P, lambda t: .05 * (1 - .8 * t), mat('#e8e0d0', 0, .4), 10)
    for s in (-1, 1):
        for q in range(26):
            t = .22 + q * .03
            p = P[min(59, int(t * 60))]
            L = .52 * math.sin(math.pi * min(1, (t - .15) / .85)) ** .7 + .06
            a = 1.05 - .5 * (t - .2)
            curl([tuple(p), (p[0] + s * L * .6, .01 * q % .05, p[2] + L * .3 * a), (p[0] + s * L, .0, p[2] + L * .75 * a)], .05, fe[(q + (s > 0)) % 2], flat=.3)
    blade([(z * -1 - .4, a, b) for z, a, b in edge_rows(1.25, .15, 'leaf', 40, tip=.55)], mat('#e8c060', 1, .16, wear='#fff'), .06, .35)
    tube([(0, -.07, -.55), (0, -.03, -1.5)], .014, dark(), 6)
    collar(g, -.38, .1, .1)
    r = random.Random(2)
    for q in range(7):
        ball(.05 - .005 * q, mat('#1c1440', 0, .05, coat=1, emit='#5a40ff', emit_s=.7), 14, 10, loc=(r.uniform(-.25, .25), -.05, -1.7 - .05 * q))


def the_reprise():
    """a lute you swing from the thin end"""
    w, w2, g = wood('maple'), mat('#e0b070', 0, .3, '#b87a3c', 3, stretch=(1, 1, .2), coat=.6), gold()
    k = Clay((-.7, -.35, -1.5), (.7, .5, .3), 110, .08)
    k.ball((0, .1, -.85), (.52, .34, .58)).ball((0, .06, -.3), (.24, .2, .4))
    k.cut((0, -1, 0), .05)
    k.mesh(w)
    o = spline([(0, -1.42), (.42, -1.22), (.52, -.84), (.34, -.4), (.14, .1), (-.14, .1), (-.34, -.4), (-.52, -.84), (-.42, -1.22)], 70, True)
    plate(o, .05, w2, .015, 1, loc=(0, -.06, 0))
    ring(.18, .03, g, 50, 8, loc=(0, -.1, -.72))
    lathe([(0, -.01), (.16, -.01), (.16, .01), (0, .01)], dark(), 30, 'Y', loc=(0, -.09, -.72))
    box((.18, .11, 1.5), wood('yew'), .03, loc=(0, -.03, .7))
    e = mat('#d8e0f0', 1, .12, wear='#fff')
    for s in (-1, 1):
        rows = [(.12 + 1.36 * t, .08, .08 + .24 * math.sin(math.pi * (t * .9 + .1)) ** .8) for t in np.linspace(0, 1, 26)]
        blade([(z, s * a if s > 0 else -b, s * b if s > 0 else -a) for z, a, b in rows], e, .035, .2)
    box((.26, .13, .42), w, .05, loc=(0, .05, 1.6), rot=(.35, 0, 0))
    for s in (-1, 1):
        for q in range(3):
            tube([(s * .1, .06, 1.48 + q * .12), (s * .26, .06, 1.48 + q * .12)], .024, g, 8)
    for q in range(6):
        x = -.065 + q * .026
        tube([(x * 1.7, -.13, -1.12), (x, -.11, 1.42)], .0075, shine('#ffe8a0', 3.2), 6)
    box((.3, .07, .06), g, .015, loc=(0, -.12, -1.12))
    for q in range(5):
        a = 2.0 + q * .5
        ball(.045, shine('#ffd060', 3), loc=(.72 * math.cos(a) * (1 + .1 * q), -.1, -.2 + .5 * q * .7))
        tube([(.72 * math.cos(a) * (1 + .1 * q) + .04, -.1, -.2 + .35 * q), (.72 * math.cos(a) * (1 + .1 * q) + .04, -.1, .02 + .35 * q)], .012, shine('#ffd060', 3), 6)


LEGENDS2 = {'beekeeping': ('queens_sting', queens_sting), 'ranching': ('bellwether', bellwether), 'diving': ('fathomless', fathomless), 'stargazing': ('long_look', long_look), 'sailing': ('anchorfall', anchorfall), 'tailoring': ('last_stitch', last_stitch),
            'brewing': ('last_orders', last_orders), 'glassblowing': ('breath_of_glass', breath_of_glass), 'enchanting': ('ninefold', ninefold), 'tinkering': ('perpetua', perpetua), 'inscription': ('final_word', final_word), 'minstrelsy': ('the_reprise', the_reprise)}  # taming and summoning have theirs in menagerie.py
CROSS = {'hand_crossbow': ('pine', 'bronze', .8, False, 0), 'oak_crossbow': ('oak', 'iron', 1, False, 0), 'steel_arbalest': ('maple', 'steel', 1.05, False, 1), 'yew_repeater': ('yew', 'mithril', 1, True, 1),
         'runic_arbalest': ('magic', 'runic', 1.05, False, 3), 'dragon_arbalest': ('corrupted', 'dragon', 1.1, False, 2), 'star_arbalest': ('world', 'star', 1.1, False, 3)}
CHAK = {'throwing_ring': ('bronze', 0), 'iron_chakram': ('iron', 1), 'mithril_chakram': ('mithril', 2), 'runic_chakram': ('runic', 3), 'ancient_chakram': ('ancient', 4), 'moon_chakram': ('celestial', 6), 'void_chakram': ('abyssal', 5)}


def icons(I):
    D = dict(rot=(0, math.radians(45), 0))
    for t in METALS:
        I(f'{t}_spear', lambda t=t: spear(t), **D)
        I(f'{t}_mace', lambda t=t: mace(t), **D)
        I(f'{t}_claws', lambda t=t: claws(t), rot=(0, .12, 0), tilt=.12)
        I(f'{t}_halberd', lambda t=t: halberd(t), **D)
    for k, a in CROSS.items():
        I(k, lambda a=a: crossbow(*a), rot=(-.5, math.radians(40), 0), tilt=.1)
    for k, a in CHAK.items():
        I(k, lambda a=a: chakram(*a), rot=(0, .3, .42), tilt=.1)
    for k in ('hedge', 'pearl', 'amber', 'coral', 'starglass', 'comet', 'eclipse', 'choir'):
        I(f'{k}_wand', lambda k=k: wand(k), **D)
    for k, f in dict(hindhorn=hindhorn, foremans_handshake=handshake, fathoms_tooth=fathoms_tooth, ashfall=ashfall, nought=nought).items():
        I(k, f, **D)
    I('knife_wheel', knife_wheel, rot=(0, .2, .35), tilt=.08)
    I('dragonthroat', dragonthroat, rot=(-.5, math.radians(40), 0), tilt=.1)
    I('comet_wheel', comet_wheel, rot=(0, .2, .35), tilt=.1, bloom=.7)
    for k, f in LEGENDS2.values():
        I(k, f, bloom=.75, **(dict(rot=(0, .1, 0), tilt=.12) if k == 'breath_of_glass' else dict(rot=(0, .2, .35), tilt=.08) if k == 'perpetua' else dict(rot=(0, math.radians(-135), 0)) if k in ('final_word',) else D))
