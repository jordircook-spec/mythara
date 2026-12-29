/** The long road: rebuilding the kingdoms, the almanac, the great hunt and laurels. What the player can do in each, and what each gives. */
import { ITEMS } from '../data/items'
import { BOSSES, mobHit, mobHp } from '../data/monsters'
import { ALMANAC, CRATE_DAYS, HUNT_LIFE, HUNT_MARKS, HUNT_TITLES, KINGDOM, KINGDOMS, laurelMods, LAUREL_XP, OMENS, PAGES, WORKS_TOTAL, type Festival, type Kingdom, type Work } from '../data/road'
import { SKILL, SKILL_IDS } from '../data/skills'
import type { Game, Ok } from './game'
import { hash, Rng } from './rng'
import type { Mods, SkillId } from './types'
import { TOP_LEVEL, xpFor } from './xp'

const yes: Ok = { ok: true }
const no = (why: string): Ok => ({ ok: false, why })
const DAY = 86_400_000

/** everything the long road adds to the hero's bonuses */
export function roadMods(g: Game, add: (m: Mods | undefined, k?: number) => void) {
  const s = g.s
  for (const k of KINGDOMS) { const n = worksDone(g, k.id); for (let i = 0; i < n; i++) add(k.works[i].mods); if (n >= k.works.length) add(k.whole.mods) }
  for (const f of ALMANAC) if (s.almanac.stamps[f.id]?.length) add(f.keep.mods)
  const p = pagesDone(g)
  for (const x of PAGES) if (p >= x.n) add(x.mods)
  const life = s.stats.trophies ?? 0
  for (const x of HUNT_LIFE) if (life >= x.n) add(x.mods)
  for (const k of SKILL_IDS) { const n = laurels(g, k); if (n) add(laurelMods(k), n) }
}

// ---------------------------------------------------------------- the nine kingdoms
export const worksDone = (g: Game, id: string) => g.s.road.works[id] ?? 0
export const worksTotal = (g: Game) => KINGDOMS.reduce((t, k) => t + worksDone(g, k.id), 0)
export const whole = (g: Game, id: string) => worksDone(g, id) >= KINGDOM[id].works.length
export const kingdomsWhole = (g: Game) => KINGDOMS.filter((k) => whole(g, k.id)).length
export function canStart(g: Game, k: Kingdom): Ok {
  if (g.total() < k.total) return no(`Needs total level ${k.total}`)
  if (!g.s.regions[k.region]) return no('Find the way there first')
  return yes
}
export const work = (g: Game, id: string): Work | undefined => KINGDOM[id].works[worksDone(g, id)]
export const given = (g: Game, id: string, item: string) => g.s.road.given[id]?.[item] ?? 0
/** how much of the current work's materials has been handed over, 0 to 1, by worth of each pile */
export function workPct(g: Game, id: string) {
  const w = work(g, id)
  return w ? w.cost.reduce((t, [i, n]) => t + Math.min(1, given(g, id, i) / n), 0) / w.cost.length : 1
}
/** what is in the bank and may be given: locked things stay where they are */
const spare = (g: Game, item: string) => (g.s.locked[item] ? 0 : g.count(item))
export const canGive = (g: Game, id: string) => { const w = work(g, id); return !!w && canStart(g, KINGDOM[id]).ok && w.cost.some(([i, n]) => given(g, id, i) < n && spare(g, i) > 0) }
/** hands over everything on the list that is in the bank, or one kind of it */
export function giveTo(g: Game, id: string, only?: string): Ok {
  const k = KINGDOM[id], w = work(g, id), c = canStart(g, k)
  if (!c.ok) return c
  if (!w) return no('It is finished')
  const pot = (g.s.road.given[id] ??= {})
  let sum = 0
  for (const [i, n] of w.cost) {
    if (only && only !== i) continue
    const x = Math.min(n - (pot[i] ?? 0), only ? g.count(i) : spare(g, i))
    if (x > 0 && g.take(i, x)) { pot[i] = (pot[i] ?? 0) + x; sum += x }
  }
  if (!sum) return no('You have nothing they need just now')
  g.stat('givenGoods', sum)
  g.touch()
  return yes
}
export function canRaise(g: Game, id: string): Ok {
  const w = work(g, id), c = canStart(g, KINGDOM[id])
  if (!c.ok) return c
  if (!w) return no('It is finished')
  for (const [i, n] of w.cost) if (given(g, id, i) < n) return no(`Still needs ${(n - given(g, id, i)).toLocaleString('en-GB')} ${ITEMS[i].name}`)
  if (g.level(w.skill) < w.level) return no(`Needs ${SKILL[w.skill].name} ${w.level}`)
  if (g.s.gold < w.gold) return no(`Needs ${w.gold.toLocaleString('en-GB')} gold`)
  return yes
}
export const workXp = (w: Work) => Math.round(w.level * w.level * 14 + 250)
export function raise(g: Game, id: string): Ok {
  const c = canRaise(g, id), k = KINGDOM[id], w = work(g, id)!
  if (!c.ok) return c
  g.gold(-w.gold)
  delete g.s.road.given[id]
  g.s.road.works[id] = worksDone(g, id) + 1
  g.dirty()
  g.addXp(w.skill, workXp(w))
  g.seasonXp(200)
  g.stat('works')
  if (whole(g, id)) {
    if (!g.s.road.sent) g.s.road.sent = dayNo(g)
    title(g, k.whole.title)
    g.stat('kingdoms')
  }
  g.emit({ type: 'work', id, n: worksDone(g, id) })
  g.check()
  g.touch()
  return yes
}
const title = (g: Game, t?: string) => { if (t) g.s.season.titles = [...new Set([...g.s.season.titles, t])] }
const dayNo = (g: Game) => { const d = g.today(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY) }
/** days of crates waiting; they keep for two weeks, so a few days off costs nothing */
export const crateDays = (g: Game) => (kingdomsWhole(g) && g.s.road.sent ? Math.max(0, Math.min(CRATE_DAYS, dayNo(g) - g.s.road.sent)) : 0)
export function crateOf(g: Game): { gold: number; items: [string, number][] } {
  const d = crateDays(g), sum: Record<string, number> = {}
  let gold = 0
  for (const k of KINGDOMS) if (whole(g, k.id)) { gold += k.sends.gold * d; for (const [i, n] of k.sends.items) sum[i] = (sum[i] ?? 0) + n * d }
  return { gold, items: Object.entries(sum) }
}
export function openCrates(g: Game): Ok {
  if (!crateDays(g)) return no('Nothing has come yet today')
  const c = crateOf(g)
  g.s.road.sent = dayNo(g)
  g.gold(c.gold)
  for (const [i, n] of c.items) g.give(i, n)
  g.stat('crates')
  g.emit({ type: 'opened', what: 'items/casket_2', gold: c.gold, items: c.items.map(([item, n]) => ({ item, n })) })
  g.check()
  g.touch()
  return yes
}

// ---------------------------------------------------------------- the almanac
export const festivalNow = (g: Game): Festival => ALMANAC[g.today().getMonth()]
export const pagesDone = (g: Game) => ALMANAC.reduce((t, f) => t + (g.s.almanac.stamps[f.id]?.length ?? 0), 0)
/** turns the page when the month does */
export function turnPage(g: Game) {
  const d = g.today(), key = `${d.getFullYear()}-${d.getMonth() + 1}`
  if (g.s.almanac.key === key) return
  const f = ALMANAC[d.getMonth()]
  g.s.almanac.key = key
  g.s.almanac.tasks = f.tasks.map((x) => ({ from: g.s.stats[x.stat] ?? 0 }))
  g.touch()
}
export const pageLeft = (g: Game, i: number) => { const x = festivalNow(g).tasks[i], from = g.s.almanac.tasks[i]?.from ?? 0; return Math.min(x.goal, Math.max(0, (g.s.stats[x.stat] ?? 0) - from)) }
export const pagePay = (g: Game) => ({ gold: 500 + g.total() * 60, season: 400 })
export const pageReady = (g: Game) => festivalNow(g).tasks.filter((x, i) => !g.s.almanac.tasks[i]?.claimed && pageLeft(g, i) >= x.goal).length
export const pageWhole = (g: Game) => g.s.almanac.tasks.length > 0 && g.s.almanac.tasks.every((x) => x.claimed)
export function claimPage(g: Game, i: number): Ok {
  const f = festivalNow(g), x = g.s.almanac.tasks[i]
  if (!x || x.claimed) return no('Already claimed')
  if (pageLeft(g, i) < f.tasks[i].goal) return no('Not finished yet')
  x.claimed = 1
  const pay = pagePay(g)
  g.earn(pay.gold)
  g.seasonXp(pay.season)
  if (pageWhole(g)) {
    const year = g.today().getFullYear(), was = pagesDone(g), l = (g.s.almanac.stamps[f.id] ??= []), first = !l.length
    if (!l.includes(year)) l.push(year)
    g.stat('pages')
    g.give(g.total() > 1200 ? 'casket_4' : g.total() > 400 ? 'casket_3' : 'casket_2', 1, true)
    for (const p of PAGES) if (p.n > was && p.n <= pagesDone(g)) title(g, p.title)
    g.toast(first ? `${f.keep.name} is yours: ${f.keep.text}` : `${f.name}, ${year}: the page is stamped`, 'gold', `almanac/${f.id}`)
    g.dirty()
  }
  g.check()
  g.touch()
  return yes
}

// ---------------------------------------------------------------- the great hunt
/** the beast and its omen for a week, the same for everybody */
export function huntOf(week: string) {
  const r = new Rng(hash(`hunt ${week}`)), list = BOSSES.filter((b) => !['uncounted', 'nulvareth', 'ringmaster', 'crooked_hind'].includes(b.id))
  return { beast: r.pick(list), omen: r.pick(OMENS) }
}
export const huntNow = (g: Game) => huntOf(g.s.daily.week)
export const huntBest = (g: Game) => g.s.hunt.best
/** ranks open to you: any up to one past your best */
export const huntTop = (g: Game) => g.s.hunt.best + 1
export const huntLevel = (rank: number) => Math.round(10 + rank * 2.4)
export function huntFoe(g: Game, rank: number) {
  const { beast, omen } = huntNow(g), L = huntLevel(rank)
  return { id: beast.id, scale: (mobHit(L) / mobHit(beast.level)) * 0.94, level: L, hp: Math.round(mobHp(L) * 3 * omen.hp), omen: omen.id }
}
export const huntPay = (g: Game, mark: number) => ({ gold: Math.round((400 + mark * mark * 260) * (1 + g.mod('gold.all') / 100)), marks: 3 + mark, casket: mark >= 40 ? 'casket_4' : mark >= 16 ? 'casket_3' : mark >= 5 ? 'casket_2' : 'casket_1' })
/** the marks this week that have not paid out yet, lowest first */
export const huntMarks = (g: Game) => (g.s.hunt.week === g.s.daily.week ? g.s.hunt.paid : 0)
export function huntWon(g: Game, rank: number) {
  const h = g.s.hunt
  if (h.week !== g.s.daily.week) { h.week = g.s.daily.week; h.paid = 0; h.top = 0 }
  g.stat('trophies')
  h.top = Math.max(h.top, rank)
  if (rank > h.best) { h.best = rank; g.s.stats.huntbest = rank; for (const x of HUNT_TITLES) if (x.n === rank) { title(g, x.title); g.toast(`The Great Hunt: you may now sign yourself “${g.s.name} ${x.title}”`, 'gold', 'items/slayers_ring') } }
  for (const m of HUNT_MARKS) if (m > h.paid && rank >= m) {
    const p = huntPay(g, m)
    h.paid = m
    g.gold(p.gold); g.give('slayer_mark', p.marks); g.give(p.casket, 1, true); g.seasonXp(80)
    g.toast(`Rank ${m} this week: ${p.gold.toLocaleString('en-GB')} gold, ${p.marks} Slayer Marks and a casket`, 'gold', 'items/slayer_mark')
  }
  if (HUNT_LIFE.some((x) => x.n === g.s.stats.trophies)) { g.toast(`${g.s.stats.trophies} trophies: ${HUNT_LIFE.find((x) => x.n === g.s.stats.trophies)!.text}, for good`, 'gold', 'items/slayers_ring'); g.dirty() }
  g.check()
}
export const huntReward = (rank: number) => HUNT_MARKS.includes(rank)

// ---------------------------------------------------------------- past level 200
export const laurels = (g: Game, k: SkillId) => Math.max(0, Math.floor((g.s.xp[k] - xpFor(TOP_LEVEL)) / LAUREL_XP))
export const laurelsTotal = (g: Game) => SKILL_IDS.reduce((t, k) => t + laurels(g, k), 0)
export const laurelPct = (g: Game, k: SkillId) => { const x = g.s.xp[k] - xpFor(TOP_LEVEL); return x < 0 ? 0 : ((x % LAUREL_XP) / LAUREL_XP) * 100 }
export { WORKS_TOTAL }
