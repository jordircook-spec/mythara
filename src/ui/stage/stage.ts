/** The fight, acted out. The engine decides what happens and when; this only makes it worth watching, and never holds anything up. Every blow is wound up a moment
 *  before the engine lands it, and the number appears when the blow arrives. */
import battle from './battle.json'
import { casting, floorOf, HOLDS, airOf, trick, type Cast, type Hold } from './casting'
import { air, Fx, LOOKS, mixc, pick, rnd, type Air, type Look, type LookId } from './fx'
import * as G from './gl'
import { Painter, type Rect, type RGB, type Skin, type Tex } from './gl'
import type { Monster } from '../../engine/types'

type Marks = [number, number, number, number, number, number]
const HEROES = battle.heroes as unknown as Record<string, Marks[]>, FOES = battle.foes as unknown as Record<string, [number, number, number, number]>
/** the same line under every hero's feet, and how much of the picture they fill */
const FOOT = 0.9, TALL = 0.66
const H = { guard: 0, wind: 1, strike: 2, thrust: 3, aim: 4, cast: 5, hurt: 6, win: 7 }, F = { guard: 0, wind: 1, strike: 2, hurt: 3 }
const WHITE: RGB = [1, 1, 1], RAD = Math.PI / 180
export const ease = { out: (t: number) => 1 - (1 - t) ** 3, in: (t: number) => t * t * t, both: (t: number) => t * t * (3 - 2 * t), back: (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2, line: (t: number) => t }
type Ease = (t: number) => number
export const battleArt = (k: string) => k in HEROES || k in FOES

/** what the page knows about the hero at this moment */
export interface Armed { skin: string; kind: string; art?: { url: string; rect: Rect }; edge: LookId; magic: LookId; grand: number; ammo: LookId }
/** a blow the engine has landed, and what to call when it is seen to land */
export interface Blow { on: 'foe' | 'me'; n: number; kind: string; show: (at: [number, number]) => void }
export interface Mood { status: Partial<Record<string, unknown>>; shield: number; rage: boolean; low: boolean; /** nobody has noticed them yet */ dark?: boolean }

class Actor {
  x = 0; dx = 0; dy = 0; size = 100; side: 1 | -1 = 1
  from = 0; to = 0; mix = 1; rate = 1 / 90
  lean = 0; leanV = 0; squash = 0; squashV = 0; wob = 0
  skin: Skin = { mix: 1, alpha: 1, flash: 0, flashC: WHITE, burn: 0, burnC: [1, 0.8, 0.4], tint: WHITE, tintA: 0 }
  moved = 0; turn = 0; phase = Math.random() * 6
  ang = 74; angFrom = 74; angTo = 74; angT = 1; angMs = 1; bare = false
  gone = false; hover = 0
  /** how settled they are, from 0 in the middle of something to 1 standing ready: nobody waiting for a fight stands still */
  calm = 0
  constructor(public tex: Tex, public cols: number, public rows: number, public foot: number, public flip = false) {}
  pose(k: number, ms = 90) { if (this.to === k) return; if (this.mix > 0.5) this.from = this.to; this.to = k; this.mix = 0; this.rate = 1 / Math.max(16, ms) }
  rect(k: number): Rect { return [(k % this.cols) / this.cols, Math.floor(k / this.cols) / this.rows, 1 / this.cols, 1 / this.rows] }
  swing(a: number, ms: number) { this.angFrom = this.ang; this.angTo = a; this.angT = 0; this.angMs = Math.max(16, ms) }
  push(lean: number, squash = 0) { this.leanV += lean; this.squashV += squash }
}
interface Tween { a: number; b: number; f: (p: number) => void; e: Ease; done?: () => void; who?: Actor; n?: number }
interface Trail { t: number; x0: number; y0: number; x1: number; y1: number }

export class Stage {
  p: Painter; fx = new Fx()
  t = 0; slow = 1; frozen = 0
  w = 390; h = 560; ground = 380; unit = 160; top = 90
  hero!: Actor; foe: Actor | null = null; corpses: Actor[] = []; pal: { tex: Tex; x: number; y: number; to: number } | null = null
  armed!: Armed; hold: Hold = HOLDS.none; weapon: Tex | null = null
  m: Monster | null = null; cast: Cast | null = null
  bg: Tex | null = null; bgWas: Tex | null = null; bgMix = 1; bgKey = ''; airs: Air[] = []; floor: RGB = [0.7, 0.7, 0.7]; dim = 0; dimTo = 0
  shakeN = 0; zoom = 1; zoomV = 0; zoomTo = 1; panX = 0; panTo = 0
  calm = false
  private tweens: Tween[] = []; private trail: Trail[] = []; private trailOn = 0; private blows = 0
  private winding = { me: 0, foe: 0 }; private until = { me: 0, foe: 0 }
  private warned = ''
  private sick: { me: Mood; foe: Mood } = { me: { status: {}, shield: 0, rage: false, low: false }, foe: { status: {}, shield: 0, rage: false, low: false } }
  private dripped = 0; private blew = 0; private gathering: { who: 'me' | 'foe'; l: Look; until: number } | null = null; private lastHand: [number, number, number] | null = null
  constructor(canvas: HTMLCanvasElement) { this.p = new Painter(canvas) }

  // ---------------------------------------------------------------- setting the scene
  layout(w: number, h: number, top: number, ground: number, dpr: number) {
    this.w = w; this.h = h; this.top = top; this.ground = ground; this.p.size(w, h, dpr)
    const tall = ground - top
    this.unit = Math.min(tall * 0.66, w * 0.47, 270)
    const gap = Math.min(w * 0.26, this.unit * 1.25)
    if (this.hero) { this.hero.size = this.unit / TALL; this.hero.x = w / 2 + Math.min(gap, w * 0.235) }
    if (this.foe) this.place(this.foe)
  }
  private place(a: Actor) { const gap = Math.min(this.w * 0.26, this.unit * 1.25), box = FOES[this.m?.id ?? ''], c = this.cast!; a.x = this.w / 2 - gap
    if (box) { const bw = box[2] - box[0], bh = box[3] - box[1], most = Math.max(bh, bw * 0.78); a.size = Math.min((this.unit * c.size) / most, ((this.ground - this.top) * 1.02) / bh, (this.w * 0.64) / bw); a.foot = box[3] } else a.size = this.unit / TALL
    a.x = Math.max(a.x, Math.min(this.girth(a) * 0.48, this.w * 0.33)); a.hover = c.hover * this.unit }
  place_(bg: string) {
    if (bg === this.bgKey) return
    this.bgKey = bg; this.bgWas = this.bg; this.bg = this.p.picture(`art/${bg}.webp`, true); this.bgMix = 0; this.airs = airOf(bg); this.floor = floorOf(bg)
  }
  dress(a: Armed) {
    const was = this.armed; this.armed = a; this.hold = HOLDS[a.kind] ?? HOLDS.none; this.weapon = a.art ? this.p.picture(a.art.url) : null
    if (!this.hero || was?.skin !== a.skin) { const old = this.hero; this.hero = new Actor(this.p.picture(`art/battle/${a.skin}.webp`), 4, 2, FOOT); this.hero.side = -1; if (old) { this.hero.x = old.x; this.hero.size = old.size } else this.layout(this.w, this.h, this.top, this.ground, this.p.dpr) }
    if (was?.kind !== a.kind) { this.hero.ang = this.hero.angTo = this.hold.rest; this.winding.me = 0 }
  }
  companion(art: string | null) { const url = art ? `art/${art}.webp` : null; if (!url) { this.pal = null; return } const tex = this.p.picture(url); if (this.pal?.tex !== tex) this.pal = { tex, x: this.w * 0.94, y: this.ground - this.unit * 0.6, to: 0 } }

  // ---------------------------------------------------------------- time
  after(ms: number, f: () => void, who?: Actor) { this.tweens.push({ a: this.t + ms, b: this.t + ms, f: () => {}, e: ease.line, done: f, who, n: who?.turn }) }
  tween(ms: number, f: (p: number) => void, e: Ease = ease.out, done?: () => void, wait = 0) { this.tweens.push({ a: this.t + wait, b: this.t + wait + Math.max(1, ms), f, e, done }) }
  private move(a: Actor, dx: number, dy: number, ms: number, e: Ease = ease.out) { const x = a.dx, y = a.dy, id = ++a.moved; this.tween(ms, (p) => { if (a.moved === id) { a.dx = x + (dx - x) * p; a.dy = y + (dy - y) * p } }, e) }
  private stop(ms: number, slow = 0.04) { if (this.calm) return; this.frozen = Math.max(this.frozen, ms); this.slow = Math.min(this.slow, slow) }
  private shake(n: number) { if (!this.calm) this.shakeN = Math.min(1, this.shakeN + n) }
  private punch(z: number, toward = 0) { if (this.calm) return; this.zoomV += z; this.panTo = toward; this.after(260, () => { this.panTo = 0 }) }
  step(real: number) {
    if (this.frozen > 0) { this.frozen -= real; if (this.frozen <= 0) this.slow = 1 }
    const ms = real * (this.frozen > 0 ? this.slow : 1), s = ms / 1000
    this.t += ms
    for (const w of this.tweens.slice()) { if (this.t < w.a) continue; const over = this.t >= w.b; if (w.who && w.who.turn !== w.n) { this.tweens.splice(this.tweens.indexOf(w), 1); continue } w.f(w.e(w.b > w.a ? Math.min(1, (this.t - w.a) / (w.b - w.a)) : 1)); if (over) { const i = this.tweens.indexOf(w); if (i >= 0) this.tweens.splice(i, 1); w.done?.() } }
    for (const a of [this.hero, this.foe, ...this.corpses]) if (a) {
      a.mix = Math.min(1, a.mix + ms * a.rate); if (a.angT < 1) { a.angT = Math.min(1, a.angT + ms / a.angMs); a.ang = a.angFrom + (a.angTo - a.angFrom) * ease.both(a.angT) }
      const idle = a.to === 0 && Math.abs(a.dx) < 2 ? 1 : 0; a.calm += (idle - a.calm) * Math.min(1, ms / 180)
      a.leanV += (-a.lean * 190 - a.leanV * 15) * s; a.lean += a.leanV * s; a.squashV += (-a.squash * 260 - a.squashV * 17) * s; a.squash += a.squashV * s; a.wob *= Math.exp(-7 * s); a.skin.flash *= Math.exp(-13 * s); if (a.skin.flash < 0.01) a.skin.flash = 0
    }
    if (this.hero && !this.vanished) this.hero.skin.alpha += ((this.sick.me.dark ? 0.5 : 1) - this.hero.skin.alpha) * Math.min(1, ms / 130)
    this.shakeN = Math.max(0, this.shakeN - real / 420); this.zoomV += (-(this.zoom - this.zoomTo) * 130 - this.zoomV * 15) * (real / 1000); this.zoom += this.zoomV * (real / 1000); this.panX += (this.panTo - this.panX) * Math.min(1, real / 90)
    this.dim += (this.dimTo - this.dim) * Math.min(1, real / 130); this.bgMix = Math.min(1, this.bgMix + real / 500)
    if (this.pal) { const P = this.pal, hx = this.hero.x + this.hero.dx * 0.5; if (!P.to) { P.x += (hx + this.unit * 0.56 - P.x) * Math.min(1, ms / 260); P.y += (this.ground - this.unit * (0.78 + 0.05 * Math.sin(this.t / 520)) - P.y) * Math.min(1, ms / 260) } }
    this.weather(ms); this.ail(ms); this.charge(ms)
    this.fx.step(ms)
    if (this.trailOn > 0) this.trailOn -= ms
  }
  private weather(ms: number) { this.blew += ms * this.fx.much; const every = this.w > 700 ? 130 : 230; while (this.blew > every) { this.blew -= every; if (this.airs.length) air(this.fx, pick(this.airs), this.w, this.ground + 20) } }
  /** burning, poisoned, frozen: it shows */
  private ail(ms: number) {
    this.dripped += ms * this.fx.much; if (this.dripped < 95) return; this.dripped = 0
    for (const k of ['me', 'foe'] as const) {
      const a = k === 'me' ? this.hero : this.foe; if (!a || a.gone) continue
      const st = this.sick[k].status, [x, y] = this.middle(a), r = this.girth(a) * 0.34, T: [RGB, number][] = []
      const at = () => [x + rnd(-r, r), y + rnd(-r, r * 1.2)] as const
      if (st.burn) { const [X, Y] = at(); this.fx.put({ k: G.FLAME, x: X, y: Y, vy: rnd(-120, -60), vx: rnd(-14, 14), s0: rnd(18, 34), s1: 4, c: [1, 0.8, 0.35], c1: [1, 0.2, 0.05], life: 420 }); T.push([[1, 0.55, 0.25], 0.3]) }
      if (st.poison) { const [X, Y] = at(); this.fx.put({ k: G.BUBBLE, x: X, y: Y, vy: rnd(-60, -24), s0: rnd(6, 14), c: [0.66, 0.95, 0.24], life: 700 }); T.push([[0.62, 0.95, 0.4], 0.34]) }
      if (st.bleed && Math.random() < 0.7) { const [X, Y] = at(); this.fx.put({ k: G.DROP, x: X, y: Y, vy: 20, g: 620, s0: rnd(7, 12), c: [0.95, 0.16, 0.2], life: 520, add: 0.15 }) }
      if (st.chill) { const [X, Y] = at(); this.fx.put({ k: G.FLAKE, x: X, y: Y, vy: rnd(10, 30), vr: 2, s0: rnd(7, 13), c: [0.8, 0.95, 1], life: 800 }); T.push([[0.5, 0.78, 1], 0.5]) }
      if (st.stun) { const q = this.t / 190; for (const o of [0, 2.1, 4.2]) this.fx.put({ k: G.FLARE, x: x + Math.cos(q + o) * r * 0.9, y: this.head(a)[1] - 6 + Math.sin(q + o) * r * 0.24, s0: 16, c: [1, 0.92, 0.45], life: 130 }) }
      if (st.curse || st.weaken) { const [X, Y] = at(); this.fx.put({ k: G.SMOKE, x: X, y: Y, vy: rnd(10, 40), s0: 16, s1: 38, c: [0.56, 0.3, 0.86], life: 620, a: 0.4, add: 0.4, rot: rnd(0, 6) }); T.push([[0.7, 0.5, 0.95], 0.28]) }
      if (st.blind) { const [X, Y] = this.head(a); this.fx.put({ k: G.SMOKE, x: X + rnd(-12, 12), y: Y + rnd(-8, 12), s0: 20, s1: 40, c: [0.16, 0.13, 0.2], life: 480, a: 0.7, add: 0 }) }
      if (this.sick[k].rage) { const [X] = at(); if (k === 'me') for (const b of [true, false]) { const [fx, fy] = at(); this.fx.put({ k: G.FLAME, x: fx + (b ? 0 : rnd(-r, r) * 0.4), y: fy + r * 0.4, vx: rnd(-16, 16), vy: rnd(-190, -90), s0: this.unit * rnd(0.1, b ? 0.24 : 0.13), s1: 4, c: [1, 0.62, 0.24], c1: [1, 0.1, 0.04], life: 460, back: b, a: b ? 0.9 : 0.7 }) } this.fx.put({ k: G.GLOW, x: X, y: this.feet(a), vy: rnd(-150, -70), s0: rnd(10, 20), s1: 3, c: [1, 0.25, 0.15], life: 500, back: true }); T.push([[1, 0.42, 0.36], 0.26 + 0.1 * Math.sin(this.t / 200)]) }
      if (this.sick[k].low && k === 'me' && Math.random() < 0.3) this.fx.put({ k: G.SMOKE, x: this.head(a)[0] - 14, y: this.head(a)[1] + 16, vx: -30, vy: -12, s0: 6, s1: 22, c: [0.9, 0.94, 1], a: 0.25, life: 600 })
      const big = T.sort((p, q) => q[1] - p[1])[0]; a.skin.tint = big?.[0] ?? a.skin.tint; a.skin.tintA += ((big?.[1] ?? 0) - a.skin.tintA) * 0.5
    }
  }
  private charge(ms: number) { const c = this.gathering; if (!c) return; if (this.t > c.until) { this.gathering = null; return } if (Math.random() < ms / 26) { const [x, y] = c.who === 'me' ? this.tip() : this.mouth(); this.fx.gather(x, y, this.unit * 0.4, c.l, 2); this.fx.put({ k: G.GLOW, x, y, s0: this.unit * 0.16, s1: this.unit * 0.26, c: c.l.c, c1: c.l.deep, life: 130, a: 0.8 }); this.fx.lamp(x, y, this.unit * 1.1, c.l.c, 0.4, 120) } }

  // ---------------------------------------------------------------- where things are
  feet(a: Actor) { return this.ground + a.dy - a.hover }
  girth(a: Actor) { const b = a === this.hero ? null : FOES[this.m?.id ?? '']; return b ? (b[2] - b[0]) * a.size : this.unit * 0.62 }
  height(a: Actor) { const b = a === this.hero || a.rows === 2 ? null : FOES[this.m?.id ?? '']; return b ? (b[3] - b[1]) * a.size : this.unit }
  middle(a: Actor): [number, number] { return [a.x + a.dx, this.feet(a) - this.height(a) * 0.52] }
  head(a: Actor): [number, number] { return a === this.hero ? this.mark(a, 2) : [a.x + a.dx + this.girth(a) * 0.16, this.feet(a) - this.height(a) * 0.9] }
  private mouth(): [number, number] { const a = this.foe ?? this.hero; return [a.x + a.dx + this.girth(a) * 0.4, this.feet(a) - this.height(a) * 0.62] }
  /** where the front of a figure is: what a blow lands on */
  private face(a: Actor): [number, number] { return [a.x + a.dx + a.side * this.girth(a) * 0.2, this.feet(a) - this.height(a) * rnd(0.42, 0.66)] }
  private mark(a: Actor, k: 0 | 1 | 2): [number, number] { const M = HEROES[this.armed.skin] ?? Object.values(HEROES)[0], e = ease.both(a.mix), A = M?.[a.from] ?? [0.3, 0.4, 0.6, 0.4, 0.47, 0.3], B = M?.[a.to] ?? A; return this.bend(a)(A[k * 2] + (B[k * 2] - A[k * 2]) * e, A[k * 2 + 1] + (B[k * 2 + 1] - A[k * 2 + 1]) * e) }
  private bend(a: Actor): (u: number, v: number) => [number, number] {
    const breath = Math.sin(this.t / 560 + a.phase), sy = 1 + breath * 0.011 - a.squash, sx = 1 - breath * 0.005 + a.squash * 0.7, sz = a.size, idle = a.gone ? 0 : a.calm, X = a.x + a.dx + Math.sin(this.t / 610 + a.phase) * sz * 0.022 * idle, Y = this.feet(a) - Math.abs(Math.cos(this.t / 610 + a.phase)) * sz * 0.008 * idle + (a.hover ? Math.sin(this.t / 420 + a.phase) * 7 : 0), f = a.flip ? -1 : 1
    return (u, v) => { const h = a.foot - v, r = Math.max(0, h); return [X + (u - 0.5) * sz * sx * f + (a.lean * r ** 1.5 * 1.5 + Math.sin(this.t / 830 + h * 3 + a.phase) * r * 0.008 + a.wob * Math.sin(h * 11 - this.t / 22) * 0.016) * sz, Y - h * sz * sy] }
  }
  private held(): [number, number] { const w = this.hold.way, far = w === 'shoot'; return this.mark(this.hero, far ? 0 : 1) }
  private tip(): [number, number] { const [x, y] = this.held(), d = this.unit * this.hold.len * (1 - this.hold.grip) * 0.94, a = this.hero.ang * RAD; return [x + Math.cos(a) * d, y - Math.sin(a) * d] }

  // ---------------------------------------------------------------- somebody turns up, and somebody falls
  enter(m: Monster, boss: boolean, self: Armed | null) {
    this.m = m; this.cast = casting(m)
    const a = self ? new Actor(this.p.picture(`art/battle/${self.skin}.webp`), 4, 2, FOOT, true) : new Actor(this.p.picture(`art/battle/${m.id}.webp`), 4, 1, 0.9)
    this.foe = a; this.place(a); this.winding.foe = 0
    a.skin.burnC = LOOKS[this.cast.bits].solid ? [1, 0.62, 0.24] : mixc(LOOKS[this.cast.bits].c, [1, 1, 1], 0.15); if (self) { a.skin.tint = [0.62, 0.8, 1]; a.skin.tintA = 0.5 }
    a.skin.alpha = 0
    if (boss && !this.calm) {
      a.dy = -this.ground * 0.8; this.dimTo = 0.55; this.tween(50, (p) => { a.skin.alpha = p }, ease.line, undefined, 230)
      // the light goes, and a shadow spreads out on the floor before there is anything to cast it
      this.fx.put({ k: G.GLOW, x: a.x, y: this.ground + 4, s0: this.unit * 0.1, s1: this.unit * 0.5, wide: 3.4, c: [0, 0, 0], a: 1, add: 0, life: 520, back: true, ease: 0 }); this.shake(0.3)
      const y = a.dy; this.tween(230, (p) => { a.dy = y * (1 - p) }, ease.in, () => { this.shake(0.9); a.push(0, 3.4); this.fx.dust(a.x, this.ground, 16, this.girth(a) * 0.6, this.floor); this.fx.put({ k: G.CRACK, x: a.x, y: this.ground + 4, s0: this.unit * 0.5, s1: this.unit * 0.62, wide: 2.6, c: LOOKS[this.cast!.look].c, c1: LOOKS[this.cast!.look].deep, life: 1300, back: true }); this.fx.ring(a.x, this.ground, this.unit * 1.5, LOOKS[this.cast!.look].c, 520, 0.3, true); this.fx.lamp(a.x, this.ground - 40, this.unit * 2.4, LOOKS[this.cast!.look].c, 1, 700); this.punch(1.6, -0.3) }, 240)
      this.after(1700, () => { this.dimTo = 0 })
    } else { a.dx = -this.unit * 0.55; this.tween(260, (p) => { a.skin.alpha = p }); this.move(a, 0, 0, 330); this.after(190, () => this.fx.dust(a.x, this.ground, 5, this.girth(a) * 0.4, this.floor)) }
  }
  /** the last of it: blown back, and burned away into whatever it was made of */
  fall(loot: () => void) {
    const a = this.foe; if (!a) return
    const c = this.cast!, l = LOOKS[c.bits], [x, y] = this.middle(a), big = c.size > 1.35
    this.foe = null; a.gone = true; a.turn++; this.corpses.push(a); if (this.corpses.length > 3) this.corpses.shift()
    a.pose(a.rows === 2 ? H.hurt : F.hurt, 40); a.skin.flash = 0.7; a.skin.flashC = WHITE; this.stop(big ? 170 : 60); this.shake(big ? 1 : 0.35)
    this.move(a, a.dx - this.unit * 0.2, a.dy, 300); a.push(-2.2, 0.6)
    this.fx.burst(x, y, l, this.unit * (big ? 0.9 : 0.55), big ? 46 : 20, Math.PI, big ? 1 : 0.5)
    const long = big ? 1150 : 620
    this.tween(long, (p) => { a.skin.burn = Math.max(0.001, p) }, ease.line, () => { this.corpses = this.corpses.filter((q) => q !== a) }, 90)
    for (let i = 0; i < (big ? 12 : 6); i++) this.after(90 + (i * long) / (big ? 14 : 8), () => { const k = (i * 1) / (big ? 12 : 6); this.fx.spray(a.x + a.dx + rnd(-0.3, 0.3) * this.girth(a), this.feet(a) - this.height(a) * k, 4, { l, dir: -Math.PI / 2, spread: 0.9, v: 150, g: -60, life: 800, s: 12 }) })
    if (big) { this.punch(1.4, -0.4); for (const d of [0, 170, 360]) this.after(d, () => this.fx.ring(x, y, this.unit * (1.2 + d / 300), l.c, 560)) }
    this.after(big ? 330 : 150, loot)
    if (this.hero.to === H.guard || big) { this.after(big ? 500 : 230, () => { if (!this.foe || big) { this.hero.pose(H.win, 130); this.hero.swing(96, 180); this.after(big ? 1200 : 420, () => { if (this.hero.to === H.win) this.rest() }) } }) }
  }
  /** something dropped: it pops out, bounces, and comes to you */
  drop(x: number, url: string, rect: Rect, i: number, rare: boolean) {
    const t = this.p.picture(url), y0 = this.ground - this.unit * 0.5, tx = x + rnd(-0.5, 0.7) * this.unit, s = this.unit * (rare ? 0.34 : 0.22)
    const it = { t, rect, x, y: y0, s: 0, a: 1, rot: rnd(-0.5, 0.5) }; this.spoils.push(it)
    const up = rnd(0.35, 0.6) * this.unit
    this.tween(420, (p) => { it.x = x + (tx - x) * p; it.y = y0 + (this.ground - 8 - y0) * p * p - Math.sin(p * Math.PI) * up; it.s = s * Math.min(1, p * 4) }, ease.line, () => { if (rare) { this.fx.flare(it.x, it.y, this.unit * 0.6, [1, 0.85, 0.4], 500); for (const d of [0, 200, 400]) this.after(d, () => this.fx.put({ k: G.RAY, x: it.x, y: it.y - this.unit * 0.5, s0: this.unit, s1: this.unit * 1.3, wide: 0.12, c: [1, 0.85, 0.45], life: 420 })) } }, i * 45)
    this.tween(300, (p) => { const [hx, hy] = this.middle(this.hero); it.x = tx + (hx - tx) * p; it.y = this.ground - 8 + (hy - this.ground + 8) * p - Math.sin(p * Math.PI) * this.unit * 0.3; it.s = s * (1 - p * 0.6); it.a = 1 - p ** 6 }, ease.in, () => { const k = this.spoils.indexOf(it); if (k >= 0) this.spoils.splice(k, 1); const [hx, hy] = this.middle(this.hero); this.fx.put({ k: G.FLARE, x: hx, y: hy, s0: 8, s1: 24, c: [1, 0.9, 0.55], life: 180 }) }, (rare ? 1300 : 760) + i * 60)
  }
  private spoils: { t: Tex; rect: Rect; x: number; y: number; s: number; a: number; rot: number }[] = []
  mood(k: 'me' | 'foe', m: Mood) { const was = this.sick[k].shield; if (was > 0 && m.shield <= 0) { const a = k === 'me' ? this.hero : this.foe; if (a) { const [x, y] = this.middle(a); this.fx.spray(x, y, 22, { l: LOOKS.frost, v: 330, k: [G.SHARD, G.SHARD, G.SPARK], s: 18 }); this.fx.ring(x, y, this.unit * 1.2, [0.7, 0.9, 1]) } } this.sick[k] = m }

  // ---------------------------------------------------------------- winding up
  /** called every frame with how long there is until the next blow from each side; starts the wind-up just in time */
  ahead(k: 'me' | 'foe', left: number, every: number, warned: { id: string; total: number } | null) {
    const a = k === 'me' ? this.hero : this.foe; if (!a || !this.foe) return
    const bigger = k === 'foe' && warned && this.warned !== warned.id
    if (this.winding[k] && !bigger) { if (left > 1000 && !warned && this.t > this.winding[k] + 200) { this.winding[k] = 0; this.gathering = null; if (k === 'me') this.rest(); else { a.pose(F.guard, 160); this.move(a, 0, 0, 200) } } return }
    if (this.t < this.until[k] && !bigger) return
    if (k === 'foe') this.warned = warned?.id ?? ''
    const lead = warned ? warned.total : Math.min(430, every * 0.45); if (left > lead) return
    this.winding[k] = this.t || 1; a.turn++
    if (k === 'foe') { this.foeWind(a, left, warned); return }
    const w = this.hold.way, U = this.unit
    if (w === 'swing' || w === 'throw') { a.pose(H.wind, Math.min(150, left * 0.5)); a.swing(this.w < 600 ? 62 : 44, Math.min(260, left * 0.9)); this.move(a, U * 0.1, 0, left * 0.9, ease.both); a.push(0.5, 0.5) }
    else if (w === 'stab') { a.pose(H.wind, Math.min(150, left * 0.5)); a.swing(168, Math.min(240, left * 0.9)); this.move(a, U * 0.12, 0, left * 0.9, ease.both); a.push(0.5, 0.5) }
    else if (w === 'shoot') { a.pose(H.aim, Math.min(140, left * 0.5)); a.swing(180, Math.min(180, left * 0.7)); this.gathering = { who: 'me', l: LOOKS[this.armed.ammo], until: this.t + left + 60 } }
    else if (w === 'aim') { a.pose(H.thrust, Math.min(140, left * 0.5)); a.swing(180, Math.min(180, left * 0.7)) }
    else { a.pose(w === 'cast' ? H.cast : H.wind, Math.min(150, left * 0.5)); a.swing(w === 'cast' ? 100 : 62, Math.min(260, left * 0.9)); this.gathering = { who: 'me', l: LOOKS[this.armed.magic], until: this.t + left + 60 } }
  }
  private foeWind(a: Actor, left: number, warned: { id: string } | null) {
    const c = this.cast!, big = warned ? trick(this.m!, warned.id) : null
    a.pose(a.rows === 2 ? H.wind : F.wind, Math.min(180, left * 0.5)); this.move(a, -this.unit * (big ? 0.18 : 0.1), 0, left * 0.9, ease.both); a.push(-0.6, big ? 1 : 0.5)
    if (big) { this.dimTo = 0.35; this.gathering = { who: 'foe', l: LOOKS[big.look], until: this.t + left + 80 }; const [x] = this.middle(a); const n = Math.floor(left / 260); for (let i = 0; i < n; i++) this.after(i * 260, () => { a.wob = 0.5 + i / n; this.fx.ring(x, this.ground, this.unit * 1.3, LOOKS[big.look].c, 420, 0.28, true); this.fx.put({ k: G.CIRCLE, x: this.hero.x, y: this.ground + 2, s0: this.unit * 0.3, s1: this.unit * 0.34, wide: 3, c: [1, 0.3, 0.2], life: 300, back: true }) }, a) }
    else if (c.blow === 'magic' || c.blow === 'burst') this.gathering = { who: 'foe', l: LOOKS[c.look === 'steel' ? c.bits : c.look], until: this.t + left + 60 }
  }
  rest() { this.hero.pose(H.guard, 160); this.hero.swing(this.hold.rest, 200); this.hero.bare = false; this.move(this.hero, 0, 0, 230) }

  // ---------------------------------------------------------------- the hero strikes
  /** everything one swing did, in the order it did it. `name` is a special attack's weapon or a move from the path */
  strike(list: Blow[], how: 'plain' | 'special' | 'move', move?: string): number {
    const a = this.hero, foe = this.foe, w = this.hold.way
    this.winding.me = 0; this.gathering = null; a.turn++
    if (!foe) { for (const b of list) b.show([this.w * 0.3, this.ground - this.unit]); return 0 }
    const special = how !== 'plain', gap = list.length > 4 ? 78 : list.length > 1 ? 112 : 0, lead = (special ? this.flourish(how, move) : 0) + (this.dark ? this.vanish(foe) : 0)
    this.dark = false
    list.forEach((b, i) => this.after(lead + i * gap, () => this.one(b, i, list.length, special, move)))
    const long = lead + (list.length - 1) * gap + (w === 'swing' || w === 'stab' ? 210 : 260)
    this.until.me = this.t + long * 0.55
    this.after(long, () => this.rest(), a)
    return lead + (list.length - 1) * gap + (w === 'swing' || w === 'stab' ? (special && list.length === 1 && /warhammer|battleaxe|mace/.test(this.armed.kind) ? 190 : 62) : w === 'cast' || w === 'point' ? 240 : 190)
  }
  /** a breath before something special: the light goes, and the weapon catches what is left */
  private flourish(how: string, move?: string): number {
    const a = this.hero, l = LOOKS[how === 'move' ? moveLook(move) : this.hold.way === 'cast' || this.hold.way === 'point' ? this.armed.magic : this.armed.edge]
    this.dimTo = 0.5; this.after(520, () => { this.dimTo = 0 })
    const [x, y] = this.tip(); this.fx.flare(x, y, this.unit * 0.7, l.hot, 260); this.fx.ring(x, y, this.unit * 0.9, l.c, 320); this.fx.lamp(x, y, this.unit * 2, l.c, 0.5, 420)
    this.fx.put({ k: G.CIRCLE, x: a.x + a.dx, y: this.ground + 2, s0: this.unit * 0.16, s1: this.unit * 0.3, wide: 3, c: l.c, c1: l.deep, life: 620, back: true, vr: 0 }); this.fx.spray(a.x + a.dx, this.ground, 12, { l, dir: -Math.PI / 2, spread: 0.7, v: 260, g: -40, life: 620, s: 12, back: true })
    this.punch(0.7, 0.35); a.push(0.4, 0.9); a.pose(this.hold.way === 'shoot' ? H.aim : this.hold.way === 'aim' ? H.thrust : this.hold.way === 'cast' ? H.cast : H.wind, 70); if (this.hold.way === 'swing' || this.hold.way === 'throw') a.swing(this.w < 600 ? 56 : 34, 110)
    return this.calm ? 60 : 130
  }
  private one(b: Blow, i: number, n: number, special: boolean, move?: string) {
    const a = this.hero, foe = this.foe ?? this.corpses[this.corpses.length - 1], U = this.unit, w = this.hold.way, kind = this.armed.kind
    if (!foe) { b.show([this.w * 0.3, this.ground - U]); return }
    const l = LOOKS[move ? moveLook(move) : w === 'cast' || w === 'point' ? this.armed.magic : this.armed.edge], hard = special ? 1 : b.kind === 'crit' ? 0.7 : 0.15
    const land = () => this.land(foe, b, l, hard, i === n - 1)
    if (w === 'swing' || w === 'stab') {
      const reach = foe.x + foe.dx + this.girth(foe) * 0.3 + U * (0.42 + this.hold.len * 0.42), dx = Math.min(0, reach - a.x), back = i % 2 === 1, leap = special && /warhammer|battleaxe|mace/.test(kind) && n === 1
      this.trailOn = 190; this.lastHand = null; this.ghost(a, l.c)
      if (leap) { this.move(a, dx, -U * 0.55, 110); this.after(100, () => { this.move(a, dx, 0, 70, ease.in); a.pose(H.strike, 50); a.swing(206, 80) }); this.after(178, () => { land(); this.slam(foe.x + foe.dx + U * 0.2, l); a.push(0, 2.4) }); return }
      if (w === 'stab') { this.move(a, dx - U * 0.06, 0, 64); a.pose(H.thrust, 44); a.swing(182, 44); this.after(50, () => { const [x, y] = this.tip(); this.fx.put({ k: G.SPARK, x: x + U * 0.1, y, s0: U * 0.12, s1: U * 0.2, wide: 8, c: l.hot, c1: l.c, life: 150 }); land() }); if (n > 1) this.after(64, () => { a.pose(H.wind, 40); this.move(a, dx + U * 0.2, 0, 40) }); return }
      this.move(a, dx, back ? -U * 0.05 : 0, 66); a.pose(back ? H.thrust : H.strike, 46); a.swing(back ? 72 : 206, 74)
      const [fx, fy] = this.middle(foe); this.after(40, () => { this.fx.slash(fx + U * 0.22, fy, U * (special ? 1.7 : 1.05) * (0.6 + this.hold.len * 0.5), (back ? 0.9 : -0.9) + rnd(-0.25, 0.25) + Math.PI / 2, l, special ? 320 : 200, special ? 0.55 : 0.42) })
      if (kind === 'claws') this.after(50, () => this.fx.put({ k: G.CLAW, x: fx + U * 0.12, y: fy, s0: U * 0.5, s1: U * 0.66, rot: back ? 0.7 : 2.4, c: l.hot, c1: l.c, life: 260 }))
      if (special && /scimitar|greatsword|halberd/.test(kind)) { const [x, y] = this.middle(a); this.fx.put({ k: G.SLASH, x: x - U * 0.4, y, vx: -U * 5, s0: U * 0.5, s1: U * 1, wide: 2, rot: -Math.PI / 2, c: l.hot, c1: l.c, life: 260 }) }
      this.after(54, land)
      return
    }
    if (w === 'shoot' || w === 'aim') {
      a.pose(w === 'shoot' ? H.aim : H.thrust, 30); a.swing(180, 30)
      const [x, y] = this.held(), heavy = special && kind === 'longbow'; a.push(1.1 + hard, 0.3); this.fx.put({ k: G.SPARK, x: x - 10, y, s0: 14, s1: 22, wide: 3.5, c: LOOKS[this.armed.ammo].hot, life: 110 }); this.fx.ring(x - 8, y, U * 0.3, l.c, 200, 0.5)
      const aim = this.face(foe); if (b.kind === 'miss') aim[1] -= U * 0.5
      this.shot(x - U * 0.1, y, aim, heavy ? 100 : 130, special && n > 1 ? (i - 1) * 0.14 : 0.03, (p, q, r) => { this.p.shape(G.ARROW, p, q, U * (w === 'aim' ? 0.24 : 0.36), U * 0.12, r, mixc(LOOKS[this.armed.ammo].c, WHITE, 0.45), 1, 0.1); this.fx.put({ k: G.SPARK, x: p, y: q, s0: U * (heavy ? 0.12 : 0.05), s1: 1, wide: 5, rot: r, c: LOOKS[this.armed.ammo].c, c1: l.deep, life: 150, a: 0.7 }); if (heavy) this.fx.put({ k: G.GLOW, x: p, y: q, s0: U * 0.34, s1: 4, c: l.c, c1: l.deep, life: 260 }) }, land)
      return
    }
    if (w === 'throw') {
      a.pose(H.strike, 46); a.swing(200, 60); a.bare = true; const [x, y] = this.held(), aim = this.face(foe)
      this.shot(x, y, aim, 130, 0.12, (p, q) => this.disc(p, q, l), () => { land(); const hx = a.x + U * 0.1, hy = this.ground - U * 0.7; this.shot(aim[0], aim[1], [hx, hy], 190, -0.34, (p, q) => this.disc(p, q, l), () => { if (i === n - 1) a.bare = false }) })
      return
    }
    // a staff or a wand
    a.pose(w === 'cast' ? H.thrust : H.thrust, 50); a.swing(w === 'cast' ? 158 : 184, 60); a.push(-0.6, 0.3)
    this.after(44, () => this.spell(this.armed.magic, move ? 5 : this.armed.grand + (special ? 1 : 0), l, foe, land, b.kind === 'miss', hard))
  }
  private disc(x: number, y: number, l: Look) { const W = this.armed.art; if (W && this.weapon?.ok) this.p.turned(this.weapon, W.rect, x, y, this.unit * 0.46, this.unit * 0.46, this.t / 26, WHITE, 1, 0); this.fx.put({ k: G.SLASH, x, y, s0: this.unit * 0.2, s1: this.unit * 0.3, wide: 1.7, rot: this.t / 30, c: l.c, c1: l.deep, life: 110, a: 0.6 }) }
  /** something flies from here to there, and then it arrives */
  private shots: { draw: (x: number, y: number, r: number) => void; x: number; y: number; to: [number, number]; arc: number; a: number; b: number; done: () => void }[] = []
  private shot(x: number, y: number, to: [number, number], ms: number, arc: number, draw: (x: number, y: number, r: number) => void, done: () => void) { this.shots.push({ draw, x, y, to, arc, a: this.t, b: this.t + ms * (1 + Math.hypot(to[0] - x, to[1] - y) / 1400), done }) }
  private fly() {
    for (const s of this.shots.slice()) {
      const t = Math.min(1, (this.t - s.a) / (s.b - s.a)), d = Math.hypot(s.to[0] - s.x, s.to[1] - s.y), at = (k: number) => [s.x + (s.to[0] - s.x) * k, s.y + (s.to[1] - s.y) * k - Math.sin(k * Math.PI) * s.arc * d] as const
      const [x, y] = at(t), [X, Y] = at(Math.min(1.02, t + 0.02)); s.draw(x, y, Math.atan2(Y - y, X - x))
      if (t >= 1) { this.shots.splice(this.shots.indexOf(s), 1); s.done() }
    }
  }
  private spell(id: LookId, grand: number, l: Look, foe: Actor, land: () => void, miss: boolean, hard: number) {
    const U = this.unit, [x, y] = this.tip(), aim = this.face(foe); if (miss) aim[1] -= U * 0.45
    this.fx.flare(x, y, U * 0.4, l.hot, 160); this.fx.lamp(x, y, U * 1.5, l.c, 0.8, 200)
    const trail = (s: number) => (p: number, q: number, r: number) => {
      this.p.shape(G.GLOW, p, q, s * 2.5, s * 2.5, 0, l.c, 0.9, 1); this.p.shape(id === 'stone' ? G.ROCK : G.DISC, p, q, s * (id === 'stone' ? 1.2 : 0.7), s * (id === 'stone' ? 1.2 : 0.7), this.t / 90, id === 'stone' ? l.c : l.hot, 1, id === 'stone' ? 0 : 1)
      if (id === 'gale' || id === 'void') this.p.shape(G.WISP, p, q, s * 2, s * 2, this.t / 50, l.hot, 0.9, 1)
      for (let i = 0; i < 2; i++) this.fx.put({ k: pick(l.bits), x: p + rnd(-s, s) * 0.3, y: q + rnd(-s, s) * 0.3, vx: -Math.cos(r) * 90 + rnd(-40, 40), vy: rnd(-50, 30), s0: s * rnd(0.3, 0.8), s1: 1, c: l.c, c1: l.deep, life: rnd(160, 380), rot: rnd(0, 6), add: l.solid ? 0.3 : 1 })
      this.fx.lamp(p, q, s * 7, l.c, 0.55, 90)
    }
    if (grand >= 5 && !miss) { // the sky comes down
      const gx = foe.x + foe.dx, top = this.top - U * 0.3; this.dimTo = Math.max(this.dimTo, 0.35); this.after(420, () => { this.dimTo = 0 })
      if (id === 'gale' || id === 'storm') { for (const d of [0, 45, 90]) this.after(40 + d, () => { const bx = gx + rnd(-0.2, 0.2) * U; this.fx.zap(bx + rnd(-30, 30), top, bx, this.ground, l.c, U * 0.2, 210) }); this.after(95, () => { land(); this.slam(gx, l) }); return }
      if (id === 'tide') {
        // a wave that gets up behind you and comes down on them
        const from = this.hero.x + U * 0.2, n = 13
        for (let i = 0; i < n; i++) this.after(i * 15, () => { const p = i / (n - 1), X = from + (gx - U * 0.15 - from) * p, tall = U * (0.35 + Math.sin(Math.min(1, p * 1.25) * Math.PI * 0.6) * 0.95)
          for (let k = 0; k < 5; k++) { const y = this.ground - (tall * k) / 4.4, q = k / 4; this.fx.put({ k: q > 0.8 ? G.SMOKE : G.GLOW, x: X - q * U * 0.24, y, vx: -240, vy: -30 * q, s0: U * 0.5, s1: U * 0.34, c: mixc(l.deep, l.hot, q), c1: l.deep, a: 0.62, life: 260, add: 0.55, rot: rnd(0, 6) }) }
          if (i % 4 === 2) this.fx.put({ k: G.SLASH, x: X - U * 0.1, y: this.ground - tall * 0.66, vx: -240, s0: U * 0.34, s1: U * 0.3, wide: 2.1, rot: -Math.PI / 2 - 0.4, c: l.hot, c1: l.c, life: 200 }); this.fx.spray(X - U * 0.2, this.ground - tall, 3, { l, dir: -2, spread: 0.8, v: 260, s: 15, g: 760, life: 520 }) })
        this.after(n * 15, () => { land(); this.slam(gx, l); this.fx.spray(gx, this.ground - U * 0.3, 34, { l, dir: -Math.PI / 2, spread: 1.1, v: 520, s: 18, g: 900, life: 720 }) }); return
      }
      if (id === 'frost') { for (let i = -2; i <= 2; i++) this.after(50 + Math.abs(i) * 24, () => { const s = U * (0.95 - Math.abs(i) * 0.16); this.fx.put({ k: G.SHARD, x: gx + i * U * 0.17, y: this.ground - s * 0.3, s0: s * 0.3, s1: s, wide: 0.4, rot: i * 0.14, c: l.hot, c1: l.c, life: 620, add: 0.5 }) }); this.after(110, () => { land(); this.slam(gx, l) }); return }
      if (id === 'void' || id === 'dark' || id === 'blood') { const [mx, my] = this.middle(foe); this.fx.put({ k: G.DISC, x: mx, y: my, s0: 4, s1: U * 0.8, c: [0.06, 0.02, 0.12], life: 330, add: 0, a: 0.9 }); this.fx.ring(mx, my, U * 1.5, l.c, 360); for (let i = 0; i < 3; i++) this.fx.gather(mx, my, U * 0.9, l, 8); this.after(150, () => { land(); this.fx.burst(mx, my, l, U * 0.8, 30, 0, 1) }); return }
      const n = id === 'stone' ? 3 : 1; for (let i = 0; i < n; i++) this.shot(gx + U * (0.9 + i * 0.3), top - i * 30, [gx + (i - (n - 1) / 2) * U * 0.28, this.ground - U * 0.2], 130 + i * 30, 0, trail(U * (n > 1 ? 0.24 : 0.36)), () => { const X = gx + (i - (n - 1) / 2) * U * 0.28; if (!i) land(); this.slam(X, l); if (id === 'ember') { this.fx.burst(X, this.ground - U * 0.25, l, U * 0.8, 26, -Math.PI / 2, 0.8); for (let k = -3; k <= 3; k++) for (let j = 0; j < 3; j++) this.fx.put({ k: G.FLAME, x: X + k * U * 0.16, y: this.ground - 8, vy: rnd(-240, -90), vx: k * 22, age: -j * 60 - Math.abs(k) * 20, s0: U * rnd(0.26, 0.42), s1: 6, c: l.hot, c1: l.deep, life: rnd(360, 560) }) } }); return
    }
    const n = grand >= 3 ? 3 : 1, s = U * (0.1 + Math.min(4, grand) * 0.025 + hard * 0.05)
    for (let i = 0; i < n; i++) this.after(i * 26, () => this.shot(x, y, [aim[0] + (i ? rnd(-10, 10) : 0), aim[1] + (i ? rnd(-26, 26) : 0)], 120, n > 1 ? (i - 1) * 0.22 : 0.05, trail(i ? s * 0.6 : s), () => { if (!i) land(); else this.fx.burst(aim[0], aim[1], l, U * 0.24, 5, Math.PI, 0) }))
  }
  private slam(x: number, l: Look) { const U = this.unit; this.shake(0.7); this.fx.put({ k: G.CRACK, x, y: this.ground + 3, s0: U * 0.34, s1: U * 0.46, wide: 2.6, c: l.c, c1: l.deep, life: 900, back: true }); this.fx.ring(x, this.ground, U * 1.5, l.hot, 430, 0.28); this.fx.dust(x, this.ground, 14, U * 0.5, this.floor); this.fx.spray(x, this.ground, 14, { l: LOOKS.stone, dir: -Math.PI / 2, spread: 0.9, v: 380, s: 13, g: 900 }) }
  /** afterimages, for anything that moves faster than it should */
  private ghosts: { a: Actor; x: number; dy: number; pose: number; c: RGB; t: number }[] = []
  private ghost(a: Actor, c: RGB) { if (this.fx.much < 0.6) return; for (const d of [8, 28, 50]) this.after(d, () => { this.ghosts.push({ a, x: a.dx, dy: a.dy, pose: a.to, c, t: this.t }); if (this.ghosts.length > 6) this.ghosts.shift() }) }

  /** the hero's blow arrives */
  private land(foe: Actor, b: Blow, l: Look, hard: number, last: boolean) {
    const U = this.unit, [x, y] = this.face(foe), [hx, hy] = this.head(foe), c = this.cast!
    b.show([hx + rnd(-0.16, 0.16) * U, hy - U * 0.02 + rnd(-0.06, 0.08) * U])
    if (b.kind === 'miss') { if (!foe.gone) { this.move(foe, -U * 0.24, foe.dy, 90); foe.push(-1.4); this.after(150, () => { if (!foe.gone) this.move(foe, 0, 0, 200) }) } this.fx.put({ k: G.SLASH, x, y, s0: U * 0.3, s1: U * 0.5, wide: 2.4, rot: 1.2, c: [0.9, 0.92, 1], life: 170, a: 0.35 }); return }
    if (b.kind === 'block') { this.guardFx(foe, LOOKS.frost); return }
    const crit = b.kind === 'crit' || b.kind === 'special'
    this.fx.burst(x, y, l, U * (0.34 + hard * 0.22), 9 + hard * 16, Math.PI, hard); this.fx.spray(x, y, 5 + hard * 9, { l: LOOKS[c.bits], dir: Math.PI * 1.15, spread: 0.8, v: 260, s: 12, life: 560 })
    if (!foe.gone) { foe.pose(foe.rows === 2 ? H.hurt : F.hurt, 30); this.move(foe, -U * (0.07 + hard * 0.14), foe.dy, 60); this.after(last ? 150 : 400, () => { if (!foe.gone) { if (!this.winding.foe) foe.pose(F.guard, 130); this.move(foe, 0, 0, 220) } }, foe) }
    foe.skin.flash = 0.34 + hard * 0.22; foe.skin.flashC = mixc(WHITE, l.c, 0.35); foe.push(-1.5 - hard * 1.8, 0.7 + hard); foe.wob = 0.5 + hard
    this.blows++
    if (crit) { this.stop(hard > 0.9 ? 95 : 70); this.shake(0.3 + hard * 0.34); this.punch(0.7 + hard * 0.5, -0.3); this.fx.put({ k: G.CRACK, x, y, s0: U * 0.3, s1: U * 0.8, c: l.hot, c1: l.c, life: 190, rot: rnd(0, 6) }) } else { this.stop(22, 0.1); this.shake(0.07) }
  }
  private guardFx(a: Actor, l: Look) { const U = this.unit, [x, y] = this.middle(a); this.fx.put({ k: G.PANE, x: x + a.side * U * 0.24, y, s0: U * 0.8, s1: U * 0.95, wide: 0.5, c: l.c, c1: l.deep, life: 330 }); this.fx.flare(x + a.side * U * 0.3, y, U * 0.4, l.hot, 200); this.fx.spray(x + a.side * U * 0.3, y, 12, { l: LOOKS.steel, dir: a.side > 0 ? 0 : Math.PI, spread: 1, v: 300, k: [G.SPARK], s: 11 }); a.push(-a.side * 0.8, 0.4); this.shake(0.12) }

  // ---------------------------------------------------------------- and it strikes back
  answer(list: Blow[], ability: string | null) {
    const a = this.foe, me = this.hero, U = this.unit, c = this.cast
    this.winding.foe = 0; this.gathering = null; this.dimTo = 0
    if (!a || !c || !this.m) { for (const b of list) b.show([me.x, this.ground - U]); return }
    a.turn++
    const t = ability ? trick(this.m, ability) : null, l = LOOKS[t ? t.look : c.look === 'steel' && c.blow !== 'blade' && c.blow !== 'shoot' ? c.bits : c.look], gap = list.length > 3 ? 82 : 120, S = a.rows === 2 ? H.strike : F.strike, land = (b: Blow, hard: number) => this.hurt(b, l, hard, t?.look)
    const stand = (ms: number) => this.after(ms, () => { a.pose(F.guard, 150); this.move(a, 0, 0, 230) }, a)
    this.until.foe = this.t + list.length * gap * 0.6
    if (t?.also && ability) this.after(460 + list.length * gap, () => { if (this.foe === a) this.self(ability) })
    if (t?.way === 'breath') {
      a.pose(S, 70); a.push(1, 0.5); const long = 330, n = Math.round(16 * this.fx.much)
      for (let i = 0; i < n; i++) this.after((i * long) / n, () => { const [x, y] = this.mouth(), [tx, ty] = this.middle(me), d = Math.atan2(ty - y, tx - x) + rnd(-0.16, 0.16), v = Math.hypot(tx - x, ty - y) * 3.6; for (const k of [0, 1]) this.fx.put({ k: k ? pick(l.bits) : l.solid ? G.SMOKE : pick([G.GLOW, G.SMOKE]), x, y, vx: Math.cos(d) * v, vy: Math.sin(d) * v, drag: 1, life: 430, s0: U * 0.1, s1: U * 0.5 * (k ? 0.5 : 1), c: l.hot, c1: l.deep, a: k ? 0.9 : 0.55, rot: rnd(0, 6), vr: 3, add: l === LOOKS.dark ? 0.2 : 0.9 }); this.fx.lamp(x, y, U * 2, l.c, 0.6, 110) })
      list.forEach((b, i) => this.after(190 + i * gap, () => land(b, 0.8))); stand(long + 120); return
    }
    if (t?.way === 'rain') {
      a.pose(a.rows === 2 ? H.wind : F.wind, 70); a.push(0, -1); this.dimTo = 0.4; this.after(700, () => { this.dimTo = 0 }); const top = this.top - U * 0.4, n = Math.max(this.m.boss ? 7 : 4, list.length), step = Math.min(gap * 0.8, 640 / n), from = Math.floor((n - list.length) / 2), big = this.m.boss ? 1.5 : 1
      for (let j = 0; j < n; j++) this.after(j * step, () => { const i = j - from; const gx = me.x + (list[i] ? 0 : rnd(-0.9, 0.5)) * U; if (l === LOOKS.storm) { this.fx.zap(gx + rnd(-30, 30), top, gx, this.ground - U * 0.3, l.c, U * 0.16); if (list[i]) land(list[i], 0.7); return } this.shot(gx - U * 0.7, top, [gx, this.ground - U * rnd(0.3, 0.6)], 140, 0, (x, y, r) => { this.p.shape(G.GLOW, x, y, U * 0.5 * big, U * 0.5 * big, 0, l.c, 0.9, 1); this.p.shape(l.solid ? G.ROCK : G.FLARE, x, y, U * 0.26 * big, U * 0.26 * big, this.t / 80, l.hot, 1, l.solid ? 0 : 1); this.fx.put({ k: G.SPARK, x, y, s0: U * 0.1, s1: 2, wide: 5, rot: r, c: l.c, c1: l.deep, life: 220 }) }, () => { if (list[i]) land(list[i], 0.7); else { this.fx.burst(gx, this.ground - 10, l, U * 0.34 * big, 10, -Math.PI / 2, 0.4); this.fx.dust(gx, this.ground, 3, U * 0.2, this.floor); this.shake(0.16 * big) } }) })
      stand(n * step + 160); return
    }
    if (c.blow === 'magic' || (t?.way === 'wave' && c.blow !== 'blade')) {
      a.pose(S, 60); a.push(1.2, 0.4); const s = U * (t ? 0.2 : 0.13)
      list.forEach((b, i) => this.after(i * gap, () => { const [x, y] = this.mouth(); this.fx.flare(x, y, U * 0.36, l.hot, 150); const aim = this.face(me); if (b.kind === 'miss') aim[1] -= U * 0.5; this.shot(x, y, aim, 140, 0.06, (p, q) => { this.p.shape(G.GLOW, p, q, s * 2.6, s * 2.6, 0, l.c, 0.9, 1); this.p.shape(G.WISP, p, q, s * 1.7, s * 1.7, -this.t / 60, l.hot, 1, 1); this.fx.put({ k: pick(l.bits), x: p, y: q, vx: -60, vy: rnd(-30, 30), s0: s * 0.8, s1: 2, c: l.c, c1: l.deep, life: 260, rot: rnd(0, 6) }); this.fx.lamp(p, q, s * 7, l.c, 0.5, 90) }, () => land(b, t ? 0.7 : 0.2)) }))
      stand(list.length * gap + 170); return
    }
    if (c.blow === 'shoot') {
      a.pose(S, 40); list.forEach((b, i) => this.after(i * gap, () => { const [x, y] = this.mouth(), aim = this.face(me); if (b.kind === 'miss') aim[1] -= U * 0.5; a.push(-0.9); this.shot(x, y, aim, 120, 0.03, (p, q, r) => { this.p.shape(G.ARROW, p, q, U * 0.34, U * 0.11, r, mixc(l.c, WHITE, 0.5), 1, 0.1); this.fx.put({ k: G.SPARK, x: p, y: q, s0: U * 0.05, s1: 1, wide: 5, rot: r, c: l.c, life: 130, a: 0.6 }) }, () => land(b, t ? 0.7 : 0.15)) })); stand(list.length * gap + 200); return
    }
    // hand to hand, or tooth to hand
    const hard = t ? 0.85 : 0.15
    list.forEach((b, i) => this.after(i * gap, () => {
      const front = me.x + me.dx - U * 0.16 - this.girth(a) * 0.36, dx = Math.max(0, front - a.x), heavy = c.blow === 'slam' || t?.way === 'slam', hop = heavy ? U * 0.34 : c.blow === 'bite' ? U * 0.16 : 0
      if (i) a.pose(a.rows === 2 ? H.wind : F.wind, 20)
      if (t) this.ghost(a, l.c)
      if (hop && !this.calm) { this.move(a, dx, -hop, 62); this.after(58, () => this.move(a, dx, 0, 40, ease.in)) } else this.move(a, dx, 0, 76)
      this.after(i ? 24 : 10, () => a.pose(S, 54)); a.push(1.4, 0.3)
      this.after(hop ? 96 : 74, () => {
        const [x, y] = this.face(me), L = l
        if (b.kind !== 'miss') {
          if (c.blow === 'blade') this.fx.slash(x - U * 0.1, y, U * (t ? 1.3 : 0.8), (i % 2 ? 2.2 : 0.9), L, 210, 0.42)
          else if (c.blow === 'claw') this.fx.put({ k: G.CLAW, x: x - 4, y, s0: U * 0.5, s1: U * (t ? 0.9 : 0.62), rot: i % 2 ? 2.3 : 0.8, c: L.hot, c1: L.c, life: 280 })
          else if (c.blow === 'bite' || c.blow === 'peck') for (const s of [1, -1]) this.fx.put({ k: G.FANGS, x: x - 4, y: y - s * U * 0.16, vy: s * U * 1.1, drag: 9, s0: U * 0.36, s1: U * (t ? 0.5 : 0.36), rot: s > 0 ? 0 : Math.PI, c: WHITE, c1: L.c, life: 230, add: 0.7 })
          else if (c.blow === 'burst') this.fx.burst(x, y, L, U * 0.5, 14, 0, 0.4)
          if (heavy) this.slam(me.x + me.dx * 0.5 - U * 0.1, L)
        }
        land(b, hard)
      })
    }))
    stand((list.length - 1) * gap + 210)
  }
  /** a trick it plays on itself: mending, a shield, a temper */
  self(ability: string) { const a = this.foe, t = this.m && trick(this.m, ability); if (!a || !t) return; const l = LOOKS[t.a.heal ? 'life' : t.look], [x, y] = this.middle(a), U = this.unit; a.pose(a.rows === 2 ? H.wind : F.wind, 90); this.after(420, () => a.pose(F.guard, 160), a); this.fx.ring(x, y, U * 1.5, l.c, 520); for (let i = 0; i < 3; i++) this.after(i * 110, () => this.fx.spray(x, this.feet(a), 9, { l, dir: -Math.PI / 2, spread: 0.6, v: 300, g: -60, life: 800, s: 14 })); this.fx.lamp(x, y, U * 2, l.c, 0.8, 500); if (t.a.enrage) { this.shake(0.6); a.skin.flash = 0.7; a.skin.flashC = [1, 0.3, 0.2] } }
  private hurt(b: Blow, l: Look, hard: number, sort?: LookId) {
    const a = this.hero, U = this.unit, [x, y] = this.face(a), [hx, hy] = this.head(a)
    b.show([hx + rnd(-0.14, 0.14) * U, hy - U * 0.14])
    if (b.kind === 'miss') { if (!this.winding.me) { this.move(a, U * 0.26, -U * 0.05, 80); a.push(1.1); this.after(150, () => { if (!this.winding.me) this.move(a, 0, 0, 200) }, a) } this.fx.dust(a.x, this.ground, 3, 12, this.floor); return }
    if (b.kind === 'block') { this.guardFx(a, LOOKS.steel); return }
    this.fx.burst(x, y, l, U * (0.3 + hard * 0.3), 7 + hard * 18, 0, hard); a.skin.flash = 0.36 + hard * 0.2; a.skin.flashC = sort === 'frost' ? [0.7, 0.9, 1] : sort === 'venom' ? [0.7, 1, 0.4] : [1, 0.42, 0.36]; a.push(1.5 + hard * 2, 0.6 + hard); a.wob = 0.4 + hard
    if (!this.winding.me) { a.pose(H.hurt, 34); this.move(a, U * (0.06 + hard * 0.2), 0, 60); this.after(190 + hard * 130, () => { if (a.to === H.hurt) this.rest() }, a) }
    this.shake(0.12 + hard * 0.6); if (hard > 0.5) { this.stop(60); this.punch(0.8, 0.3); this.slamDust(a) }
  }
  private slamDust(a: Actor) { this.fx.dust(a.x + a.dx, this.ground, 7, this.unit * 0.3, this.floor) }

  // ---------------------------------------------------------------- losing your temper, and not being noticed
  private dark = false; private vanished = false
  /** the next blow is one that nobody saw coming */
  unseen() { this.dark = true }
  /** gone from where they were standing, and there beside the foe instead, before the smoke has finished rising */
  private vanish(foe: Actor): number {
    const a = this.hero, U = this.unit, l = LOOKS.dark, near = this.hold.way === 'swing' || this.hold.way === 'stab', puff = () => { const [x, y] = this.middle(a); for (let i = 0; i < Math.max(4, 11 * this.fx.much); i++) this.fx.put({ k: G.SMOKE, x: x + rnd(-0.24, 0.24) * U, y: y + rnd(-0.4, 0.5) * U, vx: rnd(-50, 50), vy: rnd(-60, -8), s0: U * 0.2, s1: U * rnd(0.4, 0.66), c: [0.62, 0.62, 0.86], c1: [0.2, 0.18, 0.36], a: 0.85, add: 0.16, life: rnd(420, 820), rot: rnd(0, 6) }); this.fx.ring(x, y, U * 0.9, l.c, 260) }
    this.dimTo = 0.62; this.after(430, () => { this.dimTo = 0 }); this.vanished = true; puff(); const was = a.skin.alpha; this.tween(70, (p) => { a.skin.alpha = was * (1 - p) })
    this.after(120, () => { if (near) { a.dx = foe.x + foe.dx + this.girth(foe) * 0.3 + U * (0.5 + this.hold.len * 0.42) - a.x; a.moved++ } puff(); this.tween(50, (p) => { a.skin.alpha = p }, ease.out, () => { this.vanished = false; a.skin.alpha = 1 }); const [x, y] = this.middle(a), far = Math.abs(x - a.x); if (far > U * 0.3) for (const k of [-0.16, 0.04, 0.2]) this.fx.put({ k: G.SPARK, x: (x + a.x) / 2, y: y + k * U, s0: U * 0.05, s1: U * 0.01, wide: (far / U) * 24, c: [0.8, 0.84, 1], c1: l.c, a: 0.8, life: 300 }) })
    this.after(200, () => this.stop(50)); return 150
  }
  /** everything goes red, and the floor notices */
  fury() {
    const a = this.hero, U = this.unit, [x, y] = this.middle(a), l = LOOKS.ember, r = LOOKS.blood
    this.dimTo = 0.55; this.after(520, () => { this.dimTo = 0 }); if (!this.winding.me) { a.pose(H.win, 60); this.after(420, () => { if (a.to === H.win) this.rest() }, a) }
    a.push(-0.6, -1.6); this.after(110, () => a.push(0.4, 1.8)); a.skin.flash = 0.9; a.skin.flashC = [1, 0.3, 0.16]; this.ghost(a, [1, 0.3, 0.2])
    this.fx.burst(x, y, l, U * 0.8, 26, -Math.PI / 2, 1); this.fx.ring(x, y, U * 2.4, r.c, 420); this.after(90, () => this.fx.ring(x, y, U * 1.7, l.c, 380)); this.fx.lamp(x, y, U * 4, [1, 0.3, 0.16], 1, 700)
    this.fx.put({ k: G.CIRCLE, x: a.x + a.dx, y: this.ground + 2, s0: U * 0.1, s1: U * 0.44, wide: 3, c: l.c, c1: r.deep, life: 700, back: true })
    for (let i = 0; i < 20 * this.fx.much; i++) this.fx.put({ k: pick([G.FLAME, G.FLAME, G.SPARK]), x: a.x + a.dx + rnd(-0.34, 0.34) * U, y: this.ground - rnd(0, 0.2) * U, vx: rnd(-40, 40), vy: rnd(-420, -140), g: 40, drag: 1.2, s0: rnd(14, 34), s1: 3, c: [1, 0.7, 0.3], c1: [1, 0.12, 0.05], life: rnd(360, 760), back: i % 2 === 0 })
    this.slamDust(a); this.shake(0.8); this.stop(70); this.punch(1, -0.2)
  }
  /** and then it goes out again, like a kettle taken off */
  cool() { const [x, y] = this.head(this.hero); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) this.fx.put({ k: G.SMOKE, x: x + s * 10, y: y + 8, vx: s * rnd(60, 130), vy: rnd(-50, -14), drag: 2, s0: 7, s1: rnd(24, 40), c: [0.94, 0.95, 1], a: 0.5, add: 0.3, life: rnd(420, 760), rot: rnd(0, 6) }) }
  /** one clean line, and it is over */
  tidy() { const a = this.foe; if (!a) return; const [x, y] = this.middle(a), U = this.unit, l = LOOKS.steel; this.after(this.dark ? 220 : 70, () => { this.fx.put({ k: G.SPARK, x, y, s0: U * 0.05, s1: U * 0.02, wide: 60, rot: -0.5, c: l.hot, c1: [0.7, 0.75, 1], life: 300 }); this.fx.flare(x, y, U * 0.9, l.hot, 240); this.stop(90) }) }
  /** a blow that ought to have been the last one */
  spared() { const a = this.hero, [x, y] = this.middle(a), U = this.unit; this.fx.ring(x, y, U * 2, LOOKS.star.c, 620); this.fx.burst(x, y, LOOKS.blood, U * 0.7, 22, -Math.PI / 2, 1); a.skin.flash = 1; a.skin.flashC = [1, 0.9, 0.7]; this.shake(0.7); this.stop(160, 0.02); this.punch(1.2, -0.3) }

  // ---------------------------------------------------------------- the rest of it
  tick(b: Blow) { const a = b.on === 'foe' ? this.foe : this.hero; if (!a) { b.show([this.w * (b.on === 'foe' ? 0.28 : 0.72), this.ground - this.unit]); return } const [x, y] = this.head(a); b.show([x + rnd(-0.34, 0.34) * this.unit, y + this.unit * rnd(0.1, 0.34)]); a.skin.flash = Math.max(a.skin.flash, 0.22); a.skin.flashC = a.skin.tint; const s = this.sick[b.on].status, l = s.burn ? LOOKS.ember : s.poison ? LOOKS.venom : s.bleed ? LOOKS.blood : LOOKS.steel, [mx, my] = this.middle(a); this.fx.spray(mx, my, 6, { l, v: 150, s: 11 }) }
  heal(b: Blow) { const a = b.on === 'foe' ? this.foe : this.hero; if (!a) { b.show([this.w * (b.on === 'foe' ? 0.28 : 0.72), this.ground - this.unit]); return } const [x] = this.middle(a), [hx, hy] = this.head(a); b.show([hx, hy - this.unit * 0.1]); const U = this.unit; this.fx.ring(x, this.ground, U * 1.1, [0.6, 1, 0.5], 480, 0.28, true); for (let i = 0; i < 9 * this.fx.much; i++) this.fx.put({ k: pick([G.GLOW, G.LEAF, G.HEART, G.FLARE]), x: x + rnd(-0.34, 0.34) * U, y: this.ground - rnd(0, U * 0.6), vy: rnd(-130, -60), s0: rnd(10, 18), s1: 4, c: [0.66, 1, 0.5], c1: [0.2, 0.8, 0.5], life: rnd(480, 900), age: -i * 24 }); a.skin.flash = 0.3; a.skin.flashC = [0.7, 1, 0.6] }
  ally(b: Blow) {
    const P = this.pal, foe = this.foe; if (!P || !foe) { b.show([this.w * 0.3, this.ground - this.unit]); return }
    const x0 = P.x, y0 = P.y, [tx, ty] = this.face(foe), U = this.unit; P.to = 1
    this.tween(170, (p) => { P.x = x0 + (tx + U * 0.3 - x0) * p; P.y = y0 + (ty - U * 0.1 - y0) * p - Math.sin(p * Math.PI) * U * 0.3; this.fx.put({ k: G.GLOW, x: P.x, y: P.y, s0: U * 0.2, s1: 3, c: [0.5, 0.85, 1], c1: [0.3, 0.4, 1], life: 240 }) }, ease.in, () => { const [hx, hy] = this.head(foe); b.show([hx - U * 0.14, hy]); this.fx.burst(tx, ty, LOOKS.tide, U * 0.34, 9, Math.PI, 0.2); foe.skin.flash = 0.5; foe.skin.flashC = [0.7, 0.92, 1]; foe.push(-1.2, 0.4); this.shake(0.1); this.after(60, () => { P.to = 0 }) })
  }
  /** a move that strikes nobody: a guard raised, a wound closed, a trick played */
  flair(move: string) { const a = this.hero, l = LOOKS[moveLook(move)], U = this.unit, [x, y] = this.middle(a); this.flourish('move', move); a.pose(H.win, 90); this.after(430, () => { if (a.to === H.win) this.rest() }, a); this.fx.ring(x, y, U * 1.7, l.c, 560); this.fx.put({ k: G.PANE, x, y, s0: U * 0.6, s1: U * 1.3, c: l.c, c1: l.deep, life: 520 })
    if (this.foe && !/hold|nottoday|warm|honey|breath/.test(move)) { const [fx, fy] = this.middle(this.foe); this.after(150, () => { this.fx.burst(fx, fy, l, U * 0.5, 16, 0, 0.5); this.foe?.push(-1, 0.5); if (/girls|sand/.test(move)) for (let i = 0; i < 18; i++) this.fx.put({ k: /girls/.test(move) ? G.DROP : G.SMOKE, x: x + rnd(-20, 20), y: y + rnd(-20, 20), vx: ((fx - x) * 1000) / 320 + rnd(-60, 60), vy: rnd(-60, 60), s0: rnd(8, 14), c: l.c, c1: l.deep, life: 340 }) }) } }
  again() { const a = this.foe; if (!a) return; const [x, y] = this.middle(a); this.fx.burst(x, y, LOOKS.void, this.unit * 0.9, 30, -Math.PI / 2, 1); a.pose(F.wind, 100); a.skin.flash = 0.8; a.skin.flashC = [0.8, 0.6, 1]; this.shake(0.6); this.after(500, () => a.pose(F.guard, 200), a) }

  // ---------------------------------------------------------------- drawing it
  draw() {
    const p = this.p, sh = this.shakeN ** 2, q = this.t / 31, U = this.unit
    p.begin()
    p.cam.z = Math.max(0.94, Math.min(1.3, this.zoom)); p.cam.x = this.w / 2 + this.panX * U * 0.34 + Math.sin(q * 1.9) * sh * 11; p.cam.y = this.h / 2 + (this.ground - U * 0.5 - this.h / 2) * (1 - 1 / p.cam.z) + Math.cos(q * 2.3) * sh * 9
    this.scenery()
    this.fx.draw(p, true)
    for (const a of [...this.corpses, this.foe, this.hero]) if (a) this.shadow(a)
    const lights = this.fx.lights()
    for (const g of this.ghosts.slice()) { const o = (this.t - g.t) / 190; if (o >= 1) { this.ghosts.splice(this.ghosts.indexOf(g), 1); continue } const a = g.a, x = a.dx, y = a.dy; a.dx = g.x; a.dy = g.dy; const r = a.rect(g.pose); if (a.tex.ok) p.figure(a.tex, r, r, this.bend(a), { mix: 0, alpha: 0.34 * (1 - o), flash: 0.75, flashC: g.c, burn: 0, burnC: WHITE, tint: WHITE, tintA: 0 }, []); a.dx = x; a.dy = y }
    for (const a of this.corpses) this.figure(a, lights)
    if (this.foe) { this.figure(this.foe, lights); this.dome(this.foe, this.sick.foe.shield, [0.62, 0.86, 1]) }
    this.arm(); this.figure(this.hero, lights); this.dome(this.hero, this.sick.me.shield, [1, 0.86, 0.5])
    if (this.pal?.tex.ok) { const P = this.pal, s = U * 0.5; p.shape(G.GLOW, P.x, P.y, s * 1.5, s * 1.5, 0, [0.4, 0.75, 1], 0.34, 1); p.turned(P.tex, [0, 0, 1, 1], P.x, P.y, s * (P.tex.w ? 1 : 1), s, Math.sin(this.t / 700) * 0.07, WHITE, 1, 0) }
    for (const s of this.spoils) if (s.t.ok) { p.shape(G.GLOW, s.x, s.y, s.s * 1.7, s.s * 1.7, 0, [1, 0.85, 0.5], 0.3 * s.a, 1); p.turned(s.t, s.rect, s.x, s.y, s.s, s.s, s.rot, WHITE, s.a, 0) }
    this.fly()
    this.fx.draw(p, false)
    p.flush()
  }
  private scenery() {
    const p = this.p, k = (t: Tex | null, a: number) => {
      if (!t?.ok || a <= 0) return
      const H0 = this.ground + 70, s = Math.max((this.w * 1.1) / t.w, (H0 * 1.06) / t.h), W = t.w * s, Hh = t.h * s, ox = (this.w - W) / 2 - (p.cam.x - this.w / 2) * 0.35 + Math.sin(this.t / 5200) * 5, oy = (H0 - Hh) * 0.72 - (p.cam.y - this.h / 2) * 0.2, z = 1 + (p.cam.z - 1) * 0.5, d = this.dim * 0.72
      p.figure(t, [0, 0, 1, 1], [0, 0, 1, 1], (u, v) => [(ox + u * W - this.w / 2) * z + this.w / 2, (oy + v * Hh - this.ground) * z + this.ground], { mix: 0, alpha: a, flash: d, flashC: [0.03, 0.02, 0.08], burn: 0, burnC: WHITE, tint: WHITE, tintA: 0 }, [], true)
    }
    if (this.bgMix < 1) k(this.bgWas, 1)
    k(this.bg, this.bgMix)
    const c = p.cam, x0 = c.x - this.w, x1 = c.x + this.w, dark: RGB = [0.04, 0.035, 0.07], r = G.cell(G.PLAIN)
    // the floor they stand on comes up out of the dark, and the rest of the page sits on it
    const shade = (y0: number, y1: number, a0: number, a1: number) => p.quad(p.shapes, r, [x0, y0, x0, y1, x1, y0, x1, y1], dark, a0, 0, a1)
    shade(-40, this.top + 90, 0.78, 0); shade(this.ground - this.unit * 0.2, this.ground + 50, 0, 0.9); shade(this.ground + 50, this.h + 90, 0.96, 1)
  }
  private shadow(a: Actor) { const lift = Math.min(1, (-a.dy + a.hover) / (this.unit * 1.2)), w = this.girth(a) * (1.25 - lift * 0.5); this.p.shape(G.GLOW, a.x + a.dx, this.ground + 2, w * 1.9, w * 0.4, 0, [0, 0, 0], 0.9 * (1 - lift * 0.6) * a.skin.alpha * (1 - Math.min(1, a.skin.burn)), 0) }
  private figure(a: Actor, lights: G.Light[]) { if (!a.tex.ok) { return } a.skin.mix = ease.both(a.mix); this.p.figure(a.tex, a.rect(a.from), a.rect(a.to), this.bend(a), a.skin, lights) }
  private dome(a: Actor, n: number, c: RGB) { if (n <= 0) return; const [x, y] = this.middle(a), s = Math.max(this.height(a), this.girth(a)) * 1.24; this.p.shape(G.PANE, x, y, s * (1 + Math.sin(this.t / 300) * 0.01), s, 0, c, 0.3 + 0.35 * Math.min(1, n) + 0.06 * Math.sin(this.t / 210), 1) }
  /** the weapon really being used, in the hand that is using it, and the light it leaves behind */
  private arm() {
    const a = this.hero, W = this.armed.art, hold = this.hold; if (!W || !this.weapon?.ok || !a.tex.ok || !hold.len) return
    const [x, y] = this.held(), p = this.p, l = LOOKS[this.armed.edge], upright = this.armed.kind === 'claws', long = this.unit * hold.len
    if (this.trailOn > 0) {
      const last = this.lastHand ?? [x, y, a.ang], n = Math.max(1, Math.ceil(Math.abs(a.ang - last[2]) / 9))
      for (let i = 1; i <= n; i++) { const k = i / n, hx = last[0] + (x - last[0]) * k, hy = last[1] + (y - last[1]) * k, r = (last[2] + (a.ang - last[2]) * k) * RAD, d = long * (1 - hold.grip) * 0.98; this.trail.push({ t: this.t - (1 - k) * 12, x0: hx + Math.cos(r) * d, y0: hy - Math.sin(r) * d, x1: hx + Math.cos(r) * d * 0.34, y1: hy - Math.sin(r) * d * 0.3 }) }
      this.lastHand = [x, y, a.ang]
    }
    const life = 130; this.trail = this.trail.filter((q) => this.t - q.t < life).slice(-60)
    for (let i = 1; i < this.trail.length; i++) {
      // bright along the edge, and thinning out towards the hand
      const A = this.trail[i - 1], B = this.trail[i], f = Math.max(0, 1 - (this.t - B.t) / life), c = mixc(l.c, l.hot, f), a0 = f ** 1.5 * 0.85, k = 0.2, r = G.cell(G.PLAIN)
      const at = (q: Trail, z: number) => [q.x0 + (q.x1 - q.x0) * z, q.y0 + (q.y1 - q.y0) * z] as const, [ax, ay] = at(A, k), [bx, by] = at(B, k)
      p.quad(p.shapes, r, [A.x0, A.y0, ax, ay, B.x0, B.y0, bx, by], c, a0, 1, a0 * 0.24); p.quad(p.shapes, r, [ax, ay, A.x1, A.y1, bx, by, B.x1, B.y1], c, a0 * 0.24, 1, 0)
    }
    if (a.bare) return
    // the pictures of weapons all point up and to the right; turned over, they point up and to the left
    const size = upright ? long * 1.1 : long * 0.84, r = upright ? (90 - a.ang) * RAD : (135 - a.ang) * RAD, g = upright ? [0.5, 0.78] : [1 - (0.04 + hold.grip * 0.92), 1 - (0.04 + hold.grip * 0.92)], R = W.rect
    p.turned(this.weapon, upright ? R : [R[0] + R[2], R[1], -R[2], R[3]], x, y, size, size, r, WHITE, a.skin.alpha, 0, g[0], g[1])
    if (this.armed.edge !== 'steel') { const [tx, ty] = this.tip(); if (Math.random() < 0.16 * this.fx.much) this.fx.put({ k: pick(l.bits), x: x + (tx - x) * rnd(0.4, 1), y: y + (ty - y) * rnd(0.4, 1), vx: rnd(-14, 14), vy: rnd(-40, -8), s0: rnd(4, 9), s1: 1, c: l.c, c1: l.deep, life: 460, rot: rnd(0, 6), a: 0.8 }) }
  }
  /** pictures in use, so the rest can be let go */
  keep(): Tex[] { return [this.hero?.tex, this.foe?.tex, this.weapon, this.bg, this.bgWas, this.pal?.tex, ...this.corpses.map((c) => c.tex), ...this.spoils.map((s) => s.t)].filter((x): x is Tex => !!x) }
  /** everybody off, when the page is left */
  clear() { this.tweens = []; this.dark = this.vanished = false; if (this.hero) this.hero.skin.alpha = 1; this.shots = []; this.ghosts = []; this.trail = []; this.spoils = []; this.fx.list = []; this.fx.lamps = []; this.corpses = []; this.foe = null; this.pal = null; this.gathering = null; this.winding = { me: 0, foe: 0 }; this.until = { me: 0, foe: 0 }; this.dim = this.dimTo = this.shakeN = 0; this.frozen = 0; this.slow = 1; if (this.hero) { this.hero.dx = this.hero.dy = 0; this.hero.bare = false; this.hero.pose(H.guard, 1); this.hero.ang = this.hero.angTo = this.hold.rest } }
  close() { this.p.close() }
}
const MOVES: Record<string, LookId> = { bash: 'honey', hold: 'honey', nottoday: 'honey', two: 'leaf', breath: 'leaf', everything: 'star', loose: 'storm', slow: 'frost', fallingstar: 'star', warm: 'honey', oil: 'ember', dawn: 'star', sand: 'sand', fingers: 'brass', notthere: 'dark', girls: 'honey', honey: 'honey', queen: 'honey' }
const moveLook = (id?: string): LookId => MOVES[id ?? ''] ?? 'star'
