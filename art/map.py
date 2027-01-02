"""The map of Starmend: land grown from noise around the fifteen regions, lit from the north-west like a relief model, then hung in the evening sky in pieces.

    FORGE_CACHE=... python art/map.py [scale]
"""
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.environ.get('FORGE_CACHE', os.path.join(HERE, '.cache'))
K = float(sys.argv[1]) if len(sys.argv) > 1 else 1
W, H = int(1600 * K), int(1000 * K)
# id: x, y in percent (as in src/data/world.ts), ground, second ground, relief
R = {
    'hearthmere': (47, 61, '#8aa548', '#b8a854', 'fields'), 'whisperwood': (35, 50, '#3f6a3c', '#2c4f33', 'forest'), 'copperfang': (60, 50, '#a5693a', '#7c4a2a', 'hills'),
    'coast': (24, 70, '#97a368', '#c8b684', 'low'), 'barrows': (38, 78, '#6c8a68', '#4a6455', 'mounds'), 'gallowmoor': (19, 55, '#7a6458', '#574650', 'low'),
    'highlands': (62, 33, '#8a8f8c', '#6a7358', 'mountain'), 'sunscar': (73, 72, '#d8b068', '#c08e4c', 'dunes'), 'frostveil': (47, 14, '#dfe9f2', '#a9c0d6', 'mountain'),
    'verdant': (78, 56, '#3f8a3c', '#2a6a34', 'forest'), 'gloomdeep': (58, 80, '#3d4a63', '#2c3348', 'hills'), 'cinderforge': (80, 37, '#4a332c', '#2c2020', 'volcano'),
    'shattered': (48, 40, '#a598a8', '#7c6f88', 'ruin'), 'skyreach': (32, 24, '#a9b9c8', '#7f94a4', 'mountain'), 'rift': (84, 18, '#4a3463', '#231634', 'rift'),
}
rgb = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32)
step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
U, V = xx / W * 1.6, yy / H
rng0 = np.random.default_rng(7)


def noise(seed, f, octaves=6, ridge=False, gain=.5):
    rng = np.random.default_rng(seed)
    out, amp, tot = np.zeros((H, W), np.float32), 1., 0.
    for o in range(octaves):
        n = int(f * 2 ** o)
        g = np.asarray(Image.fromarray(rng.random((n + 3, int(n * 1.6) + 3)).astype(np.float32)).resize((W, H), Image.BICUBIC))
        if ridge:
            g = (1 - np.abs(g * 2 - 1)) ** 2
        out += g * amp
        tot += amp
        amp *= gain
    return out / tot


def main():
    w1, w2 = noise(1, 5, 5) - .5, noise(2, 5, 5) - .5
    X, Y = U + w1 * .13, V + w2 * .13
    ids = list(R)
    D = np.stack([np.hypot(X - R[k][0] / 100 * 1.6, Y - R[k][1] / 100) for k in ids])
    w = np.exp(-(D / .075) ** 2) + 1e-9
    w /= w.sum(0)
    near = D.min(0)
    land = .165 - near + (noise(3, 7, 6) - .5) * .19
    land = np.maximum(land, .02 + (noise(5, 22, 4) - .74) * .6 - np.abs(near - .26) * .55)     # small islands
    sea = land < 0
    of = lambda k: w[ids.index(k)]
    kind = lambda n: sum((w[i] for i, k in enumerate(ids) if R[k][4] == n), np.zeros((H, W), np.float32))
    ridged, rough, fine = noise(11, 9, 6, True), noise(12, 14, 6), noise(13, 60, 4)
    h = np.clip(land * 1.1, 0, .13) * .55
    h += kind('mountain') * np.clip(ridged - .34, 0, 1) * .62 + kind('hills') * np.clip(ridged - .3, 0, 1) * .2 + kind('mounds') * np.clip(noise(14, 26, 2) - .52, 0, 1) * .22
    dune = np.sin((U * 1.0 + V * .55) * 150 + (noise(15, 6, 4) - .5) * 26)
    h += kind('dunes') * (.012 + .007 * dune) + kind('ruin') * rough * .05
    c = np.hypot((X - 1.28), (Y - .37))
    cone = np.clip(.115 - c, 0, 1) * 2.2 * (1 + (ridged - .4) * .7) - np.clip(.026 - c, 0, 1) * 7
    h += cone * (c < .115) + of('cinderforge') * np.clip(ridged - .35, 0, 1) * .25
    rv = np.abs(noise(16, 5, 5) - .5) * of('rift')
    crack = step(.022, .004, np.abs(noise(16, 5, 5) - .5)) * step(.45, .8, of('rift'))
    h -= crack * .09
    h += rough * .02 + fine * .006
    # rivers: thin lines of a warped field, only on open ground
    rf = np.abs(noise(21, 3.4, 5) - .5)
    river = step(.0075, .003, rf) * (land > .012) * step(.75, .45, kind('mountain') + of('sunscar') + of('rift') + of('cinderforge')) * step(.17, .1, h)
    h -= river * .012
    # ground colours
    col = np.zeros((H, W, 3), np.float32)
    mix = np.clip(noise(31, 11, 5) * 1.7 - .35, 0, 1)[..., None]
    for i, k in enumerate(ids):
        col += w[i][..., None] * (rgb(R[k][2]) * mix + rgb(R[k][3]) * (1 - mix))
    fld = of('hearthmere')
    patch = (np.floor(X * 42 + np.floor(Y * 30) * .37) * 7 + np.floor(Y * 30) * 13) % 5
    pal = np.stack([rgb(x) for x in ('#8aa548', '#c9b45a', '#a8b04e', '#6f9440', '#d3c070')])
    col += (step(.6, .85, fld) * .55)[..., None] * (pal[patch.astype(int) % 5] - col)
    snow = np.clip(step(.13, .22, h) * (of('highlands') * .9 + of('skyreach') + of('frostveil')) + of('frostveil') * .45, 0, 1)[..., None]
    rock = np.clip(step(.09, .17, h) * (kind('mountain') + kind('hills')), 0, 1)[..., None]
    col = col * (1 - rock * .6) + rgb('#7d7770') * rock * .6
    col = col * (1 - snow) + rgb('#f2f6fb') * snow
    beach = step(.026, .006, land)[..., None]
    col = col * (1 - beach * .75) + rgb('#dcc894') * beach * .75
    col = col * (1 - river[..., None]) + rgb('#4f93a8') * river[..., None]
    # light
    gy, gx = np.gradient(h * 900 * K)
    n = np.stack([-gx, -gy, np.ones_like(h) * 1.5], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    L = np.array([-.6, -.55, .58])
    shade = np.clip(n @ (L / np.linalg.norm(L)), 0, 1)
    col = col * (.34 + 1.02 * shade[..., None]) + np.clip(-n[..., 0:1] * .06, 0, 1) * np.array([.4, .3, .1]) + np.clip(n[..., 0:1], 0, 1) * np.array([.0, .02, .07])
    # sea
    depth = np.clip(-land / .3, 0, 1)
    sc = rgb('#4f97a5') * (1 - step(0, .16, depth))[..., None] + rgb('#235169') * step(0, .16, depth)[..., None]
    sc = sc * (1 - step(.12, .8, depth))[..., None] + rgb('#112a3f') * step(.12, .8, depth)[..., None]
    wave = np.sin(land * 520 + (noise(41, 12, 3) - .5) * 5) * step(.09, .004, -land)
    sc = sc * (.93 + .14 * noise(42, 40, 3))[..., None] + (np.clip(wave - .55, 0, 1) * .3 + step(.006, .0, -land) * .35)[..., None]
    img = np.where(sea[..., None], sc, col)
    # fire, and the place where the world is missing
    lava = step(.02, .0, np.abs(noise(51, 8, 5) - .5) - .004) * step(.45, .85, of('cinderforge')) * step(.03, .06, c) * (land > .004)
    lava = np.maximum(lava * .85, step(.022, .012, c))
    glow = lambda m, r: np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r * K))).astype(np.float32)[..., None] / 255
    img = img * (1 - lava[..., None]) + rgb('#ffb347') * lava[..., None] + glow(lava, 12) * rgb('#ff5a1c') * .8
    img = img * (1 - crack[..., None]) + rgb('#d9a0ff') * crack[..., None] + glow(crack, 14) * rgb('#9a40ff') * .9
    im = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8)).convert('RGBA')

    # things that stand up: trees, houses, stones, spires; from the back to the front
    S = 3
    items = []
    px = lambda k: (R[k][0] / 100 * W, R[k][1] / 100 * H)
    for kindname, dens in (('forest', 5200), ('fields', 420), ('low', 700), ('mounds', 520), ('hills', 300), ('ruin', 260), ('mountain', 1500)):
        m = kind(kindname)
        for _ in range(dens):
            x, y = rng0.integers(0, W), rng0.integers(0, H)
            if sea[y, x] or land[y, x] < .018 or river[y, x] > .05 or rng0.random() > m[y, x] ** 1.6 or h[y, x] > .16:
                continue
            items.append((y, x, kindname, ids[int(D[:, y, x].argmin())], rng0.random()))
    layer = Image.new('RGBA', (W, H))
    dr = ImageDraw.Draw(layer)
    u = K * 1.0
    def tree(x, y, a, b, s, pine):
        dr.ellipse((x - 4 * s, y - 1.5 * s, x + 7 * s, y + 2.4 * s), fill=(12, 16, 14, 95))
        if pine:
            for j in range(3):
                q = s * (4.6 - j * 1.1)
                yy_ = y - j * 3.6 * s
                dr.polygon([(x - q, yy_), (x + q, yy_), (x, yy_ - 6.4 * s)], fill=b)
                dr.polygon([(x - q, yy_), (x - .1 * q, yy_), (x, yy_ - 6.4 * s)], fill=a)
        else:
            dr.ellipse((x - 4.4 * s, y - 9 * s, x + 4.4 * s, y - .5 * s), fill=b)
            dr.ellipse((x - 4.2 * s, y - 9 * s, x + 1.6 * s, y - 3 * s), fill=a)
    def house(x, y, s, roof):
        dr.ellipse((x - 4 * s, y - 1 * s, x + 10 * s, y + 4 * s), fill=(10, 10, 12, 100))
        dr.rectangle((x - 4.5 * s, y - 4 * s, x + 4.5 * s, y + 2 * s), fill=(214, 194, 156, 255))
        dr.rectangle((x + 1.5 * s, y - 4 * s, x + 4.5 * s, y + 2 * s), fill=(160, 138, 106, 255))
        dr.polygon([(x - 6 * s, y - 3.6 * s), (x, y - 9.5 * s), (x + 6 * s, y - 3.6 * s)], fill=roof)
        dr.rectangle((x - 1.4 * s, y - 1.6 * s, x + .6 * s, y + 2 * s), fill=(255, 206, 110, 255))
    def spire(x, y, s, a, b, hh=22):
        dr.ellipse((x - 4 * s, y - 2 * s, x + 14 * s, y + 4 * s), fill=(8, 8, 14, 110))
        dr.polygon([(x - 3.4 * s, y), (x - 2.4 * s, y - hh * s), (x, y - (hh + 8) * s), (x + 2.4 * s, y - hh * s), (x + 3.4 * s, y)], fill=b)
        dr.polygon([(x - 3.4 * s, y), (x - 2.4 * s, y - hh * s), (x, y - (hh + 8) * s), (x, y)], fill=a)
    for q in range(9):
        a = q / 9 * math.tau
        x, y = px('hearthmere')
        items.append((y + 26 * u * math.sin(a), x + 46 * u * math.cos(a), 'house', 'hearthmere', q / 9))
    for q in range(6):
        x, y = px('coast')
        items.append((y - 14 * u + q * 7 * u, x + 26 * u + (q * 37 % 40) * u, 'house', 'coast', .5))
    for q in range(5):
        x, y = px('gallowmoor')
        items.append((y - 12 * u + q * 9 * u, x - 24 * u + (q * 53 % 50) * u, 'house', 'gallowmoor', .9))
    for q in range(8):
        x, y = px('shattered')
        a = q / 8 * math.tau
        items.append((y + 24 * u * math.sin(a), x + 48 * u * math.cos(a), 'spire', 'shattered', (q * .37) % 1))
    for q in range(4):
        x, y = px('skyreach')
        items.append((y + 12 * u - q * 9 * u, x - 34 * u + q * 24 * u, 'spire', 'skyreach', .8))
    for q in range(3):
        x, y = px('sunscar')
        items.append((y + 6 * u + q * 7 * u, x - 40 * u + q * 34 * u, 'pyramid', 'sunscar', q / 3))
    TREE = {'whisperwood': ((92, 142, 78), (42, 80, 50)), 'verdant': ((96, 178, 78), (32, 96, 44)), 'gallowmoor': ((128, 96, 88), (72, 54, 58)), 'barrows': ((112, 142, 108), (58, 82, 72)), 'highlands': ((96, 124, 92), (46, 68, 56)), 'frostveil': ((226, 238, 246), (92, 122, 140)), 'skyreach': ((150, 176, 176), (82, 106, 116)), 'gloomdeep': ((96, 150, 220), (44, 60, 110))}
    for y, x, t, k, r in sorted(items):
        s = (.75 + r * .5) * u
        if t == 'house':
            house(x, y, 1.0 * u, {'hearthmere': (164, 78, 44, 255), 'coast': (58, 110, 130, 255), 'gallowmoor': (92, 60, 74, 255)}[k])
        elif t == 'spire':
            spire(x, y, 1.05 * u, *(((216, 206, 226, 255), (128, 112, 146, 255)) if k == 'shattered' else ((232, 240, 250, 255), (134, 158, 190, 255))), 12 + r * 16)
        elif t == 'pyramid':
            q = (22 + r * 10) * u
            dr.polygon([(x - q, y), (x + q, y), (x, y - q * 1.1)], fill=(150, 106, 56, 255))
            dr.polygon([(x - q, y), (x - q * .1, y + q * .16), (x, y - q * 1.1)], fill=(240, 206, 136, 255))
        elif t in ('mounds',) and r > .6:
            dr.ellipse((x - 1.6 * u, y - 5 * u, x + 1.6 * u, y + 1 * u), fill=(150, 152, 146, 255))
        else:
            a, b = TREE.get(k, ((132, 156, 78), (76, 98, 50)))
            tree(x, y, (*a, 255), (*b, 255), s * (1.12 if k in ('verdant', 'whisperwood') else .9), k in ('whisperwood', 'highlands', 'frostveil', 'skyreach', 'gallowmoor'))
    im.alpha_composite(layer)
    out = isles(np.asarray(im.convert('RGB')).astype(np.float32) / 255, D, ids, land, sea)
    os.makedirs(os.path.join(CACHE, 'world'), exist_ok=True)
    out.save(os.path.join(CACHE, 'world', 'map.png'))


# the land did not survive whole: these are the pieces, from the back to the front, and how far each has drifted (pixels, down)
PIECES = [('frostveil', 'skyreach'), ('rift',), ('highlands', 'cinderforge'), ('whisperwood', 'gallowmoor', 'coast'), ('hearthmere', 'shattered', 'copperfang', 'barrows', 'gloomdeep'), ('verdant', 'sunscar')]
DRIFT = [-10, -16, -2, 4, 0, 8]
# and the ones that were found later, out on their own: where, how big, ground, second ground, and what stands on them
LONE = {'farfall': (8, 12, .062, '#b9b3a4', '#8b8478', 'wrecks'), 'brasswork': (93, 65, .060, '#b98a46', '#7c5428', 'works'), 'sunkenreach': (10, 90, .066, '#3f8fa0', '#1f5a74', 'drowned')}
SKY = (72, 168)     # room above and below the land, for 1000 pixels of it; src/ui/pages/world.tsx knows these too


def isles(top, D, ids, land, sea):
    """the painted land, in pieces, in the sky: cliffs under each, the sea running off the edge, and light in the cracks"""
    from scipy.ndimage import distance_transform_edt as inside, gaussian_filter as soft, label
    up, down = int(SKY[0] * K), int(SKY[1] * K)
    T = H + up + down
    pad = lambda a, v=0.: np.pad(a, ((up, down), (0, 0)) + ((0, 0),) * (a.ndim - 2), constant_values=v)
    yy2, xx2 = np.mgrid[0:T, 0:W].astype(np.float32)
    v, u = yy2 / T, xx2 / W
    def sunk(a, k, fill=0):
        """moved down by k pixels, without coming back in at the top"""
        if not k:
            return a
        o = np.full_like(a, fill)
        if k > 0:
            o[k:] = a[:-k]
        else:
            o[:k], o[k:] = a[-k:], a[-1:]
        return o
    def cloudy(seed, f, o=6):
        r = np.random.default_rng(seed)
        out, amp, tot = np.zeros((T, W), np.float32), 1., 0.
        for i in range(o):
            n = int(f * 2 ** i)
            out += np.asarray(Image.fromarray(r.random((n + 3, int(n * .9) + 3)).astype(np.float32)).resize((W, T), Image.BICUBIC)) * amp
            tot, amp = tot + amp, amp * .52
        return out / tot
    # the evening
    sky = np.zeros((T, W, 3), np.float32)
    stops = [(0, '#1b1a4e'), (.3, '#3c3a86'), (.62, '#7a68b4'), (.86, '#c29ac8'), (1, '#e0b8c8')]
    for (p, a), (q, b) in zip(stops, stops[1:]):
        t = np.clip((v - p) / (q - p), 0, 1)[..., None]
        sky = np.where((v >= p)[..., None], rgb(a) * (1 - t) + rgb(b) * t, sky)
    st = np.random.default_rng(4).random((T, W)) > .99955
    sky += soft(st.astype(np.float32), .8 * K)[..., None] * 3.2 * np.clip(.75 - v, 0, 1)[..., None]
    c1, c2 = cloudy(81, 3), cloudy(82, 5)
    lit = np.clip((sunk(c1, int(-16 * K)) - c1) * 9 + .5, 0, 1)[..., None]
    puff = step(.47, .66, c1 * .7 + c2 * .3 + (v - .5) * .16)[..., None]
    sky = sky * (1 - puff * .78) + (rgb('#5a4f9e') * (1 - lit) + rgb('#f0d2e4') * lit) * puff * .78
    # the pieces
    near = np.stack([np.min([D[ids.index(k)] for k in g], 0) for g in PIECES])
    which, two = near.argmin(0), np.sort(near, 0)[:2]
    gap = two[1] - two[0]
    rim = np.minimum(np.minimum(V, 1 - V), np.minimum(U, 1.6 - U))
    world = (land > -.046 + (noise(71, 9, 4) - .5) * .05) & (rim > .035 + (noise(74, 10, 4) - .5) * .05)
    crack = .026 + (noise(72, 12, 4) - .5) * .034
    lumps, _ = label(world & (gap > crack))     # no dust: only pieces big enough to stand on
    big = np.bincount(lumps.ravel()) > 5200 * K * K
    big[0] = False
    world &= big[lumps]
    away = lambda k: np.hypot(U - LONE[k][0] / 100 * 1.6, V - LONE[k][1] / 100)
    for k in LONE:
        world &= away(k) > LONE[k][2] + .022
    lone = []
    for q, (k, (x, y, rad, a, b, what)) in enumerate(LONE.items()):
        d = away(k) + (noise(101 + q, 11, 5) - .5) * .06
        hh = np.clip(rad - d, 0, 1) * .6 + (noise(111 + q, 26, 5, True) - .5) * .022
        gy, gx = np.gradient(hh * 900 * K)
        sh = np.clip((.6 * gx + .55 * gy + .9) / np.sqrt(gx * gx + gy * gy + 1.6), .12, 1.5)[..., None]
        mx = np.clip(noise(121 + q, 24, 4) * 1.8 - .4, 0, 1)[..., None]
        ground = (rgb(a) * mx + rgb(b) * (1 - mx)) * (.3 + .85 * sh)
        pic = Image.fromarray((np.clip(ground, 0, 1) * 255).astype(np.uint8)).convert('RGBA')
        dw, cx, cy, n = ImageDraw.Draw(pic), x / 100 * W, y / 100 * H, K
        if what == 'works':
            for j, (ox, oy, hgt) in enumerate(((-26, 6, 26), (-8, -8, 36), (14, 2, 30), (30, 14, 20))):
                dw.rectangle((cx + (ox - 7) * n, cy + (oy - hgt * .5) * n, cx + (ox + 7) * n, cy + oy * n), fill=(150, 104, 52, 255)), dw.rectangle((cx + (ox - 7) * n, cy + (oy - hgt * .5) * n, cx + ox * n, cy + oy * n), fill=(214, 164, 92, 255))
                dw.rectangle((cx + (ox - 3) * n, cy + (oy - hgt) * n, cx + (ox + 1) * n, cy + (oy - hgt * .5) * n), fill=(92, 62, 40, 255)), dw.ellipse((cx + (ox - 7) * n, cy + (oy - hgt - 9) * n, cx + (ox + 7) * n, cy + (oy - hgt - 1) * n), fill=(226, 216, 214, 210))
        elif what == 'drowned':
            for ox, oy in ((-24, -6), (-4, -16), (16, -4), (-10, 10), (26, 12)):
                dw.polygon([(cx + (ox - 9) * n, cy + oy * n), (cx + ox * n, cy + (oy - 13) * n), (cx + (ox + 9) * n, cy + oy * n)], fill=(116, 84, 96, 255)), dw.polygon([(cx + (ox - 9) * n, cy + oy * n), (cx + ox * n, cy + (oy - 13) * n), (cx + ox * n, cy + oy * n)], fill=(178, 128, 130, 255))
                dw.ellipse((cx + (ox - 11) * n, cy + (oy - 1.5) * n, cx + (ox + 11) * n, cy + (oy + 2.5) * n), outline=(190, 236, 240, 220))
        else:
            for ox, oy, w_ in ((-22, 4, 15), (4, -12, 12), (20, 10, 17)):
                dw.polygon([(cx + (ox - w_) * n, cy + (oy - 6) * n), (cx + (ox + w_) * n, cy + (oy - 9) * n), (cx + (ox + w_ * .6) * n, cy + (oy + 4) * n), (cx + (ox - w_ * .6) * n, cy + (oy + 4) * n)], fill=(112, 82, 62, 255))
                dw.line((cx + ox * n, cy + (oy - 5) * n, cx + (ox + 3) * n, cy + (oy - 27) * n), fill=(84, 62, 48, 255), width=max(1, int(2 * n))), dw.polygon([(cx + (ox + 2) * n, cy + (oy - 25) * n), (cx + (ox + 13) * n, cy + (oy - 15) * n), (cx + (ox + 1) * n, cy + (oy - 11) * n)], fill=(226, 218, 206, 255))
        g = np.asarray(pic.convert('RGB')).astype(np.float32) / 255
        lone.append((d < rad, np.where((d > rad - .008)[..., None], g * .5 + rgb('#9adbe6') * .5, g), (d > rad - .012) if what != 'drowned' else d < 9))
    # light in the cracks first: it comes from underneath
    seam = np.exp(-(gap / .024) ** 2) * (land > -.02)
    vein = step(.0032, .0, np.abs(gap - .006 - (noise(73, 26, 3) - .5) * .016)) * (land > -.01)
    seam, vein = pad(seam.astype(np.float32)), pad(vein.astype(np.float32))
    img = sky + soft(seam, 9 * K)[..., None] * rgb('#8a3cff') * .7
    rock, grain = cloudy(91, 24, 5), cloudy(92, 60, 3)
    col = np.asarray(Image.fromarray(np.random.default_rng(6).random((1, 46)).astype(np.float32)).resize((W, 1), Image.BICUBIC))[0]
    col2 = np.asarray(Image.fromarray(np.random.default_rng(9).random((1, 170)).astype(np.float32)).resize((W, 1), Image.BICUBIC))[0]
    wet = pad(sea.astype(np.float32)) > .5
    top = pad(top)
    todo = [(-10, lone[0])] + [(DRIFT[i], (world & (which == i) & (gap > crack), None, None)) for i in range(len(PIECES))] + [(6, lone[1]), (0, lone[2])]
    main_top, main_wet = top, wet
    for i, (drift, (m, tp_, wt_)) in enumerate(todo):
        m = pad(m.astype(np.float32)) > .5
        top, wet = (main_top, main_wet) if tp_ is None else (pad(tp_), pad(np.asarray(wt_).astype(np.float32)) > .5)
        dt = inside(m) / K
        size = np.sqrt(m.sum()) / K
        deep = min(185, 30 + size * .42)
        m, dt = sunk(m, int(drift * K)), sunk(dt, int(drift * K))
        tp, wt = sunk(top, int(drift * K)), sunk(wet, int(drift * K))
        under, fall, k0 = np.zeros((T, W), bool), np.zeros((T, W), bool), np.zeros((T, W), np.float32)
        for k in range(int(deep), 0, -1):
            f = k / deep
            need = (f ** 1.5) * size * .15 * (.35 + 1.1 * col) + f ** 1.2 * 26 * col2 - 1
            s_ = int(round(k * K))
            here = sunk(dt, s_) > np.maximum(need, 0)[None]
            k0 = np.where(here, k, k0)
            fall = np.where(here, sunk(wt, s_), fall)
            under |= here
        f = k0 / deep
        tone = np.clip(.30 + (rock - .5) * 1.5 + (grain - .5) * .7 + (np.roll(rock, int(5 * K), 1) - rock) * 5, .04, 1)[..., None]
        body = (rgb('#241c44') * (1 - tone) + rgb('#a08cc0') * tone) * (1.05 - .62 * f)[..., None]
        body += rgb('#8a3cff') * (soft(seam, 16 * K) * .35 + .10 * f)[..., None]
        water = np.clip((cloudy(95 + i, 46, 2) * .5 + np.roll(col2, 7)[None] * .5 - .5) * 6, 0, 1) * np.exp(-k0 / (deep * .34)) * fall
        body = body * (1 - water[..., None]) + rgb('#e8f0ff') * water[..., None]
        edge = soft(under.astype(np.float32), .7 * K)[..., None]
        img = img * (1 - edge) + body * edge
        # the top of it, with a bright lip where the light catches the edge
        a = soft(m.astype(np.float32), .7 * K)[..., None]
        lip = (m & ~sunk(m, int(-2 * K)))[..., None]
        img = img * (1 - a) + np.where(lip, tp * .6 + rgb('#fff0d8') * .4, tp) * a
    img = img + soft(vein * (1 - 0), 1.2 * K)[..., None] * rgb('#d8a0ff') * .5 + soft(vein, 7 * K)[..., None] * rgb('#9a40ff') * .8
    # crumbs that broke off and never fell
    im = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8)).convert('RGBA')
    dr, r = ImageDraw.Draw(im), np.random.default_rng(12)
    taken = np.asarray(Image.fromarray((soft(pad((world).astype(np.float32)), 12 * K) * 255).astype(np.uint8)))
    n = 0
    while n < 26:
        x, y, q = r.random() * W, r.random() * T * .94 + 20 * K, (4 + r.random() ** 2 * 20) * K
        if taken[int(min(T - 1, y)), int(min(W - 1, x))] > 30:
            continue
        pts = [(x - q, y), (x - q * .5, y + q * .7), (x - q * .1, y + q * (1.1 + r.random() * .6)), (x + q * .4, y + q * .7), (x + q, y)]
        dr.polygon(pts, fill=(62, 50, 98, 255)), dr.polygon([pts[0], pts[1], pts[2], (x, y)], fill=(104, 88, 142, 255))
        dr.ellipse((x - q, y - q * .3, x + q, y + q * .3), fill=(110, 138, 84, 255)), dr.ellipse((x - q * .9, y - q * .3, x + q * .5, y + q * .12), fill=(146, 172, 104, 255))
        n += 1
    a = np.asarray(im.convert('RGB')).astype(np.float32) / 255
    # cloud in front, low down and round the sides
    c3 = cloudy(84, 4)
    e = np.maximum(step(.80, 1.02, v + (np.abs(u - .5) * 2) ** 2 * .12), step(.90, 1.06, np.abs(u - .5) * 2 + .1 * v))
    lit = np.clip((sunk(c3, int(-14 * K)) - c3) * 9 + .6, 0, 1)[..., None]
    fr = (step(.40, .58, c3) * e)[..., None] * .92
    a = a * (1 - fr) + (rgb('#7a68b0') * (1 - lit) + rgb('#f6e0ea') * lit) * fr
    e = np.maximum(np.abs(u * 2 - 1), np.abs(v * 2 - 1))
    a = a * (1 - .5 * step(.78, 1.05, e))[..., None]
    return Image.fromarray((np.clip((a - .5) * 1.08 + .5, 0, 1) * 255).astype(np.uint8))

main()
