import { describe, expect, it } from 'vitest'
import { ITEMS } from '../src/data/items'
import { MONSTER } from '../src/data/monsters'
import { DUNGEON } from '../src/data/world'
import { FLOORS, GALLERIES, galleryAt, KEEPERS, LOST, pegsFor, PLACINGS, TRIALS, WINDS } from '../src/data/trials'
import { FRAMES } from '../src/data/meta'
import { mine } from '../src/engine/combat'
import { sheet } from '../src/engine/online'
import { pack, unpack } from '../src/engine/save'
import * as T from '../src/engine/trials'
import { arm, fresh, maxed } from './heroes'

const HOUR = 3_600_000
/** a week whose favour does nothing to a fight, so that the numbers below are the floor's own */
const climb = (g = arm(maxed())) => { g.refreshDay(); return g }
const until = (g: ReturnType<typeof maxed>, ok: () => boolean, max = 4 * HOUR) => { for (let t = 0; t < max && !ok(); t += 500) g.advance(500); return ok() }

describe('the tower', () => {
  it('has a hundred floors in ten galleries, each with its own rule, Keeper and prize', () => {
    expect(GALLERIES.length * 10).toBe(FLOORS); expect(KEEPERS.length).toBe(10)
    for (const k of ['rule', 'keeper', 'prize', 'id', 'name'] as const) expect(new Set(GALLERIES.map((x) => x[k])).size, k).toBe(10)
    for (const x of GALLERIES) { expect(ITEMS[x.prize].equip, x.prize).toBeTruthy(); expect(MONSTER[x.keeper]).toBeTruthy(); for (const f of x.foes) expect(MONSTER[f], f).toBeTruthy() }
    expect(galleryAt(1).id).toBe('cloakroom'); expect(galleryAt(10).id).toBe('cloakroom'); expect(galleryAt(11).id).toBe('stairs'); expect(galleryAt(100).id).toBe('roof')
  })
  it('gets harder on every floor, with a Keeper on every tenth', () => {
    const g = fresh()
    for (let f = 1; f <= FLOORS; f++) {
      if (f > 1) expect(T.floorLevel(f)).toBeGreaterThan(T.floorLevel(f - 1))
      const x = T.trialFoe(g, f); expect(x.level).toBe(T.floorLevel(f)); expect(x.hp).toBeGreaterThan(0); expect(x.scale).toBeGreaterThan(0)
      expect(f % 10 === 0).toBe(KEEPERS.some((k) => k.id === x.id)); expect(T.rulesText(f).length).toBe(f > 90 ? 2 : 1)
    }
    for (let f = 20; f <= FLOORS; f += 10) expect(T.trialFoe(g, f).hp).toBeGreaterThan(T.trialFoe(g, f - 1).hp)
  })
  it('asks for somebody who can fight, and turns everybody else away', () => {
    expect(fresh().start({ kind: 'dungeon', id: 'trials' }).ok).toBe(false); expect(maxed().start({ kind: 'dungeon', id: 'trials' }).ok).toBe(true)
    expect(DUNGEON.trials).toBe(TRIALS)
  })
  it('keeps its Keepers to itself: nobody is asked to hunt them anywhere else', () => { for (const k of KEEPERS) expect(maxed().start({ kind: 'fight', id: k.id }).ok, k.id).toBe(false) })
})

describe('climbing', () => {
  it('goes up one floor at a time, and begins again at the foot of a gallery', () => {
    const g = climb(); g.start({ kind: 'dungeon', id: 'trials' }); expect(T.inTrials(g)).toBe(1)
    expect(until(g, () => g.s.trials.best >= 12)).toBe(true); expect(T.inTrials(g)).toBeGreaterThanOrEqual(12)
    expect(g.s.trials.from).toBe(11); expect(T.starts(g)).toEqual([1, 11])
    g.stop(); g.start({ kind: 'dungeon', id: 'trials' }); expect(T.inTrials(g)).toBe(11)
    g.s.trials.from = 91; expect(T.startAt(g)).toBe(11)
  })
  it('pays for a floor once a week, whichever stairs you took', () => {
    const g = climb(); for (let f = 1; f <= 10; f++) T.climbed(g, f)
    const week1 = g.s.bank.brass_peg; expect(week1).toBe(9 * pegsFor(1) + pegsFor(10)); const gold = g.s.gold
    for (let f = 1; f <= 10; f++) T.climbed(g, f)
    expect(g.s.bank.brass_peg).toBe(week1); expect(g.s.gold).toBe(gold)
    g.s.daily.week = 'w2026-1-12'; T.climbed(g, 1); expect(g.s.bank.brass_peg).toBe(week1 + pegsFor(1)); expect(T.climbWeek(g)).toBe(1); expect(g.s.trials.best).toBe(10)
  })
  it('gives each prize once, the first time', () => {
    const g = climb(); for (let n = 0; n < 2; n++) for (let f = 1; f <= FLOORS; f++) T.climbed(g, f)
    for (const x of GALLERIES) { expect(g.s.bank[x.prize], x.prize).toBe(1); if (x.title) expect(g.s.season.titles).toContain(x.title) }
    expect(T.climbed(g, FLOORS)).toBe(true); expect(T.climbed(g, 99)).toBe(false); expect(new Set(g.s.season.titles).size).toBe(g.s.season.titles.length)
    g.check(); expect(g.s.outfits.bellhop).toBe(1); expect(g.s.outfits.summit).toBe(1)
  })
  it('costs nobody their gold when they come back down', () => {
    const g = maxed(); for (const k of Object.keys(g.s.equip)) g.unequip(k as never); g.s.gold = 50_000; g.s.trials.best = 90; g.s.trials.from = 91
    g.start({ kind: 'dungeon', id: 'trials' }); expect(until(g, () => !g.s.fight, HOUR)).toBe(true); expect(g.s.gold).toBe(50_000); expect(g.s.trials.best).toBe(90)
  })
  it('works while you are away', () => {
    const g = climb(); g.start({ kind: 'dungeon', id: 'trials' }); const r = g.away(HOUR); expect(r).toBeTruthy(); expect(g.s.trials.best).toBeGreaterThan(20)
  })
})

describe('the house rules', () => {
  const at = (floor: number, g = climb()) => { g.s.trials.best = 100; g.s.trials.from = Math.floor((floor - 1) / 10) * 10 + 1; g.start({ kind: 'dungeon', id: 'trials' }); g.s.fight!.floor = floor; return g }
  it('change what hits how hard', () => {
    const plain = mine(at(1)).max; expect(mine(at(41)).max).toBeGreaterThan(plain * 1.35)
    const seen = [21, 22, 23].map((f) => mine(at(f)).max); expect(Math.min(...seen)).toBeLessThan(Math.max(...seen) * 0.6)
    expect(T.shrugAt(30)).toBeUndefined()
  })
  it('halve food on the draughty stairs, and nowhere else downstairs', () => {
    const calm = (g: ReturnType<typeof at>) => { g.s.daily.week = ['w2026-12-28', 'w2026-12-21', 'w2026-12-14', 'w2026-12-7'].find((w) => !T.windOf(w).heal)!; return g.healOf('abyssmaw') }
    expect(Math.abs(calm(at(11)) - calm(at(1)) / 2)).toBeLessThanOrEqual(1)
  })
  it('do not hear prayers in the library, and do not charge for them', () => { const g = at(31); expect(T.hushed(g)).toBe(true); g.stop(); expect(T.hushed(g)).toBe(false) })
  it('are two at a time on the roof, and never the same two twice running', () => {
    for (let f = 92; f <= 100; f++) expect(T.rulesAt(f).join()).not.toBe(T.rulesAt(f - 1).join())
    for (let f = 91; f <= 100; f++) expect(new Set(T.rulesAt(f)).size).toBe(2)
  })
  it('have a favour every week, the same for everybody, and a different one the week after', () => {
    const seen = new Set<string>(); let wk = 'w2026-12-28'; for (let i = 0; i < WINDS.length; i++) { seen.add(T.windOf(wk).id); wk = T.weekBefore(wk) } expect(seen.size).toBe(WINDS.length)
    expect(T.isoWeek('w2026-12-28')).toBe('2026-12-28'); expect(T.weekBefore('w2027-1-4')).toBe('w2026-12-28')
  })
})

describe('what the pegs are for', () => {
  it('everything in Lost Property can be worn, shown or signed, once', () => {
    const g = climb(); expect(T.claimLost(g, LOST[0].id).ok).toBe(false); g.give('brass_peg', 5000)
    for (const x of LOST) {
      if (x.kind === 'frame') expect(FRAMES[x.id], x.id).toBeTruthy()
      const had = g.s.bank.brass_peg; expect(T.claimLost(g, x.id).ok, x.id).toBe(true); expect(g.s.bank.brass_peg).toBe(had - x.price); expect(T.lostHave(g, x.id)).toBe(true); expect(T.claimLost(g, x.id).ok).toBe(false)
    }
    expect(T.claimLost(g, 'nonsense').ok).toBe(false)
  })
  it('last week’s place is paid once, and better places pay more', () => {
    for (let i = 1; i < PLACINGS.length; i++) expect(PLACINGS[i].pegs).toBeLessThan(PLACINGS[i - 1].pegs)
    const g = climb(); expect(T.placingDue(g)).toBe(true); expect(T.takePlacing(g, 0).ok).toBe(false); expect(T.takePlacing(g, 2).ok).toBe(true); expect(g.s.bank.brass_peg).toBe(T.placing(2).pegs); expect(T.takePlacing(g, 1).ok).toBe(false)
  })
})

describe('keeping it', () => {
  it('a climb survives being saved, and nonsense in it does not', () => {
    const g = climb(); for (let f = 1; f <= 23; f++) T.climbed(g, f)
    expect(unpack(pack(g.s))!.trials).toEqual(g.s.trials)
    const bad = JSON.parse(JSON.stringify(g.s)); bad.trials = { best: 9999, top: 'x', done: [3, 3, -1, 'a', 500], from: 77, week: 4, prized: null }
    const s = unpack(pack(bad))!.trials; expect(s.best).toBe(100); expect(s.top).toBe(0); expect(s.done.every((x) => x > 0 && x <= 100)).toBe(true); expect(new Set(s.done).size).toBe(s.done.length); expect(s.week).toBe('')
    delete bad.trials; expect(unpack(pack(bad))!.trials.best).toBe(0)
  })
  it('the scorekeeper is told the week and the floor', () => {
    const g = climb(); expect(sheet(g).climb).toBeUndefined(); T.climbed(g, 7); expect(sheet(g).climb).toEqual({ week: T.isoWeek(g.s.daily.week), floor: 7 }); expect(sheet(g).more.trials).toBe(7)
  })
})
