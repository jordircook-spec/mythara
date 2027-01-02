"""The hero in a fight: every outfit in eight stances, side on to whatever it is fighting, with an empty hand for the weapon you really have.

The clothes, helms and cloaks all hang on the body's own joints, so a stance only has to move the joints, and then bend the whole figure a little.
Beside each picture goes a small note of where the hands, head and feet ended up, which is how the game knows where to put the weapon."""
import json
from PIL import Image
from .core import *
from . import beasts as B
from . import wardrobe as W
from .registry import everything_top, PREVIEW

# shoulder to elbow and shoulder to hand, far arm (the one towards the enemy) then near arm. -y is the way they are facing.
# then: lean (about the feet, towards the enemy), bend (at the hips), twist (near shoulder forward), stride, crouch
STANCE = {
    'guard': (((-.2, -.12, -.22), (-.08, -.42, -.1)), ((.24, .02, -.24), (.26, -.3, -.04)), .02, .05, -.10, .10, .035),
    'wind': (((-.12, -.28, -.12), (-.02, -.58, -.02)), ((.32, .1, .08), (.26, .2, .42)), -.09, -.07, -.55, .12, .05),
    'strike': (((-.28, .1, -.2), (-.42, .22, -.36)), ((.06, -.34, -.06), (-.02, -.74, -.2)), .17, .2, .34, .42, .12),
    'thrust': (((-.26, .14, -.16), (-.34, .34, -.3)), ((.1, -.34, .0), (.02, -.74, .06)), .17, .1, .32, .42, .11),
    'aim': (((-.08, -.33, 0), (-.06, -.67, .05)), ((.34, .1, .04), (.1, -.14, .1)), -.02, .0, -.5, .2, .04),
    'cast': (((-.1, -.3, .04), (-.04, -.62, .16)), ((.26, -.04, .1), (.34, -.14, .46)), .03, -.03, -.25, .16, .03),
    'hurt': (((-.3, -.06, -.08), (-.44, -.22, .08)), ((.3, .02, -.12), (.46, -.08, .06)), -.2, -.22, .12, .2, .07),
    'win': (((-.27, -.04, -.22), (-.14, -.2, -.3)), ((.18, -.02, .26), (.2, -.06, .62)), 0, -.05, -.15, .05, 0)}
TURN, SCALE, MID = -.78, 2.95, (0, 0, 1.2)
now = {}


def bender(s):
    lean, bend, twist, stride, crouch = s[2:]
    HIP = .94

    def f(v):
        x, y, z = v[:, 0].copy(), v[:, 1].copy(), v[:, 2].copy()
        low = np.clip(1 - z / HIP, 0, 1)
        side = np.tanh(x / .07)
        y = y + side * stride * .5 * low ** 1.2            # one foot forward and one back
        z = z - crouch * np.clip(z / HIP, 0, 1)
        up = np.clip((z - (HIP - crouch)) / .55, 0, 1)
        up = up * up * (3 - 2 * up)
        a = twist * up
        x, y = x * np.cos(a) - y * np.sin(a) * -1, x * np.sin(a) * -1 + y * np.cos(a)
        b = bend * up + lean * np.clip(z / HIP, 0, 1.0)
        h = HIP - crouch
        dz, dy = z - h * (z > h), y
        k = np.where(z > h, 1, 0)
        # above the hips everything turns about them; below, it only slides, so the feet stay where they are
        yy = np.where(k, dy * np.cos(b) - dz * np.sin(b), dy)
        zz = np.where(k, h + dy * np.sin(b) + dz * np.cos(b), z)
        yy = yy - lean * .9 * np.clip(z / HIP, 0, 1) ** 1.3 * HIP * .6
        return np.stack([x, yy, zz], 1)
    return f


def forge():
    import sys
    return [m for n, m in sys.modules.items() if n.startswith('forge.') and m is not None]


class patched:
    """For as long as it lasts, everything in the forge that builds a body, closes a hand or puts something down does it our way."""

    def __init__(s, arms, **new):
        s.arms, s.new, s.was = arms, new, []

    def __enter__(s):
        for k, f in s.new.items():
            old = getattr(B, k)
            for m in forge():
                if getattr(m, k, None) is old:
                    s.was.append((m, k, old))
                    setattr(m, k, f)
        s.keep = dict(B.POSE)
        for k in B.POSE:
            B.POSE[k] = (s.arms or {}).get(k) or (s.arms or {}).get('') or B.POSE[k]

    def __exit__(s, *_):
        for m, k, f in s.was:
            setattr(m, k, f)
        B.POSE.update(s.keep)


def unarmed():
    """Builds outfits with the near hand closed round nothing."""
    hold0, put0, body0 = B.hold, B.put, B.body

    def body(*a, **k):
        now['A'] = body0(*a, **k)
        return now['A']

    def put(fn, loc=(0, 0, 0), rot=(0, 0, 0), scale=1.0, *a, **k):
        A = now.get('A')
        if A and scale != 1.0 and (Vector(loc) - A['hand'][1]).length < .34 and (Vector(loc) - A['sh'][1]).length > .22:
            return None
        return put0(fn, loc, rot, scale, *a, **k)

    def hold(A, fn, side=1, *a, **k):
        return hold0(A, (lambda: ball(.001, mat('#000'))) if side > 0 else fn, side, *a, **k)
    return dict(hold=hold, put=put, body=body)


def shape(bend):
    """Moves every corner of everything in the scene, wherever it hangs."""
    bpy.context.view_layer.update()
    seen = set()
    for o in bpy.context.scene.objects:
        if o.type not in ('MESH', 'CURVES') or not len(getattr(o.data, 'vertices', getattr(o.data, 'points', ()))):
            continue
        if o.data.name in seen:
            o.data = o.data.copy()
        seen.add(o.data.name)
        mesh = o.type == 'MESH'
        src = o.data.vertices if mesh else o.data.points
        n, key = len(src), 'co' if mesh else 'position'
        a = np.empty(n * 3, 'f')
        src.foreach_get(key, a)
        M = np.array(o.matrix_world)
        v = bend(a.reshape(n, 3) @ M[:3, :3].T + M[:3, 3])
        I = np.linalg.inv(M)
        src.foreach_set(key, (v @ I[:3, :3].T + I[:3, 3]).astype('f').ravel())
        if mesh:
            o.data.update()


def stance(fn, which):
    def job(path):
        reset()
        q = PREVIEW
        setup(int(560 * q), int(560 * q), 26 if q == 1 else 12, world='studio', world_strength=.6)
        st = STANCE[which]
        now['arms'] = st[:2]
        with patched({'': st[:2]}, **unarmed()):
            fn()
        del now['arms']
        A = now.pop('A')
        bend = bender(st)
        shape(bend)
        group(everything_top(), rot=(0, 0, TURN))
        tilt, d = .05, SCALE * 2.6
        cam = camera((0, -d * math.cos(tilt), MID[2] + d * math.sin(tilt)), MID)
        cam.data.angle = 2 * math.atan(SCALE / 2 / d)
        old = set(bpy.context.scene.objects)
        studio(key='#ffe0b8', rim='#8fb4ff', scale=SCALE / 2.4, power=1.05)
        for o in bpy.context.scene.objects:
            if o not in old:
                o.location += Vector(MID)
        from bpy_extras.object_utils import world_to_camera_view
        bpy.context.view_layer.update()
        R = Euler((0, 0, TURN)).to_matrix()
        p = [A['hand'][0], A['hand'][1], A['top'] + Vector((0, 0, .12)), A['chest'], A['foot'][0], A['foot'][1]]
        p = [R @ Vector(v) for v in bend(np.array([tuple(v) for v in p], 'f'))]
        marks = []
        for v in p:
            c = world_to_camera_view(bpy.context.scene, cam, v)
            marks.append([round(c.x, 4), round(1 - c.y, 4)])
        im = finish(render(), exposure=1.05, bloom=.45, paint=3 if q == 1 else 1)
        shrink(im, int(384 * q)).save(path)
        json.dump(marks, open(path[:-4] + '.json', 'w'))
    return job


def heroes():
    return {f'battle/{k}_{w}': stance(s['fn'], w) for k, s in {**B.heroes(), **W.outfits()}.items() for w in STANCE}


# ------------------------------------------------------------------ and everything that fights back
# how far it rears back, drops its head, lunges, and squashes; then how its weapon swings
BEAST = {'guard': (0, 0, 0, 1), 'wind': (.34, .1, .0, 1.05), 'strike': (-.13, -.15, .12, .97), 'hurt': (.24, .14, 0, .92)}
ARMS = {'wind': (((-.2, -.16, -.16), (-.2, -.44, -.02)), ((.32, .08, .06), (.3, .16, .4))), 'strike': (((-.28, .1, -.2), (-.42, .2, -.3)), ((.08, -.34, -.06), (0, -.72, -.2))),
        'hurt': (((-.3, -.06, -.08), (-.44, -.22, .08)), ((.3, .02, -.12), (.46, -.08, .06)))}
SWING = {'guard': 0, 'wind': -.75, 'strike': 1.75, 'hurt': -.12}
# bows are drawn and let go, and spells are gathered up and thrown with both hands
ALSO = {'archer': {'wind': (((-.08, -.33, 0), (-.06, -.67, .05)), ((.34, .1, .04), (.1, -.14, .1))), 'strike': (((-.08, -.33, 0), (-.06, -.67, .05)), ((.36, .12, .02), (.52, .2, .1)))},
        'cast': {'wind': (((-.16, -.16, .12), (-.14, -.36, .42)), ((.28, -.04, .12), (.3, -.16, .48))), 'strike': (((-.08, -.34, 0), (-.03, -.7, .04)), ((.1, -.34, .02), (.03, -.74, .08)))}}


def beast(which, lo, hi):
    """Anything that is not shaped like a person: it pivots on its back feet, and the further forward a part of it is the further it goes."""
    rear, back, reach, tall = BEAST[which]
    L, H = max(hi[1] - lo[1], .01), max(hi[2] - lo[2], .01)
    S = max(L, H)

    def f(v):
        x, y, z = v[:, 0].copy(), v[:, 1].copy(), v[:, 2].copy()
        fwd = np.clip((hi[1] - y) / L, 0, 1)
        h = np.clip((z - lo[2]) / H, 0, 1)
        k = np.clip(fwd * .55 + h * .6, 0, 1)
        k = k * k * (3 - 2 * k)
        a = rear * k
        py, pz = hi[1] - .2 * L, lo[2]
        dy, dz = y - py, (z - pz) * (1 + (tall - 1) * h)
        y2 = py + dy * np.cos(a) + dz * np.sin(a)
        z2 = pz + dz * np.cos(a) - dy * np.sin(a)
        y2 = y2 + back * S * (.35 + .65 * h) - reach * L * k * fwd
        return np.stack([x * (1 + (1 - tall) * .5), y2, np.maximum(z2, lo[2] - .02 * H)], 1)
    return f


def box():
    bpy.context.view_layer.update()
    lo, hi = np.full(3, 9e9), np.full(3, -9e9)
    for o in bpy.context.scene.objects:
        if o.type == 'MESH' and not o.get('noframe') and len(o.data.vertices):
            c = np.array([tuple(o.matrix_world @ Vector(p)) for p in o.bound_box])
            lo, hi = np.minimum(lo, c.min(0)), np.maximum(hi, c.max(0))
    return lo, hi


def foe(fn, turn=.3, tilt=.04, bloom=.6, out=384, **_):
    """Four pictures of one creature, all through the same lens, so that it can go from one to the next without jumping. Rendered facing left under
    a light from the right, and then turned over, so that it faces right, lit from the left, with its weapon on the near side."""
    def job(path):
        q, ims, cam_at = PREVIEW, [], None
        for which in BEAST:
            reset()
            setup(int(560 * q), int(560 * q), 22 if q == 1 else 10, world='studio', world_strength=.6)
            hold0, body0 = B.hold, B.body
            now.clear()

            def body(*a, **k):
                now['pose'] = k.get('pose', a[6] if len(a) > 6 else 'ready')
                now.setdefault('A', body0(*a, **k)) if 'A' not in now else now.__setitem__('B', body0(*a, **k))
                return now.get('B') or now['A']

            def hold(A, f, side=1, rot=(-.45, .2, 0), *a, **k):
                now['armed'] = True
                return hold0(A, f, side, (rot[0] + SWING[which] * (1 if side > 0 else .2) * {'archer': 0, 'cast': .35}.get(now.get('pose'), 1), rot[1], rot[2]), *a, **k)
            with patched({'': ARMS.get(which), **{k: v.get(which) for k, v in ALSO.items()}}, body=body, hold=hold):
                fn()
            lo, hi = box()
            person = 'A' in now and 1.5 < hi[2] < 3.4
            if which != 'guard':
                shape(bender(STANCE['aim' if now.get('pose') == 'archer' and which != 'hurt' else which]) if person else beast(which, lo, hi))
            room = 1.56 if person and now.get('armed') else 1.4
            now.clear()
            group(everything_top(), rot=(0, 0, -max(.62, turn)))
            if cam_at is None:
                g = [Vector(Euler((0, 0, -max(.62, turn))).to_matrix() @ Vector((x, y, z))) for x in (lo[0], hi[0]) for y in (lo[1], hi[1]) for z in (lo[2], hi[2])]
                w, h = max(p.x for p in g) - min(p.x for p in g), hi[2] - lo[2]
                # the room a picture needs: what it takes up standing still, and a bit more all round to move in
                cam_at = (max(w * .88, h) * room, (min(p.x for p in g) + max(p.x for p in g)) / 2 - w * .03, lo[2] + h * .5 + max(w * .88, h) * .05)
            s, cx, cz = cam_at
            d = s * 2.6
            cam = camera((cx, -d * math.cos(tilt), cz + d * math.sin(tilt)), (cx, 0, cz))
            cam.data.angle = 2 * math.atan(s / 2 / d)
            old = set(bpy.context.scene.objects)
            studio(key='#ffe0b8', rim='#8fb4ff', scale=max(.5, s / 2.7), power=1.05)
            for o in bpy.context.scene.objects:
                if o not in old:
                    o.location.x *= -1
                    e = o.rotation_euler
                    o.rotation_euler = (e.x, -e.y, -e.z)
                    o.location += Vector((cx, 0, cz))
            im = finish(render(), exposure=1.05, bloom=bloom * .8, paint=3 if q == 1 else 1)
            ims.append(shrink(im, int(out * q)).transpose(0))
        strip = Image.new('RGBA', (ims[0].width * 4, ims[0].height))
        for i, im in enumerate(ims):
            strip.paste(im, (i * im.width, 0))
        strip.save(path)
    return job


def foes():
    from . import zoo as Z, below as D_, musters as U_, tower as T_, menagerie as M_
    J = {}
    for i, src in enumerate((B.monsters(), Z.monsters(), D_.monsters(), B.bosses(), Z.bosses(), M_.titans(), U_.bosses(), D_.bosses(), T_.bosses())):
        for k, s in src.items():
            J['battle/' + k] = foe(**s, out=480 if i > 2 else 384)
    return J
