/** The path a hero is on: its levels, what they are worth, and when each of its moves can be used again. What a move does to the fight is in combat.ts. */
import { GRAND_AT, MOVE, PATH, PATH_TOP, type Move, type PathId } from '../data/paths'
import type { Game, Ok } from './game'
import type { Mods } from './types'
import { xpFor } from './xp'

/** what a hero remembers about paths */
export interface PathState { id: PathId | null; xp: Partial<Record<PathId, number>>; /** when each move can be used again, by the game's own clock */ ready: Record<string, number> }
export const newPath = (): PathState => ({ id: null, xp: {}, ready: {} })

/** experience for each level: the first few come within the hour, and level 50 is a long way off */
const NEED = Array.from({ length: PATH_TOP + 1 }, (_, l) => { const x = 1 + Math.max(0, l - 1) * 1.6, lo = Math.floor(x); return Math.round(xpFor(lo) + (xpFor(lo + 1) - xpFor(lo)) * (x - lo)) })
export const pathNeed = (level: number) => NEED[Math.max(1, Math.min(PATH_TOP, level))]
const levelAt = (xp: number) => { let l = 1; while (l < PATH_TOP && xp >= NEED[l + 1]) l++; return l }
export const pathNow = (g: Game) => (g.s.path.id ? PATH[g.s.path.id] : null)
export const pathLevel = (g: Game, id = g.s.path.id) => (id ? levelAt(g.s.path.xp[id] ?? 0) : 0)
export function pathProgress(g: Game, id: PathId) {
  const xp = g.s.path.xp[id] ?? 0, level = levelAt(xp), from = NEED[level], to = level < PATH_TOP ? NEED[level + 1] : from
  return { level, into: xp - from, need: to - from, pct: to > from ? ((xp - from) / (to - from)) * 100 : 100 }
}
/** every path this hero has got to the top of */
export const pathsDone = (g: Game) => (Object.keys(g.s.path.xp) as PathId[]).filter((id) => pathLevel(g, id) >= PATH_TOP).length
export const pathBest = (g: Game) => Math.max(0, ...(Object.keys(g.s.path.xp) as PathId[]).map((id) => pathLevel(g, id)))

export function pathMods(g: Game, add: (m: Mods | undefined, k?: number) => void) {
  const p = pathNow(g)
  if (!p) return
  const l = pathLevel(g)
  add(p.each, l)
  for (const s of p.steps) if (l >= s.level) add(s.mods)
}
export const canWalk = (g: Game): Ok => (g.s.fight ? { ok: false, why: 'Finish the fight first' } : { ok: true })
export function walk(g: Game, id: PathId): Ok {
  const c = canWalk(g)
  if (!c.ok) return c
  if (g.s.path.id === id) return { ok: false, why: `You are already a ${PATH[id].name}` }
  if (!g.s.path.id) g.stat('paths')
  g.s.path.id = id
  g.s.path.xp[id] ??= 0
  g.s.hp = Math.min(g.s.hp, g.maxHp())
  g.dirty()
  g.s.hp = Math.min(g.s.hp, g.maxHp())
  g.check()
  g.touch()
  return { ok: true }
}
/** fighting teaches the path you are on, as much as it teaches the skill you are using */
export function pathXp(g: Game, n: number) {
  const s = g.s.path
  if (!s.id || n <= 0) return
  const was = pathLevel(g)
  if (was >= PATH_TOP) return
  s.xp[s.id] = Math.min(NEED[PATH_TOP], (s.xp[s.id] ?? 0) + n)
  const now = pathLevel(g)
  if (now === was) return
  g.dirty()
  if (now >= PATH_TOP) g.s.season.titles = [...new Set([...g.s.season.titles, PATH[s.id].title])]
  if (g.tally) g.tally.path = { id: s.id, from: g.tally.path?.from ?? was, to: now }
  g.emit({ type: 'path', id: s.id, level: now })
  if (now >= GRAND_AT && was < GRAND_AT) g.check()
}
export const movesKnown = (g: Game) => { const l = pathLevel(g); return pathNow(g)?.moves.filter((m) => l >= m.level) ?? [] }
/** milliseconds until a move can be used, or nothing */
export const moveWait = (g: Game, m: Move) => Math.max(0, (g.s.path.ready[m.id] ?? 0) - g.s.clock)
/** moves are a little stronger with every level */
export const movePower = (g: Game) => 1 + pathLevel(g) * 0.005
/** for a save from somewhere else: only real paths, and only possible numbers */
export function mendPath(x: unknown, clock: number): PathState {
  const r = (x && typeof x === 'object' ? x : {}) as Partial<PathState>, out = newPath()
  if (typeof r.id === 'string' && r.id in PATH) out.id = r.id
  for (const [k, v] of Object.entries(r.xp ?? {})) if (k in PATH && typeof v === 'number' && Number.isFinite(v)) out.xp[k as PathId] = Math.min(NEED[PATH_TOP], Math.max(0, v))
  for (const [k, v] of Object.entries(r.ready ?? {})) if (k in MOVE && typeof v === 'number' && v > clock) out.ready[k] = Math.min(v, clock + MOVE[k].every * 1000)
  if (out.id) out.xp[out.id] ??= 0
  return out
}
