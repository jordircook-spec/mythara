"""The film's camera. Takes the worlds and characters from art/stage.py, moves them and flies through them.
Each surface wears the painted views it was seen in, so it looks as it does in the game from wherever the camera goes.

  python world.py <stage folder> <out folder> <pc|phone> <shot regex> [--scale 1] [--every 1] [--part 0/4]
"""
import math, os, sys
import cv2
import moderngl
import numpy as np
from scipy.spatial import cKDTree

FPS = 30
clamp = lambda x, a=0., b=1.: min(b, max(a, x))
lerp = lambda a, b, u: a + (b - a) * u
ramp = lambda t, a, b: clamp((t - a) / (b - a))
soft = lambda u: u * u * (3 - 2 * u)
out = lambda u: 1 - (1 - u) ** 3
back = lambda u, k=1.9: 1 + (k + 1) * (u - 1) ** 3 + k * (u - 1) ** 2  # overshoots, then settles
rnd = lambda i, k=0: (math.sin(i * 127.1 + k * 311.7 + 17) * 43758.5453) % 1
wob = lambda t, k=0: math.sin(t * 1.7 + k) * .5 + math.sin(t * 2.9 + k * 2.3) * .3 + math.sin(t * 5.3 + k * 1.1) * .2
flick = lambda t, k=0: .86 + .14 * wob(t * 4, k) + .08 * (rnd(math.floor(t * 12), k) - .5)
hit = lambda t, at, d=.5: 0. if t < at else math.exp(-(t - at) / (d / 3))
V = lambda *a: np.array(a, 'f')
hue = lambda h: V(*[(int(h[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)])


def rot(a, axis):
    c, s = math.cos(a), math.sin(a); M = np.eye(4, dtype='f'); i, j = {'x': (1, 2), 'y': (2, 0), 'z': (0, 1)}[axis]
    M[i, i] = M[j, j] = c; M[i, j] = -s; M[j, i] = s
    return M


def move(x, y=0, z=0):
    M = np.eye(4, dtype='f'); M[:3, 3] = (x, y, z) if np.isscalar(x) else x
    return M


def size(x, y=None, z=None):
    return np.diag(V(x, x if y is None else y, x if z is None else z, 1))


def faces(at, n=.3, f=60.):
    """six square views from a lamp"""
    L = lens_(1, 1, n, f); o = []
    for d, u in (((1, 0, 0), (0, 0, 1)), ((-1, 0, 0), (0, 0, 1)), ((0, 1, 0), (0, 0, 1)), ((0, -1, 0), (0, 0, 1)), ((0, 0, 1), (0, 1, 0)), ((0, 0, -1), (0, 1, 0))):
        d, u = V(*d), V(*u); r_ = np.cross(d, u); M = np.eye(4, dtype='f'); M[:3, 0], M[:3, 1], M[:3, 2], M[:3, 3] = r_, u, -d, at; o.append(L @ np.linalg.inv(M))
    return o


def look(eye, to, roll=0.):
    f = V(*to) - V(*eye); f /= np.linalg.norm(f); r = np.cross(f, V(0, 0, 1)); r /= np.linalg.norm(r); u = np.cross(r, f)
    M = np.eye(4, dtype='f'); M[:3, 0], M[:3, 1], M[:3, 2], M[:3, 3] = r, u, -f, eye
    return M @ rot(roll, 'z')


def lens_(tx, ty, n=.05, f=400.):
    return np.array([[1 / tx, 0, 0, 0], [0, 1 / ty, 0, 0], [0, 0, -(f + n) / (f - n), -2 * f * n / (f - n)], [0, 0, -1, 0]], 'f')


def path(P, u):
    """a smooth line through points"""
    P = np.array(P, 'f'); x = clamp(u) * (len(P) - 1); i = min(int(x), len(P) - 2); t = x - i
    a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
    return .5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)


HEAD = '#version 330\n#define MK 6\n#define ML 10\n'
VERT = HEAD + '''
uniform sampler2D anim; uniform mat4 vp, model; uniform bool bend;
in vec3 rest; in vec3 nrm; in float gid; in vec4 fd; in vec4 fn; in vec3 pos; in vec3 pnr;
out vec3 R, P, N, NR; out vec4 Fd, Fn;
void main() {
  int g = int(gid + .5); mat4 M = mat4(texelFetch(anim, ivec2(0, g), 0), texelFetch(anim, ivec2(1, g), 0), texelFetch(anim, ivec2(2, g), 0), texelFetch(anim, ivec2(3, g), 0));
  R = rest; NR = nrm; Fd = fd; Fn = fn; vec4 w = model * M * vec4(bend ? pos : rest, 1.); P = w.xyz; N = mat3(model) * mat3(M) * (bend ? pnr : nrm);
  gl_Position = vp * w;
}'''
SURF = HEAD + '''
uniform sampler2DArray day, night, deep; uniform int K; uniform mat4 kv[MK]; uniform vec3 kc[MK]; uniform float prox[MK]; uniform bool figure, hasNight; uniform float texel;
uniform float dayAmt; uniform vec4 wipe; uniform float wipeSoft; uniform vec3 tintD, tintN, eye; uniform float glow; uniform vec3 glowC; uniform float stone;
uniform int nl; uniform vec4 lp[ML]; uniform vec3 lc[ML]; uniform vec3 rimC, rimD; uniform vec4 mist; uniform float solid; uniform float shiny; uniform bool shadow; uniform sampler2D shade; uniform mat4 sm[6]; uniform float soften; uniform vec4 blob[6];
in vec3 R, P, N, NR; in vec4 Fd, Fn; out vec4 o;
float hsh(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float unshaded(vec3 p) {
  for (int i = 0; i < 6; i++) { vec4 q = sm[i] * vec4(p, 1.); if (q.w <= .02 || max(abs(q.x), abs(q.y)) > q.w) continue;
    vec2 uv = q.xy / q.w * .5 + .5; float a = hsh(gl_FragCoord.xy) * 6.283, s = 0., r = soften * (.4 + .12 * q.w);
    for (int k = 0; k < 9; k++) { float g = a + float(k) * 2.4, l = sqrt((float(k) + .5) / 9.) * r; vec2 u = clamp(uv + vec2(cos(g), sin(g)) * l, .002, .998); s += step(q.w, texture(shade, (u + vec2(i % 3, i / 3)) / vec2(3., 2.)).r * 1.01 + .03); }
    return s / 9.; }
  return 1.;
}
void main() {
  vec3 nr = normalize(NR); float W = 0.; vec4 cd = vec4(0), cn = vec4(0);
  for (int k = 0; k < K; k++) {
    vec4 q = kv[k] * vec4(R, 1.); if (q.w <= .01) continue;
    vec2 uv = q.xy / q.w * .5 + .5, e = min(uv, 1. - uv); float b = min(e.x, e.y); if (b < .002) continue;
    float v = 0.; for (int i = 0; i < 4; i++) { vec2 s = vec2(i & 1, i >> 1) * 2. - 1.; v += step(q.w, texture(deep, vec3(uv + s * texel * 1.3, k)).r * 1.004 + .02); }
    v *= .25; v = v * v * v * step(q.w, texture(deep, vec3(uv, k)).g * 1.02 + .06); if (v < .02) continue;
    float f = dot(nr, normalize(kc[k] - R));
    float w = v * smoothstep(.002, .05, b) * (figure ? pow(max(f, 0.), 2.) + .002 : (smoothstep(.0, .35, abs(f)) + .03) * prox[k]);
    cd += w * texture(day, vec3(uv, k)); if (hasNight) cn += w * texture(night, vec3(uv, k)); W += w;
  }
  float have = smoothstep(.0, .02, W); W = max(W, 1e-5);
  vec4 fd = Fd, fn = Fn;
  if (stone > 0.) { fd = vec4(fd.rgb * (1. - clamp(fd.a / max(max(fd.r, fd.g), max(fd.b, 1e-4)), 0., 1.)), 0.); fn = vec4(fn.rgb * (1. - clamp(fn.a / max(max(fn.r, fn.g), max(fn.b, 1e-4)), 0., 1.)), 0.); }  // a jewel nobody can see does not light its neighbours
  cd = mix(fd, cd / W, have); cn = hasNight ? mix(fn, cn / W, have) : cd;
  float d = dayAmt * smoothstep(-wipeSoft, 0., wipe.w - distance(P.xy, wipe.xy));
  vec3 n = normalize(N), v = normalize(eye - P), c = cd.rgb * tintD * d + cn.rgb * tintN * (1. - d);
  float em = mix(cn.a, cd.a, d); vec4 s = d > .5 ? cd : cn; float m = max(max(s.r, s.g), max(s.b, 1e-4));
  c += s.rgb * clamp(em / m, 0., 1.) * glowC * (glow - (d * tintD + (1. - d) * tintN));
  vec3 alb = cd.rgb * (1. - clamp(cd.a / max(max(cd.r, cd.g), max(cd.b, 1e-4)), 0., 1.));
  if (stone > 0.) alb = mix(vec3(1.), cd.rgb / max(max(cd.r, cd.g), max(cd.b, 1e-4)), .45) * stone * (.55 + .9 * smoothstep(0., .035, dot(cd.rgb, vec3(.333)))) * (1. - clamp(cd.a / max(max(cd.r, cd.g), max(cd.b, 1e-4)), 0., 1.));  // baked only at night: what a lamp would find there
  for (int i = 0; i < nl; i++) { vec3 l = lp[i].xyz - P; float r = length(l), a = lp[i].w; l /= max(r, 1e-3); float fall = a * a / (a * a + r * r * 3.) * smoothstep(a * 4., a * 1.2, r);
    float nd = dot(n, l); if (i == 0 && shadow && fall > .001) fall *= unshaded(P + n * .02); c += lc[i] * fall * (alb * (max(nd, 0.) * .85 + .15) + shiny * pow(max(dot(n, normalize(l + v)), 0.), 30.)); }
  for (int i = 0; i < 6; i++) if (blob[i].w > 0.) { vec2 q = P.xy - blob[i].xy; c *= 1. - .62 * exp(-dot(q, q) / (blob[i].w * blob[i].w)) * smoothstep(.2, .7, n.z) * smoothstep(blob[i].w, 0., abs(P.z - blob[i].z)); }
  float fr = pow(1. - max(dot(n, v), 0.), 3.); c += rimC * fr * (.15 + max(dot(n, rimD), 0.));
  float far = length(eye - P); c = mix(c, mist.rgb, 1. - exp(-far * mist.a));
  o = vec4(c, solid);
}'''
SHADE = '#version 330\nin vec3 P; uniform mat4 vp; out float o; void main() { o = (vp * vec4(P, 1.)).w; }'
CARDV = HEAD + 'uniform mat4 vp; in mat4 m; in vec4 k; out vec2 uv; out vec4 c; void main() { vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1); uv = vec2(q.x, 1. - q.y); c = k; gl_Position = vp * m * vec4(q * 2. - 1., 0., 1.); }'
CARDF = """#version 330
uniform sampler2DArray art; uniform float aspect; uniform bool frame; uniform vec3 gold; in vec2 uv; in vec4 c; out vec4 o;
void main() {
  vec2 a = (uv - .5) * vec2(aspect, 1.), h = vec2(aspect, 1.) * .5; if (!frame) { vec4 t = texture(art, vec3(uv, c.x)); if (t.a < .03) discard; o = vec4(pow(t.rgb, vec3(2.2)) / max(t.a, .03) * c.y, t.a * c.w); return; }
  vec2 d = h - abs(a); float e = min(d.x, d.y); if (e < 0.) discard; vec2 u = (a / .88) + .5; vec4 t = texture(art, vec3(clamp(u, 0., 1.), c.x)); vec3 bg = mix(vec3(.012, .016, .018), vec3(.05, .055, .045), 1. - length(a) * 1.3);
  vec3 q = mix(bg, pow(t.rgb, vec3(2.2)), t.a * step(max(abs(u.x - .5), abs(u.y - .5)), .5)); q = mix(q, gold * (.6 + .8 * uv.y * .5), smoothstep(.024, .018, e) * smoothstep(.0, .004, e)); o = vec4(q * c.y + gold * c.z * exp(-e * 26.), c.w);
}"""
DEEP = HEAD + 'uniform sampler2D anim; uniform mat4 vp; in vec3 rest; out float w; void main() { gl_Position = vp * vec4(rest, 1.); w = gl_Position.w; }'
QUAD = '#version 330\nout vec2 uv; void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); uv = p; gl_Position = vec4(p * 2. - 1., .99999, 1.); }'
SKY = HEAD + '''
uniform sampler2D skyD, skyN; uniform mat4 cam, key0; uniform vec2 tanv; uniform float ktan, dayAmt, stars, time, drift; uniform vec3 tintD, tintN, flat_; uniform bool hasSky, hasNight; in vec2 uv; out vec4 o;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec3 d = normalize(mat3(cam) * vec3((uv * 2. - 1.) * tanv, -1.)); vec3 q = transpose(mat3(key0)) * d; vec2 u = clamp(q.xy / max(-q.z, .05) / ktan * .5 + .5, .002, .998);
  vec3 c = flat_;
  if (hasSky) { vec3 a = texture(skyD, u + vec2(drift, 0.)).rgb * tintD, b = hasNight ? texture(skyN, u + vec2(drift, 0.)).rgb * tintN : a; c = mix(b, a, dayAmt); }
  if (stars > 0.) { vec2 g = vec2(atan(d.x, d.y), asin(clamp(d.z, -1., 1.))) * 60.; for (int k = 0; k < 2; k++) { vec2 i = floor(g), f = fract(g) - .5; float r = h(i + float(k) * 37.); if (r > .72) { vec2 s = (vec2(h(i + 3.), h(i + 7.)) - .5) * .7; float b = pow(h(i + 11.), 5.) * 3.4 + .25; c += vec3(.8, .88, 1.) * stars * b * (.75 + .25 * sin(time * 3. + r * 90.)) * smoothstep(.05 + b * .03, 0., length(f - s)) * smoothstep(.0, .25, d.z); } g *= 1.9; } }
  o = vec4(c, 0.);
}'''
DOTV = HEAD + 'uniform mat4 vp; uniform vec2 px; in vec4 at; in vec4 col; out vec2 q; out vec4 c; void main() { vec2 k = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vec4 p = vp * vec4(at.xyz, 1.); q = k; c = col; p.xy += k * max(at.w * px, p.w * vec2(.0009, .0009) * px / px.y); gl_Position = p; }'
DOTF = '#version 330\nin vec2 q; in vec4 c; out vec4 o; void main() { float r = dot(q, q); if (r > 1.) discard; o = vec4(c.rgb * c.a * (exp(-r * 4.5) - .011), 0.); }'
DOWN = '#version 330\nuniform sampler2D a; uniform vec2 d; uniform float cut; in vec2 uv; out vec4 o; void main() { vec4 s = vec4(0); for (int i = -4; i <= 4; i++) { float w = exp(-float(i * i) * .13); vec4 c = texture(a, uv + d * float(i)); if (cut > 0.) c.rgb = min(max(c.rgb - cut, 0.), 12.); s += vec4(c.rgb, 1.) * w; } o = vec4(s.rgb / s.a, 1.); }'
RAYS = '#version 330\nuniform sampler2D a, z; uniform vec2 at; uniform float near_; in vec2 uv; out vec4 o; void main() { vec2 s = (at - uv) / 28. * .9; vec2 p = uv; vec3 c = vec3(0); float k = 1.; for (int i = 0; i < 28; i++) { p += s; c += min(texture(a, p).rgb, 4.) * step(near_, texture(z, p).r) * k; k *= .955; } o = vec4(c / 28., 1.); }'
POST = '''#version 330
uniform sampler2D a, z, b1, b2, b3, dof1, dof2, rays; uniform vec2 res, focus; uniform float dof, bloom, exposure, sat, contrast, vig, ab, fade, grain, time, rayAmt, lift; uniform vec3 tint, flash; in vec2 uv; out vec4 o;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 film(vec3 x) { x = max(x, 0.); return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
float dist(vec2 u) { float d = texture(z, u).r * 2. - 1.; return 2. * 400. * .05 / (400. + .05 - d * (400. - .05)); }
vec3 at(vec2 u) { vec3 c = texture(a, u).rgb; if (dof > 0.) { float d = dist(u), k = clamp(abs(1. - focus.x / d) * dof * (d < focus.x ? 1.4 : 1.), 0., 2.); c = k < 1. ? mix(c, texture(dof1, u).rgb, smoothstep(.12, 1., k)) : mix(texture(dof1, u).rgb, texture(dof2, u).rgb, k - 1.); } return c; }
void main() {
  vec2 c = uv - .5; vec3 x = ab > 0. ? vec3(at(uv + c * ab).r, at(uv).g, at(uv - c * ab).b) : at(uv);
  x += bloom * (texture(b1, uv).rgb * .5 + texture(b2, uv).rgb * .32 + texture(b3, uv).rgb * .26) + rayAmt * texture(rays, uv).rgb;
  x = x * exposure * tint * (1. + 5. * flash) + flash * .25; x = FILM; x = pow(x, vec3(1. / 2.2));
  float g = dot(x, vec3(.33)); x = clamp(g + (x - g) * sat, 0., 1.); x = clamp((x - .5) * contrast + .5, 0., 1.);
  vec2 q = c * (res.x > res.y ? vec2(1.15, 1.) : vec2(1., 1.15)); x *= 1. - vig * pow(clamp((length(q) - .28) * 1.9, 0., 1.), 1.5);
  x += (h(uv * res + fract(time) * 61.) - .5) * grain; x = mix(x, vec3(1.), flash * flash * .8) * fade; o = vec4(x, 1.);
}'''


class Thing:
    """a set or a figure, and the views it wears"""
    def __init__(s, W, name):
        g, gl = np.load(f'{W.dir}/{name}.geo.npz'), W.gl
        s.W, s.name, s.v, s.f, s.g, s.pid, s.pivot = W, name, g['v'], g['f'], g['g'], g['pid'], g['pivot']
        s.sea(); s.n = s.normals(s.v)
        keys = {k: [np.load(p) for i in range(6) if os.path.exists(p := f'{W.dir}/{name}.{k}.{i}.npz')] for k in ('day', 'night')}
        s.keys = keys['day'] or keys['night']; s.K = len(s.keys); s.tan = float(s.keys[0]['tan']); s.exposure = float(s.keys[0]['exposure']) if 'exposure' in s.keys[0] else 1.
        s.cam = [k['cam'] for k in s.keys]; s.kv = [lens_(float(k['tan']), float(k['tan'])) @ np.linalg.inv(k['cam']) for k in s.keys]; s.kc = [k['cam'][:3, 3] for k in s.keys]
        res = s.keys[0]['rgb'].shape[0]; s.res = res; s.night = len(keys['night']) == s.K
        up = lambda l: gl.texture_array((res, res, s.K), 4, np.stack([np.nan_to_num(k['rgb'][::-1], posinf=60000) for k in l]).astype('f2').tobytes(), dtype='f2')
        s.day = up(s.keys); s.dark = up(keys['night']) if s.night else s.day
        for t in {s.day, s.dark}: t.build_mipmaps(); t.filter = (moderngl.LINEAR_MIPMAP_LINEAR, moderngl.LINEAR); t.repeat_x = t.repeat_y = False
        sk = [k[0]['sky'] if k and 'sky' in k[0] else None for k in (keys['day'], keys['night'])]
        s.sky = [None if q is None else gl.texture(q.shape[1::-1], 3, q[::-1].astype('f2').tobytes(), dtype='f2') for q in sk]
        for t in s.sky:
            if t: t.repeat_x = t.repeat_y = False
        # what each view can see
        s.ibo = gl.buffer(s.f.tobytes()); s.vr = gl.buffer(s.v.astype('f').tobytes())
        s.deep = gl.texture_array((res, res, s.K), 2, dtype='f4'); s.deep.filter = (moderngl.NEAREST, moderngl.NEAREST); s.deep.repeat_x = s.deep.repeat_y = False
        va = gl.vertex_array(W.deepP, [(s.vr, '3f', 'rest')], s.ibo); tx = gl.texture((res, res), 1, dtype='f4'); fb = gl.framebuffer([tx], gl.depth_renderbuffer((res, res)))
        D = []
        for i, m in enumerate(s.kv):
            fb.use(); gl.viewport = (0, 0, res, res); fb.clear(1e9, 1e9, 1e9, 1e9); gl.enable(gl.DEPTH_TEST); W.deepP['vp'].write(m.T.astype('f').tobytes()); va.render(); d = np.frombuffer(tx.read(), 'f').reshape(res, res); D.append(d); s.deep.write(np.dstack([d, cv2.erode(d, np.ones((7, 7), 'u1'))]).astype('f').tobytes(), viewport=(0, 0, i, res, res, 1))
        fb.release(); tx.release()
        cache = f'{W.dir}/{name}.fill4{s.K}{int(s.night)}{int(sum(os.path.getmtime(f"{W.dir}/{f}") for f in os.listdir(W.dir) if f.startswith(name + ".") and f.endswith(".npz"))) % 10 ** 8}.npy'
        if os.path.exists(cache): F = np.load(cache)
        else: F = s.fill(D, [s.keys, keys['night']] if s.night else [s.keys]); np.save(cache, F)
        fill = gl.buffer(np.concatenate([F[0], F[-1]], 1).astype('f2').tobytes())
        nb = lambda n: n.astype('f').tobytes()
        s.vp_, s.vn = gl.buffer(s.v.astype('f').tobytes()), gl.buffer(nb(s.n)); s.nb = nb; s.vn0 = gl.buffer(nb(s.n))
        s.gb = gl.buffer(s.g.astype('f').tobytes())
        s.vao = gl.vertex_array(W.surf, [(s.vr, '3f', 'rest'), (s.vn0, '3f', 'nrm'), (s.gb, '1f', 'gid'), (fill, '4f2 4f2', 'fd', 'fn'), (s.vp_, '3f', 'pos'), (s.vn, '3f', 'pnr')], s.ibo)
        s.vas = gl.vertex_array(W.shadeP, [(s.vr, '3f', 'rest'), (s.gb, '1f', 'gid'), (s.vp_, '3f', 'pos')], s.ibo, skip_errors=True)
        s.tag = g['tag'] if 'tag' in g else np.zeros(len(s.pivot), 'i')
        s.m = np.tile(np.eye(4, dtype='f'), (len(s.pivot), 1, 1)); s.at = gl.texture((4, len(s.pivot)), 4, dtype='f4'); s.at.filter = (moderngl.NEAREST, moderngl.NEAREST); s.bent = False
        s.lo, s.hi = s.v.min(0), s.v.max(0)

    def sea(s, n=170):
        """a wide flat thing made of one piece has nowhere to keep a colour, so it is cut into many"""
        c = np.bincount(s.g, minlength=len(s.pivot))
        for g in np.where((c > 0) & (c <= 40))[0]:
            q = s.v[s.g == g]; lo, hi = q.min(0), q.max(0)
            if min(hi[0] - lo[0], hi[1] - lo[1]) < 12 or hi[2] - lo[2] > .3: continue
            lo, hi = np.maximum(lo, (-45, -14, lo[2])), np.minimum(hi, (45, 70, hi[2])); x, y = np.meshgrid(np.linspace(lo[0], hi[0], n), np.linspace(lo[1], hi[1], n)); k = np.arange(n * n).reshape(n, n); a, b, d, e = k[:-1, :-1].ravel(), k[:-1, 1:].ravel(), k[1:, 1:].ravel(), k[1:, :-1].ravel()
            f = s.f.astype('i8'); f = f[s.g[f[:, 0]] != g]; m = len(s.v); s.v = np.vstack([s.v, np.c_[x.ravel(), y.ravel(), np.full(n * n, hi[2])]]).astype(s.v.dtype); s.g = np.append(s.g, np.full(n * n, g, s.g.dtype)); s.f = np.vstack([f, m + np.c_[a, b, d], m + np.c_[a, d, e]]).astype('u4')

    def normals(s, v):
        a, b, c = v[s.f[:, 0]], v[s.f[:, 1]], v[s.f[:, 2]]; n = np.cross(b - a, c - a); N = np.zeros_like(v)
        for q in range(3):
            i = s.f[:, q]
            for k in range(3): N[:, k] += np.bincount(i, n[:, k], len(v))
        return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)

    def fill(s, D, sets):
        """a colour for every corner, for the places no view can see: its own where it was seen, its nearest neighbour's where it was not"""
        n = len(s.v); C, w = [np.zeros((n, 4), 'f') for _ in sets], np.zeros(n, 'f'); H = np.c_[s.v, np.ones(n, 'f')]
        for i in range(s.K):
            q = H @ s.kv[i].T; ok = q[:, 3] > .05; uv = np.zeros((n, 2), 'f'); uv[ok] = q[ok, :2] / q[ok, 3:4] * .5 + .5; ok &= (uv > .01).all(1) & (uv < .99).all(1)
            x, y = (uv * s.res).astype('i').clip(0, s.res - 1).T; ok &= q[:, 3] < D[i][y, x] * 1.006 + .03; k = np.where(ok)[0]
            for c, st in zip(C, sets): c[k] += np.nan_to_num(st[i]['rgb'][::-1][y[k], x[k]].astype('f'), posinf=9.)
            w[k] += 1
        seen = w > 0; good = seen.copy()
        for _ in range(4):  # a corner beside something hidden may be wearing the edge of whatever hid it
            bad = ~good[s.f].all(1); good[s.f[bad].ravel()] = False
        some = np.bincount(s.g[good], minlength=len(s.pivot)) > 8; good |= seen & ~some[s.g]; X = np.c_[s.v, s.pid[s.g].astype('f') * .7]; pick = np.where(good)[0][::max(1, int(good.sum() // 400000))]
        near = cKDTree(X[pick]).query(X[~good], 5, workers=4)[1] if (~good).any() else []
        for c in C:
            c[seen] /= w[seen, None]
            if len(near): c[~good] = c[pick][near].mean(1) * np.where(seen[~good], 1., .80)[:, None] ** V(1, 1, .9, 0)
        for g in np.where(np.bincount(s.g, minlength=len(s.pivot)) > 20000)[0]:  # the land under things: a plain bit from round about, not the light from somebody's window
            a = np.where(good & (s.g == g))[0]; b = np.where(~good & (s.g == g))[0]
            if not len(b) or len(a) < 99: continue
            a = a[::max(1, len(a) // 5000)]; i = a[cKDTree(s.v[a]).query(s.v[b], 24, workers=4)[1]]
            for c in C: lum = c[i][..., :3].sum(-1); k = np.argsort(lum, 1)[:, 5:10]; c[b] = np.take_along_axis(c[i], k[..., None], 1).mean(1) * V(.92, .92, .95, 0)
        return np.stack(C)

    def reset(s): s.m[:] = np.eye(4, dtype='f')

    def split(s, mask, pivot):
        """makes some corners a thing of their own"""
        k = len(s.pivot); s.g = s.g.copy(); s.g[mask] = k; s.pivot = np.vstack([s.pivot, V(*pivot)]).astype('f'); s.pid = np.append(s.pid, -2); s.tag = np.append(s.tag, 0); s.gb.write(s.g.astype('f').tobytes())
        s.m = np.tile(np.eye(4, dtype='f'), (len(s.pivot), 1, 1)); s.at = s.W.gl.texture((4, len(s.pivot)), 4, dtype='f4'); s.at.filter = (moderngl.NEAREST, moderngl.NEAREST); return k

    def ground(s, x, y):
        """how high the land is"""
        if not hasattr(s, 'land'):
            ex = [(np.ptp(s.v[s.g == g][:, 0]) if (s.g == g).any() else 0) for g in range(len(s.pivot)) if s.pid[g] == -1]; g = np.where(s.pid == -1)[0][int(np.argmax(ex))]; q = s.v[s.g == g]; s.land = (cKDTree(q[:, :2]), q[:, 2])
        d, i = s.land[0].query((x, y), 4); w = 1 / (d + .05); return float((s.land[1][i] * w).sum() / w.sum())

    def pose(s, i, M):
        """moves thing i about its own foot"""
        p = s.pivot[i]; s.m[i] = move(*p) @ M @ move(*-p)

    def bend(s, v):
        s.bent = True; s.vp_.write(v.astype('f').tobytes()); s.vn.write(s.nb(s.normals(v)))


class World:
    def __init__(s, d, shape, scale=1.):
        s.dir, s.shape = d, shape; s.gl = gl = moderngl.create_standalone_context(backend='egl')
        s.w, s.h = [int(x * scale) // 2 * 2 for x in ((1920, 1080) if shape == 'pc' else (1080, 1920))]
        film = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'art', 'forge', 'core.py')).read()
        P = lambda v, f: gl.program(vertex_shader=v, fragment_shader=f)
        s.surf, s.deepP, s.skyP, s.dotP, s.down, s.raysP, s.post = P(VERT, SURF), P(DEEP, '#version 330\nin float w; out float o; void main() { o = w; }'), P(QUAD, SKY), P(DOTV, DOTF), P(QUAD, DOWN), P(QUAD, RAYS), P(QUAD, POST.replace('FILM', 'film(x)'))
        s.shadeP, s.cardP = P(VERT, SHADE), P(CARDV, CARDF)
        tex = lambda w, h, c=4, t='f2': gl.texture((w, h), c, dtype=t)
        s.ms = gl.framebuffer([gl.renderbuffer((s.w, s.h), 4, samples=4, dtype='f2')], gl.depth_texture((s.w, s.h), samples=4))
        s.col, s.z = tex(s.w, s.h), gl.depth_texture((s.w, s.h)); s.z.compare_func = ''; s.one = gl.framebuffer([s.col], s.z)
        s.acc = tex(s.w, s.h, 4, 'f4'); s.accF = gl.framebuffer([s.acc]); s.end = gl.framebuffer([gl.texture((s.w, s.h), 3)])
        def pyr(k): a, b = (tex(max(2, s.w // k), max(2, s.h // k)) for _ in 'ab'); return a, gl.framebuffer([a]), b, gl.framebuffer([b])
        s.B = [pyr(k) for k in (4, 12, 32)]; s.D = [pyr(2), pyr(4)]; s.Ry = pyr(4)
        for t in [s.col, s.z, s.acc] + [x[i] for x in s.B + s.D + [s.Ry] for i in (0, 2)]: t.repeat_x = t.repeat_y = False
        s.things = {}; s.white = gl.vertex_array(s.skyP, []); s.va = {p: gl.vertex_array(p, []) for p in (s.skyP, s.down, s.raysP, s.post)}
        s.dotB = gl.buffer(reserve=32 * 60000, dynamic=True); s.dotA = gl.vertex_array(s.dotP, [(s.dotB, '4f 4f/i', 'at', 'col')])
        s.sh = gl.texture((3072, 2048), 1, dtype='f4'); s.sh.filter = (moderngl.NEAREST, moderngl.NEAREST); s.shF = gl.framebuffer([s.sh], gl.depth_renderbuffer((3072, 2048)))
        s.cardB = gl.buffer(reserve=80 * 4000, dynamic=True); s.cardA = gl.vertex_array(s.cardP, [(s.cardB, '16f 4f/i', 'm', 'k')]); s.decks = {}
        s.blank = gl.texture((1, 1), 4, b'\0\0\0\0')

    def get(s, k):
        if k not in s.things: s.things[k] = Thing(s, k)
        return s.things[k]

    def put(s, p, **k):
        for n, v in k.items():
            if n in p:
                u = p[n]
                if isinstance(v, np.ndarray): u.write(v.astype('f').tobytes())
                else: u.value = v

    def deck(s, k, imgs):
        """a set of pictures (all one size) that can be flown past"""
        if k not in s.decks:
            t = s.gl.texture_array((imgs[0].shape[1], imgs[0].shape[0], len(imgs)), 4, np.stack(imgs).tobytes()); t.build_mipmaps(); t.filter = (moderngl.LINEAR_MIPMAP_LINEAR, moderngl.LINEAR); t.anisotropy = 8.; t.repeat_x = t.repeat_y = False; s.decks[k] = t
        return s.decks[k]

    def cast(s, S, lamp):
        """what the first lamp can see"""
        gl, F = s.gl, faces(lamp); s.shF.use(); gl.viewport = (0, 0, 3072, 2048); s.shF.clear(1e9, 1e9, 1e9, 1e9); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depth_func = '<='
        for th, o in S['draw']:
            if o.get('noshadow'): continue
            t = s.get(th) if isinstance(th, str) else th; t.at.write(np.ascontiguousarray(t.m.transpose(0, 2, 1)).astype('f').tobytes()); t.at.use(0)
            s.put(s.shadeP, anim=0, model=o.get('model', np.eye(4, dtype='f')).T.copy(), bend=t.bent)
            for i, m in enumerate(F): gl.viewport = (i % 3 * 1024, i // 3 * 1024, 1024, 1024); s.put(s.shadeP, vp=m.T.copy()); t.vas.render()
        return np.concatenate([m.T.reshape(1, 16) for m in F]).astype('f').tobytes()

    # one instant
    def instant(s, S):
        gl = s.gl; L = S.get('lights', []); sm = s.cast(S, L[0][0]) if S.get('shadow') and L else None
        f = s.ms; f.use(); gl.viewport = (0, 0, s.w, s.h); f.clear(0, 0, 0, 0, 1.)
        cam = S['cam']; tx, ty = S['tan']; vp = lens_(tx, ty) @ np.linalg.inv(cam); eye = cam[:3, 3]
        gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depth_func = '<='
        day = S.get('day', 1.); bl = (list(S.get('blobs', [])) + [(0, 0, 0, 0)] * 6)[:6]
        for th, o in S['draw']:
            t = s.get(th) if isinstance(th, str) else th; p = s.surf; nl = min(10, len(L + o.get('lights', []))); l = (L + o.get('lights', []))[:10]
            t.at.write(np.ascontiguousarray(t.m.transpose(0, 2, 1)).astype('f').tobytes())
            d = [float(np.linalg.norm(eye - c)) for c in t.kc]; s_ = max(1.2, min(d) * .8)
            pad = lambda a, n, k: np.array(list(a) + [[0] * k] * (n - len(a)), 'f')
            s.put(p, vp=vp.T.copy(), model=o.get('model', np.eye(4, dtype='f')).T.copy(), bend=t.bent, K=t.K, texel=1. / t.res, figure=o.get('figure', False), hasNight=t.night,
                  dayAmt=o.get('day', day), wipe=S.get('wipe', V(0, 0, 0, 1e9)), wipeSoft=S.get('wipeSoft', 1e-3), tintD=V(*np.broadcast_to(o.get('tint', S.get('tintD', 1.)), 3)), tintN=V(*np.broadcast_to(o.get('tint', S.get('tintN', 1.)), 3)),
                  eye=eye, glow=float(o.get('glow', S.get('glow', 1.))), glowC=V(*np.broadcast_to(o.get('glowC', S.get('glowC', 1.)), 3)), nl=nl, rimC=V(*np.broadcast_to(o.get('rim', 0.), 3)), rimD=V(*o.get('rimD', (0, .5, .8))),
                  mist=V(*S.get('mist', (0, 0, 0, 0))), solid=1., soften=S.get('soften', .012), shadow=sm is not None, shiny=float(o.get('shiny', 0.)), stone=float(o.get('stone', 0.)))
            p['kv'].write(np.concatenate([m.T.reshape(1, 16) for m in t.kv] + [np.zeros((6 - t.K, 16), 'f')]).astype('f').tobytes()); p['kc'].write(pad(t.kc, 6, 3).tobytes()); p['prox'].write(V(*[math.exp(-(q - min(d)) / s_) for q in d] + [0] * (6 - t.K)).tobytes())
            p['blob'].write(np.array(bl, 'f').tobytes())
            if sm and 'sm' in p: p['sm'].write(sm); s.sh.use(5); p['shade'].value = 5
            if nl: p['lp'].write(pad([list(a) + [r] for a, c, r in l], 10, 4).tobytes()); p['lc'].write(pad([list(np.broadcast_to(c, 3)) for a, c, r in l], 10, 3).tobytes())
            for i, (n, x) in enumerate((('anim', t.at), ('day', t.day), ('night', t.dark), ('deep', t.deep))): x.use(i); p[n].value = i
            t.vao.render()
        k = S.get('sky'); t = s.get(k) if k else None; p = s.skyP
        a, b = (t.sky if t else (None, None)); (a or s.blank).use(0); (b or a or s.blank).use(1)
        s.put(p, skyD=0, skyN=1, cam=cam.T.copy(), key0=(t.cam[0] if t else np.eye(4, dtype='f')).T.copy(), tanv=(tx, ty), ktan=t.tan if t else 1., dayAmt=float(S.get('skyDay', day)), stars=float(S.get('stars', 0)), time=float(S.get('time', 0)), drift=float(S.get('drift', 0)),
              tintD=V(*np.broadcast_to(S.get('skyD', S.get('tintD', 1.)), 3)), tintN=V(*np.broadcast_to(S.get('skyN', S.get('tintN', 1.)), 3)), flat_=V(*np.broadcast_to(S.get('back', 0.), 3)), hasSky=bool(a), hasNight=bool(b))
        s.va[p].render(moderngl.TRIANGLES, 3)
        for c in S.get('cards', []):  # dict(deck, at=[(matrix, layer, light, edge, solid)], aspect, frame)
            if not c['at']: continue
            s.decks[c['deck']].use(0); s.cardB.write(b''.join(np.ascontiguousarray(M.T).astype('f').tobytes() + V(l, b, e, a).tobytes() for M, l, b, e, a in c['at'][:4000])); gl.enable(gl.BLEND); gl.blend_func = gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA
            s.put(s.cardP, vp=vp.T.copy(), art=0, aspect=float(c.get('aspect', 1.)), frame=c.get('frame', True), gold=V(*c.get('gold', (.9, .55, .16)))); s.cardA.render(moderngl.TRIANGLE_STRIP, 4, instances=min(4000, len(c['at']))); gl.disable(gl.BLEND)
        dots = S.get('dots')
        if dots is not None and len(dots):
            d = np.array(dots, 'f')[:60000]; s.dotB.write(d.tobytes()); gl.enable(gl.BLEND); gl.blend_func = gl.ONE, gl.ONE; f.depth_mask = False
            s.put(s.dotP, vp=vp.T.copy(), px=(1 / tx, 1 / ty)); s.dotA.render(moderngl.TRIANGLE_STRIP, 4, instances=len(d)); f.depth_mask = True; gl.disable(gl.BLEND)
        gl.copy_framebuffer(s.one, f)
        return vp

    def blit(s, p, fb, **k):
        fb.use(); s.gl.viewport = (0, 0, fb.width, fb.height); s.put(p, **k); s.va[p].render(moderngl.TRIANGLES, 3)

    def frame(s, f, t, d=1 / FPS):
        """f(t) says what there is at a moment; the shutter is open for half a frame"""
        gl = s.gl; S = f(t); n = S.get('shutter', 1); gl.disable(gl.DEPTH_TEST)
        for i in range(n):
            q = S if i == 0 else f(t + d * .5 * i / n); vp = s.instant(q)
            if n > 1:
                s.accF.use(); gl.disable(gl.DEPTH_TEST)
                if i == 0: s.accF.clear()
                gl.enable(gl.BLEND); gl.blend_func = gl.ONE, gl.ONE; s.col.use(0); s.blit(s.down, s.accF, a=0, d=(0., 0.), cut=0.); gl.disable(gl.BLEND)
        gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); src = s.acc if n > 1 else s.col; k = 1 / n
        def blur(p, a, r, cut=0.):
            A, fa, Bt, fb = p; a.use(0); s.blit(s.down, fb, a=0, d=(r / fb.width, 0.), cut=cut); Bt.use(0); s.blit(s.down, fa, a=0, d=(0., r / fa.height), cut=0.); return A
        b1 = blur(s.B[0], src, 1., S.get('cut', 1.) * n); b2 = blur(s.B[1], b1, 1.); b3 = blur(s.B[2], b2, 1.2)
        dof = S.get('dof', 0.)
        if dof: d1 = blur(s.D[0], src, 1.1 * s.h / 1080 if s.shape == 'pc' else 1.1 * s.w / 1080); d2 = blur(s.D[1], d1, 2.)
        else: d1 = d2 = s.blank
        ray, at = S.get('rays', 0.), (0., 0.)
        if ray:
            q = vp @ V(*S['sun'], 1.) if len(S['sun']) == 3 else None; at = tuple(q[:2] / q[3] * .5 + .5); src.use(0); s.z.use(1); s.blit(s.raysP, s.Ry[1], a=0, z=1, at=at, near_=S.get('rayFrom', .9995)); blur((s.Ry[2], s.Ry[3], s.Ry[0], s.Ry[1]), s.Ry[0], 1.); R = s.Ry[2]
        else: R = s.blank
        for i, x in enumerate((src, s.z, b1, b2, b3, d1, d2, R)): x.use(i)
        s.blit(s.post, s.end, a=0, z=1, b1=2, b2=3, b3=4, dof1=5, dof2=6, rays=7, res=(float(s.w), float(s.h)), focus=(S.get('focus', 6.), 0.), dof=float(dof), bloom=S.get('bloom', .5), exposure=k * S.get('exposure', 1.), sat=S.get('sat', 1.12), contrast=S.get('contrast', 1.06), vig=S.get('vig', .4), ab=S.get('ab', 0.), fade=S.get('fade', 1.), grain=S.get('grain', .02), time=float(t), rayAmt=float(ray) / 1, lift=0., tint=V(*S.get('grade', (1, 1, 1))), flash=V(*np.broadcast_to(S.get('flash', 0.), 3)))
        return np.frombuffer(s.end.read(components=3, alignment=1), 'u1').reshape(s.h, s.w, 3)[::-1, :, ::-1]


def thin(p, most=1200, cells=26):
    """small things made of far too many corners (a flower has fifteen thousand) are welded to a coarse grid"""
    g = dict(np.load(p)); v, f, gi = g['v'], g['f'].astype('i8'), g['g']; n = np.bincount(gi, minlength=len(g['pid'])); lo = np.full((len(n), 3), 9e9); hi = -lo
    for k in range(3): np.minimum.at(lo[:, k], gi, v[:, k]); np.maximum.at(hi[:, k], gi, v[:, k])
    ex = (hi - lo).max(1); heavy = (n > most) & (ex < 1.2); h = heavy[gi]
    if not h.any(): return
    q = np.round((v - lo[gi]) / np.maximum(ex[gi], 1e-6)[:, None] * cells).astype('i8'); key = np.where(h, gi.astype('i8') * 64 ** 3 + q[:, 0] * 4096 + q[:, 1] * 64 + q[:, 2], -1 - np.arange(len(v))); u, first, inv = np.unique(key, return_index=True, return_inverse=True)
    f = inv[f]; f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]; f = np.unique(np.sort(f, 1), axis=0, return_index=True)[1].astype('i8') if False else f
    g['v'], g['g'], g['f'] = v[first], gi[first], f.astype('u4'); np.savez(p, **g); print(os.path.basename(p), len(v), '->', len(u), 'corners', len(f), 'faces')
