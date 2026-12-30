import { describe, expect, it } from 'vitest'
import { ACTIVITIES, ACTIVITY } from '../src/data/activities'
import { ITEMS } from '../src/data/items'
import { MONSTERS } from '../src/data/monsters'
import { QUESTS } from '../src/data/quests'
import { MOD_KEYS, SOURCES, USES, validate } from '../src/data/registry'
import { LETTERS } from '../src/data/letters'
import art from '../src/ui/art.json'
import { SKY, SKY_STARS, skyAt } from '../src/data/sky'
import { plan } from '../src/engine/plan'
import { SKILL_IDS } from '../src/data/skills'
import { DUNGEONS } from '../src/data/world'
import { Game, HOUR } from '../src/engine/game'
import { exportSave, importSave, LocalStore, pack, repair, Saver, unpack, type SaveStore } from '../src/engine/save'
import { credit } from '../src/engine/time'
import { levelFor, masteryFor, masteryLevelFor, TOP_LEVEL, xpFor } from '../src/engine/xp'
import { LEGEND, LEGENDS } from '../src/data/legends'
import { GAMES } from '../src/data/fair'
import { KINGDOMS } from '../src/data/road'
import { BADGES, HALL, HALL_ROOM } from '../src/data/clans'
import { counters, giantFoe, giantNow, giantOf, loadsOf, openShared, payLoads, waiting } from '../src/engine/clan'
import { arm, fresh, maxed } from './heroes'


describe('databases', () => {
  it('have no broken references', () => expect(validate()).toEqual([]))
  it('need levels in order within each skill group, and never ask for more than 99', () => { for (const a of ACTIVITIES) { expect(a.level).toBeGreaterThan(0); expect(a.level).toBeLessThanOrEqual(99); expect(a.ms).toBeGreaterThanOrEqual(1000) } })
})
describe('beyond 99', () => {
  it('goes on to 200 without a level ever costing less than the one before', () => {
    expect(TOP_LEVEL).toBe(200)
    for (let l = 3; l <= 200; l++) expect(xpFor(l) - xpFor(l - 1)).toBeGreaterThanOrEqual(xpFor(l - 1) - xpFor(l - 2))
  })
  it('gives the weapon of the skill once, exactly at 200, and stops there', () => {
    for (const k of SKILL_IDS) {
      const g = maxed(), w = LEGEND[k]
      g.s.xp[k] = xpFor(200) - 10; g.dirty()
      expect(g.shown(k)).toBe(199); expect(g.count(w)).toBe(0); expect(g.level(k)).toBe(99)
      g.give(w, 1); expect(g.canEquip(w).ok).toBe(false); g.take(w, 1)
      g.addXp(k, 1000)
      expect(g.shown(k)).toBe(200); expect(g.count(w)).toBe(1); expect(g.equip(w).ok).toBe(true)
      g.addXp(k, 5_000_000)
      expect(g.shown(k)).toBe(200); expect(g.count(w)).toBe(0)
    }
    expect(new Set(LEGENDS).size).toBe(SKILL_IDS.length)
  })
  it('makes every level past 99 worth something', () => {
    const g = maxed(), a = ACTIVITY.pine ?? ACTIVITIES.find((x) => x.skill === 'woodcutting')!, before = g.rate(a)
    g.s.xp.woodcutting = xpFor(150); g.dirty()
    const mid = g.rate(a)
    g.s.xp.woodcutting = xpFor(200); g.dirty()
    const top = g.rate(a)
    expect(mid.xpHour).toBeGreaterThan(before.xpHour * 1.3); expect(top.xpHour).toBeGreaterThan(mid.xpHour); expect(top.ms).toBeLessThan(mid.ms)
  })
  it('lets every one of the weapons win a fight', () => {
    for (const k of SKILL_IDS) {
      const g = maxed(); for (const q of SKILL_IDS) g.s.xp[q] = xpFor(200)
      g.dirty(); g.give(LEGEND[k], 1); for (const r of Object.keys(ITEMS).filter((i) => i.endsWith('_rune'))) g.give(r, 5000)
      g.give('steel_arrow', 5000); expect(g.equip(LEGEND[k]).ok).toBe(true); if (g.style() === 'ranged') g.equip('steel_arrow')
      g.s.hp = g.maxHp(); g.s.auto.special = true
      const foe = MONSTERS.filter((m) => !m.boss && !m.slayer && g.meets(m.req)).sort((x, y) => y.level - x.level)[0]
      expect(g.start({ kind: 'fight', id: foe.id, goal: 0 }).ok).toBe(true)
      const was = g.s.kills[foe.id]; g.advance(5 * 60_000)
      expect(g.s.kills[foe.id], `${LEGEND[k]} against ${foe.name}`).toBeGreaterThan(was)
    }
  })
})
describe('experience', () => {
  it('rises steadily and round-trips', () => { for (let l = 2; l <= TOP_LEVEL; l++) { expect(xpFor(l)).toBeGreaterThan(xpFor(l - 1)); expect(levelFor(xpFor(l), TOP_LEVEL)).toBe(l); expect(levelFor(xpFor(l) - 1, TOP_LEVEL)).toBe(l - 1) } })
  it('gives mastery a steadier climb to the same place', () => { for (let l = 2; l <= 99; l++) { expect(masteryLevelFor(masteryFor(l))).toBe(l); expect(masteryFor(l)).toBeGreaterThanOrEqual(xpFor(l)) } expect(masteryFor(99) / xpFor(99)).toBeCloseTo(1, 1) })
  it('caps at 99 for requirements', () => expect(levelFor(1e12)).toBe(99))
})
describe('skilling', () => {
  it('gives items, experience and mastery', () => {
    const g = fresh()
    expect(g.start({ kind: 'skill', id: 'woodcutting.pine' }).ok).toBe(true)
    g.advance(60_000)
    expect(g.count('pine_logs')).toBeGreaterThan(10)
    expect(g.s.xp.woodcutting).toBeGreaterThan(0)
    expect(g.masteryLevel('woodcutting.pine')).toBeGreaterThan(1)
  })
  it('gives the same result live and away', () => {
    const run = (chunk: number) => { const g = fresh(3); g.start({ kind: 'skill', id: 'fishing.shrimp' }); for (let t = 0; t < HOUR; t += chunk) g.advance(chunk); return g }
    const a = run(HOUR), b = run(250)
    expect(b.s.bank).toEqual(a.s.bank)
    expect(b.s.xp.fishing).toBeCloseTo(a.s.xp.fishing, 3)
  })
  it('stops when materials run out and uses exactly what it should', () => {
    const g = fresh()
    g.give('pine_logs', 25)
    g.start({ kind: 'skill', id: 'firemaking.pine' })
    g.advance(HOUR)
    expect(g.s.task).toBeNull()
    expect(g.count('pine_logs')).toBe(0)
  })
  it('refuses what is locked', () => { const g = fresh(); expect(g.start({ kind: 'skill', id: 'woodcutting.world' }).ok).toBe(false); expect(g.start({ kind: 'skill', id: 'smithing.bronze_bar' }).ok).toBe(false) })
  it('works through the queue and honours goals', () => {
    const g = fresh()
    g.start({ kind: 'skill', id: 'woodcutting.pine', goal: 5 })
    g.enqueue({ kind: 'skill', id: 'fishing.shrimp', goal: 3 })
    g.advance(10 * 60_000)
    expect(g.s.task).toBeNull()
    expect(g.s.stats['did:woodcutting']).toBe(5)
    expect(g.s.stats['did:fishing']).toBe(3)
  })
  it('can run every activity in the game', () => {
    const g = maxed()
    for (const a of ACTIVITIES) g.s.mastery[a.id] = masteryFor(99)
    const failed: string[] = []
    for (const a of ACTIVITIES) {
      for (const [i, n] of a.inputs ?? []) g.putBack(i, n * 60)
      g.s.gold += 1e7
      const r = g.start({ kind: 'skill', id: a.id })
      if (!r.ok) { failed.push(`${a.id}: ${r.why}`); continue }
      g.advance(a.ms * 6)
      if (!(g.s.stats[`act:${a.id}`] > 0)) failed.push(`${a.id}: nothing happened`)
    }
    expect(failed).toEqual([])
  })
})
describe('bank', () => {
  it('sells overflow instead of losing it', () => {
    const g = fresh()
    for (const id of Object.keys(ITEMS).filter((i) => !ITEMS[i].untradeable && ITEMS[i].type !== 'relic').slice(0, 80)) g.give(id, 1)
    expect(g.bankUsed()).toBe(g.bankSlots())
    expect(g.s.gold).toBeGreaterThan(40)
  })
  it('will not sell locked items', () => { const g = fresh(); g.lock('shrimp'); expect(g.sell('shrimp', 1).ok).toBe(false); g.lock('shrimp'); expect(g.sell('shrimp', 2).ok).toBe(true); expect(g.count('shrimp')).toBe(10) })
  it('moves equipment without duplicating it', () => {
    const g = fresh()
    g.give('bronze_sword', 1); g.give('bronze_greatsword', 1); g.give('bronze_shield', 1)
    g.equip('bronze_sword'); g.equip('bronze_shield')
    expect(g.count('bronze_sword')).toBe(0)
    g.equip('bronze_greatsword')
    expect(g.s.equip.shield).toBeUndefined()
    expect(g.count('bronze_sword') + g.count('bronze_shield')).toBe(2)
    expect(g.equip('dragon_sword').ok).toBe(false)
  })
})
describe('time away', () => {
  it('caps actions, not crops', () => {
    const g = fresh()
    g.s.plots.a1 = { crop: 'potato', at: 0, compost: 2, seedN: 1 }
    g.start({ kind: 'skill', id: 'woodcutting.pine' })
    const t = g.away(48 * HOUR)
    expect(t.credited).toBe(12 * HOUR)
    expect(g.s.clock).toBeCloseTo(48 * HOUR, 0)
    expect(t.items.pine_logs).toBeGreaterThan(1000)
    expect(t.xp.woodcutting).toBeGreaterThan(0)
  })
  it('credits nothing when the clock goes backwards, and no more than the server saw', () => {
    expect(credit({ last: 1000 }, 500).ms).toBe(0)
    expect(credit({ last: 0, lastServer: 0 }, 100 * HOUR, HOUR)).toEqual({ ms: HOUR, trusted: true, suspicious: true })
    expect(credit({ last: 0, lastServer: 0 }, HOUR, HOUR).ms).toBe(HOUR)
  })
})
describe('saves', () => {
  it('round-trip, survive damage and refuse nonsense', () => {
    const g = maxed()
    g.start({ kind: 'fight', id: 'grey_wolf' })
    g.advance(20_000)
    expect(unpack(pack(g.s))).toEqual(JSON.parse(JSON.stringify(g.s)))
    const text = exportSave(g.s)
    expect(importSave(text).save!.xp).toEqual(g.s.xp)
    expect(importSave(text.slice(0, -40)).error).toBeTruthy()
    expect(importSave('hello').error).toBeTruthy()
    expect(() => repair({})).toThrow()
    const odd = repair({ ...g.s, gold: NaN, bank: { shrimp: -4, nonsense: 9, bread: 2.7 }, equip: { weapon: 'shrimp' }, quests: { nope: { step: 0 } } })
    expect(odd.gold).toBe(0)
    expect(odd.bank).toEqual({ bread: 2 })
    expect(odd.equip).toEqual({})
    expect(odd.quests).toEqual({})
  })
  it('fall back to a backup when the live save is damaged', () => {
    const mem: Record<string, string> = {}
    const store: SaveStore = { read: (k) => mem[k] ?? null, write: (k, d) => { mem[k] = d; return true }, remove: (k) => { delete mem[k] }, works: () => true }
    const saver = new Saver(store)
    const g = fresh(); g.gold(999)
    saver.save(g.s)
    mem.save = mem.save.slice(0, -5)
    const r = new Saver(store).load()
    expect(r.recovered).toBe(true)
    expect(r.save!.gold).toBe(1039)
  })
})
describe('combat', () => {
  it('can be won at level one, and trains', () => {
    const g = fresh()
    g.give('bronze_sword', 1); g.equip('bronze_sword')
    g.setFood(0, 'shrimp')
    g.start({ kind: 'fight', id: 'meadow_rat' })
    g.advance(15 * 60_000)
    expect(g.s.kills.meadow_rat).toBeGreaterThan(5)
    expect(g.level('attack')).toBeGreaterThan(1)
  })
  it.each([0, 1, 2, 3])('lets a finished character fight everything, part %i of 4', (part) => {
    const bad: string[] = []
    for (const m of MONSTERS.filter((_, i) => i % 4 === part)) {
      const g = maxed()
      for (const id of ['celestial_sword', 'celestial_shield', 'celestial_helm', 'celestial_platebody', 'celestial_platelegs', 'celestial_gauntlets', 'celestial_boots']) { g.putBack(id, 1); g.equip(id) }
      g.putBack('abyssmaw', 5000); g.setFood(0, 'abyssmaw')
      const had = g.s.kills[m.id]
      const r = g.start({ kind: 'fight', id: m.id })
      if (!r.ok) { bad.push(`${m.id}: ${r.why}`); continue }
      g.advance(HOUR / 2)
      if (g.s.kills[m.id] <= had) bad.push(`${m.id}: never died`)
    }
    expect(bad).toEqual([])
  }, 20_000)
  it('can clear every dungeon', () => {
    const bad: string[] = []
    for (const d of DUNGEONS) {
      const g = maxed()
      for (const id of ['celestial_sword', 'celestial_shield', 'celestial_helm', 'celestial_platebody', 'celestial_platelegs', 'celestial_gauntlets', 'celestial_boots']) { g.putBack(id, 1); g.equip(id) }
      g.putBack('abyssmaw', 9000); g.setFood(0, 'abyssmaw')
      if (d.key) g.putBack(d.key, 3)
      const r = g.start({ kind: 'dungeon', id: d.id })
      if (!r.ok) { bad.push(`${d.id}: ${r.why}`); continue }
      g.advance(2 * HOUR)
      if (d.endless ? !(g.s.stats.endless > 10) : !(g.s.stats.dungeons > 0)) bad.push(`${d.id}: not cleared`)
    }
    expect(bad).toEqual([])
  })
})
/** brings a counter up to where a quest wants it, the way the game itself would hold it */
const reach = (g: Game, stat: string, n: number) => {
  if (stat === 'works' || stat === 'kingdoms') for (const k of KINGDOMS) g.s.road.works[k.id] = k.works.length
  else if (stat === 'pages') g.s.almanac.stamps.midwinter = [2026]
  else if (stat === 'medalsNow') for (const x of GAMES) g.s.fair.medals[x.id] = 3
  else if (stat === 'huntbest') g.s.hunt.best = n
  else if (stat === 'letters') for (const x of LETTERS) g.s.letters[x.id] = 1
  else g.s.stats[stat] = Math.max(g.s.stats[stat] ?? 0, n)
  expect(g.measure(stat), stat).toBeGreaterThanOrEqual(n)
  g.check()
}
describe('quests', () => {
  it('can all be finished from start to end', () => {
    const g = maxed()
    g.s.questsDone = {}
    const stuck: string[] = []
    for (let pass = 0; pass < 14; pass++) for (const q of QUESTS) {
      if (g.questState(q.id) !== 'open') continue
      expect(g.startQuest(q.id).ok).toBe(true)
      let guard = 0
      while (g.questState(q.id) === 'active' && guard++ < 60) {
        const o = g.objective(q.id)!
        // only what a player can do: the quest page has a button for talking, answering and handing over, and for nothing else
        if (o.do === 'act') g.count_('act', o.activity ?? '', o.n, o.skill)
        else if (o.do === 'kill') g.count_('kill', o.monster ?? MONSTERS.find((m) => m.family === o.family)!.id, o.n)
        else if (o.do === 'dungeon') g.count_('dungeon', o.dungeon, o.n)
        else if (o.do === 'survey') { const at = g.s.quests[q.id].step; expect(g.start({ kind: 'skill', id: `cartography.${o.region}` }).ok).toBe(true); for (let i = 0; i < 90 && g.s.quests[q.id].step === at; i++) g.advance(HOUR / 12); g.stop(); if (g.s.quests[q.id].step === at) break }
        else if (o.do === 'level') g.addXp(o.skill, xpFor(o.level) - g.s.xp[o.skill] + 1)
        else if (o.do === 'bring') { g.putBack(o.item, o.n); g.completeStep(q.id) }
        else if (o.do === 'choice') g.completeStep(q.id, o.options.findIndex((x) => x.right !== false))
        else if (o.do === 'puzzle') { expect(g.completeStep(q.id, 0, o.answer.length > 1 ? [...o.answer].reverse() : [(o.answer[0] + 1) % o.options.length]).ok).toBe(false); g.completeStep(q.id, 0, o.answer) }
        else if (o.do === 'stat') { reach(g, o.stat, o.n); g.completeStep(q.id) }
        else { expect(o.do).toBe('talk'); g.completeStep(q.id) }
      }
      if (g.questState(q.id) !== 'done') stuck.push(q.id)
    }
    expect(stuck).toEqual([])
    expect(QUESTS.filter((q) => !(q.id in g.s.questsDone)).map((q) => q.id)).toEqual([])
    expect(g.s.season.titles).toContain('the Ninth Warden')
  })
  it('notice a level or a survey reached during the step, on the spot', () => {
    for (const q of QUESTS) for (const [step, o] of q.steps.entries()) if (o.do === 'level' || o.do === 'survey') {
      const g = maxed()
      if (o.do === 'level') { g.s.xp[o.skill] = xpFor(o.level) - 1; g.dirty() }
      delete g.s.questsDone[q.id]
      g.s.quests[q.id] = { step, n: 0, flags: [] }
      g.check()
      expect(g.s.quests[q.id].step).toBe(step)
      if (o.do === 'level') g.addXp(o.skill, 5)
      else { g.start({ kind: 'skill', id: `cartography.${o.region}` }); for (let i = 0; i < 90 && g.surveyPct(o.region) < o.pct; i++) g.advance(HOUR / 12) }
      expect(`${q.id} ${g.s.quests[q.id].step}`).toBe(`${q.id} ${step + 1}`)
    }
  })
  it('free a save that was stuck on a finished survey, and say so', () => {
    const g = fresh()
    g.s.questsDone.main_1 = 1
    g.s.quests.side_map = { step: 1, n: 0, flags: [] }
    g.s.survey.hearthmere = 60
    const back = new Game(repair(JSON.parse(JSON.stringify(g.s))))
    expect(back.away(HOUR).ready).toContain('Blank Spaces: the next step is ready')
    expect(back.objective('side_map')!.do).toBe('talk')
    expect(back.completeStep('side_map').ok).toBe(true)
    expect(back.questState('side_map')).toBe('done')
  })
})
describe('shops, house and farm', () => {
  it('trade fairly', () => {
    const g = fresh()
    g.gold(10_000)
    const gold = g.s.gold
    expect(g.buy('general', 'bread', 3).ok).toBe(true)
    expect(g.count('bread')).toBe(3)
    g.sell('bread', 3)
    expect(g.s.gold).toBeLessThan(gold)
  })
  it('grow in real time', () => {
    const g = fresh()
    g.give('potato_seed', 10)
    expect(g.plant('a1', 'potato').ok).toBe(true)
    g.compost('a1', 2)
    expect(g.harvest('a1').ok).toBe(false)
    g.away(HOUR)
    expect(g.harvest('a1').ok).toBe(true)
  })
})
void ACTIVITY
describe('the change of name', () => {
  const box = (seed: Record<string, string>) => { const m = new Map(Object.entries(seed)); return new Proxy({ getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) }, { ownKeys: () => [...m.keys()], getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }) }) as unknown as Storage }
  const g = globalThis as { localStorage?: Storage }
  it('brings an older save across, once, and never over a newer one', () => {
    const was = g.localStorage, old = pack(maxed().s)
    g.localStorage = box({ 'eternia.save': old, 'eternia.backup.0': old, other: 'x' })
    expect(new LocalStore().read('save')).toBe(old); expect(new LocalStore().read('backup.0')).toBe(old)
    expect(g.localStorage.getItem('eternia.save')).toBe(null); expect(g.localStorage.getItem('other')).toBe('x')
    g.localStorage = box({ 'eternia.save': 'oldest', 'mythara.save': old, 'mythara.backup.0': old })
    expect(new LocalStore().read('save')).toBe(old); expect(new LocalStore().read('backup.0')).toBe(old); expect(g.localStorage.getItem('mythara.save')).toBe(null)
    g.localStorage = box({ 'eternia.save': old, 'mythara.save': old, 'starmend.save': 'newer' })
    expect(new LocalStore().read('save')).toBe('newer')
    g.localStorage = was
  })
  it('still reads codes written under the old names', () => {
    const code = exportSave(maxed().s)
    expect(code.startsWith('STARMEND1.')).toBe(true)
    for (const mark of ['STARMEND1.', 'MYTHARA1.', 'ETERNIA1.']) expect(importSave(code.replace('STARMEND1.', mark)).save?.name).toBe('Test')
    expect(importSave(code.replace('STARMEND1.', 'SOMETHING1.')).error).toBeTruthy()
  })
})
describe('best gear', () => {
  it('leaves everything alone when there is no weapon of that kind', () => {
    const g = maxed(); g.s.bank = {}; g.s.order = []; g.s.equip = {}
    g.give('bronze_sword', 1); g.give('bronze_helm', 1)
    expect(g.equipBest('magic')).toBe(false); expect(g.s.equip).toEqual({})
    expect(g.equipBest('melee')).toBe(true); expect(g.s.equip.weapon).toBe('bronze_sword'); expect(g.s.equip.head).toBe('bronze_helm')
  })
})

describe('the sky', () => {
  it('is drawn properly, and every line joins two of its stars', () => {
    expect(SKY).toHaveLength(12)
    for (const c of SKY) {
      for (const [a, b] of c.lines) { expect(c.stars[a], c.id).toBeDefined(); expect(c.stars[b], c.id).toBeDefined() }
      for (let i = 0; i < c.stars.length; i++) expect(c.lines.some((l) => l.includes(i)), `${c.id} star ${i} is joined`).toBe(true)
      expect(Object.keys(c.mods).filter((k) => !MOD_KEYS.has(k)), c.id).toEqual([])
    }
  })
  it('drops a star for every half hour at work, watched or not, and none while idle', () => {
    const live = fresh(), gone = fresh(), idle = fresh()
    for (const g of [live, gone]) g.start({ kind: 'skill', id: ACTIVITIES.find((a) => a.skill === 'woodcutting' && a.level === 1)!.id })
    for (let i = 0; i < 120; i++) live.advance(60_000)
    const t = gone.away(2 * HOUR)
    idle.advance(2 * HOUR)
    expect(live.s.sky.found).toBe(4)
    expect(gone.s.sky.found).toBe(4)
    expect(t.stars).toBe(4)
    expect(idle.s.sky.found).toBe(0)
  })
  it('lets a falling star be caught once, in time', () => {
    const g = fresh()
    expect(g.catchStar().ok).toBe(false)
    g.s.sky.fell = g.s.clock
    expect(g.catchStar().ok).toBe(true)
    expect(g.catchStar().ok).toBe(false)
    g.s.sky.fell = g.s.clock
    g.advance(60_000)
    expect(g.catchStar().ok).toBe(false)
    expect(g.s.sky.found).toBe(1)
  })
  it('gives each constellation’s bonus when it is whole, and something else once the sky is', () => {
    const g = fresh(), was = g.mod('xp.gathering')
    expect(g.light().ok).toBe(false)
    g.s.sky.found = SKY_STARS + 3
    g.light(SKY[0].stars.length - 1)
    expect(g.mod('xp.gathering')).toBe(was)
    g.light()
    expect(g.mod('xp.gathering')).toBe(was + 3)
    g.light(1000)
    expect(g.s.sky.lit).toBe(SKY_STARS)
    expect(g.s.sky.found).toBe(0)
    expect(g.count('star_fragment')).toBe(3)
    expect(g.s.stats.constellations).toBe(12)
    expect(g.s.achieved.sky_4).toBeDefined()
    expect(skyAt(SKY_STARS)).toEqual({ done: 12, into: 0, now: undefined })
  })
})
describe('letters', () => {
  it('turn up once a region is known well enough, with two stars each', () => {
    const g = fresh()
    g.surveyed('whisperwood', 1)
    expect(g.s.letters).toEqual({})
    for (const l of LETTERS) for (let i = 0; i < 4000 && g.surveyPct(l.region) < 30; i++) g.surveyed(l.region, 5)
    g.check()
    expect(Object.keys(g.s.letters)).toHaveLength(8)
    expect(g.s.sky.found).toBe(16)
    g.check()
    expect(g.s.sky.found).toBe(16)
  })
})
describe('luck', () => {
  it('climbs to three times as good for what should have been found, and is spent when it is', () => {
    const g = fresh(), d = { item: 'talent_star', min: 1, max: 1, odds: 1000, rare: true }
    const base = g.dropOdds(d)
    g.s.dry.talent_star = 0.9
    expect(g.dropOdds(d)).toBe(base)
    g.s.dry.talent_star = 2
    expect(g.dropOdds(d)).toBeCloseTo(base / 2)
    g.s.dry.talent_star = 50
    expect(g.dropOdds(d)).toBeCloseTo(base / 3)
    let n = 0
    while (!g.count('talent_star') && n++ < 5000) g.rollDrops([d], 0, [])
    expect(g.s.dry.talent_star).toBeUndefined()
    // nobody is left dry for long: the unluckiest of 300 heroes
    let worst = 0
    for (let s = 1; s <= 300; s++) { const h = fresh(s); let k = 0; while (!h.count('talent_star')) { h.rollDrops([{ ...d, odds: 200 }], 0, []); k++ } worst = Math.max(worst, k) }
    expect(worst).toBeLessThan(200 * 5)
  })
})
describe('selling on sight', () => {
  it('turns finds into gold, but never the first or anything rare', () => {
    const g = fresh(), id = ACTIVITY['mining.copper']?.outputs?.[0][0] ?? 'copper_ore'
    g.gain(id, 1)
    expect(g.count(id)).toBe(1)
    expect(g.toggleJunk(id).ok).toBe(true)
    expect(g.count(id)).toBe(0)
    const gold = g.s.gold
    g.gain(id, 5)
    expect(g.count(id)).toBe(0)
    expect(g.s.gold).toBe(gold + 5 * g.sellPrice(id))
    expect(g.s.log[id]).toBe(6)
    g.gain(id, 1, true)
    expect(g.count(id)).toBe(1)
    g.toggleJunk(id)
    g.gain(id, 2)
    expect(g.count(id)).toBe(3)
  })
})
describe('plans', () => {
  it('order the steps, use what is in the bank and go back to what was underway', () => {
    const g = maxed()
    const chop = ACTIVITIES.find((a) => a.skill === 'woodcutting')!.id
    g.start({ kind: 'skill', id: chop })
    const p = plan(g, 'steel_platebody', 1)
    expect(p.ok, JSON.stringify([p.missing, p.steps.map((s) => s.why)])).toBe(true)
    expect(p.steps[p.steps.length - 1].item).toBe('steel_platebody')
    const at = (i: string) => p.steps.findIndex((s) => s.item === i)
    expect(at('steel_bar')).toBeGreaterThan(-1)
    for (const [i] of ACTIVITY[p.steps[at('steel_bar')].a.id].inputs!) if (at(i) >= 0) expect(at(i)).toBeLessThan(at('steel_bar'))
    g.give('steel_bar', 100)
    expect(plan(g, 'steel_platebody', 1).steps).toHaveLength(1)
    g.take('steel_bar', 100)
    const have = g.count('steel_platebody')
    expect(g.startPlan('steel_platebody', 3).ok).toBe(true)
    expect(g.queueUsed()).toBeLessThanOrEqual(g.queueSlots())
    g.away(12 * HOUR)
    expect(g.count('steel_platebody')).toBe(have + 3)
    expect(g.s.plan).toBeNull()
    expect(g.s.task?.id).toBe(chop)
  })
  it('stopping gives the plan up and leaves nothing of it behind', () => {
    const g = maxed()
    g.startPlan('steel_platebody', 1)
    g.enqueue({ kind: 'skill', id: ACTIVITIES[0].id })
    g.halt()
    expect(g.s.plan).toBeNull()
    expect(g.s.queue.some((q) => q.plan)).toBe(false)
    expect(g.s.queue).toHaveLength(1)
  })
  it('can be worked out for everything that is made, and carried out', () => {
    const made = [...new Set(ACTIVITIES.flatMap((a) => (a.outputs ?? []).map(([i]) => i)))]
    const bad: string[] = []
    let ran = 0
    for (const id of made) {
      const g = maxed()
      g.s.gold = 1e9
      const p = plan(g, id, 1)
      if (!p.steps.length && !p.buy.length) { bad.push(`${id}: empty`); continue }
      if (!p.ok) { if (!p.missing.length && !p.steps.some((s) => s.why)) bad.push(`${id}: refused without a reason`); continue }
      const was = g.count(id)
      if (!g.startPlan(id, 1).ok) { bad.push(`${id}: would not start`); continue }
      g.advance(Math.min(200 * HOUR, p.ms * 4 + HOUR))
      ran++
      if (g.count(id) < was + 1 && !(g.s.log[id] > 0)) bad.push(`${id}: ${g.count(id)} after ${Math.round(p.ms / 60000)} min, task ${g.s.task?.id}`)
    }
    expect(bad).toEqual([])
    expect(ran).toBeGreaterThan(200)
  }, 60_000)
})
describe('older saves', () => {
  it('gain the new parts without losing anything', () => {
    const g = maxed(), s = JSON.parse(JSON.stringify(g.s))
    for (const k of ['sky', 'dry', 'junk', 'letters', 'page', 'plan']) delete s[k]
    const r = repair(s)
    expect(r.sky).toEqual({ t: 0, found: 0, lit: 0, fell: -1 })
    expect(r.plan).toBeNull()
    expect(r.xp).toEqual(g.s.xp)
    const h = new Game(r)
    h.start({ kind: 'skill', id: ACTIVITIES[0].id })
    h.advance(HOUR)
    expect(h.s.sky.found).toBeGreaterThanOrEqual(2)
  })
})

describe('a quest step', () => {
  it('always has somewhere to send the player for what it asks', () => {
    for (const q of QUESTS) for (const o of q.steps) if (o.do === 'bring') expect(SOURCES[o.item]?.some((x) => x.go), `${q.id} asks for ${o.item}`).toBeTruthy()
  })
  it('never points at a picture that does not exist', () => {
    const drawn = JSON.stringify(art), missing = new Set<string>()
    for (const all of [SOURCES, USES]) for (const list of Object.values(all)) for (const x of list) if (!drawn.includes(`"${x.icon}"`)) missing.add(String(x.icon))
    expect([...missing]).toEqual([])
  })
  it('asks a beginner for nothing out of reach', () => {
    for (const q of QUESTS) if (q.kind === 'Beginner') for (const o of q.steps) if (o.do === 'act' && o.activity) expect(ACTIVITY[o.activity].level, `${q.id}: ${o.text}`).toBeLessThanOrEqual(20)
  })
})

describe('taming and summoning', () => {
  it('has ten beasts and twelve spirits, each with its own thing to give', () => {
    const wild = ACTIVITIES.filter((a) => a.skill === 'taming'), called = Object.values(ITEMS).filter((d) => d.type === 'spirit')
    expect(wild).toHaveLength(10); expect(called).toHaveLength(12)
    for (const d of called) { expect(d.ally!.every).toBeGreaterThan(0); expect(d.ally!.hit).toBeGreaterThan(0); expect(d.buff!.minutes).toBeGreaterThan(0) }
    const hits = called.map((d) => d.ally!.hit / d.ally!.every); expect(hits.at(-1)!).toBeGreaterThan(hits[0])
  })
  it('sends the spirit in to fight, one at a time, and it makes a real difference', () => {
    const run = (spirit?: string) => {
      const g = arm(maxed()); if (spirit) { g.putBack(spirit, 3); expect(g.use(spirit).ok).toBe(true); expect(g.spirit()!.id).toBe(spirit) }
      const foe = MONSTERS.filter((m) => !m.boss && !m.slayer && g.meets(m.req)).sort((x, y) => y.level - x.level)[0]
      expect(g.start({ kind: 'fight', id: foe.id, goal: 0 }).ok).toBe(true)
      let struck = 0; g.on((e) => { if (e.type === 'hit' && e.kind === 'ally') struck++ })
      g.advance(20 * 60_000)
      return { kills: g.s.fight!.kills, struck, g }
    }
    const alone = run(), pair = run('spirit_ninth')
    expect(alone.struck).toBe(0); expect(pair.struck).toBeGreaterThan(50); expect(pair.kills).toBeGreaterThan(alone.kills * 1.08); expect(pair.kills).toBeLessThan(alone.kills * 2)
    pair.g.putBack('spirit_cat', 1); expect(pair.g.use('spirit_cat').ok).toBe(false)
  })
  it('goes home when its time is up', () => {
    const g = maxed(); g.s.auto.potion = false; g.putBack('spirit_cat', 1); g.use('spirit_cat')
    g.advance(4 * HOUR); expect(g.spirit()).toBeUndefined()
  })
})
describe('starting a skill again', () => {
  it('waits for 99, puts the level back, and takes nothing else', () => {
    const g = maxed(); const w = 'woodcutting' as const
    g.s.xp[w] = xpFor(99) - 1; g.dirty(); expect(g.startAgain(w).ok).toBe(false)
    g.addXp(w, 50); g.putBack('cape_woodcutting', 1); g.s.mastery[ACTIVITIES.find((a) => a.skill === w)!.id] = 5000
    const total = g.total(), life = g.totalXp(), pts = g.talentPoints(), rate = g.mod('xp.woodcutting'), all = g.mod('xp.all'), chests = g.count('casket_4')
    expect(g.startAgain(w).ok).toBe(true)
    expect(g.level(w)).toBe(1); expect(g.ever(w)).toBe(99); expect(g.total()).toBe(total); expect(g.totalXp()).toBeCloseTo(life, 3); expect(g.talentPoints()).toBe(pts)
    expect(g.mod('xp.woodcutting')).toBeCloseTo(rate + 8); expect(g.mod('xp.all')).toBeCloseTo(all + 0.3); expect(g.count('casket_4')).toBe(chests + 1)
    expect(g.canEquip('cape_woodcutting').ok).toBe(true); expect(g.meets({ skills: { woodcutting: 99 } })).toBe(true)
    const hard = ACTIVITIES.filter((a) => a.skill === w).sort((a, b) => b.level - a.level)[0]
    expect(g.canDo(hard).ok).toBe(false)
  })
  it('gives no second cape, still goes on to 200, and stops at five', () => {
    const g = maxed(), k = 'fishing' as const
    for (let i = 1; i <= 5; i++) { expect(g.startAgain(k).ok).toBe(true); const c = g.count('cape_fishing'); g.addXp(k, xpFor(99)); expect(g.level(k)).toBe(99); expect(g.count('cape_fishing')).toBe(c) }
    expect(g.s.dawns.fishing).toBe(5); expect(g.startAgain(k).ok).toBe(false); expect(g.measure('dawns')).toBe(5)
    expect(g.ever(k, TOP_LEVEL)).toBeGreaterThan(130); expect(g.shown(k)).toBeLessThan(g.ever(k, TOP_LEVEL))
    g.addXp(k, xpFor(200)); expect(g.ever(k, TOP_LEVEL)).toBe(200); expect(g.count(LEGEND[k])).toBe(1)
  })
  it('stops what you were doing, and keeps a hero alive who starts on their hitpoints again', () => {
    const g = arm(maxed()), foe = MONSTERS.find((m) => !m.boss && !m.slayer && g.meets(m.req))!
    g.start({ kind: 'fight', id: foe.id, goal: 0 }); expect(g.startAgain('hitpoints').ok).toBe(true)
    expect(g.s.task).toBeNull(); expect(g.s.fight).toBeNull(); expect(g.level('hitpoints')).toBe(10); expect(g.s.hp).toBeGreaterThan(0); expect(g.s.hp).toBeLessThanOrEqual(g.maxHp())
  })
  it('is kept in a save, and older saves open without it', () => {
    const g = maxed(); g.startAgain('mining'); const back = new Game(repair(JSON.parse(JSON.stringify(g.s))))
    expect(back.s.dawns).toEqual({ mining: 1 }); expect(back.ever('mining')).toBe(99); expect(back.level('mining')).toBe(1)
    const old = JSON.parse(JSON.stringify(maxed().s)); delete old.dawns; delete old.past; delete old.xp.taming; delete old.xp.summoning
    const o = new Game(repair(old)); expect(o.s.dawns).toEqual({}); expect(o.level('taming')).toBe(1); expect(o.total()).toBe((SKILL_IDS.length - 2) * 99 + 2)
    expect(repair({ ...old, dawns: { mining: 900, nonsense: 3 }, past: { mining: -4 } }).dawns).toEqual({ mining: 5 })
  })
})

describe('clans and company', () => {
  const clan = (hall: Record<string, number> = {}) => ({ id: 7, name: 'The Lanterns', badge: 3, colour: 2, hall })
  it('knows what the hall is built from, and every room can be started by a beginner', () => {
    for (const r of HALL.filter((x) => !x.gold)) { const l = Object.keys(ITEMS).filter((i) => r.takes(i)); expect(l.length, r.id).toBeGreaterThan(3); expect(Math.min(...l.map((i) => ITEMS[i].value)), r.id).toBeLessThan(40) }
    const g = fresh(); g.give('pine_logs', 65); g.give('oak_logs', 90); g.s.gold = 4100
    expect(loadsOf(g, HALL_ROOM.hearth).map((x) => [x.id, x.loads])).toEqual([['oak_logs', 4], ['pine_logs', 3]]); g.s.locked.oak_logs = 1
    expect(loadsOf(g, HALL_ROOM.hearth).map((x) => x.id)).toEqual(['pine_logs']); expect(loadsOf(g, HALL_ROOM.stands)[0].loads).toBe(2)
    payLoads(g, 'pine_logs', 20, 3); payLoads(g, 'gold', 2000, 2); expect(g.count('pine_logs')).toBe(5); expect(g.s.gold).toBe(100)
  })
  it('gives a hall’s bonuses only to its clan, and a world event’s gift only until it runs out', () => {
    const g = fresh(), xp = g.mod('xp.all'); g.s.clan = clan({ hearth: 3 }); g.dirty(); expect(g.mod('xp.all')).toBeCloseTo(xp + 1.2)
    g.s.clan = null; g.dirty(); expect(g.mod('xp.all')).toBeCloseTo(xp)
    g.s.boon = g.s.clock + HOUR; g.dirty(); expect(g.mod('xp.all')).toBeCloseTo(xp + 5); g.advance(HOUR - 60_000); expect(g.mod('xp.all')).toBeCloseTo(xp + 5); g.advance(61_000); expect(g.mod('xp.all')).toBeCloseTo(xp); expect(g.s.boon).toBe(0)
  })
  it('opens a shared chest once, and never again', () => {
    const g = fresh(), c = { id: 't:7:2027-01-02:1', tier: 1, stat: 'kills' }; expect(waiting(g, [c])).toHaveLength(1)
    const gold = g.s.gold; expect(openShared(g, c).ok).toBe(true); expect(g.s.gold).toBeGreaterThan(gold); expect(waiting(g, [c])).toHaveLength(0); expect(openShared(g, c).ok).toBe(false)
    const back = new Game(repair(JSON.parse(JSON.stringify(g.s)))); expect(openShared(back, c).ok).toBe(false)
  })
  it('sends every counter, noughts and all', () => { const g = fresh(); g.stat('kills', 3); const c = counters(g); expect(c.kills).toBe(3); expect(c['did:mining']).toBe(0); expect(c.blows).toBe(0); expect(Object.keys(c).length).toBeGreaterThan(30) })
  it('fights the giant over and over, for clan members only, and it is always a fair fight', () => {
    const g = arm(maxed()); expect(g.start({ kind: 'dungeon', id: 'giant' }).ok).toBe(false); g.s.clan = clan()
    expect(g.start({ kind: 'dungeon', id: 'giant' }).ok).toBe(true); g.advance(2 * HOUR)
    expect(g.s.stats.blows).toBeGreaterThan(5); expect(g.s.stats.dungeons ?? 0).toBe(0); expect(MONSTERS.some((m) => m.id === giantNow(g).id)).toBe(false)
    g.today = () => new Date('2027-01-05T12:00:00Z'); expect(giantNow(g).id).toBe('toll'); g.today = () => new Date('2026-12-28T00:00:01Z'); expect(giantNow(g).id).toBe('mossback')
    const small = fresh(); expect(giantFoe(small).level).toBeLessThan(12); expect(giantFoe(small).hp).toBeLessThan(giantFoe(g).hp / 10)
    g.s.clan = null; g.start({ kind: 'dungeon', id: 'giant' }); expect(g.validate({ kind: 'dungeon', id: 'giant' }).ok).toBe(false)
    expect(giantOf(0).id).not.toBe(giantOf(1).id); expect(giantOf(4).id).toBe(giantOf(0).id); expect(giantOf(-1)).toBeDefined()
  })
  it('survives a damaged or an older save', () => {
    const s = JSON.parse(JSON.stringify(fresh().s)); delete s.clan; delete s.opened; delete s.boon; const o = repair(s); expect([o.clan, o.opened, o.boon]).toEqual([null, [], 0])
    const bad = repair({ ...s, clan: { id: 3, name: 'x'.repeat(60), badge: 900, colour: -3, hall: { hearth: 99, cellar: 4 } }, opened: ['a', 4, null], boon: 'soon' }); expect(bad.clan).toEqual({ id: 3, name: 'x'.repeat(16), badge: BADGES.length - 1, colour: 0, hall: { hearth: 5 } }); expect(bad.opened).toEqual(['a']); expect(bad.boon).toBe(0)
  })
})
