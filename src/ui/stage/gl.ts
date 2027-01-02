/** The drawing half of a fight: a few kinds of picture, drawn quickly. Figures are soft sheets that can bend, lean and burn away; everything else is small bright
 *  squares, thousands of them, all from one page of shapes drawn here. Knows nothing about the game. */

export interface Tex { t: WebGLTexture; w: number; h: number; ok: boolean; bad?: boolean }
export type RGB = [number, number, number]
export interface Light { x: number; y: number; r: number; c: RGB; a: number }
export interface Skin { mix: number; alpha: number; flash: number; flashC: RGB; burn: number; burnC: RGB; tint: RGB; tintA: number }

const SHEET_V = `attribute vec2 p;attribute vec4 uv;attribute float h;uniform vec2 size;uniform vec4 cam;varying vec4 v;varying float y;varying vec2 at;
void main(){vec2 q=(p-cam.xy)*cam.z+size*.5;at=p;v=uv;y=h;gl_Position=vec4(q.x/size.x*2.-1.,1.-q.y/size.y*2.,0.,1.);}`
const SHEET_F = `precision mediump float;varying vec4 v;varying float y;varying vec2 at;uniform sampler2D tex;uniform float mixed,alpha,burn;uniform vec4 flash,tint,la,lb;uniform vec3 burnC,lac,lbc;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec4 c=mix(texture2D(tex,v.xy),texture2D(tex,v.zw),mixed);if(c.a<.004)discard;
if(burn>0.){vec2 q=at*.045;float e=n(q)*.55+n(q*2.7)*.25+(1.-y)*.45-burn*1.35;if(e<0.)discard;float g=smoothstep(.16,0.,e);c.rgb=mix(c.rgb,burnC*c.a,g)+burnC*c.a*g*.8;}
c.rgb=mix(c.rgb,tint.rgb*c.a*(.35+dot(c.rgb,vec3(.5))),tint.a);
c.rgb+=c.a*(lac*la.w*max(0.,1.-distance(at,la.xy)/la.z)+lbc*lb.w*max(0.,1.-distance(at,lb.xy)/lb.z))*(.35+c.rgb);
c.rgb=mix(c.rgb,flash.rgb*c.a,flash.a);gl_FragColor=c*alpha;}`
const DOT_V = `attribute vec2 p,uv;attribute vec4 c;attribute float add;uniform vec2 size;uniform vec4 cam;varying vec2 v;varying vec4 k;varying float a;
void main(){vec2 q=(p-cam.xy)*cam.z+size*.5;v=uv;k=c;a=add;gl_Position=vec4(q.x/size.x*2.-1.,1.-q.y/size.y*2.,0.,1.);}`
const DOT_F = `precision mediump float;varying vec2 v;varying vec4 k;varying float a;uniform sampler2D tex;void main(){vec4 c=texture2D(tex,v);c.rgb*=k.rgb;c*=k.a;c.a*=1.-a;gl_FragColor=c;}`

const GX = 7, GY = 11, MAX = 2400, PER = 9
type Bend = (u: number, v: number) => [number, number]
export type Rect = [number, number, number, number]

export class Painter {
  gl: WebGLRenderingContext
  w = 1; h = 1; dpr = 1
  cam = { x: 0, y: 0, z: 1 }
  dead = false
  shapes!: Tex
  private sheet!: WebGLProgram; private dot!: WebGLProgram
  private su: Record<string, WebGLUniformLocation | null> = {}; private du: Record<string, WebGLUniformLocation | null> = {}
  private sv = new Float32Array((GX + 1) * (GY + 1) * 7); private sb!: WebGLBuffer; private si!: WebGLBuffer; private sn = 0
  private dv = new Float32Array(MAX * 4 * PER); private db!: WebGLBuffer; private di!: WebGLBuffer; private n = 0; private now: Tex | null = null
  private known = new Map<string, Tex>()
  private on = ''
  constructor(public canvas: HTMLCanvasElement) {
    const o = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'default' as const, failIfMajorPerformanceCaveat: false }
    const gl = canvas.getContext('webgl', o) as WebGLRenderingContext | null
    if (!gl) throw new Error('no webgl')
    this.gl = gl
    this.sheet = this.program(SHEET_V, SHEET_F); this.dot = this.program(DOT_V, DOT_F)
    for (const k of ['size', 'cam', 'tex', 'mixed', 'alpha', 'burn', 'flash', 'tint', 'la', 'lb', 'burnC', 'lac', 'lbc']) this.su[k] = gl.getUniformLocation(this.sheet, k)
    for (const k of ['size', 'cam', 'tex']) this.du[k] = gl.getUniformLocation(this.dot, k)
    const quads = new Uint16Array(MAX * 6); for (let i = 0; i < MAX; i++) quads.set([0, 1, 2, 2, 1, 3].map((k) => k + i * 4), i * 6)
    const grid: number[] = []; for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) { const a = y * (GX + 1) + x; grid.push(a, a + 1, a + GX + 1, a + GX + 1, a + 1, a + GX + 2) }
    this.sn = grid.length
    this.db = gl.createBuffer()!; this.sb = gl.createBuffer()!; this.di = gl.createBuffer()!; this.si = gl.createBuffer()!
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.di); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, quads, gl.STATIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.si); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(grid), gl.STATIC_DRAW)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.db); gl.bufferData(gl.ARRAY_BUFFER, this.dv.byteLength, gl.DYNAMIC_DRAW)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.sb); gl.bufferData(gl.ARRAY_BUFFER, this.sv.byteLength, gl.DYNAMIC_DRAW)
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    this.shapes = this.upload(drawShapes())
  }
  private program(v: string, f: string): WebGLProgram {
    const gl = this.gl, p = gl.createProgram()!
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x) ?? 'shader'); gl.attachShader(p, x) }
    gl.linkProgram(p); return p
  }
  private upload(src: TexImageSource & { width: number; height: number }, into?: Tex): Tex {
    const gl = this.gl, x = into ?? { t: gl.createTexture()!, w: 1, h: 1, ok: false }
    gl.bindTexture(gl.TEXTURE_2D, x.t)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src)
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v)
    x.w = src.width; x.h = src.height; x.ok = true; this.now = null
    return x
  }
  /** told when a picture could not be fetched */
  lost?: (url: string) => void
  /** a picture from a file; not ready at first. A `far` one is put a little out of focus, so that whoever stands in front of it stands out */
  picture(url: string, far = false): Tex {
    const had = this.known.get(url); if (had) return had
    const x: Tex = { t: this.gl.createTexture()!, w: 1, h: 1, ok: false }, im = new Image()
    this.known.set(url, x)
    im.decoding = 'async'
    im.onload = () => { const go = () => { if (!this.dead && !this.gl.isContextLost()) this.upload(far ? soften(im) : im, x) }; im.decode ? im.decode().then(go, go) : go() }
    im.onerror = () => { x.bad = true; this.known.delete(url); this.lost?.(url) }
    im.src = url
    return x
  }
  /** lets go of pictures that have not been asked for lately, so that an evening's hunting does not fill the phone */
  forget(keep: Tex[]) { if (this.known.size < 14) return; for (const [k, x] of this.known) if (!keep.includes(x)) { this.gl.deleteTexture(x.t); this.known.delete(k); if (this.known.size < 10) break } }
  size(w: number, h: number, dpr: number) {
    const W = Math.max(1, Math.round(w * dpr)), H = Math.max(1, Math.round(h * dpr))
    if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H }
    this.w = w; this.h = h; this.dpr = dpr; this.gl.viewport(0, 0, W, H)
  }
  begin() { const gl = this.gl; this.on = ''; this.now = null; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT) }

  /** a figure: one frame of a picture melting into another, laid on a grid that `bend` puts wherever it likes */
  figure(x: Tex, a: Rect, b: Rect, bend: Bend, s: Skin, lights: Light[], still = false) {
    this.flush()
    const gl = this.gl, v = this.sv
    let i = 0
    for (let y = 0; y <= GY; y++) for (let q = 0; q <= GX; q++) {
      const u = q / GX, w = y / GY, p = bend(u, w)
      v[i++] = p[0]; v[i++] = p[1]; v[i++] = a[0] + a[2] * u; v[i++] = a[1] + a[3] * w; v[i++] = b[0] + b[2] * u; v[i++] = b[1] + b[3] * w; v[i++] = 1 - w
    }
    if (this.on !== 's') {
      this.on = 's'; gl.useProgram(this.sheet); gl.uniform1i(this.su.tex, 0); gl.uniform2f(this.su.size, this.w, this.h)
    }
    gl.uniform4f(this.su.cam, still ? this.w / 2 : this.cam.x, still ? this.h / 2 : this.cam.y, still ? 1 : this.cam.z, 0)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.sb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, v); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.si)
    this.attrs(this.sheet, [['p', 2], ['uv', 4], ['h', 1]], 7)
    gl.bindTexture(gl.TEXTURE_2D, x.t); this.now = null
    gl.uniform1f(this.su.mixed, s.mix); gl.uniform1f(this.su.alpha, s.alpha); gl.uniform1f(this.su.burn, s.burn)
    gl.uniform4f(this.su.flash, ...s.flashC, s.flash); gl.uniform4f(this.su.tint, ...s.tint, s.tintA); gl.uniform3f(this.su.burnC, ...s.burnC)
    for (const [k, l] of [['la', lights[0]], ['lb', lights[1]]] as const) { gl.uniform4f(this.su[k], l?.x ?? 0, l?.y ?? 0, l?.r ?? 1, l?.a ?? 0); gl.uniform3f(this.su[`${k}c`], ...(l?.c ?? [0, 0, 0] as RGB)) }
    gl.drawElements(gl.TRIANGLES, this.sn, gl.UNSIGNED_SHORT, 0)
  }
  private attrs(p: WebGLProgram, list: [string, number][], stride: number) {
    const gl = this.gl; let o = 0
    for (const [k, n] of list) { const at = gl.getAttribLocation(p, k); if (at >= 0) { gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, n, gl.FLOAT, false, stride * 4, o * 4) } o += n }
  }
  /** four corners, in any shape: top left, top right, bottom left, bottom right */
  quad(x: Tex, r: Rect, c: [number, number, number, number, number, number, number, number], col: RGB, a0: number, add: number, a1 = a0) {
    if (x !== this.now || this.n >= MAX) { this.flush(); this.now = x }
    const v = this.dv; let i = this.n * 4 * PER
    for (let k = 0; k < 4; k++) {
      const a = k === 1 || k === 3 ? a1 : a0
      v[i++] = c[k * 2]; v[i++] = c[k * 2 + 1]; v[i++] = r[0] + (k & 1 ? r[2] : 0); v[i++] = r[1] + (k > 1 ? r[3] : 0); v[i++] = col[0]; v[i++] = col[1]; v[i++] = col[2]; v[i++] = a; v[i++] = add
    }
    this.n++
  }
  /** one of the shapes below, turned and stretched */
  shape(k: number, x: number, y: number, w: number, h: number, rot: number, col: RGB, a: number, add: number) { this.turned(this.shapes, cell(k), x, y, w, h, rot, col, a, add) }
  turned(t: Tex, r: Rect, x: number, y: number, w: number, h: number, rot: number, col: RGB, a: number, add: number, px = 0.5, py = 0.5) {
    const c = Math.cos(rot), s = Math.sin(rot), l = -w * px, e = w * (1 - px), o = -h * py, d = h * (1 - py)
    this.quad(t, r, [x + l * c - o * s, y + l * s + o * c, x + e * c - o * s, y + e * s + o * c, x + l * c - d * s, y + l * s + d * c, x + e * c - d * s, y + e * s + d * c], col, a, add)
  }
  flush() {
    if (!this.n || !this.now) { this.n = 0; return }
    const gl = this.gl
    if (this.on !== 'd') { this.on = 'd'; gl.useProgram(this.dot); gl.uniform1i(this.du.tex, 0); gl.uniform2f(this.du.size, this.w, this.h) }
    gl.uniform4f(this.du.cam, this.cam.x, this.cam.y, this.cam.z, 0)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.db); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.dv.subarray(0, this.n * 4 * PER)); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.di)
    this.attrs(this.dot, [['p', 2], ['uv', 2], ['c', 4], ['add', 1]], PER)
    gl.bindTexture(gl.TEXTURE_2D, this.now.t)
    gl.drawElements(gl.TRIANGLES, this.n * 6, gl.UNSIGNED_SHORT, 0)
    this.n = 0
  }
  close() { this.dead = true; for (const x of this.known.values()) this.gl.deleteTexture(x.t); this.known.clear(); this.gl.getExtension('WEBGL_lose_context')?.loseContext() }
}

// ------------------------------------------------------------------ the page of shapes, drawn in white and coloured as they are used
export const GLOW = 0, SPARK = 1, RING = 2, SMOKE = 3, FLARE = 4, DISC = 5, LEAF = 6, FLAKE = 7, DROP = 8, SHARD = 9, SLASH = 10, ARROW = 11, ZAP = 12, PANE = 13, FLAME = 14, BUBBLE = 15, CLAW = 16, FANGS = 17, CIRCLE = 18, CRACK = 19, FEATHER = 20, PLAIN = 21, ROCK = 22, WISP = 23, HEART = 24, RAY = 25, NOTE = 26, COG = 27
const S = 128, COLS = 8, ROWS = 4
export const cell = (k: number): Rect => { const e = 1 / (S * COLS), f = 1 / (S * ROWS); return [(k % COLS) / COLS + e, Math.floor(k / COLS) / ROWS + f, 1 / COLS - 2 * e, 1 / ROWS - 2 * f] }
function drawShapes(): HTMLCanvasElement {
  const cv = document.createElement('canvas'); cv.width = S * COLS; cv.height = S * ROWS
  const c = cv.getContext('2d')!, T = Math.PI * 2
  const on = (k: number, f: () => void) => { c.save(); c.beginPath(); c.rect((k % COLS) * S, Math.floor(k / COLS) * S, S, S); c.clip(); c.translate((k % COLS) * S + S / 2, Math.floor(k / COLS) * S + S / 2); c.fillStyle = c.strokeStyle = '#fff'; c.lineCap = c.lineJoin = 'round'; f(); c.restore() }
  const soft = (r: number, stops: [number, number][], y = 0) => { const g = c.createRadialGradient(0, y, 0, 0, y, r); for (const [at, a] of stops) g.addColorStop(at, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(-64, -64, 128, 128) }
  const path = (d: string, blur = 0) => { if (blur) { c.shadowColor = '#fff'; c.shadowBlur = blur } c.fill(new Path2D(d)) }
  on(GLOW, () => soft(62, [[0, 1], [0.16, 0.72], [0.4, 0.26], [0.7, 0.06], [1, 0]]))
  on(SPARK, () => { c.scale(1, 0.12); soft(62, [[0, 1], [0.3, 0.85], [0.7, 0.3], [1, 0]]) })
  on(RING, () => { for (let i = 0; i < 9; i++) { c.globalAlpha = 0.16; c.lineWidth = 2 + i * 1.5; c.beginPath(); c.arc(0, 0, 50, 0, T); c.stroke() } })
  on(SMOKE, () => { for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 6 + (i % 5) * 6; c.save(); c.translate(Math.cos(a) * r, Math.sin(a) * r); c.globalAlpha = 0.22; soft(30, [[0, 1], [0.6, 0.5], [1, 0]]); c.restore() } })
  on(FLARE, () => { soft(30, [[0, 1], [0.4, 0.4], [1, 0]]); for (const r of [0, Math.PI / 2]) { c.save(); c.rotate(r); c.scale(1, 0.07); soft(63, [[0, 1], [0.4, 0.7], [1, 0]]); c.restore() } for (const r of [T / 8, -T / 8]) { c.save(); c.rotate(r); c.scale(0.55, 0.05); soft(63, [[0, 1], [0.4, 0.5], [1, 0]]); c.restore() } })
  on(DISC, () => soft(60, [[0, 1], [0.86, 1], [1, 0]]))
  on(LEAF, () => { path('M-44 0C-20-34 24-30 48 0 24 24-20 28-44 0z'); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 0.45; c.lineWidth = 4; c.beginPath(); c.moveTo(-44, 0); c.lineTo(40, 0); c.stroke() })
  on(FLAKE, () => { c.lineWidth = 7; for (let i = 0; i < 6; i++) { c.save(); c.rotate((i * T) / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 50); c.moveTo(-13, 42); c.lineTo(0, 28); c.lineTo(13, 42); c.stroke(); c.restore() } })
  on(DROP, () => path('M0-50C18-16 30 4 30 20A30 30 0 0 1-30 20C-30 4-18-16 0-50z', 4))
  on(SHARD, () => path('M-34 26 6-52 34 10 4 46z'))
  on(SLASH, () => { const g = c.createLinearGradient(-60, 0, 60, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.shadowColor = '#fff'; c.shadowBlur = 8; c.fill(new Path2D('M-60 34C-34-26 34-26 60 34 34-4-34-4-60 34z')) })
  on(ARROW, () => { c.globalAlpha = 0.85; c.fillRect(-56, -3, 92, 6); c.globalAlpha = 1; path('M34-13 62 0 34 13 42 0z'); c.globalAlpha = 0.9; path('M-60-13-38-3-38 3-60 13-52 0z') })
  on(ZAP, () => { c.lineWidth = 7; c.shadowColor = '#fff'; c.shadowBlur = 12; c.beginPath(); c.moveTo(-62, 0); for (const [x, y] of [[-40, -18], [-24, 12], [-2, -14], [14, 16], [34, -10], [62, 0]]) c.lineTo(x, y); c.stroke() })
  on(PANE, () => { soft(62, [[0, 0.05], [0.7, 0.16], [0.9, 0.5], [0.96, 1], [1, 0]]); c.globalAlpha = 0.16; c.lineWidth = 2; for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) { const X = x * 24 + (y & 1 ? 12 : 0), Y = y * 20; if (X * X + Y * Y > 2500) continue; c.beginPath(); for (let i = 0; i <= 6; i++) c.lineTo(X + 12 * Math.cos((i + 0.5) * T / 6), Y + 12 * Math.sin((i + 0.5) * T / 6)); c.stroke() } })
  on(FLAME, () => { c.save(); c.scale(0.62, 1); soft(58, [[0, 0], [1, 0]]); c.restore(); const g = c.createRadialGradient(0, 24, 2, 0, 10, 54); g.addColorStop(0, '#fff'); g.addColorStop(0.5, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fill(new Path2D('M2-60C10-30 38-12 34 22A34 34 0 0 1-34 22C-36 0-16-10-14-32-4-26-2-40 2-60z')) })
  on(BUBBLE, () => { soft(52, [[0, 0.06], [0.75, 0.16], [0.92, 0.85], [1, 0]]); c.globalAlpha = 0.9; c.beginPath(); c.ellipse(-18, -20, 9, 6, -0.7, 0, T); c.fill() })
  on(CLAW, () => { const g = c.createLinearGradient(-60, 0, 60, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.35, '#fff'); g.addColorStop(1, 'rgba(255,255,255,.1)'); c.fillStyle = g; c.shadowColor = '#fff'; c.shadowBlur = 5; for (const y of [-30, 0, 30]) c.fill(new Path2D(`M-58 ${y + 8}C-20 ${y - 12} 20 ${y - 12} 60 ${y + 2} 20 ${y - 2}-20 ${y + 2}-58 ${y + 8}z`)) })
  on(FANGS, () => { for (const s of [1]) { c.scale(1, s); path('M-58-34C-30-58 30-58 58-34L52-8 42-30 34 8 22-34 10-10 0-36-10-10-22-34-34 8-42-30-52-8z', 4) } })
  on(CIRCLE, () => { c.globalAlpha = 0.9; c.lineWidth = 3; for (const r of [58, 46]) { c.beginPath(); c.arc(0, 0, r, 0, T); c.stroke() } c.lineWidth = 2; for (const k of [0, 1]) { c.beginPath(); for (let i = 0; i <= 3; i++) c.lineTo(46 * Math.cos((i * T) / 3 + k * Math.PI), 46 * Math.sin((i * T) / 3 + k * Math.PI)); c.stroke() } for (let i = 0; i < 12; i++) { c.save(); c.rotate((i * T) / 12); c.fillRect(-2, 48, 4, 8); c.restore() } })
  on(CRACK, () => { for (let i = 0; i < 9; i++) { const a = (i * T) / 9 + (i % 2) * 0.2; c.beginPath(); c.moveTo(0, 0); let r = 0, b = a; for (let k = 0; k < 4; k++) { r += 15; b += (k % 2 ? 0.22 : -0.2) * (i % 2 ? 1 : -1); c.lineWidth = 7 - k * 1.7; c.lineTo(Math.cos(b) * r, Math.sin(b) * r); c.stroke() } } })
  on(FEATHER, () => path('M-52 10C-20-26 30-26 54-8 30 14-10 20-36 14L-56 20z'))
  on(PLAIN, () => c.fillRect(-64, -64, 128, 128))
  on(ROCK, () => { path('M-40 18-30-26 4-44 38-20 44 16 16 42-22 40z'); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 0.4; path('M-22 40-6 4 38-20 44 16 16 42z') })
  on(WISP, () => { c.globalAlpha = 0.5; c.lineWidth = 9; c.shadowColor = '#fff'; c.shadowBlur = 14; for (const k of [0, 1, 2]) { c.beginPath(); c.arc(0, 0, 46 - k * 14, k * 2, k * 2 + 3.4); c.stroke() } })
  on(HEART, () => path('M0 46C-58 4-46-40-20-40-8-40 0-30 0-22 0-30 8-40 20-40 46-40 58 4 0 46z'))
  on(RAY, () => { const g = c.createLinearGradient(0, -64, 0, 64); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-64, -64, 128, 128) })
  on(NOTE, () => path('M-14 40A14 11 0 1 1-14 18V-44L34-54V26A14 11 0 1 1 22 12V-32L-2-27V30z'))
  on(COG, () => { for (let i = 0; i < 8; i++) { c.save(); c.rotate((i * T) / 8); c.fillRect(-10, -54, 20, 24); c.restore() } c.beginPath(); c.arc(0, 0, 38, 0, T); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(0, 0, 14, 0, T); c.fill() })
  return cv
}
function soften(im: HTMLImageElement): HTMLCanvasElement {
  const small = document.createElement('canvas'), out = document.createElement('canvas'), w = Math.min(1280, im.width), h = Math.round((w * im.height) / im.width)
  small.width = Math.round(w * 0.42); small.height = Math.round(h * 0.42); out.width = w; out.height = h
  const a = small.getContext('2d')!, b = out.getContext('2d')!; a.imageSmoothingQuality = b.imageSmoothingQuality = 'high'
  a.drawImage(im, 0, 0, small.width, small.height); b.drawImage(small, 0, 0, w, h); b.globalAlpha = 0.35; b.drawImage(im, 0, 0, w, h)
  return out
}
export const hex = (h: string): RGB => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255] }
