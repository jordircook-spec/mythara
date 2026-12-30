/** What other people add to a hero: a clan and its hall, the week's giant, shared chests and the gift of a world event. Nothing in here talks to anybody; src/engine/online.ts does that. */
import { BOON, CHESTS, COUNTED, GIANTS, HALL, HALL_COST, perLoad, weekNo, type HallRoom } from '../data/clans'
import { ITEMS } from '../data/items'
import { mobHit, mobHp } from '../data/monsters'
import type { Game, Ok } from './game'
import type { Mods } from './types'

export const clanMods = (g: Game, add: (m: Mods | undefined, k?: number) => void) => {
  const s = g.s
  if (s.clan) for (const r of HALL) { const n = s.clan.hall[r.id]; if (n) add(r.mods, n) }
  if (s.boon > s.clock) add({ 'xp.all': BOON })
}

// ---------------------------------------------------------------- the giant
export const giantOf = (week: number) => GIANTS[((week % GIANTS.length) + GIANTS.length) % GIANTS.length]
export const giantNow = (g: Game) => giantOf(weekNo(g.today().getTime()))
/** as strong as whoever is fighting it */
export function giantFoe(g: Game) {
  const m = giantNow(g), L = Math.max(6, Math.round(g.combatLevel() * 0.98))
  return { id: m.id, scale: (mobHit(L) / mobHit(m.level)) * 0.8, level: L, hp: Math.round(mobHp(L) * (2.2 + Math.min(2.6, L / 20))) }
}

// ---------------------------------------------------------------- what is counted
/** running totals of everything that can help somebody else. Noughts are sent as well: they are what later work is measured from */
export const counters = (g: Game): Record<string, number> => Object.fromEntries(Object.entries(COUNTED).map(([k, stat]) => [k, Math.floor(g.s.stats[stat] ?? 0)]))

// ---------------------------------------------------------------- loads for the hall
/** what this hero could send to a room, most first */
export const loadsOf = (g: Game, r: HallRoom): { id: string; per: number; loads: number }[] => r.gold ? [{ id: 'gold', per: r.gold, loads: Math.floor(g.s.gold / r.gold) }]
  : g.s.order.filter((id) => r.takes(id) && !g.s.locked[id]).map((id) => ({ id, per: perLoad(id), loads: Math.floor(g.count(id) / perLoad(id)) })).sort((a, b) => b.loads - a.loads || ITEMS[a.id].value - ITEMS[b.id].value)
/** pays for loads that the clan has taken */
export function payLoads(g: Game, id: string, per: number, n: number) {
  if (id === 'gold') g.s.gold = Math.max(0, g.s.gold - per * n)
  else g.take(id, Math.min(g.count(id), per * n))
  g.stat('loads', n)
  g.touch()
}
export const hallTotal = (hall: Record<string, number>) => HALL.reduce((t, r) => t + (hall[r.id] ?? 0), 0)
export const roomCost = (level: number): number | undefined => HALL_COST[level]

// ---------------------------------------------------------------- shared chests
export interface SharedChest { id: string; tier: number; stat?: string; kind?: number; won?: boolean }
export const waiting = (g: Game, chests: SharedChest[]) => { const had = new Set(g.s.opened); return chests.filter((c) => !had.has(c.id)) }
export const chestGold = (g: Game, tier: number) => (200 + g.total() * 10) * Math.min(5, tier)
/** opens one, and remembers it so that it cannot be opened twice */
export function openShared(g: Game, c: SharedChest): Ok {
  if (g.s.opened.includes(c.id)) return { ok: false, why: 'You have had that one' }
  const [casket, n] = CHESTS[Math.max(1, Math.min(5, c.tier))]
  g.s.opened = [c.id, ...g.s.opened].slice(0, 400)
  g.gold(chestGold(g, c.tier))
  g.seasonXp(40 * c.tier)
  g.stat('shared')
  if (c.id.startsWith('w:')) { g.stat('wars'); if (c.won) g.stat('warswon') }
  g.putBack(casket, n)
  const r = g.open(casket, n)
  g.touch()
  return r
}
