/** The harbour, the guild hall, the fair, the enchanter's table and the bestiary: what the player can do in each, and what each gives. */
import { BY_SKILL } from '../data/activities'
import { FAMILY_LIST, FAMILY_PCT, NOTES, NOTE_PCT } from '../data/beasts'
import { FIRST_PAY, GAME, GAMES, MEDAL_PAY, PAID_GOES, type GameId } from '../data/fair'
import { DOUBLE_JOBS, GUILD, GUILDS, JOB_REP, OPEN_JOBS, REP, type GuildId } from '../data/guilds'
import { CURIO_PCT, HOLD_ROLLS, LAMP_PCT, PART, SAIL_PCT, VOYAGE, VOYAGES, type PartId } from '../data/harbour'
import { ITEMS } from '../data/items'
import { BOSSES, MONSTER, MONSTERS } from '../data/monsters'
import { ARTISAN, SKILL } from '../data/skills'
import { RANK_COST, SOCKET, SOCKETS } from '../data/table'
import { DUNGEONS } from '../data/world'
import type { Game, Ok } from './game'
import type { Job } from './state'
import type { Activity, Mods, SkillId } from './types'

const yes: Ok = { ok: true }
const no = (why: string): Ok => ({ ok: false, why })
const HOUR = 3_600_000

/** everything these places add to the hero's bonuses */
export function placeMods(g: Game, add: (m: Mods | undefined, k?: number) => void) {
  const s = g.s
  for (const id in s.harbour.curios) add(VOYAGE[id]?.curio.mods)
  for (const x of GUILDS) for (const r of x.ranks) if ((s.guilds.rep[x.id] ?? 0) >= r.rep) add(r.mods)
}
export function tableMods(g: Game, add: (m: Mods | undefined, k?: number) => void, power: number) {
  const t = g.s.table
  for (const k of SOCKETS) { const id = t.sockets[k.id]; if (id) add(ITEMS[id]?.sigil?.mods, (t.ranks[id] ?? 0) * (1 + power / 100)) }
}

// ---------------------------------------------------------------- bestiary
/** how many notes have been written about a creature, 0 to 5 */
export function noteOf(g: Game, id: string) {
  const n = g.s.kills[id] ?? 0, col = MONSTER[id].boss ? 2 : 1
  let r = 0
  while (r < NOTES.length && n >= (NOTES[r][col] as number)) r++
  return r
}
const FAMILY_OF = Object.fromEntries(FAMILY_LIST.flatMap((f) => f.beasts.map((m) => [m.id, f])))
export function familyPct(g: Game, family: string) {
  const f = FAMILY_LIST.find((x) => x.id === family)
  if (!f) return 0
  const low = Math.min(...f.beasts.map((m) => noteOf(g, m.id)))
  return FAMILY_PCT.filter(([n]) => low >= n).at(-1)?.[1] ?? 0
}
/** extra damage against one creature, in percent */
export function beastPct(g: Game, id: string) { return Math.max(0, noteOf(g, id) - 1) * NOTE_PCT + (FAMILY_OF[id] ? familyPct(g, FAMILY_OF[id].id) : 0) }
export const notesTotal = (g: Game) => FAMILY_LIST.reduce((t, f) => t + f.beasts.reduce((n, m) => n + noteOf(g, m.id), 0), 0)

// ---------------------------------------------------------------- the enchanter's table
export const rankOf = (g: Game, id: string) => g.s.table.ranks[id] ?? 0
/** presses more of a sigil into the table: the first teaches it, the rest make it stronger */
export function press(g: Game, id: string): Ok {
  const r = rankOf(g, id), cost = RANK_COST[r]
  if (!ITEMS[id]?.sigil) return no('That is not a sigil')
  if (cost === undefined) return no('It is as strong as it will go')
  if (!g.has(id, cost)) return no(`You need ${cost} ${ITEMS[id].name}`)
  g.take(id, cost)
  g.s.table.ranks[id] = r + 1
  g.stat('pressed')
  if (r + 1 === RANK_COST.length) g.stat('sigilsFull')
  if (!r) { const free = SOCKETS.find((k) => k.kind === ITEMS[id].sigil!.socket && !g.s.table.sockets[k.id] && g.level('enchanting') >= k.level); if (free) g.s.table.sockets[free.id] = id }
  g.dirty()
  g.check()
  return yes
}
export function place(g: Game, socket: string, id: string | null): Ok {
  const k = SOCKET[socket], t = g.s.table
  if (g.level('enchanting') < k.level) return no(`Needs Enchanting ${k.level}`)
  if (!id) { delete t.sockets[socket]; g.dirty(); return yes }
  if (!rankOf(g, id)) return no('Press it into the table first')
  if (ITEMS[id].sigil!.socket !== k.kind) return no('It does not fit there')
  for (const x in t.sockets) if (t.sockets[x] === id) delete t.sockets[x]
  t.sockets[socket] = id
  g.dirty()
  return yes
}

// ---------------------------------------------------------------- the harbour
export function improve(g: Game, id: PartId): Ok {
  const h = g.s.harbour, t = PART[id].tiers[h.ship[id] ?? 0]
  if (!t) return no('There is nothing left to improve')
  if (g.level('sailing') < t.level) return no(`Needs Sailing ${t.level}`)
  if (g.s.gold < t.gold) return no('Not enough gold')
  for (const [i, n] of t.cost) if (!g.has(i, n)) return no(`You need ${n} ${ITEMS[i].name}`)
  for (const [i, n] of t.cost) g.take(i, n)
  g.gold(-t.gold)
  h.ship[id] = (h.ship[id] ?? 0) + 1
  g.stat('shipwork')
  g.addXp('sailing', t.level * t.level * 5 + 80)
  g.dirty()
  g.check()
  return yes
}
export const voyageMs = (g: Game, id: string) => (VOYAGE[id].hours * HOUR) / (1 + (SAIL_PCT[g.s.harbour.ship.sails ?? 0] + g.mod('voyage.speed')) / 100)
export const voyageRolls = (g: Game, id: string) => VOYAGE[id].rolls + HOLD_ROLLS[g.s.harbour.ship.hold ?? 0]
export const lamp = (g: Game) => LAMP_PCT[g.s.harbour.ship.lantern ?? 0]
/** the chance of the keepsake on the next visit: it climbs, and a fourth visit always finds it */
export const curioPct = (g: Game, id: string) => (id in g.s.harbour.curios ? 0 : Math.min(100, CURIO_PCT * (1 + lamp(g) / 100) * (1 + (g.s.harbour.been[id] ?? 0) * 0.75)))
export function canSail(g: Game, id: string): Ok {
  const v = VOYAGE[id], h = g.s.harbour
  if (g.level('sailing') < v.level) return no(`Needs Sailing ${v.level}`)
  if ((h.ship.hull ?? 0) < v.hull) return no(`Needs a better hull: ${PART.hull.tiers[v.hull - 1].name}`)
  return yes
}
export function setSail(g: Game, id: string): Ok {
  const c = canSail(g, id), h = g.s.harbour
  if (!c.ok) return c
  if (h.out) return no('She is already at sea')
  for (const [i, n] of VOYAGE[id].cost) if (!g.has(i, n)) return no(`You need ${n} ${ITEMS[i].name}`)
  for (const [i, n] of VOYAGE[id].cost) g.take(i, n)
  h.out = { id, at: g.s.clock, ms: voyageMs(g, id) }
  g.touch()
  return yes
}
export const home = (g: Game) => { const o = g.s.harbour.out; return !!o && g.s.clock - o.at >= o.ms }
export function unload(g: Game): Ok {
  const h = g.s.harbour, o = h.out
  if (!o || !home(g)) return no('She is not back yet')
  const v = VOYAGE[o.id], got: Record<string, { n: number; rare?: boolean }> = {}
  const put = (item: string, n: number, rare?: boolean) => { const x = (got[item] ??= { n: 0, rare }); x.n += n; g.give(item, n, rare) }
  for (let i = voyageRolls(g, o.id); i-- > 0;) { const d = g.rng.pick(v.drops); if (g.rng.oneIn(g.dropOdds(d, lamp(g)))) put(d.item, g.rng.int(d.min, d.max), d.rare) }
  if (!Object.keys(got).length) put(v.drops[0].item, v.drops[0].max)
  const curio = g.rng.chance(curioPct(g, o.id))
  h.been[o.id] = (h.been[o.id] ?? 0) + 1
  h.log = [{ id: o.id, at: g.s.clock, line: (h.been[o.id] - 1) % v.log.length, ...(curio && { curio: 1 as const }) }, ...h.log].slice(0, 60)
  h.out = null
  if (curio) { h.curios[o.id] = 1; g.stat('curios'); g.dirty() }
  g.addXp('sailing', (5200 + 620 * v.level + 4.2 * v.level * v.level) * v.hours * 0.4)
  g.stat('voyages')
  g.count_('voyage', o.id, 1)
  g.emit({ type: 'opened', what: `voyages/${o.id}`, gold: 0, items: Object.entries(got).map(([item, x]) => ({ item, n: x.n, rare: x.rare })) })
  g.s.rng = g.rng.s
  g.check()
  return yes
}

// ---------------------------------------------------------------- the guild hall
export const rep = (g: Game, id: GuildId) => g.s.guilds.rep[id] ?? 0
export const rankNo = (g: Game, id: GuildId) => REP.filter((n) => rep(g, id) >= n).length
const round = (n: number) => (n > 400 ? Math.round(n / 50) * 50 : n > 60 ? Math.round(n / 10) * 10 : Math.max(3, n > 20 ? Math.round(n / 5) * 5 : Math.round(n)))
const TEN = 10 * 60_000
/** something the player could do now, near the top of what they can do */
function pickAct(g: Game, skills: SkillId[]): Activity | undefined {
  const list = skills.flatMap((k) => { const l = BY_SKILL[k].filter((a) => !a.survey && !a.req && g.canDo(a).ok && !(a.gold && a.gold[0] < 0 && !a.outputs)); return l.slice(-4) })
  return list.length ? g.rng.pick(list) : undefined
}
const FIELD: SkillId[] = ['woodcutting', 'mining', 'fishing', 'foraging', 'hunter', 'beekeeping', 'ranching', 'diving']
export function newJob(g: Game, id: GuildId, not: string[] = []): Job {
  const job = (text: string, stat: string, goal: number, icon: string): Job => ({ text, stat, goal, icon, from: g.s.stats[stat] ?? 0 })
  let j: Job | null = null
  for (let i = 0; i < 12 && (!j || not.includes(j.stat)); i++) {
    if (id === 'makers' || id === 'gatherers') {
      const a = pickAct(g, id === 'makers' ? ARTISAN.filter((k) => k !== 'construction') : FIELD)
      if (a) { const n = round(TEN / Math.max(2400, g.rate(a).ms)); j = job(`${SKILL[a.skill].name}: ${a.name}, ${n} times`, `act:${a.id}`, n, a.icon) }
    } else if (id === 'fighters') {
      const cb = g.combatLevel(), foes = MONSTERS.filter((m) => !m.boss && g.s.regions[m.region] && !(m.slayer && m.slayer > g.level('slayer')) && m.level <= cb * 1.1 + 6 && m.level >= Math.min(cb * 0.5, 80)), roll = g.rng.next()
      const big = BOSSES.filter((m) => g.s.kills[m.id] && g.s.regions[m.region]), halls = DUNGEONS.filter((d) => !d.endless && !d.key && g.meets(d.req) && d.level <= cb)
      if (roll < 0.2 && big.length) { const m = g.rng.pick(big); j = job(`Defeat ${m.name} ${3} times`, `kill:${m.id}`, 3, m.art) }
      else if (roll < 0.32 && halls.length) { const d = g.rng.pick(halls); j = job(`Clear ${d.name}`, `dungeon:${d.id}`, 1, `dungeons/${d.id}`) }
      else { const m = g.rng.pick(foes.length ? foes : MONSTERS.filter((x) => x.region === 'hearthmere' && !x.boss)), n = 15 + g.rng.int(0, 3) * 5; j = job(`Defeat ${n} × ${m.name}`, `kill:${m.id}`, n, m.art) }
    } else {
      const able = (k: SkillId) => BY_SKILL[k].filter((x) => g.canDo(x).ok).at(-1)
      const did = (k: SkillId, words: (n: number) => string): (() => Job)[] => { const a = able(k); if (!a) return []; const n = round(TEN / Math.max(2400, a.ms)); return [() => job(words(n), `did:${k}`, n, `skills/${k}`)] }
      const all: (() => Job)[] = [
        ...did('cartography', (n) => `Work on your maps ${n} times`), ...did('sailing', (n) => `Make ${n} short sailings`), ...did('stargazing', (n) => `Watch the sky ${n} times`), ...did('archaeology', (n) => `Dig ${n} times`),
        () => job('Find 2 fallen stars', 'stars', 2, 'items/star_fragment'), () => job('Bring an expedition home', 'expeditions', 1, 'items/drowned_compass'),
        ...(g.s.harbour.ship.hull ? [() => job('Bring the ship home from a voyage', 'voyages', 1, 'items/sea_chart')] : []), ...(g.s.stats.caskets ? [() => job('Open 2 caskets', 'caskets', 2, 'items/casket_1')] : []),
      ]
      j = g.rng.pick(all)()
    }
  }
  return j ?? job('Finish 100 actions of any kind', 'actions', 100, 'items/steel_pickaxe')
}
/** keeps every board full */
export function fillJobs(g: Game) {
  const b = g.s.guilds.jobs
  for (const x of GUILDS) { const l = (b[x.id] ??= []); while (l.length < OPEN_JOBS) l.push(newJob(g, x.id, l.map((j) => j.stat))) }
  g.s.rng = g.rng.s
}
export const jobDone = (g: Game, j: Job) => Math.min(j.goal, (g.s.stats[j.stat] ?? 0) - j.from)
export const jobReady = (g: Game) => GUILDS.reduce((t, x) => t + (g.s.guilds.jobs[x.id] ?? []).filter((j) => jobDone(g, j) >= j.goal).length, 0)
export const doubled = (g: Game, id: GuildId) => Math.max(0, DOUBLE_JOBS - (g.s.guilds.done[id] ?? 0))
export const jobPay = (g: Game, id: GuildId) => { const k = doubled(g, id) ? 2 : 1; return { rep: Math.round(JOB_REP * k * (1 + g.mod('guild.rep') / 100)), seals: k + Math.floor(rankNo(g, id) / 4), gold: (50 + g.total() * 5) * k } }
export function claimJob(g: Game, id: GuildId, i: number): Ok {
  const gu = g.s.guilds, j = gu.jobs[id]?.[i]
  if (!j || jobDone(g, j) < j.goal) return no('Not finished yet')
  const pay = jobPay(g, id), before = rankNo(g, id)
  gu.rep[id] = rep(g, id) + pay.rep
  gu.done[id] = (gu.done[id] ?? 0) + 1
  g.earn(pay.gold)
  g.give('guild_seal', pay.seals)
  g.stat('jobs')
  g.stat(`jobs:${id}`)
  g.seasonXp(60)
  const after = rankNo(g, id)
  if (after > before) {
    const r = GUILD[id].ranks[after - 1]
    if (r.title) g.s.season.titles = [...new Set([...g.s.season.titles, r.title])]
    g.toast(`${GUILD[id].short}: you are now ${/^[AEIOU]/.test(r.name) ? 'an' : 'a'} ${r.name}. ${r.text}`, 'gold', GUILD[id].icon)
    g.dirty()
  }
  gu.jobs[id]!.splice(i, 1)
  gu.jobs[id]!.splice(i, 0, newJob(g, id, [j.stat, ...gu.jobs[id]!.map((x) => x.stat)]))
  g.s.rng = g.rng.s
  g.check()
  g.touch()
  return yes
}
export const swapCost = (g: Game) => 30 + g.total() * 3
export function swapJob(g: Game, id: GuildId, i: number): Ok {
  const c = swapCost(g), l = g.s.guilds.jobs[id]!
  if (g.s.gold < c) return no('Not enough gold')
  g.gold(-c)
  l.splice(i, 1, newJob(g, id, l.map((j) => j.stat)))
  g.s.rng = g.rng.s
  g.touch()
  return yes
}

// ---------------------------------------------------------------- the fair
export const medalFor = (id: GameId, score: number) => GAME[id].medals.filter((m) => score >= m).length
export const goesLeft = (g: Game, id: GameId) => Math.max(0, PAID_GOES - (g.s.fair.goes[id] ?? 0))
export const medalsOf = (g: Game) => GAMES.reduce((t, x) => t + (g.s.fair.medals[x.id] ?? 0), 0)
/** pays out one go at a game and remembers the best */
export function finishGame(g: Game, id: GameId, score: number) {
  const f = g.s.fair, medal = medalFor(id, score), paid = goesLeft(g, id) > 0, had = f.medals[id] ?? 0, best = score > (f.best[id] ?? 0)
  let n = paid ? MEDAL_PAY[medal] : 0
  for (let m = had + 1; m <= medal; m++) n += FIRST_PAY[m]
  n = Math.round(n * (1 + g.mod('fair.tickets') / 100))
  if (paid) f.goes[id] = (f.goes[id] ?? 0) + 1
  if (best) f.best[id] = score
  if (medal > had) { f.medals[id] = medal; g.stat('medals', medal - had); if (medal === 3) g.stat('goldmedals') }
  g.stat('fairgoes')
  if (n) g.give('fair_ticket', n)
  if (!g.s.flags.fair_after_dark && GAMES.every((x) => (f.medals[x.id] ?? 0) >= 2)) { g.s.flags.fair_after_dark = 1; g.toast('There is one tent you had not noticed before.', 'gold', 'monsters/ringmaster') }
  if (GAMES.every((x) => (f.medals[x.id] ?? 0) >= 3)) g.findPet('second_prize')
  g.check()
  g.touch()
  return { medal, tickets: n, best, paid, first: medal > had }
}
export const voyagesSeen = (g: Game) => VOYAGES.filter((v) => g.s.harbour.been[v.id]).length
