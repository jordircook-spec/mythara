/** Sparks, smoke, flames, light: everything in a fight that is not somebody. */
import * as G from './gl'
import { hex, type Light, type Painter, type RGB } from './gl'

export interface Bit { k: number; x: number; y: number; vx: number; vy: number; g: number; drag: number; life: number; age: number; s0: number; s1: number; wide: number; rot: number; vr: number; c: RGB; c1: RGB; a: number; add: number; back: boolean; along: boolean; ease: number }
type Some = Partial<Bit> & { k: number; x: number; y: number }
const WHITE: RGB = [1, 1, 1]
export const mixc = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
export const rnd = (a: number, b: number) => a + Math.random() * (b - a)
export const pick = <T,>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]

/** what each sort of power looks like: its light, its heart, its depths, and what flies off it */
export interface Look { hot: RGB; c: RGB; deep: RGB; bits: readonly number[]; solid?: boolean }
const L = (hot: string, c: string, deep: string, bits: readonly number[], solid = false): Look => ({ hot: hex(hot), c: hex(c), deep: hex(deep), bits, solid })
export const LOOKS = {
  steel: L('#ffffff', '#ffe6b0', '#c88a40', [G.SPARK, G.SPARK, G.SHARD]), gale: L('#f4fffa', '#9ff0dc', '#3fa8a0', [G.WISP, G.LEAF, G.SPARK]), tide: L('#eafaff', '#6fc4ff', '#1f62e0', [G.DROP, G.BUBBLE, G.DROP]),
  stone: L('#fff0cc', '#d8a868', '#7a5228', [G.ROCK, G.ROCK, G.SHARD], true), ember: L('#fff6c8', '#ffa030', '#e03808', [G.FLAME, G.GLOW, G.SPARK]), frost: L('#ffffff', '#b4ecff', '#4c9cf0', [G.FLAKE, G.SHARD, G.SPARK]),
  void: L('#f4e0ff', '#b070ff', '#4a12a8', [G.WISP, G.GLOW, G.SHARD]), star: L('#ffffff', '#ffe9a0', '#a08cff', [G.FLARE, G.SPARK, G.FLARE]), venom: L('#f4ffb0', '#a4e038', '#3a8a18', [G.BUBBLE, G.DROP, G.SMOKE]),
  blood: L('#ffd0c8', '#ff4858', '#8a0a24', [G.DROP, G.SPARK]), leaf: L('#f0ffc0', '#8cd050', '#2f7a30', [G.LEAF, G.LEAF, G.GLOW]), storm: L('#ffffff', '#a8d4ff', '#5a60ff', [G.ZAP, G.SPARK]), dark: L('#d8c0ff', '#6a4a9a', '#1a0c30', [G.SMOKE, G.WISP]),
  bone: L('#ffffff', '#e8dcb8', '#9a8a68', [G.SHARD, G.SMOKE], true), slime: L('#eaffc0', '#8cc83c', '#4a7a1c', [G.DROP, G.BUBBLE], true), dust: L('#fff2dc', '#c8a884', '#7a6048', [G.SMOKE, G.SHARD], true), honey: L('#fff4c0', '#ffc030', '#c87a08', [G.DROP, G.GLOW]), sand: L('#fff4d0', '#ecc880', '#a88040', [G.SMOKE, G.GLOW], true), life: L('#ffffe0', '#a0f080', '#30a050', [G.LEAF, G.GLOW]), ink: L('#c8d0ff', '#505a90', '#101428', [G.DROP, G.NOTE], true), brass: L('#fffbe0', '#f0b848', '#8a5a18', [G.COG, G.SPARK], true), wool: L('#ffffff', '#ece4ec', '#a8a0b8', [G.FEATHER, G.SMOKE], true),
} satisfies Record<string, Look>
export type LookId = keyof typeof LOOKS

export class Fx {
  list: Bit[] = []
  lamps: (Light & { life: number; age: number })[] = []
  /** how much of everything there is to be: less on a phone that is struggling */
  much = 1
  put(p: Some): Bit {
    const s0 = p.s0 ?? 10, c = p.c ?? WHITE
    const b: Bit = { vx: 0, vy: 0, g: 0, drag: 0, life: 400, age: 0, s0, s1: p.s1 ?? s0, wide: 1, rot: 0, vr: 0, c, c1: p.c1 ?? c, a: 1, add: 1, back: false, along: false, ease: 1, ...p }
    if (this.list.length > 900) this.list.splice(0, 60)
    this.list.push(b)
    return b
  }
  lamp(x: number, y: number, r: number, c: RGB, a: number, life: number) { this.lamps.push({ x, y, r, c, a, life, age: 0 }); if (this.lamps.length > 4) this.lamps.shift() }
  /** the two brightest lights, for shading the figures with */
  lights(): Light[] { return this.lamps.map((l) => ({ ...l, a: l.a * (1 - l.age / l.life) ** 2 })).sort((a, b) => b.a - a.a).slice(0, 2) }
  step(ms: number) {
    const t = ms / 1000
    for (let i = this.list.length - 1; i >= 0; i--) {
      const b = this.list[i]; b.age += ms
      if (b.age >= b.life) { this.list[i] = this.list[this.list.length - 1]; this.list.pop(); continue }
      if (b.age < 0) continue
      const d = Math.exp(-b.drag * t); b.vx *= d; b.vy = b.vy * d + b.g * t; b.x += b.vx * t; b.y += b.vy * t; b.rot += b.vr * t
    }
    for (const l of this.lamps) l.age += ms
    this.lamps = this.lamps.filter((l) => l.age < l.life)
  }
  draw(p: Painter, back: boolean) {
    for (const b of this.list) {
      if (b.back !== back || b.age < 0) continue
      const t = b.age / b.life, e = 1 - (1 - t) ** (1 + b.ease), s = b.s0 + (b.s1 - b.s0) * e, a = b.a * (t < 0.12 ? 0.4 + t * 5 : 1) * (1 - t ** 2.2)
      p.shape(b.k, b.x, b.y, s * b.wide, s, b.along ? Math.atan2(b.vy, b.vx) : b.rot, mixc(b.c, b.c1, t), Math.min(1, a), b.add)
    }
  }
  // -------------------------------------------------------------- things that happen
  spray(x: number, y: number, n: number, o: { l: Look; dir?: number; spread?: number; v?: number; s?: number; g?: number; life?: number; k?: readonly number[]; drag?: number; back?: boolean; add?: number }) {
    n = Math.max(1, Math.round(n * this.much))
    for (let i = 0; i < n; i++) {
      const k = pick(o.k ?? o.l.bits), d = (o.dir ?? 0) + rnd(-1, 1) * (o.spread ?? Math.PI), v = (o.v ?? 240) * rnd(0.25, 1.15), s = (o.s ?? 13) * rnd(0.5, 1.3), streak = k === G.SPARK, solid = o.l.solid || k === G.LEAF || k === G.DROP || k === G.ROCK
      this.put({ k, x, y, vx: Math.cos(d) * v, vy: Math.sin(d) * v, g: o.g ?? (streak ? 260 : 380), drag: o.drag ?? 2.6, life: (o.life ?? 480) * rnd(0.6, 1.3), s0: s, s1: s * (k === G.SMOKE ? 2.4 : 0.3), wide: streak ? rnd(1.6, 3.2) : 1, along: streak, rot: rnd(0, 6.3), vr: rnd(-7, 7), c: i % 3 ? o.l.c : o.l.hot, c1: o.l.deep, a: k === G.SMOKE ? 0.5 : 1, add: o.add ?? (solid ? 0.1 : 1), back: o.back })
    }
  }
  flare(x: number, y: number, s: number, c: RGB, life = 190) { this.put({ k: G.FLARE, x, y, s0: s * 0.5, s1: s * 1.25, c, c1: c, life, rot: rnd(-0.5, 0.5), vr: 1 }); this.put({ k: G.GLOW, x, y, s0: s * 1.1, s1: s * 1.7, c, life: life * 1.3, a: 0.7 }) }
  ring(x: number, y: number, s: number, c: RGB, life = 340, flat = 1, back = false) { this.put({ k: G.RING, x, y, s0: s * 0.16 * flat, s1: s * flat, wide: 1 / flat, c, c1: c, life, ease: 2.4, a: 0.9, back }) }
  dust(x: number, y: number, n: number, w: number, c: RGB = [0.75, 0.68, 0.6]) { for (let i = 0; i < Math.max(1, Math.round(n * this.much)); i++) { const s = rnd(14, 30); this.put({ k: G.SMOKE, x: x + rnd(-w, w), y: y + rnd(-4, 4), vx: rnd(-70, 70), vy: rnd(-46, -8), drag: 2.4, life: rnd(380, 760), s0: s * 0.6, s1: s * 2, rot: rnd(0, 6), vr: rnd(-1, 1), c, a: 0.3, add: 0.1, back: i % 2 === 0 }) } }
  slash(x: number, y: number, s: number, rot: number, l: Look, life = 210, thick = 0.5) {
    this.put({ k: G.SLASH, x, y, s0: s * thick * 0.8, s1: s * thick * 1.15, wide: 1 / thick, rot, c: l.hot, c1: l.c, life, ease: 2 })
    this.put({ k: G.SLASH, x, y, s0: s * thick * 1.3, s1: s * thick * 1.7, wide: 1 / thick, rot, c: l.c, c1: l.deep, life: life * 1.4, ease: 2, a: 0.5 })
  }
  zap(x0: number, y0: number, x1: number, y1: number, c: RGB, s = 26, life = 170) {
    const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(d / (s * 2.6))), a = Math.atan2(y1 - y0, x1 - x0)
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; this.put({ k: G.ZAP, x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, s0: s * rnd(0.8, 1.5), s1: s * rnd(0.5, 1), wide: ((d / n) * 1.12) / s, rot: a + (Math.random() < 0.5 ? Math.PI : 0), c: [1, 1, 1], c1: c, life: life * rnd(0.7, 1.3) }) }
  }
  /** power drawn in from all round to one place */
  gather(x: number, y: number, r: number, l: Look, n = 3) { for (let i = 0; i < n * this.much; i++) { const a = rnd(0, 6.3), d = r * rnd(0.6, 1.2), t = rnd(240, 420); this.put({ k: pick([G.GLOW, G.SPARK]), x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: (-Math.cos(a) * d * 1000) / t, vy: (-Math.sin(a) * d * 1000) / t, life: t, s0: rnd(5, 11), s1: 3, wide: 1.8, along: true, c: l.c, c1: l.hot }) } }
  /** a blow of some power landing */
  burst(x: number, y: number, l: Look, s: number, n: number, dir: number, hard: number) {
    this.flare(x, y, s * (0.8 + hard * 0.3), l.hot, 150 + hard * 70)
    this.put({ k: G.GLOW, x, y, s0: s * 0.6, s1: s * (1.5 + hard * 0.7), c: l.c, c1: l.deep, life: 240 + hard * 100, a: 0.6 })
    if (hard > 0.3) this.ring(x, y, s * (1.5 + hard), l.c, 300 + hard * 160)
    this.spray(x, y, n * 0.6, { l, dir, spread: 0.95, v: 300 + hard * 220, s: s * 0.14 }); this.spray(x, y, n * 0.5, { l, v: 190 + hard * 130, s: s * 0.15 })
    this.lamp(x, y, s * 3.2, l.c, 0.5 + hard * 0.3, 240 + hard * 160)
  }
}
/** the air of a place: what drifts about in it */
export type Air = 'motes' | 'leaves' | 'snow' | 'embers' | 'ash' | 'rain' | 'bubbles' | 'spores' | 'stars' | 'sand' | 'mist' | 'paper' | 'void' | 'petals'
export function air(fx: Fx, kind: Air, w: number, h: number) {
  const x = rnd(-20, w + 20), back = Math.random() < 0.6
  const some = (k: number, o: Partial<Bit>) => fx.put({ k, x, y: rnd(0, h), back, life: rnd(3800, 7000), ease: 0, ...o })
  switch (kind) {
    case 'motes': some(G.GLOW, { vx: rnd(-8, 8), vy: rnd(-10, 2), s0: rnd(4, 9), c: [1, 0.92, 0.7], a: 0.5 }); break
    case 'leaves': some(G.LEAF, { y: -10, vx: rnd(-34, -8), vy: rnd(24, 46), vr: rnd(-2.4, 2.4), s0: rnd(8, 14), c: pick([[0.6, 0.72, 0.3], [0.85, 0.6, 0.25], [0.45, 0.65, 0.3]] as RGB[]), a: 0.8, add: 0 }); break
    case 'petals': some(G.LEAF, { y: -10, vx: rnd(-30, -6), vy: rnd(18, 36), vr: rnd(-2, 2), s0: rnd(6, 10), c: [1, 0.75, 0.85], a: 0.8, add: 0 }); break
    case 'snow': some(Math.random() < 0.3 ? G.FLAKE : G.DISC, { y: -10, vx: rnd(-30, 4), vy: rnd(30, 64), vr: rnd(-1, 1), s0: back ? rnd(3, 5) : rnd(5, 11), a: 0.75, add: 0.3, life: 8000 }); break
    case 'embers': some(G.GLOW, { y: h + 6, vx: rnd(-16, 16), vy: rnd(-90, -36), s0: rnd(4, 9), s1: 2, c: [1, 0.72, 0.3], c1: [1, 0.24, 0.05] }); break
    case 'ash': some(G.DISC, { y: -8, vx: rnd(-20, 10), vy: rnd(12, 30), s0: rnd(3, 6), c: [0.6, 0.56, 0.58], a: 0.5, add: 0.1, life: 9000 }); break
    case 'rain': for (let i = 0; i < 3; i++) fx.put({ k: G.SPARK, x: rnd(0, w * 1.2), y: -20, vx: -120, vy: 760, along: true, s0: rnd(5, 9), wide: 4.5, c: [0.65, 0.78, 0.95], a: 0.34, life: 700, back, ease: 0 }); break
    case 'bubbles': some(G.BUBBLE, { y: h + 10, vx: rnd(-8, 8), vy: rnd(-56, -24), s0: rnd(5, 13), c: [0.7, 0.92, 1], a: 0.6 }); break
    case 'spores': some(G.GLOW, { vx: rnd(-10, 10), vy: rnd(-18, -3), s0: rnd(5, 12), c: pick([[0.6, 1, 0.7], [0.9, 0.7, 1]] as RGB[]), a: 0.5 }); break
    case 'stars': some(G.FLARE, { vx: 0, vy: rnd(-4, 1), s0: rnd(6, 15), c: [0.9, 0.92, 1], c1: [0.7, 0.6, 1], a: 0.7, life: rnd(1400, 3000) }); break
    case 'sand': some(G.SPARK, { x: w + 20, vx: rnd(-260, -140), vy: rnd(-6, 14), along: true, s0: rnd(3, 6), wide: 3.4, c: [1, 0.86, 0.6], a: 0.42, life: 3600 }); break
    case 'mist': some(G.SMOKE, { y: h * rnd(0.66, 1), vx: rnd(-18, 18), vy: rnd(-3, 2), s0: rnd(70, 130), s1: rnd(130, 190), rot: rnd(0, 6), vr: rnd(-0.1, 0.1), c: [0.72, 0.76, 0.9], a: 0.13, add: 0.2 }); break
    case 'paper': some(G.PLAIN, { y: -10, vx: rnd(-20, 20), vy: rnd(18, 36), vr: rnd(-2.6, 2.6), s0: rnd(4, 7), wide: 1.5, c: [0.95, 0.9, 0.78], a: 0.55, add: 0 }); break
    case 'void': some(pick([G.WISP, G.GLOW, G.SHARD]), { y: h + 6, vx: rnd(-10, 10), vy: rnd(-44, -14), vr: rnd(-1.4, 1.4), s0: rnd(5, 13), c: [0.66, 0.45, 1], a: 0.5 })
  }
}
