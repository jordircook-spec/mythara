"""The three big pictures of the new look: the castle under the front page, the kingdoms as islands in the clouds, and the stone the hero stands on. And the name of the game, in gold."""
from .core import *
from . import beasts as B
from .gear import HALF, tier, wood
from .beasts import put, glow
from .look import AU, AU2, VI, STAR

R_ = random.Random


def scenes():
    from . import places as L
    from . import lands as Y
    J = {}
    stone = lambda c='#8a86a0', w='#d8d0f0', s=1.6: mat(c, 0, .88, tuple(x * .6 for x in srgb(c)[:3]), s, wear=w, bump=[('plates', s, .8), ('noise', 6, .5)])
    lit_ = lambda c='#ffc060', e=9: mat('#fff', 0, .5, emit=c, emit_s=e)

    def spire(r, h, roof='#4a3a8a', top=1.5, wins=3, seed=0, flag=None):
        """one round tower, with its pointed hat on and somebody at home"""
        st, rf = stone('#7c7898'), mat(roof, .1, .6, tuple(x * .6 for x in srgb(roof)[:3]), 3, wear='#b8a8ff', bump=[('scales', 5, .7)])
        rr = R_(seed)
        lathe([(r * 1.08, 0), (r, .3), (r * .96, h * .9), (r * 1.2, h * .96), (r * 1.2, h), (r * 1.06, h)], st, 22, smooth=35)
        for q in range(11):
            a = TAU * q / 11
            box((r * .3, r * .16, .14), st, .01, loc=(r * 1.13 * math.cos(a), r * 1.13 * math.sin(a), h + .07), rot=(0, 0, a + HALF))
        lathe([(r * 1.1, h + .02), (r * .62, h + top * .42), (r * .2, h + top * .86), (0, h + top)], rf, 20, smooth=40)
        ball(.05, AU(), loc=(0, 0, h + top))
        for q in range(wins):
            a = -HALF + rr.uniform(-.75, .75)
            z = h * (.3 + .55 * q / max(1, wins - 1))
            box((.11, .05, .26), lit_(), .01, loc=(r * .985 * math.cos(a), r * .985 * math.sin(a), z), rot=(0, 0, a + HALF))
        if flag:
            tube([(0, 0, h + top), (0, 0, h + top + .6)], .018, mat('#3a2c20', 0, .8), 5), plate([(0, h + top + .58), (.5, h + top + .46), (0, h + top + .3)], .02, mat(flag, 0, .8), .003, 1)

    def wall(x0, x1, y, h):
        st = stone('#7c7898')
        box((x1 - x0, .5, h), st, .02, loc=((x0 + x1) / 2, y, h / 2))
        for q in range(int((x1 - x0) / .32)):
            if q % 2 == 0:
                box((.2, .54, .16), st, .01, loc=(x0 + .16 + q * .32, y, h + .08))
        for q in range(int((x1 - x0) / .8)):
            box((.1, .04, .24), lit_(), .01, loc=(x0 + .4 + q * .8, y - .26, h * .55))

    def keep():
        """the castle, which has been added to by everybody who ever owned it"""
        for a in ((0, 1.2, .82, 5.6, '#5a3fa0', 2.3, 4, 1, '#b060ff'), (-1.35, .6, .5, 4.0, '#4a3a8a', 1.6, 3, 2, None), (1.3, .5, .55, 4.5, '#5a3fa0', 1.8, 3, 3, '#ffc860'), (-2.4, -.1, .55, 2.9, '#4a3a8a', 1.4, 2, 4, '#ffc860'), (2.5, -.2, .6, 3.2, '#4a3a8a', 1.5, 2, 5, None), (-.72, -.5, .36, 3.0, '#5a3fa0', 1.2, 2, 6, None), (.75, -.6, .36, 2.7, '#5a3fa0', 1.2, 2, 7, None), (3.5, .6, .42, 2.3, '#5a3fa0', 1.2, 2, 8, None), (-3.4, .6, .42, 2.0, '#5a3fa0', 1.1, 2, 9, None), (.45, 1.9, .4, 6.3, '#4a3a8a', 1.7, 2, 10, None)):
            put(lambda: spire(a[2], a[3], a[4], a[5], a[6], a[7], a[8]), (a[0], a[1], 0), (0, 0, 0), 1.0)
        wall(-2.4, 2.5, -.3, 1.7), wall(-3.4, -2.3, .5, 1.3), wall(2.5, 3.5, .5, 1.4)
        st = stone('#7c7898')
        box((2.6, 1.4, 3.1), st, .03, loc=(0, .6, 1.55)), plate([(-1.4, 3.05), (1.4, 3.05), (0, 4.3)], 1.5, mat('#4a3a8a', .1, .6, wear='#b8a8ff', bump=[('scales', 5, .7)]), .02, 1, loc=(0, .6, 0))
        ring(.42, .06, AU2(), 30, 8, loc=(0, -.13, 3.3)), lathe([(0, 0), (.4, 0), (.4, .01)], lit_('#c080ff', 5), 30, 'Y', loc=(0, -.12, 3.3))
        plate([(-.4, 0), (.4, 0), (.4, .6)] + [(.4 * math.cos(t), .6 + .4 * math.sin(t)) for t in np.linspace(0, math.pi, 14)] + [(-.4, .6)], .1, lit_('#ffb050', 3), .01, 1, loc=(0, -.58, 0))

    def crag(seed, sx, sy, h, top=1.0, cols=('#5a5470', '#3c3852')):
        """a lump of cliff, flat enough on top to put something on"""
        k = Clay((-sx * 1.25, -sy * 1.25, -h * 1.05), (sx * 1.25, sy * 1.25, top * .5), 120, .2)
        r = R_(seed)
        k.ball((0, 0, -.25 * h), (sx, sy, .34 * h))
        for q in range(8):
            a = r.uniform(0, TAU)
            k.limb((.6 * sx * math.cos(a), .6 * sy * math.sin(a), -.2 * h), (.28 * sx * math.cos(a), .28 * sy * math.sin(a), -h * r.uniform(.5, .98)), .34 * min(sx, sy), .07 * min(sx, sy))
        k.box((0, 0, .5 * top + .0), (sx * 2, sy * 2, .5 * top), sub=True, k=.12)
        k.rough(.1 * min(sx, sy), 2.2 / min(sx, sy), seed).rough(.03 * min(sx, sy), 7 / min(sx, sy), seed + 1)
        return k.mesh(mat(cols[0], 0, .92, cols[1], .9 / min(sx, sy) ** .5, wear='#b8a8d8', bump=[('plates', 1.4, .8), ('noise', 4, .7)]), 60)

    def banner(w, h):
        """evening, and the castle has its lights on"""
        L.set_fog(('#8a5ab0', 16, 95, .75)), L.world('#6a5ac8', .55), sun((.72, 0, -1.0), 3.6, '#ffb088', .06), sun((.5, 0, 1.3), 1.0, '#8a90ff', .2)
        H = lambda X, Y_: 9 * L.noise2(X, Y_, 3, 5, .07, True) * np.clip((Y_ - 26) / 26, 0, 1) - 3.2 + 2.6 * np.exp(-((X + 11) ** 2 / 26 + (Y_ - 13) ** 2 / 60)) + 2.4 * np.exp(-((X - 15) ** 2 / 20 + (Y_ - 10) ** 2 / 60)) + .5 * L.noise2(X, Y_, 8, 4, .2)
        L.land(H, mat('#3f4a5c', 0, .92, '#2c3048', .4, wear='#a890d0', bump=[('plates', .8, .7), ('noise', 3, .6)]), (-60, 60), (4, 90), smooth=50)
        L.water('#5a4a98', y=(-12, 30), x=(-60, 60), z=-2.9, rough=.07, rip=.7)
        put(lambda: crag(3, 5.2, 3.6, 7.2), (5.6, 14, .1), (0, 0, 0), 1.0)
        g = mat('#4f6a4a', 0, .95, '#35503c', 1, wear='#c8d890', bump=[('noise', 4, .7)])
        lathe([(0, .16), (4.6, .1), (5.0, -.06), (0, -.1)], g, 40, loc=(5.6, 14, .1), scale=(1, .68, 1))
        put(keep, (5.6, 14.2, .2), (0, 0, -.12), 1.0)
        for x, z in ((2.6, 1.4), (5.6, 1.0), (8.4, 1.6), (5.4, 5.0)):
            point((x, 11.4, z), 130, '#ffb060', .3)
        # water coming off the edge of it
        wf = mat('#e8e4ff', 0, .25, alpha=.75, emit='#c8c0ff', emit_s=.55, dirt=0, bump=[('grain', 5, .8, (1, 1, .1))])
        for x, y, l in ((8.9, 11.9, 3.4), (2.5, 11.7, 3.1)):
            P = [(x, y + .4, .05), (x, y - .1, -.1), (x + .05, y - .35, -1.0), (x + .05, y - .4, -l)]
            tube(spline(P, 26), lambda t: .16 + .16 * t, wf, 10, flat=.35), [ball(R_(q).uniform(.1, .24), mat('#fff', 0, 1, alpha=.28, emit='#d8c8ff', emit_s=.4, dirt=0), 10, 8, loc=(x + R_(q).uniform(-.5, .5), y - .5, -2.8 + R_(q + 9).uniform(0, .3))) for q in range(9)]
        Ps = [L.proto(L.pine, c, c2, 3.0, None, q) for q, (c, c2) in enumerate((('#2c4a44', '#20343a'), ('#3a5a48', '#26403a'), ('#4a4a6a', '#30304a')))]
        r = R_(5)
        for q in range(34):
            a = r.uniform(math.pi * .95, TAU * 1.03)
            x, y = 5.6 + 4.6 * math.cos(a) * r.uniform(.8, 1.0), 14 + 3.1 * math.sin(a) * r.uniform(.85, 1.02)
            L.clone(Ps[q % 3], (x, y, .1), r.uniform(0, 6), r.uniform(.22, .42))
        for q in range(150):
            x, y = r.uniform(-26, 26), r.uniform(5, 30)
            z = float(H(np.array([[x]]), np.array([[y]]))[0, 0])
            if z > -2.5 and not (abs(x - 5.6) < 6 and y < 20):
                L.clone(Ps[q % 3], (x, y, z - .1), r.uniform(0, 6), r.uniform(.5, .95))
        # somebody flying home
        from . import beasts
        put(lambda: wyrm_(), (-2.0, 12.5, 6.0), (.22, -.14, .42), 1.05)
        for q in range(40):
            ball(.03, lit_('#d8b0ff', 9), 6, 5, loc=(r.uniform(-9, 11), r.uniform(4, 12), r.uniform(-2, 7)))
        L.cam((0, -7.5, 1.6), (.4, 14, 3.15), 30)
        return L.sky_img(w, h, '#1a1248', '#5a3aa0', '#ff9a88', ('#4a2c80', '#ff9ab8'), 41, .62, 2.3, 260, disc=(-.62, .5, .045, '#ffd0b0', 1.5), horizon=.74, streak=.6), dict(exposure=1.25, bloom=.75)
    J['brand/banner'] = L.scene(banner, (1280, 900), 22)

    def wyrm_():
        m = mat('#2a1c48', .1, .45, '#1a1030', 3, wear='#a070ff', bump=[('scales', 9, .5)])
        k = Clay((-3.0, -1.2, -1.2), (3.0, 1.2, 1.6), 130, .1)
        k.path([(-2.7, 0, -.5), (-1.7, 0, -.35), (-.7, 0, 0), (.4, 0, .1), (1.2, 0, .5), (1.75, 0, .95)], [.03, .1, .26, .36, .2, .13], n=40).limb((1.75, 0, .98), (2.3, 0, .8), .17, .07)
        for s in (-1, 1):
            k.limb((1.7, s * .08, 1.08), (1.35, s * .16, 1.36), .05, .015).limb((-.5, s * .2, -.1), (-1.0, s * .3, -.5), .12, .05).limb((.3, s * .24, -.1), (.1, s * .34, -.55), .1, .04)
        k.mesh(m)
        mem = mat('#3a1f6a', 0, .6, '#22103e', 2, sss=.12, sss_col='#a050ff', wear='#8a60d0', bump=[('grain', 8, .5)])
        for s in (-1, 1):
            w_ = [(.35, 0), (.5, .9), (.15, 1.9), (-.5, 2.7), (-.65, 1.9), (-1.05, 1.95), (-.95, 1.2), (-1.3, 1.05), (-.85, .4), (-.5, 0)]
            o = plate([(x, z) for x, z in (w_ if s > 0 else w_[::-1])], .035, mem, .005, 1)
            o.rotation_euler, o.location = (s * -.95, 0, 0), (0, s * .2, .25)
            for tip in ((-.5, 2.7), (-1.05, 1.95), (-1.3, 1.05)):
                b = tube([(.4, 0, .1), (.5, 0, .9), (tip[0], 0, tip[1])], lambda t: .07 * (1 - .8 * t), m, 7)
                b.rotation_euler, b.location = (s * -.95, 0, 0), (0, s * .2, .25)
        for s in (-1, 1):
            ball(.04, glow('#ffb040', 9), loc=(2.0, s * .11, 1.02))

    def plinth(w, h):
        """where a hero stands to have their picture taken"""
        L.set_fog(('#3a2070', 6, 40, .9)), L.world('#4a3a9a', .5), sun((.8, 0, .7), 1.8, '#c8a8ff', .1)
        st = stone('#5a5674', '#c0b0ff', 1.9)
        lathe([(0, -.1), (4.0, -.3), (4.2, -1.2), (0, -1.4)], stone('#3c3854', '#9080c8', 1.1), 40, smooth=30)
        for r, z in ((2.25, .0), (1.85, .34), (1.5, .68)):
            lathe([(0, z + .34), (r - .1, z + .34), (r, z + .27), (r, z + .04), (r + .05, z), (0, z)], st, 46, smooth=30)
        ring(1.28, .035, mat('#fff', 0, .4, emit='#a050ff', emit_s=7), 70, 8, loc=(0, 0, 1.03), rot=(HALF, 0, 0))
        rr = R_(7)
        for q in range(18):  # cold fire round the edge of it
            a = TAU * q / 18 + rr.uniform(-.1, .1)
            B.flames((1.95 * math.cos(a), 1.95 * math.sin(a), .36), rr.uniform(.35, .8), rr.uniform(.05, .1), '#7a30ff', '#e8c8ff', 4, q, 5)
        for s in (-1, 1):
            for q in range(3):
                x, y = s * (3.3 + q * 2.0), 2.4 + q * 2.6
                lathe([(.5, -.3), (.42, 0), (.38, 4.6 + q), (.52, 4.8 + q), (.52, 5.0 + q), (0, 5.0 + q)], st, 20, loc=(x, y, 0), smooth=30)
                point((x * .8, y - 1.2, 1.2), 60, '#9050ff', .4)
        for q in range(7):
            x = -9 + q * 3 + rr.uniform(-.6, .6)
            put(lambda: spire(rr.uniform(.5, .9), rr.uniform(4, 8), '#3a2c70', 2.2, 2, q), (x, 15 + rr.uniform(0, 4), -1.5), (0, 0, 0), 1.0)
        for q in range(50):
            ball(.02, mat('#fff', 0, .5, emit='#c080ff', emit_s=12), 6, 5, loc=(rr.uniform(-4, 4), rr.uniform(-1.5, 3), rr.uniform(.2, 6)))
        point((0, -2.5, 3.4), 90, '#ffd8b0', .8), point((0, 2.0, 2.6), 160, '#8a40ff', .8)
        L.cam((0, -10.5, 3.3), (0, 2, 2.85), 32)
        return L.sky_img(w, h, '#120a30', '#2c1860', '#6a3ab0', ('#241450', '#7a4ac0'), 12, .6, 2.6, 200, horizon=.86), dict(exposure=1.15, bloom=.8)
    J['brand/plinth'] = L.scene(plinth, (832, 1040), 20)
    return J


def logo(path):
    """STARMEND, in gold, with the star put back in the middle of it"""
    import bpy, os
    reset()
    q = float(os.environ.get('FORGE_PREVIEW', '1'))
    setup(int(1400 * q), int(560 * q), 40 if q == 1 else 14, world='studio', world_strength=.8)
    fonts = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fonts')  # Cinzel, from @fontsource/cinzel (SIL Open Font License)

    def text(t, font, size, loc, depth, m, gap=1.0):
        c = bpy.data.curves.new(t, 'FONT')
        c.body, c.size, c.align_x, c.align_y, c.extrude, c.bevel_depth, c.bevel_resolution, c.space_character = t, size, 'CENTER', 'CENTER', depth, size * .018, 3, gap
        c.font = bpy.data.fonts.load(font)
        o = bpy.data.objects.new(t, c)
        bpy.context.collection.objects.link(o)
        o.data.materials.append(m), setattr(o, 'location', loc), setattr(o, 'rotation_euler', (HALF, 0, 0))
        return o
    au = mat('#f0bc4c', 1, .2, '#c87c18', .9, wear='#fff6c8', bump=[('noise', 9, .06), ('scratch', 9, .05)])
    bl, rg = os.path.join(fonts, 'cinzel-900.ttf'), os.path.join(fonts, 'cinzel-700.ttf')
    # the first and last letters stand taller than the rest
    w_ = text('TARMEN', bl, 1.5, (0, 0, 0), .13, au, 1.02)
    bpy.context.view_layer.update()
    half = w_.dimensions.x / 2
    for ch, s_ in (('S', -1), ('D', 1)):
        o = text(ch, bl, 2.05, (0, 0, .03), .15, au)
        bpy.context.view_layer.update()
        o.location.x = s_ * (half + o.dimensions.x / 2 + .07)
        end = half + o.dimensions.x
    text('THE FORGOTTEN KINGDOMS', rg, .44, (0, 0, -1.12), .04, au, 1.16)
    for s_ in (-1, 1):
        tube([(s_ * .5, 0, -1.62), (s_ * 2.7, 0, -1.62)], lambda t: .03 * (1 - .75 * t), au, 8), ball(.05, au, loc=(s_ * .5, 0, -1.62))
        tube([(s_ * .55, 0, .98), (s_ * 2.9, 0, .98)], lambda t: .035 * (1 - .8 * t), au, 8)
    plate(STAR(.2, .075), .1, au, .03, 2, loc=(0, 0, -1.62))
    plate(STAR(.78, .2), .2, au, .07, 3, loc=(0, 0, 1.28)), plate([(x * .55, z * .55) for x, z in STAR(.78, .2)], .2, VI(1.1), .05, 2, loc=(0, -.1, 1.28), rot=(0, math.pi / 4, 0))
    cam = camera((0, -20, 0))
    cam.data.type = 'ORTHO'
    for o in [o for o in bpy.context.scene.objects if o.type == 'FONT']:     # letters count as solid things, or the frame would not see them
        with bpy.context.temp_override(active_object=o, object=o, selected_objects=[o], selected_editable_objects=[o]):
            bpy.ops.object.convert(target='MESH')
    frame(cam, 1.05, 1400 / 560)
    s = cam.data.ortho_scale
    old = set(bpy.context.scene.objects)
    studio(key='#ffe8c8', rim='#a080ff', scale=max(.5, s / 2.4) * 1.25, power=1.15)
    finish(render(), exposure=1.25, bloom=.35, paint=0).save(path)
