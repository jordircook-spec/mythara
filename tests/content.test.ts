import { describe, expect, it } from 'vitest'
import { ACTIVITY } from '../src/data/activities'
import { GAMES } from '../src/data/fair'
import { GUILDS } from '../src/data/guilds'
import { ITEMS } from '../src/data/items'
import { MONSTER } from '../src/data/monsters'
import { QUEST, QUESTS } from '../src/data/quests'
import { SOURCES } from '../src/data/registry'
import { ALMANAC, HUNT_MARKS, KINGDOMS, LAUREL_XP } from '../src/data/road'
import { SKILL_IDS } from '../src/data/skills'
import { DUNGEON } from '../src/data/world'
import { Game } from '../src/engine/game'
import { canRaise, canStart, claimPage, crateDays, festivalNow, giveTo, huntFoe, huntNow, huntOf, huntTop, laurels, openCrates, pageLeft, pagesDone, raise, whole, worksDone } from '../src/engine/road'
import { fillJobs, finishGame, goesLeft } from '../src/engine/places'
import { repair } from '../src/engine/save'
import { newSave } from '../src/engine/state'
import type { Quest, SkillId } from '../src/engine/types'
import { TOP_LEVEL, xpFor } from '../src/engine/xp'
import { arm, maxed } from './heroes'

const at = (g: Game, y: number, m: number, d: number) => { g.today = () => new Date(y, m - 1, d, 12); g.refreshDay() }
const fresh = (seed = 7) => { const g = new Game(newSave('Test', Date.UTC(2026, 0, 5), seed)); at(g, 2026, 1, 5); return g }
/** the most a quest of this kind may ask for without saying so at the start */
const CAP: Record<Quest['kind'], number> = { Beginner: 20, Intermediate: 50, Advanced: 72, Expert: 92, Grandmaster: 99 }
/** every requirement a quest carries, its own and those of the quests before it */
const chain = (q: Quest): Quest[] => [q, ...(q.req?.quest ? chain(QUEST[q.req.quest]) : [])]

describe('the quest book', () => {
  it('has at least 120 more quests than it did, each with its own name', () => {
    expect(QUESTS.length).toBeGreaterThanOrEqual(35 + 120)
    expect(new Set(QUESTS.map((q) => q.name)).size).toBe(QUESTS.length)
    expect(new Set(QUESTS.map((q) => q.blurb)).size).toBe(QUESTS.length)
  })
  it('says what level it wants before it asks for it', () => {
    const bad: string[] = []
    for (const q of QUESTS) for (const o of q.steps) {
      if (o.do !== 'act' || !o.activity) continue
      const a = ACTIVITY[o.activity], known = Math.max(CAP[q.kind], ...chain(q).map((x) => x.req?.skills?.[a.skill] ?? 0))
      if (a.level > known) bad.push(`${q.id}: ${o.activity} needs ${a.level}, and a ${q.kind} quest only promises ${known}`)
    }
    expect(bad).toEqual([])
  })
  it('never sends anyone somewhere they cannot go', () => {
    const bad: string[] = []
    const g = maxed()
    for (const q of QUESTS) for (const o of q.steps) {
      if (o.do === 'act' && o.activity && !g.canDo(ACTIVITY[o.activity]).ok) bad.push(`${q.id}: ${o.activity}: ${JSON.stringify(g.canDo(ACTIVITY[o.activity]))}`)
      if (o.do === 'kill' && o.monster && !MONSTER[o.monster]) bad.push(`${q.id}: ${o.monster}`)
      // a monster that a quest unlocks may not be asked for before that quest is done
      const need = o.do === 'kill' && o.monster ? MONSTER[o.monster].req?.quest : o.do === 'dungeon' ? DUNGEON[o.dungeon].req?.quest : undefined
      if (need && !chain(q).slice(1).some((x) => x.id === need)) bad.push(`${q.id}: needs ${need} done first`)
      if (o.do === 'bring' && !SOURCES[o.item]?.length) bad.push(`${q.id}: nowhere to get ${o.item}`)
      if (o.do === 'bring' && ITEMS[o.item].untradeable && o.n > 1 && !['meridian_shard'].includes(o.item) && ITEMS[o.item].type === 'relic') bad.push(`${q.id}: only one ${o.item} is ever found`)
    }
    expect(bad).toEqual([])
  })
  it('counts only things the game counts', () => {
    const g = maxed()
    for (const q of QUESTS) for (const o of q.steps) if (o.do === 'stat') { expect(o.n, q.id).toBeGreaterThan(0); expect(typeof g.measure(o.stat), `${q.id}: ${o.stat}`).toBe('number') }
  })
})

describe('the nine kingdoms', () => {
  it('can all be put back by someone with the skill and the goods, and stay put back', () => {
    const g = maxed()
    at(g, 2026, 3, 1)
    g.s.upgrades.bank = 40
    for (const k of KINGDOMS) {
      expect(canStart(g, k)).toEqual({ ok: true })
      for (const w of k.works) {
        g.s.gold = 1e9
        expect(canRaise(g, k.id).ok).toBe(false)
        for (const [i, n] of w.cost) g.give(i, n)
        expect(giveTo(g, k.id), `${k.id}: ${w.name}`).toEqual({ ok: true })
        expect(raise(g, k.id), `${k.id}: ${w.name}`).toEqual({ ok: true })
      }
      expect(whole(g, k.id)).toBe(true)
    }
    expect(g.measure('works')).toBe(81)
    expect(g.measure('kingdoms')).toBe(9)
    expect(crateDays(g)).toBe(0)
    at(g, 2026, 3, 4)
    expect(crateDays(g)).toBe(3)
    const was = g.s.gold
    expect(openCrates(g).ok).toBe(true)
    expect(g.s.gold - was).toBe(3 * KINGDOMS.reduce((t, k) => t + k.sends.gold, 0))
    expect(openCrates(g).ok).toBe(false)
    // two weeks are kept, no more
    at(g, 2026, 6, 1)
    expect(crateDays(g)).toBe(14)
    const back = new Game(repair(JSON.parse(JSON.stringify(g.s)))!)
    expect(back.measure('works')).toBe(81)
  })
  it('takes things a few at a time and never what is locked', () => {
    const g = maxed(), k = KINGDOMS[0], [item, n] = k.works[0].cost[0]
    at(g, 2026, 3, 1)
    g.s.bank = {}; g.s.order = []
    g.give(item, 5)
    g.s.locked[item] = 1
    expect(giveTo(g, k.id).ok).toBe(false)
    delete g.s.locked[item]
    expect(giveTo(g, k.id).ok).toBe(true)
    expect(g.count(item)).toBe(0)
    expect(g.s.road.given[k.id][item]).toBe(5)
    g.give(item, n * 2)
    giveTo(g, k.id)
    expect(g.count(item)).toBe(n + 5)
    expect(worksDone(g, k.id)).toBe(0)
  })
  it('gives nothing to someone who has not found the place', () => { const g = fresh(); expect(canStart(g, KINGDOMS[8]).ok).toBe(false); expect(giveTo(g, 'aurelion').ok).toBe(false) })
})

describe('the almanac', () => {
  it('turns with the month, counts from when the page was turned, and comes round again', () => {
    const g = fresh()
    expect(festivalNow(g).id).toBe('firstfoot')
    g.stat('did:mining', 500)
    at(g, 2026, 2, 1)
    expect(festivalNow(g).id).toBe('letters')
    for (const y of [2026, 2027]) for (const f of ALMANAC) {
      at(g, y, f.month, 3)
      f.tasks.forEach((t, i) => { expect(pageLeft(g, i)).toBe(0); expect(claimPage(g, i).ok).toBe(false); g.stat(t.stat, t.goal); expect(claimPage(g, i), `${f.id} ${i}`).toEqual({ ok: true }); expect(claimPage(g, i).ok).toBe(false) })
    }
    expect(pagesDone(g)).toBe(24)
    expect(g.s.almanac.stamps.firstfoot).toEqual([2026, 2027])
    // the keepsake’s bonus is given once, however many years have gone by
    const cold = fresh()
    cold.s.almanac.stamps.firstfoot = [2026]
    cold.dirty()
    const once = cold.mod('hearth')
    cold.s.almanac.stamps.firstfoot = [2026, 2027, 2028]
    cold.dirty()
    expect(cold.mod('hearth')).toBe(once)
  })
  it('only asks for things that are counted', () => {
    const known = new Set(['kills', 'bosskills', 'harvests', 'contracts', 'dungeons', 'voyages', 'stars', 'jobs', 'fairgoes', 'dailies', 'actions'])
    for (const f of ALMANAC) for (const t of f.tasks) expect(known.has(t.stat) || (t.stat.startsWith('did:') && SKILL_IDS.includes(t.stat.slice(4) as SkillId)), `${f.id}: ${t.stat}`).toBe(true)
  })
})

describe('the great hunt', () => {
  it('has the same beast for everyone, and a different one most weeks', () => {
    const weeks = Array.from({ length: 60 }, (_, i) => huntOf(`w2026-${i}`).beast.id)
    expect(huntOf('w2026-3-2')).toEqual(huntOf('w2026-3-2'))
    expect(new Set(weeks).size).toBeGreaterThan(8)
  })
  it('gets harder without end, keeps its rank and pays each mark once a week', () => {
    const g = maxed()
    at(g, 2026, 3, 4)
    const hp = [1, 10, 50, 200].map((r) => huntFoe(g, r).hp)
    expect([...hp].sort((a, b) => a - b)).toEqual(hp)
    expect(huntFoe(g, 1).id).toBe(huntNow(g).beast.id)
    expect(huntTop(g)).toBe(1)
    const go = () => g.start({ kind: 'dungeon', id: 'greathunt' })
    arm(g)
    expect(go()).toEqual({ ok: true })
    for (let t = 0; g.s.hunt.best < 6 && t < 400; t++) { g.advance(15_000); if (!g.s.fight) go() }
    expect(g.s.hunt.best).toBeGreaterThanOrEqual(5)
    expect(g.s.hunt.paid).toBe(HUNT_MARKS.filter((m) => m <= g.s.hunt.top).at(-1))
    const best = g.s.hunt.best
    at(g, 2026, 3, 11)
    expect(g.s.hunt.best).toBe(best)
  }, 30_000)
})

describe('past level 200', () => {
  it('gives a laurel for every so much more, each worth a little', () => {
    const g = maxed()
    g.s.xp.mining = xpFor(TOP_LEVEL)
    g.dirty()
    expect(laurels(g, 'mining')).toBe(0)
    const was = g.mod('xp.mining')
    g.addXp('mining', LAUREL_XP * 3)
    expect(laurels(g, 'mining')).toBeGreaterThanOrEqual(3)
    expect(g.mod('xp.mining')).toBeGreaterThanOrEqual(was + 3)
  })
})

describe('guilds and the fair', () => {
  it('always find a beginner something to do that a beginner can do', () => {
    for (let seed = 1; seed < 60; seed++) {
      const g = fresh(seed)
      g.s.id = `hero${seed}`
      g.s.guilds.jobs = {}
      fillJobs(g)
      for (const x of GUILDS) { expect(g.s.guilds.jobs[x.id].length).toBe(3); for (const j of g.s.guilds.jobs[x.id]) expect(j.goal).toBeGreaterThan(0) }
    }
  })
  it('pays tickets for a few goes a day and lets you play on for fun', () => {
    const g = fresh()
    for (const x of GAMES) { const n = goesLeft(g, x.id); expect(n).toBeGreaterThan(0); for (let i = 0; i < n; i++) finishGame(g, x.id, x.medals?.[2] ?? 1e6); expect(goesLeft(g, x.id)).toBe(0) }
    const had = g.count('fair_ticket')
    expect(had).toBeGreaterThan(0)
    finishGame(g, GAMES[0].id, 1e6)
    expect(g.count('fair_ticket')).toBe(had)
  })
})
