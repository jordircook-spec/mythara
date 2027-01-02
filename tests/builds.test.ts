import { describe, expect, it } from 'vitest'
import { ACTIVITIES, ACTIVITY } from '../src/data/activities'
import { CALL_AT, CALLING, CALLINGS, READY, TREES } from '../src/data/calls'
import { ITEMS } from '../src/data/items'
import { ACHIEVEMENTS, TALENTS } from '../src/data/meta'
import { REGIONS } from '../src/data/world'
import { SKILL_IDS } from '../src/data/skills'
import { SPEC, SPEC_AT, SPECS, specsOf } from '../src/data/specs'
import * as B from '../src/engine/build'
import { mine } from '../src/engine/combat'
import { pack, unpack } from '../src/engine/save'
import type { SkillId } from '../src/engine/types'
import { xpFor } from '../src/engine/xp'
import { arm, fresh, maxed } from './heroes'

const HOUR = 3_600_000
const at = (k: SkillId, level: number) => { const g = fresh(); g.s.xp[k] = xpFor(level); g.dirty(); return g }
const learnAll = (g = maxed()) => { g.s.gold = 1e9; for (let i = 0; i < 6; i++) for (const t of TALENTS) while (g.learn(t.id).ok); return g }

describe('the tree', () => {
  it('has four branches of one shape, and every talent can be reached', () => {
    expect(Object.keys(TREES).length).toBe(4)
    for (const p of Object.keys(TREES)) { const l = TALENTS.filter((t) => t.path === p); expect(l.length, p).toBe(7); expect(new Set(l.map((t) => t.at.join())).size, p).toBe(7); expect(l.filter((t) => t.keystone).length).toBe(1) }
    const g = learnAll(); for (const t of TALENTS) expect(g.s.talents[t.id], t.id).toBe(t.max)
    expect(g.talentSpare()).toBe(0)
  })
  it('can be started over for nothing, but not in the middle of a fight', () => {
    const g = learnAll(); B.follow(g, 'allin'); g.s.gold = 0
    g.start({ kind: 'fight', id: 'meadow_rat' }); expect(g.resetTalents().ok).toBe(false); g.stop()
    expect(g.resetTalents().ok).toBe(true); expect(g.talentSpent()).toBe(0); expect(g.s.calls).toEqual([]); expect(g.s.gold).toBe(0)
  })
  it('makes room for one more pet and one more thing to do at the end of the Wanderer', () => {
    const g = maxed(), pets = g.petSlots(), queue = g.queueSlots(); learnAll(g); expect(g.petSlots()).toBe(pets + 1); expect(g.queueSlots()).toBe(queue + 1)
  })
})

describe('callings', () => {
  it('come one, two and three at a time, as the tree fills', () => {
    const g = maxed(); expect(B.callSlots(g)).toBe(0); expect(B.follow(g, 'cuts').ok).toBe(false)
    const put = (n: number) => { g.s.talents = B.readyPoints(n, ['warlord', 'warden', 'artisan', 'wanderer']); g.dirty() }
    CALL_AT.forEach((n, i) => { put(n - 1); expect(B.callSlots(g)).toBe(i); put(n); expect(B.callSlots(g)).toBe(i + 1) })
    for (const id of ['allin', 'cuts', 'magpie']) expect(B.follow(g, id).ok).toBe(true)
    expect(B.follow(g, 'pack').ok).toBe(false); expect(B.swapCall(g, 'cuts', 'pack').ok).toBe(true); expect(g.s.calls).toEqual(['allin', 'magpie', 'pack'])
    expect(B.follow(g, 'allin').ok).toBe(true); expect(g.s.calls).toEqual(['magpie', 'pack'])
  })
  it('each do something that can be measured', () => {
    const with_ = (id: string) => { const g = arm(learnAll()); B.follow(g, id); return g }, plain = arm(learnAll())
    for (const c of CALLINGS) { const g = with_(c.id); expect(g.s.calls, c.id).toEqual([c.id]); for (const k in c.mods) expect(g.mod(k), `${c.id} ${k}`).toBeCloseTo(plain.mod(k) + c.mods[k], 5); expect(Object.keys(c.mods).length || c.quirk, c.id).toBeTruthy() }
    expect(mine(with_('allin')).max).toBeGreaterThan(mine(plain).max); expect(with_('allin').maxHp()).toBeLessThan(plain.maxHp())
    const a = mine(with_('anvil')), p = mine(plain); expect(a.max).toBeGreaterThan(p.max * 1.2); expect(a.speed).toBeGreaterThan(p.speed * 1.15); expect(a.max / a.speed).toBeGreaterThan(p.max / p.speed)
  })
  it('hit harder the longer a fight goes on, and no harder than that', () => {
    const g = arm(learnAll()); B.follow(g, 'warming'); g.start({ kind: 'fight', id: 'meadow_rat' }); while (!g.s.fight!.foe) g.advance(100)
    const foe = g.s.fight!.foe!; foe.age = 0; const cold = mine(g, foe).max; foe.age = 50_000; const warm = mine(g, foe).max; foe.age = 9e9; const hot = mine(g, foe).max
    expect(B.warmOf(g)).toBe(B.WARM_TOP); expect(warm).toBeGreaterThan(cold * 1.15); expect(hot).toBeGreaterThan(warm); expect(hot).toBeLessThan(cold * 1.32)
  })
  it('hit harder after a bite', () => {
    const g = arm(learnAll()); B.follow(g, 'feast'); g.s.food[0] = { id: 'shark', n: 50 }; g.start({ kind: 'fight', id: 'meadow_rat' }); while (!g.s.fight!.foe) g.advance(200)
    const before = mine(g, g.s.fight!.foe).max; g.s.hp = 10; expect(g.eat(0)).toBe(true); expect(mine(g, g.s.fight!.foe).max).toBeGreaterThan(before * 1.1)
  })
  it('get quicker at one thing, and start again at the next', () => {
    const g = learnAll(); B.follow(g, 'groove'); g.start({ kind: 'skill', id: 'mining.copper_ore' }); const was = g.rateNow().ms; g.s.task!.done = 200
    expect(B.grooveOf(g, 'mining.copper_ore')).toBe(10); expect(g.rateNow().ms).toBeLessThan(was); g.s.task!.done = 1e6; expect(B.grooveOf(g, 'mining.copper_ore')).toBe(B.GROOVE_TOP); g.start({ kind: 'skill', id: 'mining.tin_ore' }); expect(B.grooveOf(g, 'mining.tin_ore')).toBe(0)
  })
  it('teach your ten worst skills faster, and nothing else', () => {
    const g = learnAll(); g.s.xp.mining = 20_000_000; B.follow(g, 'jack'); for (const k of SKILL_IDS) g.s.xp[k] += SKILL_IDS.indexOf(k) * 1000; g.dirty()
    const low = B.lowest(g); expect(low.length).toBe(10); for (const k of SKILL_IDS) expect(B.callXp(g, k), k).toBe(low.includes(k) ? 25 : 0)
  })
  it('only learn more in your sleep while you are asleep', () => { const g = learnAll(); B.follow(g, 'sleeper'); expect(B.callXp(g, 'mining')).toBe(0); expect(g.offlineHours()).toBeGreaterThan(learnAll().offlineHours()) })
})

describe('specialisations', () => {
  it('are three for every skill, each with its own name, and Mining has the three that were asked for', () => {
    for (const k of SKILL_IDS) expect(specsOf(k).length, k).toBe(3)
    expect(new Set(SPECS.map((x) => x.name)).size).toBe(SKILL_IDS.length * 3); expect(specsOf('mining').map((x) => x.name)).toEqual(['Deep Mining', 'Gem Prospecting', 'Crystal Extraction'])
    for (const x of SPECS) { expect(x.find || Object.keys(x.mods).length, x.id).toBeTruthy(); for (const [, i] of x.find?.of ?? []) expect(ITEMS[i], `${x.id} ${i}`).toBeTruthy() }
  })
  it('wait for level 50, cost nothing the first time and something after that', () => {
    const g = at('mining', SPEC_AT - 1); expect(B.pickSpec(g, 'mining.gems').ok).toBe(false); expect(B.specsDue(g)).toEqual([])
    g.s.xp.mining = xpFor(SPEC_AT); g.dirty(); g.s.gold = 0; expect(B.specsDue(g)).toEqual(['mining']); expect(B.pickSpec(g, 'mining.gems').ok).toBe(true); expect(B.specsDue(g)).toEqual([])
    expect(B.pickSpec(g, 'mining.deep').ok).toBe(false); g.s.gold = 1e6; const cost = B.specPrice(g, 'mining'); expect(cost).toBeGreaterThan(0); expect(B.pickSpec(g, 'mining.deep').ok).toBe(true); expect(g.s.gold).toBe(1e6 - cost)
  })
  it('every one of them changes something, and gets stronger with the skill', () => {
    for (const x of SPECS) {
      const g = at(x.skill, 99); if (x.skill === 'ranged') g.s.equip.weapon = 'oak_shortbow'; if (x.skill === 'magic') g.s.equip.weapon = Object.values(ITEMS).find((i) => i.equip?.style === 'magic' && i.equip.slot === 'weapon')!.id
      g.dirty(); const act = ACTIVITIES.find((a) => a.skill === x.skill), before = { ...g.mods() }, here = act ? { ...g.masteryMods(act) } : {}
      expect(B.pickSpec(g, x.id).ok, x.id).toBe(true); expect(B.specPower(g, x.skill)).toBeCloseTo(1.49)
      const moved = Object.keys(x.mods).filter((k) => Math.abs(g.mod(k) - (before[k] ?? 0)) > 0.01 || (act && Math.abs((g.masteryMods(act)[k] ?? 0) - ((here as Record<string, number>)[k] ?? 0)) > 0.01))
      expect(moved.length, x.id).toBe(Object.keys(x.mods).length); if (x.find) expect(B.specFind(g, x.skill, 1), x.id).toBeTruthy()
    }
  })
  it('a blade’s tricks are no help with a bow', () => { const g = at('strength', 99); B.pickSpec(g, 'strength.giants'); expect(g.mod('dmg.boss')).toBeGreaterThan(0); g.s.equip.weapon = 'oak_shortbow'; g.dirty(); expect(g.mod('dmg.boss')).toBe(0) })
  it('a prospector finds gems, about as often as it says', () => {
    const g = at('mining', 75); g.s.equip = {}; B.pickSpec(g, 'mining.gems'); const a = ACTIVITY['mining.gold_ore']; for (const r of REGIONS) g.s.regions[r.id] = 1
    const f = B.specFind(g, 'mining', a.level)!, had = g.count(f.item), lucky = a.drops?.find((d) => d.item === f.item)
    expect(g.start({ kind: 'skill', id: a.id }).ok).toBe(true); g.advance(16 * HOUR); const want = (16 * HOUR) / f.every, got = g.count(f.item) - had
    expect(got).toBeGreaterThan(want * 0.75); if (!lucky) expect(got).toBeLessThan(want * 1.25)
  }, 20_000)
  it('what they find is a help and not a fortune', () => {
    for (const x of SPECS.filter((s) => s.find)) for (const a of ACTIVITIES.filter((y) => y.skill === x.skill && y.outputs && !y.inputs)) {
      let item = x.find!.of[0][1]; for (const [l, i] of x.find!.of) if (a.level >= l) item = i
      const own = a.outputs!.reduce((n, [i, lo, hi]) => n + (ITEMS[i].value * (lo + (hi ?? lo))) / 2, 0) * (HOUR / a.ms), find = ((ITEMS[item].value * (x.find!.n ?? 1)) / x.find!.every) * 60
      if (a.level >= 50) expect(find / own, `${x.id} at ${a.id}: ${Math.round(find)} beside ${Math.round(own)}`).toBeLessThan(0.75)
    }
  })
})

describe('builds', () => {
  it('can be kept, changed and gone back to, for nothing', () => {
    const g = maxed(); expect(B.saveBuild(g, 'Empty').ok).toBe(false)
    for (const r of READY) { expect(B.useReady(g, r.id).ok, r.id).toBe(true); expect(g.s.calls, r.id).toEqual(r.calls); expect(g.talentSpent()).toBeLessThanOrEqual(g.talentPoints()) }
    B.useReady(g, 'hedge'); expect(B.saveBuild(g, '  For bosses  ').ok).toBe(true); expect(g.s.builds[0].name).toBe('For bosses'); expect(B.isBuild(g, g.s.builds[0])).toBe(true)
    B.useReady(g, 'maker'); expect(B.isBuild(g, g.s.builds[0])).toBe(false); expect(B.useBuild(g, 0).ok).toBe(true); expect(B.isBuild(g, g.s.builds[0])).toBe(true)
    for (let i = 0; i < 9; i++) B.saveBuild(g, `x${i}`); expect(g.s.builds.length).toBe(5); B.dropBuild(g, 0); expect(g.s.builds.length).toBe(4)
    g.start({ kind: 'fight', id: 'meadow_rat' }); expect(B.useBuild(g, 0).ok).toBe(false); expect(B.useReady(g, 'maker').ok).toBe(false)
  })
  it('a ready-made one never spends a point that is not there, or skips a step', () => {
    for (const r of READY) { expect(new Set(r.paths).size).toBe(4); for (const c of r.calls) expect(CALLING[c], c).toBeTruthy(); for (let n = 0; n <= 130; n++) { const t = B.readyPoints(n, r.paths), sum = Object.values(t).reduce((a, b) => a + b, 0); expect(sum).toBeLessThanOrEqual(n); for (const id in t) { const d = TALENTS.find((x) => x.id === id)!; if (d.needs) expect(t[d.needs], `${r.id} ${n} ${id}`).toBeGreaterThan(0) } } }
  })
  it('live through being saved, and nonsense does not', () => {
    const g = maxed(); B.useReady(g, 'giantkiller'); B.saveBuild(g, 'One'); B.pickSpec(g, 'mining.crystal'); const s = unpack(pack(g.s))!
    expect(s.calls).toEqual(g.s.calls); expect(s.specs).toEqual({ mining: 'mining.crystal' }); expect(s.builds).toEqual(g.s.builds); expect(s.talents).toEqual(g.s.talents)
    const bad = JSON.parse(JSON.stringify(g.s)); bad.calls = ['allin', 'nope', 'allin', 7, 'cuts', 'feast', 'magpie']; bad.specs = { mining: 'cooking.chef', cooking: 'cooking.chef', nope: 'x' }; bad.builds = [{ name: 'x'.repeat(99), talents: { edge: 99, nope: 4 }, calls: 'allin' }, null, 7, 1, 2, 3, 4, 5]
    const m = unpack(pack(bad))!; expect(m.calls).toEqual(['allin', 'cuts', 'feast']); expect(m.specs).toEqual({ cooking: 'cooking.chef' }); expect(m.builds.length).toBe(5); expect(m.builds[0]).toEqual({ name: 'x'.repeat(24), talents: { edge: 5 }, calls: [] })
    const old = JSON.parse(JSON.stringify(g.s)); delete old.calls; delete old.specs; delete old.builds; const o = unpack(pack(old))!; expect([o.calls, o.specs, o.builds]).toEqual([[], {}, []])
  })
  it('count towards their own achievements', () => { const g = maxed(); B.useReady(g, 'hedge'); g.check(); expect(Object.keys(g.s.achieved).filter((k) => ACHIEVEMENTS.find((a) => a.id === k && /calling/i.test(a.text + a.name))).length).toBeGreaterThan(0); void SPEC })
})
