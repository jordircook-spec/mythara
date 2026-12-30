/** Bouts between companions. A bout is worked out one turn at a time from what each side chose, so the page can show it, the tests can run it, and nobody can lose anything by closing the game. */
import { heroArt } from '../data/outfits'
import { against, BUILDS, COLLAR, COLLARS, CUPS, cupOf, EDGE, fightingOf, GROWN, isLent, KINDS, LENT, LENT_BY, PAID, PAY, RIVAL, TREAT, TRICK_2, VILLAGERS, YARD, type Kind, type Nature } from '../data/arena'
import { PET, PET_MAX, PETS } from '../data/meta'
import { purse } from './door'
import type { Game, Ok } from './game'
import { Rng } from './rng'
import type { Mods } from './types'

const yes: Ok = { ok: true }, no = (why: string): Ok => ({ ok: false, why })
export interface Arena {
  team: string[]
  beat: Record<string, number>
  ribbons: number
  /** who is wearing each collar that is owned, or nobody */
  collars: Record<string, string>
  /** at home, but practising */
  yard: string[]
  day: string
  paid: number
  /** challengers beaten in a row, and the highest level of any of them */
  run: number
  best: number
  won: number
  lost: number
  /** real players whose team has been beaten */
  over: string[]
}
export const newArena = (): Arena => ({ team: [], beat: {}, ribbons: 0, collars: {}, yard: [], day: '', paid: 0, run: 0, best: 0, won: 0, lost: 0, over: [] })

// ---------------------------------------------------------------- a bout
type Status = { burn?: { n: number; p: number }; hex?: { n: number; p: number }; weak?: number; thorns?: number; shell?: number; guard?: boolean; dodge?: boolean; daze?: boolean }
export interface Fighter { id: string; name: string; icon: string; nature: Nature; level: number; hp: number; max: number; atk: number; spd: number; tricks: { kind: Kind; name: string; wait: number }[]; fx: Status; collar?: string; saved?: boolean }
export interface Side { name: string; art: string; team: Fighter[]; at: number; rally: number }
export interface Bout { me: Side; them: Side; turn: number; seed: number; over: '' | 'win' | 'loss' }
export type Who = 'me' | 'them'
export type Move = { do: 'strike' } | { do: 'trick'; i: number } | { do: 'guard' } | { do: 'swap'; to: number }
export type Beat =
  | { who: Who; what: 'move'; name: string; kind: Kind | 'strike' | 'guard' }
  | { who: Who; what: 'hurt'; n: number; how: 'hit' | 'strong' | 'weak' | 'burn' | 'hex' | 'thorns' | 'shell'; crit?: boolean }
  | { who: Who; what: 'heal'; n: number; at: number }
  | { who: Who; what: 'miss' | 'dazed' | 'lucky' | 'faint' }
  | { who: Who; what: 'in'; to: number }
export const other = (w: Who): Who => (w === 'me' ? 'them' : 'me')
export const front = (s: Side) => s.team[s.at]
export const standing = (s: Side) => s.team.filter((x) => x.hp > 0).length

export function fighter(id: string, level: number, collar?: string): Fighter | null {
  const x = fightingOf(id), p = LENT_BY[id] ?? PET[id]
  if (!x || !p) return null
  const L = Math.max(1, Math.min(200, Math.round(level))), b = BUILDS[x.build], e = (EDGE[(p as { rarity?: string }).rarity ?? 'rare'] ?? 1) * (L >= GROWN ? 1.06 : 1)
  const max = Math.round((62 + 9.2 * L) * b.hp * e * (collar === 'oak' ? 1.12 : 1))
  return {
    id, name: p.name, icon: p.icon, nature: x.nature, level: L, hp: max, max, atk: (12 + 1.72 * L) * b.atk * e * (collar === 'red' ? 1.1 : 1), spd: (10 + L * 0.5) * b.spd * (collar === 'bell' ? 1.25 : 1),
    tricks: x.tricks.slice(0, L >= TRICK_2 ? 2 : 1).map(([kind, name]) => ({ kind, name, wait: 0 })), fx: {}, ...(collar && COLLAR[collar] && { collar }),
  }
}
export function side(name: string, art: string, team: readonly (readonly [string, number, string?])[]): Side { return { name, art, team: team.map(([id, l, c]) => fighter(id, l, c)).filter((x): x is Fighter => !!x).slice(0, 3), at: 0, rally: 0 } }
export const bout = (me: Side, them: Side, seed: number): Bout => ({ me, them, turn: 0, seed, over: '' })
const LONGEST = 80

/** one turn: both sides have chosen. Says everything that happened, in order. */
export function play(b: Bout, mine: Move, theirs: Move): Beat[] {
  if (b.over) return []
  const out: Beat[] = [], rng = new Rng((b.seed + b.turn * 0x9e3779b1) >>> 0)
  rng.next()
  b.turn++
  const chose: Record<Who, Move> = { me: legal(b.me, mine) ? mine : { do: 'strike' }, them: legal(b.them, theirs) ? theirs : { do: 'strike' } }
  const quick = (w: Who) => (chose[w].do === 'swap' ? 1e6 : chose[w].do === 'guard' ? 1e5 : 0) + front(b[w]).spd * (0.92 + rng.next() * 0.16)
  const a = quick('me'), z = quick('them')
  const order: Who[] = a >= z ? ['me', 'them'] : ['them', 'me']
  for (const w of order) if (!b.over && front(b[w]).hp > 0) go(b, w, chose[w], out, rng)
  // the end of the turn: what was already on them
  for (const w of order) {
    const s = b[w], x = front(s)
    if (x.hp > 0) {
      if (x.fx.burn) { if (--x.fx.burn.n <= 0) { const p = x.fx.burn.p; delete x.fx.burn; hurt(b, w, p, 'burn', out) } else hurt(b, w, x.fx.burn.p, 'burn', out) }
      if (x.hp > 0 && x.fx.hex && --x.fx.hex.n <= 0) { const p = x.fx.hex.p; delete x.fx.hex; hurt(b, w, p, 'hex', out) }
      if (x.hp > 0 && x.collar === 'moss' && x.hp < x.max) heal(b, w, s.at, x.max * 0.04, out)
    }
    if (x.fx.weak && --x.fx.weak <= 0) delete x.fx.weak
    if (x.fx.thorns && --x.fx.thorns <= 0) delete x.fx.thorns
    delete x.fx.guard
    if (s.rally > 0) s.rally--
    for (const y of s.team) for (const t of y.tricks) if (t.wait > 0) t.wait--
  }
  // whoever has dropped is carried off, and the next one comes in
  for (const w of order) {
    const s = b[w]
    if (front(s).hp > 0) continue
    if (!standing(s)) { b.over = w === 'me' ? (standing(b.them) ? 'loss' : 'win') : 'win'; continue }
    if (w === 'them') { s.at = best(b, w); out.push({ who: w, what: 'in', to: s.at }) }
  }
  if (!b.over && b.turn >= LONGEST) { const share = (s: Side) => s.team.reduce((t, x) => t + Math.max(0, x.hp) / x.max, 0); b.over = share(b.me) >= share(b.them) ? 'win' : 'loss' }
  return out
}
/** true while the player has somebody to send in before the next turn */
export const needsNext = (b: Bout) => !b.over && front(b.me).hp <= 0
export function sendIn(b: Bout, to: number): Beat[] { if (!needsNext(b) || !(b.me.team[to]?.hp > 0)) return []; b.me.at = to; return [{ who: 'me', what: 'in', to }] }
export function legal(s: Side, m: Move): boolean {
  if (m.do === 'trick') { const t = front(s).tricks[m.i]; return !!t && t.wait <= 0 }
  if (m.do === 'swap') return m.to !== s.at && (s.team[m.to]?.hp ?? 0) > 0
  return true
}
function go(b: Bout, w: Who, m: Move, out: Beat[], rng: Rng) {
  const s = b[w], x = front(s), foe = other(w)
  if (x.fx.daze) { delete x.fx.daze; if (m.do !== 'swap') { out.push({ who: w, what: 'dazed' }); return } }
  if (m.do === 'swap') { const y = x; y.fx = {}; s.at = m.to; out.push({ who: w, what: 'in', to: m.to }); return }
  if (m.do === 'guard') { x.fx.guard = true; for (const t of x.tricks) if (t.wait > 0) t.wait--; out.push({ who: w, what: 'move', name: 'Brace', kind: 'guard' }); return }
  if (m.do === 'strike') { out.push({ who: w, what: 'move', name: 'Strike', kind: 'strike' }); hit(b, w, 1, out, rng); return }
  const t = x.tricks[m.i], grown = x.level >= GROWN ? 1.1 : 1, base = x.atk * grown
  t.wait = KINDS[t.kind].rest + 1 - (x.collar === 'star' ? 1 : 0)
  out.push({ who: w, what: 'move', name: t.name, kind: t.kind })
  const y = () => front(b[foe])
  switch (t.kind) {
    case 'smash': hit(b, w, 1.85 * grown, out, rng); break
    case 'flurry': for (let i = 0; i < 3 && y().hp > 0 && x.hp > 0; i++) if (!hit(b, w, 0.52 * grown, out, rng, true)) break; break
    case 'burn': if (hit(b, w, 0.85 * grown, out, rng) && y().hp > 0) y().fx.burn = { n: 3, p: base * 0.36 * against(x.nature, y().nature) }; break
    case 'leech': { const n = hit(b, w, 1.05 * grown, out, rng); if (n > 0 && x.hp > 0) heal(b, w, s.at, n * 0.75, out); break }
    case 'shell': x.fx.shell = Math.round(x.max * 0.3 * grown); break
    case 'mend': { let k = s.at; s.team.forEach((q, i) => { if (q.hp > 0 && q.hp / q.max < s.team[k].hp / s.team[k].max) k = i }); heal(b, w, k, s.team[k].max * 0.32 * grown, out); break }
    case 'daze': if (hit(b, w, 0.6 * grown, out, rng) && y().hp > 0) y().fx.daze = true; break
    case 'weaken': if (hit(b, w, 0.95 * grown, out, rng) && y().hp > 0) y().fx.weak = 4; break
    case 'rally': s.rally = 4; hit(b, w, 0.7 * grown, out, rng); break
    case 'thorns': x.fx.thorns = 4; break
    case 'dodge': x.fx.dodge = true; break
    case 'hex': if (y().fx.dodge) { delete y().fx.dodge; out.push({ who: foe, what: 'miss' }) } else y().fx.hex = { n: 3, p: base * 2.2 * (y().collar === 'glass' ? mild(against(x.nature, y().nature)) : against(x.nature, y().nature)) }; break
  }
}
/** how much harder a cheered-on side hits */
const RALLY = 1.35
const mild = (x: number) => (x > 1 ? 1 + (x - 1) / 2 : x)
/** a blow from one side to the other. Gives back the harm done, or 0 when it missed */
function hit(b: Bout, w: Who, power: number, out: Beat[], rng: Rng, through = false): number {
  const s = b[w], x = front(s), foe = other(w), y = front(b[foe])
  if (y.fx.dodge) { delete y.fx.dodge; out.push({ who: foe, what: 'miss' }); hurt(b, w, y.atk * 0.6, 'thorns', out); return 0 }
  let k = against(x.nature, y.nature)
  if (y.collar === 'glass') k = mild(k)
  const crit = rng.next() < 0.08
  const n = x.atk * power * k * (s.rally > 0 ? RALLY : 1) * (x.fx.weak ? 0.7 : 1) * (y.fx.guard ? 0.45 : 1) * (y.fx.thorns ? 0.75 : 1) * (0.92 + rng.next() * 0.16) * (crit ? 1.5 : 1)
  const done = hurt(b, foe, n, k > 1.1 ? 'strong' : k < 0.8 ? 'weak' : 'hit', out, crit, through)
  const back = (y.fx.thorns ? 0.55 : 0) + (y.collar === 'thorn' ? 0.12 : 0)
  if (back && n > 0) hurt(b, w, n * back, 'thorns', out)
  return Math.max(1, done)
}
function hurt(b: Bout, w: Who, n: number, how: Extract<Beat, { what: 'hurt' }>['how'], out: Beat[], crit = false, through = false): number {
  const x = front(b[w])
  if (x.hp <= 0) return 0
  n = Math.max(1, Math.round(n))
  if (x.fx.shell && !through) {
    const soak = Math.min(x.fx.shell, n)
    x.fx.shell -= soak; n -= soak
    if (x.fx.shell <= 0) delete x.fx.shell
    out.push({ who: w, what: 'hurt', n: soak, how: 'shell' })
    if (n <= 0) return 0
  }
  if (n >= x.hp && x.collar === 'luck' && !x.saved) { x.saved = true; n = x.hp - 1; if (n > 0) out.push({ who: w, what: 'hurt', n, how, ...(crit && { crit }) }); x.hp = 1; out.push({ who: w, what: 'lucky' }); return n }
  const did = Math.min(n, x.hp)
  x.hp -= did
  out.push({ who: w, what: 'hurt', n: did, how, ...(crit && { crit }) })
  if (x.hp <= 0) { x.fx = {}; out.push({ who: w, what: 'faint' }) }
  return did
}
function heal(b: Bout, w: Who, i: number, n: number, out: Beat[]) { const x = b[w].team[i], did = Math.min(x.max - x.hp, Math.round(n)); if (did <= 0) return; x.hp += did; out.push({ who: w, what: 'heal', n: did, at: i }) }

// ---------------------------------------------------------------- the other side makes up its mind
/** how a pairing looks from one side: above 1 is good */
const suits = (x: Fighter, y: Fighter) => (against(x.nature, y.nature) / against(y.nature, x.nature)) * (0.6 + 0.4 * (x.hp / x.max))
export function best(b: Bout, w: Who): number { const s = b[w], y = front(b[other(w)]); let k = -1; s.team.forEach((x, i) => { if (x.hp > 0 && (k < 0 || suits(x, y) > suits(s.team[k], y))) k = i }); return k }
/** a sensible choice for either side: used for rivals, and for a player who would rather watch */
export function think(b: Bout, w: Who): Move {
  const s = b[w], x = front(s), y = front(b[other(w)]), rng = new Rng((b.seed ^ (b.turn * 0x85ebca6b) ^ (w === 'me' ? 77 : 0)) >>> 0)
  rng.next()
  const k = against(x.nature, y.nature), blow = x.atk * k * (s.rally > 0 ? RALLY : 1) * (x.fx.weak ? 0.7 : 1), theirs = y.atk * against(y.nature, x.nature) * (y.fx.weak ? 0.7 : 1)
  const to = best(b, w)
  if (to >= 0 && to !== s.at && suits(s.team[to], y) > suits(x, y) * 1.7 && x.hp / x.max > 0.3 && rng.next() < 0.4) return { do: 'swap', to }
  let move: Move = { do: 'strike' }, worth = blow * (y.fx.dodge ? 0.2 : 1)
  const kill = y.hp + (y.fx.shell ?? 0)
  if (worth >= kill) worth += y.max * 0.5
  x.tricks.forEach((t, i) => {
    if (t.wait > 0) return
    let v = 0
    const reach = y.fx.dodge ? 0.2 : 1
    switch (t.kind) {
      case 'smash': v = blow * 1.85 * reach; break
      case 'flurry': v = blow * 1.56 * reach + (y.fx.shell ? blow * 0.6 : 0); break
      case 'burn': v = blow * (0.85 + (y.fx.burn ? 0 : 1)) * reach; break
      case 'leech': v = blow * 1.05 * reach + Math.min(x.max - x.hp, blow * 0.79); break
      case 'shell': v = x.fx.shell ? 0 : Math.min(x.max * 0.3, theirs * 2) * (x.hp > theirs * 0.8 ? 0.95 : 0.4); break
      case 'mend': { const low = s.team.filter((q) => q.hp > 0).reduce((a, q) => (q.hp / q.max < a.hp / a.max ? q : a)); v = Math.min(low.max - low.hp, low.max * 0.32) * (low.hp > 0 ? 0.95 : 0); break }
      case 'daze': v = (blow * 0.6 + theirs * 0.9) * reach; break
      case 'weaken': v = (blow * 0.95 + (y.fx.weak ? 0 : theirs * 0.7)) * reach; break
      case 'rally': v = s.rally > 1 ? 0 : blow * (0.7 + 0.35 * 2.4) * reach; break
      case 'thorns': v = x.fx.thorns ? 0 : theirs * 1.5; break
      case 'dodge': v = x.fx.dodge ? 0 : theirs + x.atk * 0.45; break
      case 'hex': v = y.fx.hex || y.hp < blow * 1.5 ? 0 : blow * 1.7 * reach; break
    }
    if (['smash', 'flurry', 'leech', 'burn', 'weaken', 'daze'].includes(t.kind) && v >= kill && kill > 0) v = Math.max(v, kill) + y.max * 0.4
    v *= 0.85 + rng.next() * 0.3
    if (v > worth) { worth = v; move = { do: 'trick', i } }
  })
  // about to be finished by something that can be braced against
  if (move.do === 'strike' && theirs > x.hp && blow < kill && x.tricks.some((t) => t.wait > 0) && rng.next() < 0.35) return { do: 'guard' }
  return move
}

// ---------------------------------------------------------------- the hero’s side of it
export const pack = (g: Game) => PETS.filter((p) => p.id in g.s.pets)
/** the average level of the best three friends somebody has */
export const able = (g: Game) => { const l = pack(g).map((p) => g.petLevel(p.id)).sort((a, b) => b - a).slice(0, 3); return l.length ? l.reduce((a, b) => a + b, 0) / l.length : 1 }
export const lentLevel = (g: Game) => Math.max(4, Math.min(PET_MAX, Math.round(able(g) * 0.85)))
export const levelOf = (g: Game, id: string) => (isLent(id) ? lentLevel(g) : g.petLevel(id))
export const wearing = (g: Game, pet: string) => Object.entries(g.s.arena.collars).find(([, p]) => p === pet)?.[0]
/** the chosen three, with somebody from the ring in any empty place */
export function teamOf(g: Game): string[] {
  const t = g.s.arena.team.filter((id) => id in g.s.pets || (isLent(id) && pack(g).length < 3))
  for (const p of pack(g).sort((a, b) => g.petLevel(b.id) - g.petLevel(a.id))) if (t.length < 3 && !t.includes(p.id)) t.push(p.id)
  for (const l of LENT) if (t.length < 3 && !t.includes(l.id)) t.push(l.id)
  return t.slice(0, 3)
}
/** puts somebody in a place; whoever was there goes where they came from */
export function place(g: Game, i: number, id: string): Ok {
  if (!(id in g.s.pets) && !isLent(id)) return no('You have not met them yet')
  const t = teamOf(g), at = t.indexOf(id)
  if (at >= 0) t[at] = t[i]
  t[i] = id
  g.s.arena.team = t
  g.touch()
  return yes
}
export const mySide = (g: Game): Side => side(g.s.name, heroArt(g.s.look.skin), teamOf(g).map((id) => [id, levelOf(g, id), wearing(g, id)] as const))
export const sideLevel = (s: Side) => s.team.reduce((t, x) => t + x.level, 0) / Math.max(1, s.team.length)

export const cupsWon = (g: Game) => CUPS.filter((c) => c.rivals.every((r) => g.s.arena.beat[r.id])).length
/** the rival whose turn it is, or nobody when they have all been beaten */
export const nextRival = (g: Game) => { for (const c of CUPS) for (const r of c.rivals) if (!g.s.arena.beat[r.id]) return r; return null }
export const canFace = (g: Game, rival: string) => !!g.s.arena.beat[rival] || nextRival(g)?.id === rival
export const rivalSide = (id: string) => { const r = RIVAL[id]; return side(r.who, r.art, r.team) }
export const paidLeft = (g: Game) => { fresh(g); return Math.max(0, PAID - g.s.arena.paid) }
const fresh = (g: Game) => { const a = g.s.arena, d = g.s.daily.day; if (a.day !== d) { a.day = d; a.paid = 0 } }

/** somebody from the village, a little better than the last one */
export function challenger(g: Game): Side {
  const a = g.s.arena, rng = new Rng((g.s.created ^ (a.run * 7717) ^ ((a.won + a.lost) * 131) ^ 0x3c6ef372) >>> 0)
  for (let i = 0; i < 5; i++) rng.next()
  const L = sideLevel(mySide(g)) * 0.92 + a.run * 0.9, all = PETS.filter((p) => p.id !== 'thunder').map((p) => p.id), team: [string, number, string?][] = []
  const size = L < 5 && a.run < 2 ? 2 : 3
  while (team.length < size) { const id = all.splice(Math.floor(rng.next() * all.length), 1)[0]; team.push([id, Math.max(2, Math.round(L + rng.next() * 3 - 1.5)), a.run > 4 && rng.next() < 0.12 * (a.run - 4) ? COLLARS[Math.floor(rng.next() * COLLARS.length)].id : undefined]) }
  return side(VILLAGERS[Math.floor(rng.next() * VILLAGERS.length)], `people/hero_${1 + Math.floor(rng.next() * 8)}`, team)
}

export interface Prize { win: boolean; gold: number; ribbons: number; xp: number; cup?: number; first?: boolean; pet?: string; run?: number; best?: boolean }
export type Against = { rival: string } | { villager: true } | { player: string }
/** what a finished bout was worth. Nothing is taken for losing */
export function settle(g: Game, b: Bout, who: Against): Prize {
  const a = g.s.arena, win = b.over === 'win', L = sideLevel(b.them), out: Prize = { win, gold: 0, ribbons: 0, xp: 0 }
  fresh(g)
  let share = 0.2
  if ('rival' in who) {
    const r = RIVAL[who.rival]
    if (win) {
      const first = !a.beat[r.id], n = cupOf(r.id)
      a.beat[r.id] = (a.beat[r.id] ?? 0) + 1
      if (first) {
        out.first = true; share = 1.6
        out.ribbons = 12 + n * 6 + CUPS[n].rivals.indexOf(r) * 3
        out.gold = purse(g) * (2 + n)
        g.stat('rivals')
        if (CUPS[n].rivals.every((x) => a.beat[x.id])) { out.cup = n; out.ribbons += 20 + n * 10; g.stat('petcups'); g.dirty(); if (n === CUPS.length - 1 && !('thunder' in g.s.pets)) { g.findPet('thunder'); out.pet = 'thunder' } }
      }
    }
  } else {
    const paid = a.paid < PAID
    if (paid && win) { a.paid++; share = 1; out.ribbons = PAY + Math.min(4, Math.floor(('villager' in who ? a.run : 3) / 3)); out.gold = purse(g) }
    if ('villager' in who) {
      if (win) { a.run++; out.run = a.run; const top = Math.round(L); if (top > a.best) { a.best = top; out.best = true } } else { out.run = a.run; a.run = 0 }
    } else if (win && !a.over.includes(who.player)) { a.over = [who.player, ...a.over].slice(0, 100); g.stat('petfriends') }
  }
  if (win) { a.won++; g.stat('bouts') } else { a.lost++; share = Math.min(share, 0.35) }
  out.xp = Math.round((150 + 48 * L) * share * (1 + g.mod('pet.xp') / 100))
  for (const id of teamOf(g)) if (id in g.s.pets) grow(g, id, out.xp)
  if (out.gold) g.gold(out.gold)
  a.ribbons += out.ribbons
  g.check()
  g.touch()
  return out
}
function grow(g: Game, id: string, n: number) { const was = g.petLevel(id); g.s.pets[id] += n; const now = g.petLevel(id); if (now > was) { if (g.s.petOut.includes(id)) g.dirty(); if (now % 5 === 0 || now === TRICK_2 || now === GROWN) g.toast(`${PET[id].name} is level ${now}`, 'gold', PET[id].icon) } }

// ---------------------------------------------------------------- the yard, the stall, and what it all adds up to
export const yardSlots = (g: Game) => YARD[cupsWon(g)]
export function practise(g: Game, id: string): Ok {
  const y = g.s.arena.yard
  if (y.includes(id)) g.s.arena.yard = y.filter((x) => x !== id)
  else {
    if (!(id in g.s.pets)) return no('You have not met them yet')
    if (g.s.petOut.includes(id)) return no(`${PET[id].name} is out with you, and learning already`)
    if (y.length >= yardSlots(g)) { if (yardSlots(g) === 1) y.length = 0; else return no('The practice yard is full') }
    g.s.arena.yard = [...y, id]
  }
  g.touch()
  return yes
}
/** practising goes on whatever the hero is doing, at the same pace as being out */
export function yardTick(g: Game, ms: number) { const y = g.s.arena.yard; if (!y.length) return; const n = (ms / 1000) * (1 + g.mod('pet.xp') / 100); for (const id of y) if (id in g.s.pets && !g.s.petOut.includes(id)) g.s.pets[id] += n }
export function buyCollar(g: Game, id: string): Ok {
  const c = COLLAR[id], a = g.s.arena
  if (!c || id in a.collars) return no('You have that one')
  if (a.ribbons < c.price) return no('Not enough ribbons')
  a.ribbons -= c.price; a.collars[id] = ''
  g.touch()
  return yes
}
/** one collar each */
export function wear(g: Game, id: string, pet: string): Ok {
  const a = g.s.arena
  if (!(id in a.collars)) return no('You do not have that one')
  if (pet && isLent(pet)) return no('They are only on loan')
  if (pet) for (const k in a.collars) if (a.collars[k] === pet) a.collars[k] = ''
  a.collars[id] = pet
  g.touch()
  return yes
}
export function treat(g: Game, pet: string): Ok {
  const a = g.s.arena
  if (!(pet in g.s.pets)) return no('You have not met them yet')
  if (g.petLevel(pet) >= PET_MAX) return no('Full to the ears')
  if (a.ribbons < TREAT.price) return no('Not enough ribbons')
  a.ribbons -= TREAT.price
  grow(g, pet, TREAT.xp)
  g.touch()
  return yes
}
export const arenaMods = (g: Game, add: (m: Mods | undefined, k?: number) => void) => { for (const c of CUPS) if (c.rivals.every((r) => g.s.arena.beat[r.id])) add(c.mods) }

// ---------------------------------------------------------------- teams sent to and from other players
export type Sent = [pet: string, level: number, collar: string][]
export const sentTeam = (g: Game): Sent => teamOf(g).filter((id) => !isLent(id)).map((id) => [id, g.petLevel(id), wearing(g, id) ?? ''])
/** whatever arrives is made into something that can be fought, or nothing */
export function readTeam(x: unknown): Sent {
  if (!Array.isArray(x)) return []
  const out: Sent = []
  for (const y of x.slice(0, 3)) if (Array.isArray(y) && typeof y[0] === 'string' && y[0] in PET && !out.some((o) => o[0] === y[0])) out.push([y[0], Math.max(1, Math.min(PET_MAX, Math.floor(Number(y[1]) || 1))), typeof y[2] === 'string' && y[2] in COLLAR ? y[2] : ''])
  return out
}
