/** A hero's side of the raids: how strong they are for each one, who goes with them, what is on its way, and what it was worth. The fight itself is in raid.ts. */
import { COIN, coinsFor, COMPANION, PARTY, pieceChance, piecePrice, PIECES, RAID, RAIDS, RAID_AT, STARS, type Raid } from '../data/raids'
import { heroArt } from '../data/outfits'
import { PATH, type PathId } from '../data/paths'
import { chance, mine } from './combat'
import { purse } from './door'
import type { Game, Ok } from './game'
import { pathLevel, pathXp } from './paths'
import { companion, LEAST, MOST, replay, suggest, type Act, type Fight, type Seat, type Setup } from './raid'
import { Rng, hash } from './rng'
import type { Style } from './types'

const yes: Ok = { ok: true }, no = (why: string): Ok => ({ ok: false, why })
/** a raid that somebody is in the middle of. The fight is worked out again from the moves, so closing the game loses nothing */
export interface Going { setup: Setup; /** which seat is this hero's */ me: number; rounds: (Act | null)[][]; /** the online room it is happening in */ room?: string }
export interface Muster {
  /** most stars it has been beaten with, and how many times */
  best: Record<string, number>
  won: Record<string, number>
  lost: number
  /** the day, and the raids whose chest has been opened on it */
  day: string
  chests: string[]
  now: Going | null
  /** who was asked last time */
  asked: string[]
  /** the online room this hero was in last, which is over for them whatever anybody says */
  left?: string
}
export const newMuster = (): Muster => ({ best: {}, won: {}, lost: 0, day: '', chests: [], now: null, asked: [] })

// ---------------------------------------------------------------- how strong somebody is
/** damage a second, and how much it takes to put them down, for an ordinary well-kept hero of each raid's level */
const REF: Record<Style, number[]> = { melee: [17, 32, 50, 82], ranged: [18, 40, 68, 124], magic: [15, 33, 50, 112] }
const TOUGH = [700, 1080, 1560, 2350]
export interface Info { path: PathId; level: number; might: number[]; tough: number[]; art: string }
/** a hero as other people's phones need to know them: whole numbers, and nothing private */
export function infoOf(g: Game): Info {
  const m = mine(g), hp = g.maxHp(), path = g.s.path.id ?? 'knight'
  const might = RAIDS.map((r, i) => {
    const D = (r.level + 9) * (r.level * 1.2 + 64), dps = (m.max * chance(m.roll, D) * (1 + m.crit / 200)) / (m.speed / 1000)
    return cap((100 * dps) / REF[m.style][i])
  })
  const tough = RAIDS.map((r, i) => {
    const A = (r.level + 9) * (r.level * 1.3 + 64), d = (m.defRoll[0] + m.defRoll[1] + m.defRoll[2]) / 3
    return cap((100 * hp) / (1 - m.dr / 100) / Math.max(0.05, chance(A, d)) / (1 - Math.min(40, m.evade) / 100) / TOUGH[i])
  })
  return { path, level: Math.max(1, pathLevel(g)), might, tough, art: heroArt(g.s.look.skin) }
}
const cap = (n: number) => Math.max(LEAST, Math.min(MOST, Math.round(n)))
export const seatOf = (name: string, x: Info, raid: string, npc?: string): Seat => { const i = RAIDS.findIndex((r) => r.id === raid); return { name, path: x.path, level: x.level, art: x.art, might: x.might[i], tough: x.tough[i], ...(npc && { npc }) } }
export const mySeat = (g: Game, raid: string): Seat => seatOf(g.s.name, infoOf(g), raid)
/** in a word, for somebody deciding whether to go */
export function ready(g: Game, raid: string, stars: number): { word: string; tone: 'good' | 'plain' | 'bad' } {
  const s = mySeat(g, raid), n = (s.might + s.tough) / 2 / (1 + 0.21 * (stars - 1))
  return n >= 105 ? { word: 'You are more than ready', tone: 'good' } : n >= 84 ? { word: 'A fair fight', tone: 'good' } : n >= 66 ? { word: 'It will be hard', tone: 'plain' } : { word: 'You will need to be very clever', tone: 'bad' }
}

// ---------------------------------------------------------------- going
export const mayRaid = (g: Game): Ok => (g.combatLevel(true) < RAID_AT ? no(`Raids open at combat level ${RAID_AT}`) : !g.s.path.id ? no('Choose a hero path first. It decides what you do for the others') : yes)
/** a raid can be called by anybody within fifteen levels of it. Friends of any level may come along */
export const opensAt = (r: Raid) => Math.max(RAID_AT, r.level - 15)
export const isOpen = (g: Game, r: Raid) => g.combatLevel(true) >= opensAt(r) || !!g.s.raid.won[r.id]
export const starsOpen = (g: Game, id: string) => Math.min(STARS, (g.s.raid.best[id] ?? 0) + 1)
/** the three from the village who go best with this hero, unless somebody else was asked last time */
export function company(g: Game): string[] {
  const a = g.s.raid.asked.filter((id, i, all) => id in COMPANION && all.indexOf(id) === i).slice(0, PARTY - 1)
  if (a.length === PARTY - 1) return a
  return suggest([g.s.path.id ?? 'knight'], PARTY - 1)
}
/** a friend's hero comes along and plays by themselves, and keeps no closer up than anybody else has to */
export type Guest = { npc: string } | { name: string; info: Info }
export function setOut(g: Game, raid: string, stars: number, with_: Guest[]): Ok {
  const can = mayRaid(g), r = RAID[raid]
  if (!can.ok) return can
  if (!r || !isOpen(g, r)) return no(`That one opens at combat level ${r ? opensAt(r) : RAID_AT}`)
  if (g.s.raid.now) return no('You are in the middle of one')
  if (stars > starsOpen(g, raid)) return no(`Beat it with ${starsOpen(g, raid)} star${starsOpen(g, raid) === 1 ? '' : 's'} first`)
  if (with_.length !== PARTY - 1) return no('Four go, or nobody goes')
  const me = mySeat(g, raid), seats = [me, ...with_.map((x) => ('npc' in x ? companion(x.npc, [me]) : seatOf(x.name, x.info, raid, 'friend')))]
  g.s.raid.asked = with_.flatMap((x) => ('npc' in x ? [x.npc] : []))
  g.s.raid.now = { setup: { raid, stars, seed: (hash(`${g.s.id}${g.s.clock}${raid}`) ^ g.rng.int(1, 2 ** 30)) >>> 0, seats }, me: 0, rounds: [] }
  g.touch()
  return yes
}
/** the same four in the same order on every phone, made from what the room says. Seats out of place, or a raid this copy has never heard of, make nothing */
export function gather(room: { id: number; raid: string; stars: number; seed: number | null; mine: number; seats: { name: string; npc?: string; info?: Info }[] }): Going | null {
  if (!RAID[room.raid] || !room.seed || room.seats.length !== PARTY || room.seats.some((x) => !x.npc && !x.info)) return null
  const real = room.seats.filter((x) => !x.npc).map((x) => seatOf(x.name, x.info!, room.raid))
  return { setup: { raid: room.raid, stars: Math.max(1, Math.min(STARS, room.stars)), seed: room.seed, seats: room.seats.map((x) => (x.npc ? companion(x.npc, real) : seatOf(x.name, x.info!, room.raid))) }, me: room.mine, rounds: [], room: String(room.id) }
}
/** the fight as it stands, for somebody who has just opened the game */
export const standing = (go: Going): Fight => replay(go.setup, go.rounds)
const shut = (g: Game) => { const a = g.s.raid; if (a.now?.room) a.left = a.now.room; a.now = null }
export function giveUp(g: Game) { if (g.s.raid.now) { shut(g); g.touch() } }

// ---------------------------------------------------------------- what it was worth
const fresh = (g: Game) => { const a = g.s.raid, d = g.s.daily.day; if (a.day !== d) { a.day = d; a.chests = [] } }
export const chestWaits = (g: Game, id: string) => { fresh(g); return !g.s.raid.chests.includes(id) }
export const owned = (g: Game, id: string) => !!g.s.log[id]
export const missing = (g: Game, r: Raid) => r.loot.filter((id) => !owned(g, id))
export const piecesGot = (g: Game) => PIECES.filter((p) => owned(g, p.id)).length
export const starsGot = (g: Game) => RAIDS.reduce((n, r) => n + (g.s.raid.best[r.id] ?? 0), 0)
export interface Spoils { win: boolean; raid: string; stars: number; coins: number; gold: number; piece?: string; chest: boolean; first?: boolean; best?: boolean; opened?: number }
/** nothing is taken for losing. The first win of the day over each of them opens its chest */
export function collect(g: Game, f: Fight): Spoils {
  const a = g.s.raid, r = RAID[f.setup.raid], stars = f.setup.stars, win = f.over === 'win', out: Spoils = { win, raid: r.id, stars, coins: 0, gold: 0, chest: false }
  fresh(g)
  shut(g)
  if (!win) { a.lost++; pathXp(g, Math.round((60 + r.level * 6) * 0.25)); g.touch(); return out }
  const chest = !a.chests.includes(r.id)
  if (chest) a.chests.push(r.id)
  out.chest = chest
  out.first = !a.won[r.id]
  a.won[r.id] = (a.won[r.id] ?? 0) + 1
  if (stars > (a.best[r.id] ?? 0)) { a.best[r.id] = stars; out.best = true; if (stars < STARS) out.opened = stars + 1 }
  out.coins = coinsFor(r.level, stars, chest) + f.coins + (out.best ? 4 + 2 * stars : 0)
  out.gold = Math.round(purse(g) * (chest ? 2 + stars * 0.6 : 0.3))
  if (chest) {
    const left = missing(g, r), rng = new Rng((hash(`${g.s.id}${a.won[r.id]}${r.id}`) ^ g.rng.int(1, 2 ** 30)) >>> 0)
    if (out.first || rng.int(1, 100) <= pieceChance(stars)) { if (left.length) out.piece = rng.pick(left); else out.coins += Math.round(piecePrice(r) / 3) }
  }
  g.give(COIN, out.coins)
  g.gold(out.gold)
  if (out.piece) g.give(out.piece, 1, true)
  g.stat('raids')
  g.stat(`raid.${r.id}`)
  if (f.setup.seats.filter((s) => !s.npc).length > 1) g.stat('raidfriends')
  pathXp(g, Math.round((60 + r.level * 6) * (chest ? 3 : 1) * (1 + 0.25 * (stars - 1))))
  if (stars >= STARS && !g.s.season.titles.includes(r.honour)) g.s.season.titles = [...g.s.season.titles, r.honour]
  g.check()
  g.touch()
  return out
}
export function buyPiece(g: Game, id: string): Ok {
  const p = PIECES.find((x) => x.id === id)
  if (!p) return no('There is no such thing')
  const r = RAID[p.raid], n = piecePrice(r)
  if (owned(g, id)) return no('You have one already, and there is only one of you')
  if (!g.s.raid.won[p.raid]) return no(`Beat ${r.boss} once first`)
  if (!g.has(COIN, n)) return no('Not enough Muster Coins')
  g.take(COIN, n)
  g.give(id, 1, true)
  g.stat('raidbought')
  g.check()
  g.touch()
  return yes
}
/** what this hero is for, in the words on the page */
export const roleOf = (g: Game) => (g.s.path.id ? PATH[g.s.path.id].role : null)

/** for a save from somewhere else: only real raids and people, and only possible numbers */
export function mendMuster(x: unknown): Muster {
  const obj = (q: unknown) => (q && typeof q === 'object' && !Array.isArray(q) ? q : {}) as Record<string, unknown>, int = (q: unknown, a: number, b: number, or = a) => (typeof q === 'number' && Number.isFinite(q) ? Math.floor(Math.max(a, Math.min(b, q))) : or)
  const r = obj(x), out = newMuster(), count = (q: unknown, top: number) => Object.fromEntries(Object.entries(obj(q)).filter(([k, n]) => k in RAID && int(n, 0, top) > 0).map(([k, n]) => [k, int(n, 0, top)]))
  out.best = count(r.best, STARS); out.won = count(r.won, 1e7); out.lost = int(r.lost, 0, 1e7)
  out.day = typeof r.day === 'string' ? r.day.slice(0, 12) : ''
  out.chests = (Array.isArray(r.chests) ? r.chests : []).filter((id) => id in RAID).slice(0, RAIDS.length)
  if (typeof r.left === 'string') out.left = r.left.slice(0, 20)
  out.asked = (Array.isArray(r.asked) ? r.asked : []).filter((id) => id in COMPANION).slice(0, PARTY - 1)
  const n = obj(r.now), u = obj(n.setup), seats = Array.isArray(u.seats) ? u.seats.map(obj) : []
  if (typeof u.raid === 'string' && u.raid in RAID && seats.length === PARTY && seats.every((s) => typeof s.path === 'string' && s.path in PATH) && Array.isArray(n.rounds)) {
    out.now = {
      setup: { raid: u.raid, stars: int(u.stars, 1, STARS), seed: int(u.seed, 0, 2 ** 32 - 1), seats: seats.map((s) => ({ name: String(s.name ?? 'Somebody').slice(0, 24), path: s.path as PathId, level: int(s.level, 1, 50), art: String(s.art ?? '').slice(0, 40), might: int(s.might, LEAST, MOST, 100), tough: int(s.tough, LEAST, MOST, 100), ...(typeof s.npc === 'string' && { npc: s.npc.slice(0, 24) }) })) },
      me: int(n.me, 0, PARTY - 1), rounds: n.rounds.slice(0, 200).map((q) => Array.from({ length: PARTY }, (_, i) => (Array.isArray(q) && typeof q[i] === 'string' ? (q[i] as string).slice(0, 16) : null))), ...(typeof n.room === 'string' && { room: n.room.slice(0, 40) }),
    }
  }
  return out
}
