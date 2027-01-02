import { describe, expect, it } from 'vitest'
import { glimId, GLIMS, holesOf, MELD_GOLD, PATTERNS, RANKS, WORTH } from '../src/data/glims'
import { ITEMS } from '../src/data/items'
import { BOSSES, MONSTERS } from '../src/data/monsters'
import { SOURCES } from '../src/data/registry'
import { DUNGEONS } from '../src/data/world'
import { Game } from '../src/engine/game'
import { canMeld, carry, emptyOut, fillAll, glimMods, meld, meldAll, patternsOn, pieces, roomFor, setGlim, setIn, tidyGlims } from '../src/engine/glims'
import { pack, unpack } from '../src/engine/save'
import { newSave } from '../src/engine/state'
import { GLIM_LOOK } from '../src/ui/stage/casting'

const game = () => { const s = newSave('Wren', 0, 7); for (const k in s.xp) s.xp[k as 'attack'] = 2e7; s.gold = 1e7; const g = new Game(s); g.refreshDay(); return g }
const wear = (g: Game, id: string) => { g.putBack(id, 1); expect(g.equip(id).ok, id).toBe(true) }
const BEST = Object.values(ITEMS).find((i) => i.equip?.slot === 'body' && holesOf(i) === 3 && i.rarity === 'legendary')!.id, SWORD = 'celestial_sword'

describe('glims', () => {
  it('are found on everything that fights, and the better ones on bosses and in chests', () => {
    for (const m of MONSTERS) expect(m.drops.some((d) => ITEMS[d.item].glim), m.id).toBe(true)
    for (const d of DUNGEONS) expect(d.chest.some((x) => ITEMS[x.item].glim), d.id).toBe(true)
    for (const m of MONSTERS) if (!m.boss) for (const d of m.drops) { const x = ITEMS[d.item].glim; if (x) { expect(x.rank).toBeLessThan(3); expect(['storm', 'dawn']).not.toContain(x.kind) } }
    expect(BOSSES.filter((m) => m.level >= 75).every((m) => m.drops.some((d) => ITEMS[d.item].glim?.rank === 3))).toBe(true)
    for (const k of GLIMS) for (const r of [1, 2, 3, 4, 5]) expect(SOURCES[glimId(k.id, r)]?.length, `${k.id} ${r}`).toBeGreaterThan(0)
    for (const k of GLIMS) expect(k.id in GLIM_LOOK).toBe(true)
  })
  it('take up no room in the bank', () => { const g = game(), n = g.bankUsed(); for (const k of GLIMS) g.give(glimId(k.id, 1), 3); expect(g.bankUsed()).toBe(n); expect(g.count('glim_hearth_1')).toBe(3) })
  it('do one thing in a weapon and another in what you wear, and only while you wear it', () => {
    const g = game(); wear(g, SWORD); wear(g, BEST); g.give('glim_hearth_3', 2); const dmg = g.mod('dmg.all'), hp = g.mod('hp.pct')
    expect(setGlim(g, SWORD, 0, 'glim_hearth_3').ok).toBe(true); expect(g.mod('dmg.all')).toBeCloseTo(dmg + 0.6 * WORTH[2]); expect(g.mod('hp.pct')).toBeCloseTo(hp)
    expect(setGlim(g, BEST, 0, 'glim_hearth_3').ok).toBe(true); expect(g.mod('hp.pct')).toBeCloseTo(hp + 0.35 * WORTH[2]); expect(g.count('glim_hearth_3')).toBe(0)
    g.unequip('weapon'); expect(g.mod('dmg.all')).toBeCloseTo(dmg); g.equip(SWORD); expect(g.mod('dmg.all')).toBeCloseTo(dmg + 0.6 * WORTH[2])
    expect(glimMods('glim_hearth_1', SWORD)).toEqual({ 'dmg.all': 0.6 })
  })
  it('will not go where they do not fit, and two the same will not share', () => {
    const g = game(); wear(g, BEST); g.give('glim_moon_1', 2); g.give('glim_moon_2', 1)
    expect(setGlim(g, BEST, 9, 'glim_moon_1').ok).toBe(false); expect(setGlim(g, BEST, -1, 'glim_moon_1').ok).toBe(false); expect(setGlim(g, 'bronze_sword', 0, 'glim_moon_1').ok).toBe(false); expect(setGlim(g, BEST, 0, 'bones').ok).toBe(false); expect(setGlim(g, BEST, 0, 'glim_dawn_5').ok).toBe(false)
    expect(setGlim(g, BEST, 0, 'glim_moon_1').ok).toBe(true); expect(setGlim(g, BEST, 1, 'glim_moon_2').ok).toBe(false); expect(setGlim(g, BEST, 0, 'glim_moon_2').ok).toBe(true); expect(g.count('glim_moon_1')).toBe(2)
  })
  it('are never lost: taking out, swapping over, selling the thing they were in', () => {
    const g = game(); g.putBack(BEST, 1); wear(g, SWORD); g.give('glim_deep_2', 1); g.give('glim_storm_1', 1); setGlim(g, BEST, 0, 'glim_deep_2'); setGlim(g, BEST, 1, 'glim_storm_1')
    expect(carry(g, BEST, SWORD).ok).toBe(true); expect(setIn(g, SWORD).filter(Boolean)).toHaveLength(2); expect(setIn(g, BEST).some(Boolean)).toBe(false)
    expect(emptyOut(g, SWORD).ok).toBe(true); expect(g.count('glim_deep_2')).toBe(1); setGlim(g, BEST, 0, 'glim_deep_2'); expect(g.count('glim_deep_2')).toBe(0)
    expect(g.sell(BEST, 1).ok).toBe(true); expect(g.count('glim_deep_2')).toBe(1); tidyGlims(g); expect(g.s.glims.set).toEqual({})
  })
  it('meld three into one, for gold, as far as they go', () => {
    const g = game(); g.give('glim_dawn_1', 81); const gold = g.s.gold
    expect(canMeld(g)).toBe(true); expect(meldAll(g)).toBe(27 + 9 + 3 + 1); expect(g.count('glim_dawn_5')).toBe(1); expect(gold - g.s.gold).toBe(27 * MELD_GOLD[0] + 9 * MELD_GOLD[1] + 3 * MELD_GOLD[2] + MELD_GOLD[3])
    expect(meld(g, 'glim_dawn_5').ok).toBe(false); expect(meld(g, 'glim_moon_1').ok).toBe(false); g.give('glim_moon_1', 3); g.s.gold = 10; expect(meld(g, 'glim_moon_1').ok).toBe(false); expect(g.count('glim_moon_1')).toBe(3)
  })
  it('make patterns, as strong as the faintest of the three', () => {
    for (const p of PATTERNS) {
      const g = game(); wear(g, BEST); const key = Object.keys(p.mods)[0]; p.of.forEach((k, i) => g.give(glimId(k, i === 1 ? 1 : 5), 1)); const base = g.mod(key)
      p.of.forEach((k, i) => expect(setGlim(g, BEST, i, glimId(k, i === 1 ? 1 : 5)).ok).toBe(true)); const own = p.of.reduce((n, k, i) => n + (glimMods(glimId(k, i === 1 ? 1 : 5), BEST)[key] ?? 0), 0)
      expect(g.s.glims.met, p.id).toEqual([p.id]); expect(patternsOn(g)[0].rank).toBe(1); expect(g.mod(key), p.id).toBeCloseTo(base + own + p.mods[key] * 0.4)
      g.give(glimId(p.of[1], 5), 1); setGlim(g, BEST, 1, glimId(p.of[1], 5)); expect(patternsOn(g)[0].rank).toBe(5); expect(g.s.stats.patterns).toBe(1)
    }
  })
  it('can be set for you, brightest first', () => { const g = game(); wear(g, BEST); wear(g, SWORD); for (const [k, r, n] of [['moon', 4, 1], ['moon', 1, 9], ['hearth', 2, 9], ['forge', 1, 9], ['deep', 1, 9]] as const) g.give(glimId(k, r), n); expect(roomFor(g)).toBeGreaterThan(0); expect(fillAll(g)).toBe(pieces(g).worn.reduce((n, p) => n + holesOf(ITEMS[p]), 0)); expect(g.count('glim_moon_4')).toBe(0); expect(roomFor(g)).toBe(0) })
  it('are kept in the save, and nothing impossible comes back out of one', () => {
    const g = game(); wear(g, BEST); g.give('glim_moon_5', 1); setGlim(g, BEST, 1, 'glim_moon_5'); g.s.glims.met.push('home'); const s = unpack(pack(g.s))!; expect(s.glims).toEqual(g.s.glims)
    g.s.glims = { set: { [BEST]: ['glim_moon_5', 'glim_moon_5', 'glim_nothing_9', 'glim_dawn_5'], bronze_sword: ['glim_dawn_1', 'glim_deep_1'], nonsense: ['glim_dawn_1'], bones: ['glim_dawn_1'] } as never, met: ['home', 'home', 'nope'] }
    const t = unpack(pack(g.s))!; expect(t.glims).toEqual({ set: { [BEST]: ['glim_moon_5', null, null], bronze_sword: ['glim_dawn_1'] }, met: ['home'] })
    const old = JSON.parse(JSON.stringify(g.s)); delete old.glims; expect(unpack(pack(old))!.glims).toEqual({ set: {}, met: [] })
  })
  it('have names that get grander', () => { expect(ITEMS.glim_catseye_1.name).toBe('Faint Cat’s Eye Glim'); expect(RANKS).toHaveLength(WORTH.length) })
})
