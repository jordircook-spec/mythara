/** Setting lights into things, taking them out again, and making brighter ones. */
import { GLIM, glimId, GLIMS, holesOf, inWeapon, MELD, MELD_GOLD, type Pattern, PATTERN_POWER, PATTERNS, WORTH } from '../data/glims'
import { ITEMS } from '../data/items'
import type { Game } from './game'
import { type Ok, SLOTS } from './game'
import type { Mods } from './types'

const yes: Ok = { ok: true }
const no = (why: string): Ok => ({ ok: false, why })

/** what is set in a piece of equipment, a place at a time */
export const setIn = (g: Game, piece: string): (string | null)[] => { const s = g.s.glims.set[piece] ?? []; return Array.from({ length: holesOf(ITEMS[piece]) }, (_, i) => s[i] ?? null) }
/** every piece you own that can hold one: what you are wearing first */
export function pieces(g: Game): { worn: string[]; kept: string[] } {
  const worn = SLOTS.map((k) => g.s.equip[k]).filter((id): id is string => !!id && holesOf(ITEMS[id]) > 0)
  return { worn, kept: g.s.order.filter((id) => holesOf(ITEMS[id]) > 0 && !worn.includes(id)) }
}
export const owns = (g: Game, piece: string) => g.has(piece) || Object.values(g.s.equip).includes(piece)
/** what one of them gives in this piece */
export function glimMods(glim: string, piece: string): Mods {
  const x = ITEMS[glim].glim!, k = GLIM[x.kind], out: Mods = {}, from = inWeapon(ITEMS[piece]) ? k.blade : k.ward
  for (const m in from) out[m] = from[m] * WORTH[x.rank - 1]
  return out
}
/** the patterns made by what is set in a piece, and how strong each is */
export function patternsIn(set: (string | null)[]): { p: Pattern; rank: number }[] {
  const at = new Map<string, number>()
  for (const id of set) if (id) { const x = ITEMS[id].glim!; at.set(x.kind, x.rank) }
  return PATTERNS.filter((p) => p.of.every((k) => at.has(k))).map((p) => ({ p, rank: Math.min(...p.of.map((k) => at.get(k)!)) }))
}
/** every pattern working on you, once each and at its strongest */
export function patternsOn(g: Game): { p: Pattern; rank: number }[] {
  const best = new Map<string, { p: Pattern; rank: number }>()
  for (const piece of pieces(g).worn) for (const x of patternsIn(setIn(g, piece))) if ((best.get(x.p.id)?.rank ?? 0) < x.rank) best.set(x.p.id, x)
  return [...best.values()]
}
export function glimsOn(g: Game, add: (m: Mods | undefined, k?: number) => void) {
  for (const k of SLOTS) { const piece = g.s.equip[k]; if (piece) for (const id of g.s.glims.set[piece] ?? []) if (id) add(glimMods(id, piece)) }
  for (const { p, rank } of patternsOn(g)) add(p.mods, PATTERN_POWER[rank - 1])
}

function found(g: Game, piece: string) {
  for (const { p } of patternsIn(setIn(g, piece))) if (!g.s.glims.met.includes(p.id)) { g.s.glims.met.push(p.id); g.stat('patterns'); g.toast(`You have found a pattern: ${p.name}`, 'gold', 'nav/glims') }
}
/** puts one in a place, giving back whatever was there */
export function setGlim(g: Game, piece: string, at: number, glim: string | null): Ok {
  const n = holesOf(ITEMS[piece])
  if (!owns(g, piece)) return no('You do not have that any more')
  if (at < 0 || at >= n) return no('There is nowhere to put it')
  const now = setIn(g, piece), was = now[at]
  if (glim === was) return yes
  if (glim) {
    const x = ITEMS[glim]?.glim
    if (!x) return no('That is not a glim')
    if (!g.has(glim)) return no('You have none of those left')
    if (now.some((id, i) => i !== at && id && ITEMS[id].glim!.kind === x.kind)) return no(`Two ${GLIM[x.kind].name} Glims in one thing only argue`)
    g.take(glim, 1)
  }
  if (was) g.putBack(was, 1)
  now[at] = glim
  if (now.some(Boolean)) g.s.glims.set[piece] = now; else delete g.s.glims.set[piece]
  if (glim) { g.stat('glimsSet'); found(g, piece) }
  g.dirty(); g.s.hp = Math.min(g.s.hp, g.maxHp()); g.check()
  return yes
}
/** takes everything out of a piece */
export function emptyOut(g: Game, piece: string): Ok {
  const set = g.s.glims.set[piece]
  if (!set) return no('There is nothing in it')
  for (const id of set) if (id) g.putBack(id, 1)
  delete g.s.glims.set[piece]
  g.dirty(); g.s.hp = Math.min(g.s.hp, g.maxHp())
  return yes
}
/** carries them over from one piece to another, as many as will go */
export function carry(g: Game, from: string, to: string): Ok {
  const l = (g.s.glims.set[from] ?? []).filter((x): x is string => !!x)
  if (!l.length) return no('There is nothing in it')
  if (!owns(g, to)) return no('You do not have that any more')
  emptyOut(g, from); emptyOut(g, to)
  l.sort((a, b) => ITEMS[b].glim!.rank - ITEMS[a].glim!.rank).slice(0, holesOf(ITEMS[to])).forEach((id, i) => setGlim(g, to, i, id))
  return yes
}
/** fills every empty place in what you are wearing with the brightest that will go there */
export function fillAll(g: Game): number {
  let n = 0
  for (const piece of pieces(g).worn) setIn(g, piece).forEach((was, i) => {
    if (was) return
    const in_ = setIn(g, piece).filter(Boolean).map((id) => ITEMS[id!].glim!.kind)
    const best = GLIMS.filter((k) => !in_.includes(k.id)).flatMap((k) => [5, 4, 3, 2, 1].filter((r) => g.has(glimId(k.id, r))).slice(0, 1).map((r) => ({ id: glimId(k.id, r), r, used: pieces(g).worn.reduce((t, w) => t + setIn(g, w).filter((x) => x && ITEMS[x].glim!.kind === k.id).length, 0) }))).sort((a, b) => b.r - a.r || a.used - b.used)[0]
    if (best && setGlim(g, piece, i, best.id).ok) n++
  })
  return n
}

/** three of one make one of the next */
export function meld(g: Game, glim: string, times = 1): Ok {
  const x = ITEMS[glim]?.glim
  if (!x) return no('That is not a glim')
  if (x.rank >= WORTH.length) return no('It is as bright as it will go')
  if (!g.has(glim, MELD)) return no(`It takes ${MELD} of them`)
  const cost = MELD_GOLD[x.rank - 1], n = Math.min(times, Math.floor(g.count(glim) / MELD), Math.floor(g.s.gold / cost))
  if (n < 1) return no('Not enough gold')
  g.take(glim, n * MELD); g.gold(-cost * n)
  g.give(glimId(x.kind, x.rank + 1), n, x.rank + 1 >= 4)
  g.stat('melded', n); if (x.rank + 1 === WORTH.length) g.stat('undying', n)
  g.check()
  return yes
}
/** everything that can be melded, faintest first, for as long as the gold lasts */
export function meldAll(g: Game): number {
  let n = 0
  for (let r = 1; r < WORTH.length; r++) for (const k of GLIMS) { const id = glimId(k.id, r), c = Math.floor(g.count(id) / MELD); if (c > 0) { const before = g.count(id); if (meld(g, id, c).ok) n += (before - g.count(id)) / MELD } }
  return n
}
export const canMeld = (g: Game) => GLIMS.some((k) => [1, 2, 3, 4].some((r) => g.has(glimId(k.id, r), MELD) && g.s.gold >= MELD_GOLD[r - 1]))
/** anything still set in something you have sold or given away comes back to you */
export function tidyGlims(g: Game) { for (const piece in g.s.glims.set) if (!owns(g, piece)) emptyOut(g, piece) }
/** empty places in what you are wearing that something in the jar would go in */
export const roomFor = (g: Game) => (g.s.order.some((id) => ITEMS[id].glim) ? pieces(g).worn.reduce((n, p) => { const s = setIn(g, p), in_ = s.filter(Boolean).map((id) => ITEMS[id!].glim!.kind); return n + (g.s.order.some((id) => ITEMS[id].glim && !in_.includes(ITEMS[id].glim!.kind)) ? s.filter((x) => !x).length : 0) }, 0) : 0)
