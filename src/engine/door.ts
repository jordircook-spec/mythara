/** Callers at the door: when they come, what they ask, and what they leave. The clock for it only runs while somebody is really there to answer. */
import { ACTIVITIES, ACTIVITY } from '../data/activities'
import { ITEMS } from '../data/items'
import { SKILL_IDS } from '../data/skills'
import { CAT_AT, CLUES, FRIEND, GIFT_AT, HOMES, LANES, LATE, RIDDLES, SONG, SONG_MS, SONGS, TALE, VISITOR, VISITORS, type VisitorId } from '../data/visitors'
import type { Game, Ok } from './game'
import { Rng } from './rng'
import type { Mods, SkillId } from './types'
import { xpFor } from './xp'

const yes: Ok = { ok: true }, no = (why: string): Ok => ({ ok: false, why })
const MIN = 60_000
/** play until the first caller, the gap after each one, and how long they will wait on the step */
export const FIRST = 3 * MIN, GAP: [number, number] = [13 * MIN, 24 * MIN], STAY = 9 * MIN
/** coming home after this long, there is somebody at the door within the minute */
const LONG = 45 * MIN, SOON = 40_000
export const ORDER_MS = 6 * 60 * MIN, PARCEL_MS = 50 * MIN
export const CATCH = { need: 5, ms: 14_000 }

export interface Bargain { item: string; n: number; gold?: number; swap?: [item: string, n: number]; done?: 1 }
export type Ask =
  | { bargains: Bargain[] }
  | { lanes: { clue: string; right: number }[]; at: number; hits: number }
  | { home: string; among: string[]; told: number }
  | { songs: string[] }
  | { riddle: number; among: string[] }
  | { feeds: number }
  | { hen: 1 }
  | { item: string; n: number; gold: number; skill: SkillId }
  | { stars: number; among: number[]; seed: number }
  | { name: string; letters: string }
  | { buys: string; most: number; each: number }
  | { part: number }
export interface Caller { id: VisitorId; left: number; line: number; ask: Ask }
/** what was left on the step */
export interface Left { well: boolean; text: string; gold: number; xp: { skill: SkillId; n: number } | null; items: [string, number][]; keepsake?: VisitorId; cat?: boolean }
export interface Door {
  /** play left until the next knock */
  t: number
  here: Caller | null
  /** good visits, and all of them */
  met: Partial<Record<VisitorId, number>>
  seen: Partial<Record<VisitorId, number>>
  last: VisitorId | ''
  order: { item: string; n: number; gold: number; until: number } | null
  /** when the soldier’s parcel comes, by the game’s clock */
  parcel: number
  song: { id: string; left: number } | null
  tale: number
}
export const newDoor = (): Door => ({ t: FIRST, here: null, met: {}, seen: {}, last: '', order: null, parcel: 0, song: null, tale: 0 })

export const doorMods = (g: Game, add: (m: Mods | undefined, k?: number) => void) => {
  const d = g.s.door
  for (const v of VISITORS) if ((d.met[v.id] ?? 0) >= GIFT_AT) add(v.gift.mods)
  if (d.song) add(SONG[d.song.id]?.mods)
}
export const goodVisits = (g: Game) => Object.values(g.s.door.met).reduce((a, b) => a + (b ?? 0), 0)
export const keepsakes = (g: Game) => VISITORS.filter((v) => (g.s.door.met[v.id] ?? 0) >= GIFT_AT).length
export const friendship = (n: number) => FRIEND.filter(([k]) => n >= k).at(-1)![1]

// ---------------------------------------------------------------- what things are worth to this hero
/** a small purse: about as much as a few minutes’ work */
export const purse = (g: Game) => Math.round(80 + g.total() * 4)
/** a lesson: a twenty-fifth of the way to the next level, in something the hero has been doing */
function lesson(g: Game, rng: Rng, share = 1): { skill: SkillId; n: number } {
  const t = g.s.task, doing = t?.kind === 'skill' ? ACTIVITY[t.id].skill : undefined
  const known = SKILL_IDS.filter((k) => g.level(k) > 1 && k !== 'hitpoints')
  const skill = doing && rng.next() < 0.5 ? doing : known.length ? known[Math.floor(rng.next() * known.length)] : 'foraging'
  const L = Math.min(120, g.level(skill, 200))
  return { skill, n: Math.round(Math.max(20, (xpFor(L + 1) - xpFor(L)) * 0.04) * share) }
}
const casket = (g: Game) => (g.total() < 180 ? 'casket_1' : g.total() < 700 ? 'casket_2' : g.total() < 2400 ? 'casket_3' : 'casket_4')
const PACK = new Set(['resource', 'bar', 'gem', 'herb', 'seed', 'rune', 'potion', 'ammo', 'food', 'drink', 'scroll', 'treasure'])
const COMMON = new Set(['common', 'uncommon', 'rare', 'epic'])
const pack = () => (goods ??= Object.values(ITEMS).filter((i) => PACK.has(i.type) && COMMON.has(i.rarity) && i.value > 3 && !/^casket|_egg$|scroll_/.test(i.id)))
let goods: (typeof ITEMS)[string][] | undefined
/** nothing the hero has no business holding yet */
const inReach = (g: Game) => { const top = 25 + g.total() * 1.1; return pack().filter((i) => i.value <= top && i.value >= Math.min(60, top / 60)) }

// ---------------------------------------------------------------- making a visit
const shuffle = <T,>(rng: Rng, a: T[]): T[] => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(rng.next() * (i + 1)); [x[i], x[j]] = [x[j], x[i]] } return x }
const pick = <T,>(rng: Rng, a: readonly T[]): T => a[Math.floor(rng.next() * a.length)]
/** what a hero might be glad to be rid of: not what they fight with */
const KEEP = new Set(['rune', 'ammo', 'potion', 'scroll', 'treasure'])
const spares = (g: Game) => g.s.order.filter((i) => { const d = ITEMS[i]; return !g.s.locked[i] && d.value > 0 && PACK.has(d.type) && !KEEP.has(d.type) })
/** what this caller has come about, or nothing when they have no reason to come today */
function reason(g: Game, id: VisitorId, rng: Rng): Ask | null {
  switch (id) {
    case 'pedlar': {
      const got = shuffle(rng, inReach(g)), out: Bargain[] = [], self = !!g.s.rules.self
      const lot = (value: number) => Math.max(1, Math.min(200, Math.round((purse(g) * (1.2 + rng.next() * 1.6)) / value)))
      // somebody who has sworn off shops is only offered swaps
      if (!self) for (const i of got.splice(0, 2)) { const n = lot(i.value); out.push({ item: i.id, n, gold: Math.max(1, Math.round(i.value * n * 1.05)) }) }
      const mine = shuffle(rng, spares(g).filter((i) => g.count(i) >= 20 && ITEMS[i].value >= 4)), want = self ? 3 : 1
      for (let k = 0; k < want && mine[k] && got[k]; k++) {
        const a = mine[k], b = got[k], give = Math.max(1, Math.min(Math.floor(g.count(a) * 0.4), Math.ceil((purse(g) * 2) / ITEMS[a].value))), n = Math.floor((give * ITEMS[a].value * 0.9) / b.value)
        if (n >= 1 && a !== b.id) out.push({ item: b.id, n: Math.min(n, 200), swap: [a, Math.max(1, Math.round((Math.min(n, 200) * b.value) / 0.9 / ITEMS[a].value))] })
      }
      return out.length ? { bargains: out } : null
    }
    case 'thief': return { lanes: [0, 1, 2].map(() => { const right = Math.floor(rng.next() * 3); return { right, clue: pick(rng, CLUES[LANES[right][1]]) } }), at: 0, hits: 0 }
    case 'child': { const all = shuffle(rng, Object.keys(HOMES)); return { home: all[0], among: shuffle(rng, all.slice(0, 4)), told: 1 } }
    case 'bard': return g.s.door.song ? null : { songs: SONGS.map((x) => x.id) }
    case 'riddler': { const i = Math.floor(rng.next() * RIDDLES.length), x = RIDDLES[i]; return { riddle: i, among: shuffle(rng, [x.right, ...x.wrong]) } }
    case 'soldier': return g.s.door.parcel || !feeds(g).length ? null : { feeds: 3 }
    case 'hen': return { hen: 1 }
    case 'steward': {
      if (g.s.door.order) return null
      const can = ACTIVITIES.filter((a) => a.outputs?.length && g.level(a.skill) >= a.level && a.level >= g.level(a.skill) * 0.45 && PACK.has(ITEMS[a.outputs[0][0]].type) && !ITEMS[a.outputs[0][0]].type.includes('rune') && g.canDo(a).ok && (!a.inputs || a.inputs.every(([i]) => g.count(i) > 0)))
      if (!can.length) return null
      const a = pick(rng, can), item = a.outputs![0][0], n = Math.max(3, Math.min(400, Math.round((14 + rng.next() * 12) * MIN / g.rate(a).ms)))
      return { item, n, skill: a.skill, gold: Math.round(purse(g) * 3 + ITEMS[item].value * n * 1.4) }
    }
    case 'counter': { const stars = 7 + Math.floor(rng.next() * 9); const near = shuffle(rng, [-3, -2, -1, 1, 2, 3]).slice(0, 3).map((x) => stars + x); return { stars, among: [stars, ...near].sort((a, b) => a - b), seed: Math.floor(rng.next() * 1e9) } }
    case 'ghost': { const name = pick(rng, LATE); let letters = name; for (let k = 0; letters === name && k < 9; k++) letters = shuffle(rng, [...name]).join(''); return { name, letters } }
    case 'collector': {
      const l = spares(g).filter((i) => ITEMS[i].value >= 3 && g.count(i) >= 30).sort((a, b) => ITEMS[b].value * g.count(b) - ITEMS[a].value * g.count(a)).slice(0, 6)
      if (!l.length) return null
      const i = pick(rng, l), each = Math.max(2, Math.round(ITEMS[i].value * 1.1)), most = Math.min(g.count(i), Math.max(10, Math.ceil((purse(g) * 14) / each)))
      return { buys: i, most, each }
    }
    case 'stranger': return g.total() < 120 ? null : { part: g.s.door.tale % TALE.length }
  }
}
/** somebody knocks. `who` is for the tests and for a second try */
export function knock(g: Game, who?: VisitorId): Caller | null {
  const d = g.s.door, rng = new Rng((g.s.rng ^ Math.floor(g.s.clock) ^ (goodVisits(g) * 7919)) >>> 0)
  for (let i = 0; i < 7; i++) rng.next()
  const pool = who ? [VISITOR[who]] : VISITORS.filter((x) => x.id !== d.last)
  while (pool.length) {
    // whoever has not been yet is a little keener
    const w = pool.map((x) => x.often * (d.seen[x.id] ? 1 : 1.6)); let r = rng.next() * w.reduce((a, b) => a + b, 0), k = 0
    while (k < pool.length - 1 && (r -= w[k]) > 0) k++
    const x = pool.splice(k, 1)[0], ask = reason(g, x.id, rng)
    if (!ask) continue
    d.here = { id: x.id, left: STAY, line: Math.floor(rng.next() * x.hello.length), ask }
    d.last = x.id
    d.seen[x.id] = (d.seen[x.id] ?? 0) + 1
    g.emit({ type: 'knock', who: x.id })
    g.touch()
    return d.here
  }
  return null
}
/** called with time somebody has really been playing */
export function doorTick(g: Game, ms: number) {
  const d = g.s.door
  if (d.song && g.s.task && (d.song.left -= ms) <= 0) { d.song = null; g.dirty() }
  if (g.tally) return
  if (d.parcel && g.s.clock >= d.parcel) parcel(g)
  if (d.here) { if ((d.here.left -= ms) <= 0) gone(g) ; return }
  // nor while Elder Ottoline is showing somebody new round
  if (!g.s.settings.visitors || g.s.guide.at >= 0) return
  if ((d.t -= ms) <= 0) { d.t = MIN; knock(g) }
}
/** home after a long time: nobody waits on the step all night, but word gets round that you are back */
export function doorAway(g: Game, ms: number) {
  const d = g.s.door
  if (d.here && ms > STAY) gone(g)
  if (ms > LONG) d.t = Math.min(d.t, SOON)
  if (d.order && g.s.clock > d.order.until) lapse(g)
}
function rest(g: Game) { const rng = new Rng((g.s.rng ^ Math.floor(g.s.clock)) >>> 0); rng.next(); g.s.door.t = GAP[0] + rng.next() * (GAP[1] - GAP[0]) }
function gone(g: Game) { g.s.door.here = null; rest(g); g.touch() }
/** “not now”: they go, and nobody minds */
export function sendAway(g: Game) { if (g.s.door.here) { gone(g); g.stat('sentaway') } }
function lapse(g: Game) { const o = g.s.door.order; if (!o) return; g.s.door.order = null; g.toast('The Queen’s steward has managed without you. He is very nice about it.', 'plain', 'people/v_steward') }
function parcel(g: Game) {
  const d = g.s.door
  d.parcel = 0
  const c = casket(g)
  g.putBack(c, 1); g.gold(purse(g) * 2)
  g.toast(`A parcel from Corporal Dunn: ${ITEMS[c].name}, and what he owes you`, 'gold', 'people/v_soldier')
}

// ---------------------------------------------------------------- how it ends
/** the visit is over: they leave something, a good deal more if it went well */
function finish(g: Game, well: boolean, how: { gold?: number; items?: [string, number][]; lesson?: number; text?: string } = {}): Left {
  const d = g.s.door, c = d.here!, v = VISITOR[c.id], rng = new Rng((g.s.rng ^ Math.floor(g.s.clock) ^ 0x5bd1) >>> 0)
  rng.next()
  const out: Left = { well, text: how.text ?? (well ? v.well : v.badly), gold: Math.round(how.gold ?? 0), xp: null, items: how.items ?? [] }
  if (how.lesson) { const l = lesson(g, rng, how.lesson); out.xp = { skill: l.skill, n: Math.round(g.addXp(l.skill, l.n)) } }
  if (out.gold) g.gold(out.gold)
  for (const [i, n] of out.items) g.putBack(i, n)
  for (const [i, n] of out.items) g.s.log[i] = (g.s.log[i] ?? 0) + n
  if (well) {
    const n = (d.met[c.id] = (d.met[c.id] ?? 0) + 1)
    g.stat('visits')
    if (n === GIFT_AT) { out.keepsake = c.id; g.stat('keepsakes'); g.dirty() }
    if (goodVisits(g) >= CAT_AT && !('latch' in g.s.pets)) { g.findPet('latch'); out.cat = true }
  }
  gone(g)
  g.check()
  return out
}
export const feeds = (g: Game) => g.s.order.filter((i) => ITEMS[i].type === 'food' && !g.s.locked[i] && g.count(i) >= 3)
const here = <K extends string>(g: Game, key: K) => { const c = g.s.door.here; return c && key in c.ask ? c.ask as Extract<Ask, Record<K, unknown>> : null }

export function bargain(g: Game, i: number): Ok {
  const a = here(g, 'bargains'), b = a?.bargains[i]
  if (!b || b.done) return no('That one has gone')
  if (b.gold && g.s.rules.self) return no('You have sworn off shops')
  if (b.gold ? g.s.gold < b.gold : !g.has(...b.swap!)) return no(b.gold ? 'Not enough gold' : `You need ${b.swap![1]} ${ITEMS[b.swap![0]].name}`)
  if (!(b.item in g.s.bank) && g.s.order.length >= g.bankSlots()) return no('Your bank is full')
  if (b.gold) g.gold(-b.gold); else g.take(...b.swap!)
  g.give(b.item, b.n)
  b.done = 1
  g.touch()
  return yes
}
/** shutting the pedlar’s pack: a good visit if anything was bought */
export function packUp(g: Game): Left { const a = here(g, 'bargains')!; const n = a.bargains.filter((b) => b.done).length; return finish(g, n > 0, n ? { lesson: 0.4 } : {}) }
/** a guess at a lane. Nothing back until the last one */
export function chase(g: Game, i: number): Left | 'right' | 'wrong' | null {
  const a = here(g, 'lanes')
  if (!a) return null
  const right = a.lanes[a.at].right === i
  if (right) a.hits++
  if (++a.at < a.lanes.length) { g.touch(); return right ? 'right' : 'wrong' }
  if (a.hits >= 2) g.stat('thieves')
  return a.hits >= 2 ? finish(g, true, { gold: purse(g) * (a.hits === 3 ? 4 : 2), lesson: 0.5 }) : finish(g, false, { gold: purse(g) * 0.5, text: `${VISITOR.thief.badly} She has dropped a little of it.` })
}
export function moreClue(g: Game) { const a = here(g, 'home'); if (a && a.told < 3) { a.told++; g.touch() } }
/** fewer clues, better thanks */
export function takeHome(g: Game, region: string): Left | null {
  const a = here(g, 'home')
  if (!a) return null
  return a.home === region ? finish(g, true, { gold: purse(g) * (4 - a.told), lesson: 1.4 - a.told * 0.2 }) : finish(g, false, { lesson: 0.3 })
}
export function sing(g: Game, id: string): Left | null {
  const a = here(g, 'songs')
  if (!a?.songs.includes(id)) return null
  g.s.door.song = { id, left: SONG_MS }
  g.dirty()
  return finish(g, true, {})
}
export function answer(g: Game, text: string): Left | null {
  const a = here(g, 'riddle')
  if (!a) return null
  const x = RIDDLES[a.riddle]
  return x.right === text ? finish(g, true, { gold: purse(g), lesson: 1.6 }) : finish(g, false, { lesson: 0.3, text: `${VISITOR.riddler.badly} It was: ${x.right.toLowerCase()}.` })
}
export function feed(g: Game, item: string): Left | null {
  const a = here(g, 'feeds')
  if (!a || !feeds(g).includes(item)) return null
  g.take(item, a.feeds)
  g.s.door.parcel = g.s.clock + PARCEL_MS
  return finish(g, true, { lesson: 0.8, text: `${VISITOR.soldier.well} He says that he will send something on.` })
}
export function caught(g: Game, n: number): Left | null {
  if (!here(g, 'hen')) return null
  return n >= CATCH.need ? finish(g, true, { gold: purse(g), items: [['hen_egg', 6 + Math.floor(g.total() / 80)], ...(g.total() > 900 ? [['birds_nest', 2] as [string, number]] : [])], lesson: 0.6 }) : finish(g, false, { items: [['hen_egg', 2]] })
}
export function takeOrder(g: Game): Ok {
  const a = here(g, 'gold')
  if (!a) return no('He has gone')
  g.s.door.order = { item: a.item, n: a.n, gold: a.gold, until: g.s.clock + ORDER_MS }
  gone(g)
  return yes
}
/** handing over what the palace asked for: that is when the steward counts as met */
export function handIn(g: Game): Ok {
  const d = g.s.door, o = d.order
  if (!o) return no('There is nothing on order')
  if (g.s.clock > o.until) { lapse(g); return no('It is too late for that one') }
  if (!g.take(o.item, o.n)) return no(`You need ${o.n} ${ITEMS[o.item].name}`)
  d.order = null
  g.gold(o.gold)
  const n = (d.met.steward = (d.met.steward ?? 0) + 1)
  g.stat('visits'); g.stat('orders')
  if (n === GIFT_AT) { g.stat('keepsakes'); g.toast(`Mr Pinch has sent ${VISITOR.steward.gift.name}`, 'gold', VISITOR.steward.gift.icon); g.dirty() }
  if (goodVisits(g) >= CAT_AT && !('latch' in g.s.pets)) g.findPet('latch')
  g.check()
  g.touch()
  return yes
}
export const dropOrder = (g: Game) => { g.s.door.order = null; g.touch() }
export function counted(g: Game, n: number): Left | null {
  const a = here(g, 'stars')
  if (!a) return null
  if (n !== a.stars) return finish(g, false, { lesson: 0.3, text: `${VISITOR.counter.badly} She makes it ${a.stars}.` })
  g.s.sky.found++
  return finish(g, true, { lesson: 1, gold: purse(g), text: `${VISITOR.counter.well} She gives you a star that she found in a ditch.` })
}
export function named(g: Game, name: string): Left | null {
  const a = here(g, 'letters')
  if (!a) return null
  return name === a.name ? finish(g, true, { gold: purse(g) * 1.5, lesson: 1.2, text: `“${a.name[0]}${a.name.slice(1).toLowerCase()}!” ${VISITOR.ghost.well}` }) : finish(g, false, { lesson: 0.3 })
}
export function sellTo(g: Game, n: number): Left | null {
  const a = here(g, 'buys')
  if (!a) return null
  n = Math.min(Math.floor(n), a.most, g.count(a.buys))
  if (n <= 0 || !g.take(a.buys, n)) return finish(g, false)
  g.stat('sold', n)
  return finish(g, n * 2 >= Math.min(a.most, 30), { gold: n * a.each })
}
export function listen(g: Game): Left | null {
  const a = here(g, 'part')
  if (!a) return null
  g.s.door.tale = a.part + 1
  if (a.part === TALE.length - 1) g.stat('tales')
  return finish(g, true, { lesson: 1.2, items: [[casket(g), a.part === TALE.length - 1 ? 3 : 1]] })
}
