/** Climbing the Eternal Trials: which floor comes next, what the house rules do to it, and what is waiting at the top. */
import { ITEMS } from '../data/items'
import { MONSTER, mobHit, mobHp } from '../data/monsters'
import { CLIMB_TITLES, FLOORS, GALLERIES, galleryAt, KEEPER_AT, LOST, pegsFor, PLACINGS, SNAIL, WINDS, type HouseRule, HOUSE_RULES, type RuleId, type Wind } from '../data/trials'
import type { Game, Ok } from './game'
import type { Style } from './types'

const yes: Ok = { ok: true }
const no = (why: string): Ok => ({ ok: false, why })
const DAY = 86_400_000

// ---------------------------------------------------------------- the week
/** the Monday a week's key stands for, as a day number */
export const mondayOf = (key: string) => { const [y, m, d] = key.slice(1).split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / DAY) }
const keyOf = (day: number) => { const d = new Date(day * DAY); return `w${d.getUTCFullYear()}-${d.getUTCMonth() + 1}-${d.getUTCDate()}` }
export const weekBefore = (key: string) => keyOf(mondayOf(key) - 7)
/** the week as the scorekeeper writes it */
export const isoWeek = (key: string) => new Date(mondayOf(key) * DAY).toISOString().slice(0, 10)
export const windOf = (key: string): Wind => { const n = Math.floor(mondayOf(key) / 7); return WINDS[((n % WINDS.length) + WINDS.length) % WINDS.length] }
export const windNow = (g: Game) => windOf(g.s.daily.week || 'w2026-12-28')

// ---------------------------------------------------------------- where you are
export const inTrials = (g: Game) => (g.s.fight?.dungeon === 'trials' ? g.s.fight.floor! : 0)
export const climbBest = (g: Game) => g.s.trials.best
/** the highest floor cleared since Monday */
export const climbWeek = (g: Game) => (g.s.trials.week === g.s.daily.week ? g.s.trials.top : 0)
/** you may begin at the foot of any gallery whose stairs you have already cleared */
export const starts = (g: Game) => GALLERIES.map((_, i) => i * 10 + 1).filter((f) => f === 1 || f - 1 <= g.s.trials.best)
export const startAt = (g: Game) => { const l = starts(g); return l.includes(g.s.trials.from) ? g.s.trials.from : l[l.length - 1] }

// ---------------------------------------------------------------- a floor
export const floorLevel = (floor: number) => Math.round(42 + floor * 1.72 + floor * floor * 0.0027)
const STYLES: Style[] = ['melee', 'ranged', 'magic']
const ROOF_PAIRS: [RuleId, RuleId][] = [['thin', 'waltz'], ['glass', 'lens'], ['hush', 'again'], ['steam', 'waltz'], ['mirror', 'glass'], ['thin', 'lens'], ['again', 'waltz'], ['hush', 'glass'], ['steam', 'again'], ['thin', 'glass']]
/** the house rules on a floor: one, or two up on the roof */
export function rulesAt(floor: number): RuleId[] { const r = galleryAt(floor).rule; return r === 'roof' ? ROOF_PAIRS[(floor - 1) % 10] : [r] }
/** the way of fighting that a floor has seen before, if that is the rule there */
export const shrugAt = (floor: number): Style | undefined => (rulesAt(floor).includes('mirror') && floor % 10 !== 0 ? STYLES[floor % 3] : undefined)
export const rulesText = (floor: number): HouseRule[] => rulesAt(floor).map((r) => HOUSE_RULES[r])
export interface Twist { mine: number; theirs: number; heal: number; speed: number; hp: number; shield: number; again: number; steam: number; hush: boolean; shrug?: Style; wind: Wind }
const PLAIN = { mine: 1, theirs: 1, heal: 1, speed: 1, hp: 1, shield: 0, again: 0, steam: 0, hush: false }
/** everything different about a floor, in numbers */
export function twist(g: Game, floor: number): Twist {
  const t: Twist = { ...PLAIN, wind: windNow(g) }
  for (const r of rulesAt(floor)) {
    if (r === 'thin') t.heal = 0.5
    else if (r === 'mirror') t.shrug = shrugAt(floor)
    else if (r === 'hush') t.hush = true
    else if (r === 'glass') { t.mine = 1.4; t.theirs = 1.4 }
    else if (r === 'steam') t.steam = 0.012
    else if (r === 'waltz') { t.speed = 1.33; t.hp = 0.75 }
    else if (r === 'again') t.again = 0.34
    else if (r === 'lens') t.shield = 0.34
  }
  if (t.wind.heal) t.heal *= 1 + t.wind.heal / 100
  return t
}
export const twistNow = (g: Game): Twist | null => { const f = inTrials(g); return f ? twist(g, f) : null }
/** how much of its strength a way of fighting keeps on a floor somebody has seen it on */
export const SHRUG = 0.55
/** whether prayers go unheard where you are standing */
export const hushed = (g: Game) => { const f = inTrials(g); return !!f && rulesAt(f).includes('hush') }

/** who is on a floor */
export function trialFoe(g: Game, floor: number) {
  const gal = galleryAt(floor), big = floor % 10 === 0, L = floorLevel(floor), t = twist(g, floor)
  const id = big ? gal.keeper : gal.foes[(floor * 3 + Math.floor(floor / 5)) % gal.foes.length], base = MONSTER[id]
  const hp = Math.round(mobHp(L) * (big ? 3.3 : 1.05) * t.hp)
  return { id, scale: mobHit(L) / mobHit(base.level), level: L, hp, shield: Math.round(hp * t.shield) }
}

// ---------------------------------------------------------------- what it gives
export const purse = (g: Game, floor: number) => ({ gold: Math.round((600 + floor * floor * 55) * (1 + g.mod('gold.all') / 100)), casket: floor >= 80 ? 'casket_4' : floor >= 40 ? 'casket_3' : floor >= 20 ? 'casket_2' : 'casket_1' })
const title = (g: Game, t: string) => { if (!g.s.season.titles.includes(t)) g.s.season.titles.push(t) }
/** a floor is behind you. True when it was the last one */
export function climbed(g: Game, floor: number): boolean {
  const t = g.s.trials, gal = galleryAt(floor), keeper = floor % 10 === 0
  if (t.week !== g.s.daily.week) { t.week = g.s.daily.week; t.top = 0; t.done = [] }
  g.stat('steps')
  // each floor pays its pegs once a week, wherever you began from
  if (!t.done.includes(floor)) {
    t.done.push(floor)
    g.give('brass_peg', pegsFor(floor))
    if (keeper) { const p = purse(g, floor); g.gold(p.gold); g.give(p.casket, 1, true); g.seasonXp(90); g.toast(`Floor ${floor} this week: ${p.gold.toLocaleString('en-GB')} gold, ${pegsFor(floor)} pegs and a casket`, 'gold', 'items/brass_peg') }
  }
  t.top = Math.max(t.top, floor)
  if (floor > t.best) {
    t.best = floor
    if (keeper) {
      g.give(gal.prize, 1, true)
      g.emit({ type: 'opened', what: MONSTER[gal.keeper].art, gold: 0, items: [{ item: gal.prize, n: 1, rare: true }] })
      if (gal.title) { title(g, gal.title); g.toast(`You may now sign yourself “${g.s.name} ${gal.title}”`, 'gold', 'season/title') }
      if (floor + 1 <= FLOORS) t.from = floor + 1
    }
  }
  if (floor >= SNAIL.from && g.rng.oneIn(SNAIL.odds / (1 + g.mod('pet.chance') / 100))) g.findPet('percival')
  g.check()
  return floor >= FLOORS
}

// ---------------------------------------------------------------- lost property, and last week
export const lostHave = (g: Game, id: string) => { const x = LOST.find((l) => l.id === id)!, se = g.s.season; return (x.kind === 'frame' ? se.frames : x.kind === 'banner' ? se.banners : se.titles).includes(id) }
export function claimLost(g: Game, id: string): Ok {
  const x = LOST.find((l) => l.id === id)
  if (!x) return no('Nothing of that name has been handed in')
  if (lostHave(g, id)) return no('You already have it')
  if (!g.has('brass_peg', x.price)) return no(`That is ${x.price} pegs`)
  g.take('brass_peg', x.price)
  const se = g.s.season
  ;(x.kind === 'frame' ? se.frames : x.kind === 'banner' ? se.banners : se.titles).push(id)
  g.stat('claimed')
  g.check()
  g.touch()
  return yes
}
export const placing = (rank: number) => PLACINGS.find((p) => rank <= p.to)!
/** last week's place, once. Who finished where is the scorekeeper's business */
export function takePlacing(g: Game, rank: number): Ok {
  const wk = weekBefore(g.s.daily.week)
  if (g.s.trials.prized === wk) return no('You have had that one')
  if (!(rank >= 1)) return no('You were not on the stairs last week')
  const p = placing(rank)
  g.s.trials.prized = wk
  g.give('brass_peg', p.pegs)
  if (p.title) title(g, p.title)
  if (rank === 1) g.stat('weekswon')
  g.check()
  g.touch()
  return yes
}
export const placingDue = (g: Game) => g.s.trials.prized !== weekBefore(g.s.daily.week)
export const prizeName = (id: string) => ITEMS[id].name
export { CLIMB_TITLES, KEEPER_AT }
