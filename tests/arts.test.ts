import { describe, expect, it } from 'vitest'
import { LESSONS, RAGE, SHADE } from '../src/data/arts'
import { QUEST, QUESTS } from '../src/data/quests'
import { furyGives, furyLasts, mine, raging, shadeGives, STANCES } from '../src/engine/combat'
import { Game, type GameEvent } from '../src/engine/game'
import { artOpen } from '../src/engine/guide'
import { repair } from '../src/engine/save'
import { xpFor } from '../src/engine/xp'
import { fresh, maxed } from './heroes'

const SOFT = 'hill_giant'
/** somebody who fights this way, with something to fight */
function fighter(stance: 'berserk' | 'shadow', level: number, foe = SOFT, weapon = 'bronze_scimitar') {
  const g = maxed(), k = stance === 'berserk' ? 'berserking' : 'assassination'
  g.s.xp[k] = xpFor(level); g.s.specs = {}; g.s.talents = {}; g.s.calls = []; g.s.path.id = null
  g.putBack(weapon, 1); g.equip(weapon); g.s.stance.melee = stance; g.s.auto.retreat = false; g.dirty(); g.s.hp = g.maxHp()
  const seen: GameEvent[] = []; g.on((e) => seen.push(e))
  const went = g.start({ kind: 'fight', id: foe }); expect(went).toMatchObject({ ok: true })
  return { g, seen, of: (id: string) => seen.filter((e) => e.type === 'art' && e.id === id).length }
}
/** let time pass, without dying of it */
const pass = (g: Game, ms: number, each?: () => void) => { for (let t = 0; t < ms; t += 50) { g.s.hp = Math.max(g.s.hp, g.maxHp() * 0.9); g.advance(50); each?.() } }

describe('berserking', () => {
  it('fills up with every blow, boils over, and goes cold again', () => {
    const { g, of } = fighter('berserk', 1, 'ymirra'); let most = 0
    for (let i = 0; i < 4000 && !raging(g); i++) { g.s.hp = g.maxHp(); g.advance(50); most = Math.max(most, g.s.fight!.rage ?? 0) }
    expect(raging(g)).toBe(true); expect(most).toBeGreaterThan(50); expect(of('fury')).toBe(1); expect(g.s.stats.rages).toBe(1)
    let long = 0; while (raging(g) && long < 60_000) { g.s.hp = g.maxHp(); g.s.fight!.foe!.hp = g.s.fight!.foe!.max; g.advance(50); long += 50 }
    expect(Math.abs(long - furyLasts(g))).toBeLessThanOrEqual(100); expect(of('calm')).toBe(1)
  })
  it('makes you hit harder and faster, and get hurt more', () => {
    const { g } = fighter('berserk', 50), f = g.s.fight!; pass(g, 200)
    f.fury = 0; const was = mine(g, f.foe!); f.fury = 5000; const now = mine(g, f.foe!)
    expect(now.max / was.max).toBeCloseTo(1 + furyGives(g).hit / 100, 1); expect(now.speed).toBeLessThan(was.speed)
  })
  it('lasts longer the better you are at it, and never stops paying', () => {
    for (let l = 2; l <= 200; l++) { expect(RAGE.lasts(l)).toBeGreaterThan(RAGE.lasts(l - 1)); expect(RAGE.hit(l)).toBeGreaterThan(RAGE.hit(l - 1)) }
  })
  it('leaves you standing once in every rage, and only at 99', () => {
    for (const [level, lives] of [[98, false], [99, true]] as const) {
      const { g, of } = fighter('berserk', level, 'nulvareth'); g.s.auto.retreat = false; g.s.food = g.s.food.map(() => null)
      let saved = false
      for (let i = 0; i < 6000 && g.s.fight; i++) { g.s.fight.fury = 9000; g.s.hp = Math.min(g.s.hp, 2); g.advance(50); if (of('spared')) { saved = true; break } }
      expect(saved).toBe(lives); if (lives) expect(g.s.hp).toBeGreaterThanOrEqual(1)
    }
  })
  it('trains itself and hitpoints, and nothing else', () => {
    const { g } = fighter('berserk', 10), was = { ...g.s.xp }; pass(g, 60_000)
    expect(g.s.xp.berserking).toBeGreaterThan(was.berserking); expect(g.s.xp.hitpoints).toBeGreaterThan(was.hitpoints)
    for (const k of ['attack', 'strength', 'defence', 'assassination'] as const) expect(g.s.xp[k]).toBe(was[k])
  })
  it('costs nothing to somebody who fights another way', () => {
    const { g, of } = fighter('berserk', 99); g.s.stance.melee = 'accurate'; g.dirty(); pass(g, 60_000)
    expect(of('fury')).toBe(0); expect(raging(g)).toBe(false)
  })
})
describe('assassination', () => {
  it('lands the first blow on every foe, once', () => {
    const { g, of } = fighter('shadow', 30); let foes = 0, last: unknown = null
    pass(g, 120_000, () => { const f = g.s.fight?.foe; if (f && f !== last) { last = f; foes++ } })
    expect(foes).toBeGreaterThan(3); expect(of('unseen')).toBeGreaterThanOrEqual(foes - 1); expect(of('unseen')).toBeLessThanOrEqual(foes)
  })
  it('hides again in a long fight, from 60', () => {
    for (const [level, more] of [[59, false], [60, true]] as const) {
      const { g, of } = fighter('shadow', level, 'ymirra'); pass(g, 95_000, () => { const f = g.s.fight?.foe; if (f) f.hp = f.max })
      if (more) expect(of('unseen')).toBeGreaterThanOrEqual(3); else expect(of('unseen')).toBe(1)
    }
  })
  it('finishes foes off, but never a boss', () => {
    const a = fighter('shadow', 99); pass(a.g, 300_000); expect(a.of('finish')).toBeGreaterThan(0); expect(a.g.s.stats.tidied).toBe(a.of('finish'))
    const b = fighter('shadow', 99, 'scrap_king'); pass(b.g, 300_000); expect(b.of('finish')).toBe(0)
  })
  it('cannot be found for the first six seconds, at 99', () => {
    const { g, seen } = fighter('shadow', 99, 'ymirra'), f = () => g.s.fight!.foe!
    while (!g.s.fight?.foe) g.advance(50)
    while ((f().age ?? 0) < SHADE.unseen - 100) { f().hp = f().max; g.advance(50) }
    expect(seen.some((e) => e.type === 'hit' && e.on === 'me' && e.n > 0)).toBe(false)
  })
  it('finishes from further away the better you are, and the gear for it helps', () => {
    const { g } = fighter('shadow', 79), was = shadeGives(g); g.s.xp.assassination = xpFor(80); g.dirty(); expect(shadeGives(g).finish).toBeGreaterThan(was.finish * 1.3)
    g.s.xp.attack = g.s.xp.assassination = xpFor(99); g.putBack('scandal', 1); g.equip('scandal'); g.dirty(); expect(shadeGives(g).first).toBeGreaterThan(SHADE.first(99) + 49)
  })
})
describe('the two of them', () => {
  it('have six lessons each, at levels that go up', () => { for (const l of Object.values(LESSONS)) { expect(l.map((x) => x.level)).toEqual([1, 20, 40, 60, 80, 99]); for (const x of l) expect(x.text.endsWith('.')).toBe(false) } })
  it('cannot be fought with a staff', () => { expect(STANCES.magic.some((x) => x.id === 'berserk' || x.id === 'shadow')).toBe(false); expect(STANCES.ranged.some((x) => x.id === 'berserk')).toBe(false); expect(STANCES.ranged.some((x) => x.id === 'shadow')).toBe(true) })
  it('open with the skill, or as soon as somebody has begun to teach it', () => {
    const g = fresh(); g.s.guide = { ...g.s.guide, all: undefined, open: {} }; expect(artOpen(g, 'berserking')).toBe(false); g.s.questsDone.main_1 = 1; g.s.quests.rage_1 = { at: 0 } as never; expect(artOpen(g, 'berserking')).toBe(true); expect(artOpen(g, 'assassination')).toBe(false)
  })
  it('have four quests each, told in order', () => { for (const k of ['rage', 'hush']) for (const n of [1, 2, 3, 4]) { const q = QUEST[`${k}_${n}`]; expect(q, `${k}_${n}`).toBeTruthy(); if (n > 1) expect(q.req?.quest).toBe(`${k}_${n - 1}`) } expect(QUESTS.length).toBeGreaterThan(190) })
  it('give the same living as away', () => {
    for (const stance of ['berserk', 'shadow'] as const) {
      const live = fighter(stance, 99).g, away = fighter(stance, 99).g, was = live.s.kills[SOFT] ?? 0
      for (const g of [live, away]) { g.putBack('shark', 50000); g.setFood(0, 'shark') }
      for (let t = 0; t < 1_800_000; t += 250) live.advance(250); away.advance(1_800_000)
      const a = (live.s.kills[SOFT] ?? 0) - was, b = (away.s.kills[SOFT] ?? 0) - was
      expect(a).toBeGreaterThan(20); expect(Math.abs(a - b) / a).toBeLessThan(0.12)
    }
  })
  it('turn up in a save from before they existed', () => {
    const old = JSON.parse(JSON.stringify(maxed().s)); delete old.xp.berserking; delete old.xp.assassination
    const s = repair(old)!; expect(s.xp.berserking).toBe(0); expect(s.xp.assassination).toBe(0); const g = new Game(s); g.advance(1000); expect(g.level('berserking')).toBe(1)
  })
})
