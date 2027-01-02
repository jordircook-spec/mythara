import { describe, expect, it } from 'vitest'
import { FREE, HEROES, heroArt, LOOKS, OUTFIT, OUTFITS, skinOf } from '../src/data/outfits'
import { GRAND_AT, PATH, PATHS, PATH_TOP, type PathId } from '../src/data/paths'
import { mine, useMove } from '../src/engine/combat'
import { HOUR, type GameEvent } from '../src/engine/game'
import { mayWear, outfitAim, outfitsNew } from '../src/engine/outfits'
import * as P from '../src/engine/paths'
import { pack, repair, unpack } from '../src/engine/save'
import { arm, fresh, maxed } from './heroes'
import art from '../src/ui/art.json'

const at = (g: ReturnType<typeof maxed>, id: PathId, level: number) => { expect(P.walk(g, id).ok).toBe(true); g.s.path.xp[id] = P.pathNeed(level); g.dirty(); g.check(); return g }
/** in a fight with something that will be there for a while */
const fighting = (id: PathId, level = PATH_TOP, foe = 'void_gazer') => { const g = at(arm(maxed()), id, level); g.s.auto.moves = false; g.start({ kind: 'fight', id: foe }); g.advance(1500); expect(g.s.fight?.foe).toBeTruthy(); g.s.fight!.foe!.hp = g.s.fight!.foe!.max = 1e7; return g }

describe('hero paths', () => {
  it('each has three moves, four steps, a part to play and pictures for all of it', () => {
    const have = JSON.stringify(art)
    expect(PATHS.length).toBe(6)
    for (const p of PATHS) {
      expect(p.moves.map((m) => m.level)).toEqual([1, 10, 25]); expect(p.steps.length).toBe(4); expect(p.steps.every((s) => s.level <= PATH_TOP && s.level !== GRAND_AT)).toBe(true)
      for (const m of p.moves) expect(!!(m.hit || m.harm || m.status || m.heal || m.barrier || m.boost)).toBe(true)
      for (const k of [p.icon, ...p.moves.map((m) => m.icon)]) expect(have, k).toContain(k.split('/')[1])
    }
    expect(new Set(PATHS.flatMap((p) => p.moves.map((m) => m.id))).size).toBe(18)
  })
  it('levels climb without a gap, and fighting is what climbs them', () => {
    for (let l = 2; l <= PATH_TOP; l++) expect(P.pathNeed(l)).toBeGreaterThan(P.pathNeed(l - 1))
    const g = arm(maxed()), heard: GameEvent[] = []
    g.on((e) => { heard.push(e) })
    expect(P.walk(g, 'ranger').ok).toBe(true); g.start({ kind: 'fight', id: 'void_gazer' }); g.advance(5 * 60_000)
    expect(P.pathLevel(g)).toBeGreaterThan(5); const told = heard.flatMap((e) => (e.type === 'path' ? [e.level] : [])); expect(told).toEqual([...new Set(told)].sort((a, b) => a - b)); expect(told.at(-1)).toBe(P.pathLevel(g))
    const chopping = maxed(); P.walk(chopping, 'mage'); chopping.start({ kind: 'skill', id: 'woodcutting.oak' }); chopping.advance(HOUR); expect(chopping.s.path.xp.mage).toBe(0)
  })
  it('can be changed at any time but in a fight, and nothing learned is lost', () => {
    const g = at(maxed(), 'knight', 20)
    expect(P.walk(g, 'knight').ok).toBe(false); expect(P.walk(g, 'keeper').ok).toBe(true); expect(P.pathLevel(g)).toBe(1); expect(P.pathLevel(g, 'knight')).toBe(20)
    g.start({ kind: 'fight', id: 'void_gazer' }); g.advance(1500); expect(P.walk(g, 'knight').ok).toBe(false); g.halt(); expect(P.walk(g, 'knight').ok).toBe(true); expect(P.pathLevel(g)).toBe(20)
  })
  it('gives what it says, only while it is walked', () => {
    const g = maxed(), was = g.mod('def.all'), hp = g.maxHp()
    at(g, 'knight', PATH_TOP); expect(g.mod('def.all')).toBeCloseTo(was + PATH.knight.each['def.all'] * PATH_TOP); expect(g.maxHp()).toBeGreaterThan(hp)
    P.walk(g, 'mage'); expect(g.mod('def.all')).toBeCloseTo(was); expect(g.s.hp).toBeLessThanOrEqual(g.maxHp())
  })
  it('every move does something, and then has to be waited for', () => {
    for (const p of PATHS) for (const m of p.moves) {
      const g = fighting(p.id), f = g.s.fight!, foe = f.foe!, hp = (g.s.hp = Math.round(g.maxHp() * 0.3)), before = JSON.stringify([foe, f.boost, f.barrier]), gold = g.s.gold
      expect(useMove(g, m.id), m.name).toEqual({ ok: true })
      expect(JSON.stringify([foe, f.boost, f.barrier]) !== before || g.s.hp > hp, m.name).toBe(true)
      if (m.hit) expect(foe.hp).toBeLessThan(foe.max)
      if (m.heal) expect(g.s.hp).toBeGreaterThan(hp + g.maxHp() * (m.heal / 100) * 0.9)
      if (m.steal) expect(g.s.gold).toBeGreaterThan(gold)
      expect(useMove(g, m.id).ok, m.name).toBe(false)
      g.s.clock += m.every * 1000; expect(P.moveWait(g, m)).toBe(0); expect(useMove(g, m.id).ok).toBe(true)
      if (m.steal) expect(g.s.gold).toBeLessThan(gold + 1e7)
    }
  })
  it('cannot be used before they are learned, with nobody there, or on another path', () => {
    const g = fighting('knight', 5); expect(useMove(g, 'bash').ok).toBe(true); expect(useMove(g, 'hold').ok).toBe(false); expect(useMove(g, 'dawn').ok).toBe(false)
    g.halt(); g.s.clock += 1e6; expect(useMove(g, 'bash').ok).toBe(false)
  })
  it('what they do wears off', () => {
    const g = fighting('magpie'), calm = mine(g).evade
    useMove(g, 'notthere'); expect(mine(g).evade).toBe(calm + 50); g.s.hp = g.maxHp(); g.advance(6500); expect(mine(g).evade).toBe(calm)
    const k = fighting('knight'); useMove(k, 'nottoday'); const hp = k.s.hp, b = k.s.fight!.barrier!; k.s.fight!.foe!.status = {}; for (let i = 0; i < 40 && k.s.fight!.barrier === b; i++) k.advance(500)
    expect(k.s.fight!.barrier!).toBeLessThan(b); expect(k.s.hp).toBeGreaterThanOrEqual(Math.min(hp, k.maxHp()) - 1)
  })
  it('are used by themselves, here and away, unless that is turned off', () => {
    const go = (own: boolean, away: boolean) => { const g = at(arm(maxed()), 'mage', 30); g.s.auto.moves = own; g.start({ kind: 'fight', id: 'void_gazer' }); if (away) g.away(HOUR); else g.advance(HOUR); return [g.s.stats.moves ?? 0, g.s.kills.void_gazer] }
    const [m1, k1] = go(true, false), [m2, k2] = go(true, true), [m3, k3] = go(false, true)
    expect(m1).toBeGreaterThan(100); expect(m2).toBeGreaterThan(100); expect(m3).toBe(0); expect(k1).toBeGreaterThan(k3); expect(k2).toBeGreaterThan(k3)
  })
  it('make a hero better by a fair amount, and never by a silly one', () => {
    const go = (id: PathId | null) => { const g = arm(maxed()); if (id) at(g, id, PATH_TOP); g.start({ kind: 'fight', id: 'void_gazer' }); g.advance(HOUR); return g.s.kills.void_gazer }
    const plain = go(null)
    for (const p of PATHS) { const x = go(p.id) / plain; expect(x, p.name).toBeGreaterThan(1); expect(x, p.name).toBeLessThan(1.6) }
  })
})

describe('outfits', () => {
  it('are numbered after the heroes, and every one has its picture', () => {
    expect(HEROES.length).toBe(12); expect(OUTFITS.length).toBe(27); expect(LOOKS).toBe(39); expect(heroArt(0)).toBe('people/hero_1'); expect(heroArt(skinOf('sheep'))).toBe('people/hero_37'); expect(heroArt(skinOf('summit'))).toBe('people/hero_39'); expect(heroArt(39)).toBe('people/hero_1')
    const have = JSON.stringify(art); for (let i = 0; i < LOOKS; i++) expect(have).toContain(`people/hero_${i + 1}`.split('/')[1])
    expect(LOOKS).toBeLessThanOrEqual(100)
  })
  it('come from walking a path, and from doing things', () => {
    const g = fresh(); g.check(); expect(g.s.outfits).toEqual({})
    P.walk(g, 'bearer'); expect(g.s.outfits).toEqual({ bearer: 1 }); g.s.path.xp.bearer = P.pathNeed(GRAND_AT); g.check(); expect(g.s.outfits.bearer_fine).toBe(1)
    g.s.stats.harvests = 119; g.check(); expect(g.s.outfits.scarecrow).toBeUndefined(); expect(outfitAim(g, OUTFIT.scarecrow)).toEqual([119, 120]); g.s.stats.harvests++; g.check(); expect(g.s.outfits.scarecrow).toBe(1); expect(outfitsNew(g)).toBe(3)
  })
  it('for working while away counts only time that was worked', () => {
    const idle = maxed(); idle.away(10 * HOUR); expect(idle.s.stats.awayMs ?? 0).toBe(0)
    const g = maxed(); g.start({ kind: 'skill', id: 'woodcutting.oak' }); g.away(2 * HOUR); expect(g.s.stats.awayMs).toBe(2 * HOUR)
  })
  it('never make anybody stronger', () => {
    const g = maxed(); g.check(); const was = JSON.stringify([g.mods(), mine(g)]); for (const o of OUTFITS) g.s.look.skin = skinOf(o.id); g.dirty(); expect(JSON.stringify([g.mods(), mine(g)])).toBe(was)
  })
  it('somebody who has played for months is given everything owed at once, and told while they were away', () => {
    const g = maxed(), heard: GameEvent[] = []; g.s.outfits = {}; g.on((e) => { heard.push(e) }); g.check()
    const e = heard.filter((x) => x.type === 'outfit'); expect(e.length).toBe(1); expect((e[0] as { ids: string[] }).ids.length).toBeGreaterThan(3)
    const h = maxed(); h.s.outfits = {}; h.start({ kind: 'skill', id: 'woodcutting.oak' }); expect(h.away(HOUR).outfits!.length).toBeGreaterThan(3)
  })
})

describe('saves', () => {
  it('from before there were paths still load, and go through a round trip', () => {
    const g = fresh(), old = JSON.parse(JSON.stringify(g.s)); delete old.path; delete old.outfits; delete old.auto.moves; old.look.skin = 6
    const s = repair(old); expect(s.path).toEqual({ id: null, xp: {}, ready: {} }); expect(s.outfits).toEqual({}); expect(s.auto.moves).toBe(true); expect(s.look.skin).toBe(6)
    const h = fighting('keeper'); useMove(h, 'girls'); const t = unpack(pack(h.s))!; expect(t.path.id).toBe('keeper'); expect(t.path.ready.girls).toBe(h.s.path.ready.girls); expect(t.outfits).toEqual(h.s.outfits)
  })
  it('with nonsense in them are put right', () => {
    const g = fresh(), bad = JSON.parse(JSON.stringify(g.s)); bad.path = { id: 'wizard', xp: { knight: 1e99, mage: 'lots', nobody: 5, ranger: -4 }, ready: { bash: 1e15, nope: 5 } }; bad.outfits = { sheep: 1, crown: 1 }; bad.look.skin = skinOf('chicken')
    const s = repair(bad); expect(s.path.id).toBeNull(); expect(s.path.xp).toEqual({ knight: P.pathNeed(PATH_TOP), ranger: 0 }); expect(s.path.ready).toEqual({ bash: s.clock + 25000 }); expect(s.outfits).toEqual({ sheep: 1 }); expect(s.look.skin).toBeLessThan(FREE)
    expect(mayWear(s.outfits, skinOf('sheep'))).toBe(true)
  })
})
