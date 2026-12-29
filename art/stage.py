"""Worlds and characters for the trailer, as things a camera can fly through: the real 3D shapes, and a few painted views of each to wrap them in.

  python stage.py <out folder> <set or figure> [--night] [--res 1536] [--samples 10]
  python stage.py <out folder> --list

A set is written as NAME.geo.npz (shapes) and NAME.<day|night>.<n>.npz (one view: colour, glow and where it was seen from).
tools/trailer/world.py puts them back together, moves everything, and films it.
"""
import argparse, math, os, sys, time
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import OpenEXR
from mathutils import Matrix, Vector
from forge import arms, beasts as B, core as C, gear as G, goods as Q, lands as L, places as P, zoo as Z

HALF, TAU = math.pi / 2, math.pi * 2
clones, protos = [], {}
_clone, _proto = P.clone, P.proto


def clone(pr, loc, rot=0.0, s=1.0, tilt=(0, 0)):
    e = _clone(pr, loc, rot, s, tilt)
    e['pid'] = protos.get(id(pr), (-1,))[0]
    clones.append(e)
    return e


def proto(fn, *a, **k):
    pr = _proto(fn, *a, **k)
    protos[id(pr)] = (len(protos), pr)
    return pr


for m in (P, L):
    m.clone, m.proto = clone, proto


# ------------------------------------------------------------------ which part is which, so that the film can move them
TAGS = {'wing': 1, 'cloak': 3, 'put': 0, 'hold': 4}
tags = {}


def tagged(kind, fn):
    def go(*a, **k):
        before = {o.name for o in bpy.context.scene.objects}
        r = fn(*a, **k)
        t = TAGS[kind]
        if kind == 'wing':
            t = 1 if a[0] < 0 else 2
        for o in bpy.context.scene.objects:
            if o.name not in before:
                tags.setdefault(o.name, t)
        return r
    return go


for kind in ('wing', 'cloak', 'hold'):
    fn = tagged(kind, getattr(B, kind))
    for m in (B, Z):
        setattr(m, kind, fn)


# ------------------------------------------------------------------ night
def nightfall(fog='#0b1420', sky=('#050a18', '#0c1830', '#18283c'), moon=.42):
    """the same place after dark: whatever a set asks for, it gets moonlight"""
    for m in (P, L):
        m.set_fog = lambda f: C.set_fog((fog, f[1] * .8, f[2], min(1, f[3] + .1)))
        m.world = lambda c, s: P_world('#20304c', .22)
        m.sun = lambda rot, e=3, c='#ffffff', a=.05: C.sun((.85, .0, .7), moon, '#9ab8f0', .03)
        m.sky_img = lambda w, h, *a, **k: P_sky(w, h, *sky, ('#101c30', '#22344e'), 4, .45, 2.6, stars=0)


P_world, P_sky = P.world, P.sky_img


# ------------------------------------------------------------------ taking it apart
def geometry(extra=()):
    """every visible shape, in place, with which thing it belongs to"""
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    ids = {e.name: i for i, e in enumerate(clones)}
    n = len(clones)
    V, F, GI, names, cache, at, base = [], [], [], [], {}, [], 0
    pid = [int(e['pid']) for e in clones]
    pivot = [list(e.matrix_world.translation) for e in clones]
    for o in bpy.context.scene.objects:
        if o.hide_render or o.type not in ('MESH', 'CURVE'):
            continue
        root = o
        while root.parent is not None:
            root = root.parent
        g = ids.get(root.name)
        if g is None:
            if root.name not in cache:
                cache[root.name] = n + len(names); names.append(root.name); pid.append(-1)
                pivot.append(list(root.matrix_world.translation) if root.type == 'EMPTY' else None)
            g = cache[root.name]
        ev = o.evaluated_get(dg)
        me = ev.to_mesh()
        if me is None or not len(me.vertices):
            continue
        me.calc_loop_triangles()
        co = np.empty(len(me.vertices) * 3, 'f'); me.vertices.foreach_get('co', co)
        tr = np.empty(len(me.loop_triangles) * 3, 'i'); me.loop_triangles.foreach_get('vertices', tr)
        M = np.array(o.matrix_world, 'f')
        co = co.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]
        tr = tr.reshape(-1, 3)
        if np.linalg.det(M[:3, :3]) < 0:
            tr = tr[:, ::-1]
        if pivot[g] is None:
            pivot[g] = [float(co[:, 0].mean()), float(co[:, 1].mean()), float(co[:, 2].min())]
        V.append(co); F.append(tr + base); GI.append(np.full(len(co), g, 'u2')); base += len(co)
        ev.to_mesh_clear()
    return dict(v=np.concatenate(V), f=np.concatenate(F).astype('u4'), g=np.concatenate(GI), pid=np.array(pid, 'i2'), pivot=np.array(pivot, 'f'), tag=np.array([0] * n + [tags.get(k, 0) for k in names], 'i2'))


def view(path, loc, target, lens, res, sky=None, opt=None):
    """one painted view"""
    s = bpy.context.scene
    v = bpy.context.view_layer
    v.use_pass_z = True
    v.use_pass_emit = True
    c = s.camera or C.camera()
    c.data.type, c.data.lens, c.data.sensor_width, c.data.clip_end = 'PERSP', lens, 36, 500
    c.location = loc
    C.look_at(c, Vector(target))
    c.data.shift_x = c.data.shift_y = 0
    s.render.resolution_x = s.render.resolution_y = res
    s.render.image_settings.media_type = 'MULTI_LAYER_IMAGE'
    s.render.image_settings.file_format = 'OPEN_EXR_MULTILAYER'
    s.render.image_settings.color_depth = '16'
    tmp = path + '.exr'
    s.render.filepath = tmp
    bpy.context.view_layer.update()
    t = time.time()
    bpy.ops.render.render(write_still=True)
    ch = {k: q for part in OpenEXR.File(tmp, separate_channels=True).parts for k, q in part.channels.items()}
    get = lambda *names: np.stack([ch[next(k for k in ch if k.endswith(n))].pixels for n in names], -1).astype('f')
    rgba = get('Combined.R', 'Combined.G', 'Combined.B', 'Combined.A')
    em = get('Emission.R', 'Emission.G', 'Emission.B').max(-1) if any(k.endswith('Emission.R') for k in ch) else get('Emit.R', 'Emit.G', 'Emit.B').max(-1)
    os.remove(tmp)
    s.render.image_settings.media_type = 'IMAGE'
    out = dict(rgb=np.dstack([rgba[..., :3], em]).astype('f2'), a=(np.clip(rgba[..., 3], 0, 1) * 255).astype('u1'), cam=np.array(c.matrix_world, 'f'), tan=np.float32(36 / 2 / lens))
    if sky is not None:
        out['sky'] = np.asarray(sky)[..., :3].astype('f2')
    if opt:
        out['exposure'] = np.float32(opt.get('exposure', 1))
    np.savez(path, **out)
    print(f'view {os.path.basename(path)} {time.time() - t:.0f}s', flush=True)


# ------------------------------------------------------------------ sets: which place, and the views to paint: (camera, looking at), lens
def region(k):
    return lambda w, h: (L.regions().get(k) or P.regions()[k])(w, h)


def hall(k):
    return lambda w, h: (L.halls().get(k) or P.halls()[k])(w, h)


kingdom = lambda k: (lambda w, h: L.kingdoms()[k](w, h))
SETS = {
    'winnow': (kingdom('winnow'), 22, [((0, -5, 2.4), (0, 13, 3.0)), ((-4.5, 1, 4.5), (2, 14, 2.5)), ((3.5, 2, 8.5), (0, 16, 1.0))]),
    'the_forty': (kingdom('the_forty'), 20, [((0, -4, 1.4), (0, 14, 2.8)), ((-.6, 5, 1.2), (.2, 20, 2.6)), ((.9, 12, 1.5), (0, 27, 3.0))]),
    'low_bells': (kingdom('low_bells'), 22, [((0, -8, 2.6), (0, 14, 4.0)), ((-6, -4, 5), (3, 14, 3.5)), ((6, -2, 3), (-2, 16, 4.5))]),
    'hushwinter': (kingdom('hushwinter'), 22, [((0, -5, 2.0), (0, 14, 3.2)), ((-4, 1, 2.4), (2, 14, 3.0)), ((3.5, 3, 5), (-.5, 16, 2.6))]),
    'skyreach': (kingdom('skyreach'), 22, [((0, -5, 2.6), (0, 14, 3.0)), ((-5, -1, 6), (2, 14, 2.0))]),
    'undermarch': (kingdom('undermarch'), 22, [((0, -4.5, 2.1), (0, 14, 4.0)), ((0, 3, 1.2), (0, 18, 4.5))]),
    'aurelion': (kingdom('aurelion'), 22, [((0, -5, 2.2), (0, 16, 4.8)), ((0, 2, 5), (0, 18, 4.0))]),
    'copper_moot': (kingdom('copper_moot'), 22, [((0, -5, 2.2), (0, 14, 3.0))]),
    'sun_kings': (kingdom('sun_kings'), 22, [((0, -5, 2.3), (0, 16, 4.2))]),
    'brasswork': (region('brasswork'), 22, [((0, -5, 2.0), (0, 13, 3.1)), ((-2.5, 1, 3.2), (1.5, 15, 3.6))]),
    'sunkenreach': (region('sunkenreach'), 24, [((0, -5, 2.0), (0, 12, 3.4)), ((-3, 0, 3.2), (1.5, 14, 3.4))]),
    'rift': (region('rift'), 22, [((0, -5, 2.4), (0, 14, 3.5)), ((-3, 0, 3), (1, 16, 3))]),
    'cinderforge': (region('cinderforge'), 22, [((0, -5, 2.6), (0, 14, 3.0)), ((-3, 2, 4), (2, 16, 2.0))]),
}


def forgotten():
    """nobody has been here for four hundred years: no candles, no flowers, no people, no lights"""
    for m in (P, L):
        for k in ('point', 'crowd'):
            setattr(m, k, lambda *a, **k_: None)
        if hasattr(m, 'candle_'):
            m.candle_ = lambda *a, **k_: None
        m.lit = lambda c, e=1: C.mat('#0c0c10', 0, .9)
    Q.flower = lambda *a, **k_: None


def build_set(name, night):
    fn = SETS[name][0]
    if ARG.forgotten:
        forgotten()
    if night:
        nightfall()
    P.reset()
    P.setup(64, 64, ARG.samples, world='#8090a8', world_strength=.5)
    s = bpy.context.scene
    s.render.use_persistent_data = True
    c = s.cycles
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transparent_max_bounces = 3, 1, 1, 6
    c.use_fast_gi, c.ao_bounces_render, c.denoising_quality = True, 1, 'BALANCED'
    return fn(1024, 1024)


# ------------------------------------------------------------------ figures, each about as tall as in the game, standing at the middle
def hero():
    A = B.body(B.skin('#b8a898'), 1.0, 1.0, pose='cast', thin=True)
    B.fingers(A, B.skin('#b8a898'), .022, .09)
    B.robe(A, '#4a4634', '#b89040')
    p = A['top']
    c = '#2f5a34'
    cl = lambda: C.mat(c, 0, .8, '#17301c', 3, bump=[('weave', 40, .15), ('noise', 5, .4)], sheen=.4)
    H = dict(m=cl(), t=C.mat('#a08848', 1, .3), l=C.mat('#a08848', .6, .4), g=C.mat('#a08848', 1, .3), glow='#c8ffa0')
    B.put(G.hood, (p.x, p.y + .02, p.z + .06), (0, 0, 0), .36, H, 4, True)
    k = C.Clay((-.8, -.6, .9), (.8, .7, 1.8), 90, .06)  # a cape over the shoulders
    k.limb((0, .04, 1.5), (0, .06, 1.2), .3, .44).ball((-.3, .06, 1.36), (.2, .2, .2)).ball((.3, .06, 1.36), (.2, .2, .2))
    a = np.arctan2(k.X, -k.Y)
    k.d = k.d + .014 * np.sin(a * 14) * np.clip(1.55 - k.Z, 0, 1)
    k.limb((0, .04, 1.42), (0, .06, 1.0), .24, .4, sub=True, k=.02)
    k.box((0, 0, .9), (2, 2, .24 + .02), sub=True)
    k.mesh(H['m'])
    B.cloak(A, c, 1.45, .2, 3)
    B.hold(A, lambda: G.staff(G.tier('bronze'), 'oak', 0), 1, (-.06, .06, 0), .7, (0, 0, .1))
    B.put(lambda: Q.charm('#ffe0a0', '#ffc850', 'lantern'), tuple(A['hand'][0] + Vector((0, -.14, .02))), (0, 0, 0), .26)
    print('hand', tuple(A['hand'][0]), 'top', tuple(A['top']), flush=True)


def star(name):
    """anybody from the game, by name"""
    for D in (B.monsters, B.bosses, Z.monsters, Z.bosses):
        d = D()
        if name in d:
            fn = d[name]['fn']
            return fn() if callable(fn) else fn
    raise KeyError(name)


def goose():
    fn = Z.gander
    fn()


def mended():
    """the last star, in ten pieces, each of them a thing of its own"""
    m = C.mat('#ffd878', .55, .22, '#f0a030', 2, coat=.8, wear='#fff4c8', bump=[('plates', 3, .25)])
    core = C.mat('#fff0c0', 0, .3, emit='#ffc860', emit_s=2.2, dirt=0)
    pt = [((1.0 if q % 2 == 0 else .44) * math.sin(q * math.pi / 5), (1.0 if q % 2 == 0 else .44) * math.cos(q * math.pi / 5)) for q in range(10)]
    for q in range(10):
        a, b = pt[q], pt[(q + 1) % 10]
        for y, sg in ((-.24, 1),):
            V_ = [(0, -.26, 0), (0, .26, 0), (a[0], 0, a[1]), (b[0], 0, b[1])]
            F_ = [(0, 2, 3), (1, 3, 2), (0, 3, 1), (0, 1, 2)]
            o = C.obj(V_, F_, m)
            o.data.materials.append(core)
            o.data.polygons[2].material_index = o.data.polygons[3].material_index = 1
            z = o.modifiers.new('b', 'BEVEL')
            z.width, z.segments = .012, 2


FIGURES = {'hero': hero, 'gander': goose, 'star': mended}


def main():
    global ARG
    a = argparse.ArgumentParser()
    a.add_argument('out'); a.add_argument('name', nargs='?'); a.add_argument('--night', action='store_true'); a.add_argument('--forgotten', action='store_true'); a.add_argument('--list', action='store_true')
    a.add_argument('--res', type=int, default=1536); a.add_argument('--samples', type=int, default=10); a.add_argument('--views', default='')
    ARG = a.parse_args()
    os.makedirs(ARG.out, exist_ok=True)
    if ARG.list:
        print(*SETS, *FIGURES); return
    n, p = ARG.name, os.path.join(ARG.out, ARG.name)
    only = [int(x) for x in ARG.views.split(',')] if ARG.views else None
    if n in SETS:
        sky, opt = build_set(n, ARG.night)
        if not ARG.night or ARG.forgotten or not os.path.exists(p + '.geo.npz'):
            g = geometry(); np.savez(p + '.geo.npz', **g); print('shapes', len(g['v']), 'points', len(g['f']), 'faces', len(g['pid']), 'things', flush=True)
        for i, (loc, to) in enumerate(SETS[n][2]):
            if only is None or i in only:
                view(f"{p}.{'night' if ARG.night else 'day'}.{i}.npz", loc, to, SETS[n][1], ARG.res, sky if i == 0 else None, opt)
    else:
        P.reset(); s = C.setup(64, 64, ARG.samples, world='studio', world_strength=.9); s.render.use_persistent_data = True
        (FIGURES.get(n) or (lambda: star(n)))()
        g = geometry(); np.savez(p + '.geo.npz', **g)
        lo, hi = g['v'].min(0), g['v'].max(0); mid = (lo + hi) / 2; r = float(np.linalg.norm((hi - lo) / 2))
        print('figure', lo, hi, len(g['f']), 'faces', flush=True)
        C.studio(power=1.0, scale=1.0)
        lens = 60; d = r / math.sin(math.atan(18 / lens)) * .98
        for i, (yaw, up) in enumerate(((0, .12), (1.45, .1), (-1.45, .1), (math.pi, .2), (.0, 1.1))):
            if only is None or i in only:
                view(f'{p}.day.{i}.npz', (mid[0] + d * math.sin(yaw) * math.cos(up), mid[1] - d * math.cos(yaw) * math.cos(up), mid[2] + d * math.sin(up)), tuple(mid), lens, min(ARG.res, 1280))


main()
