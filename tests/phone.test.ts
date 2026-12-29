import { describe, expect, it } from 'vitest'
import { FRAMES } from '../src/data/meta'
import { ahead } from '../src/engine/ahead'
import { HOUR } from '../src/engine/game'
import { HeldStore, pack, repair, Saver, unpack } from '../src/engine/save'
import { newSave, OIL_EACH, OIL_MAX, OIL_PCT } from '../src/engine/state'
import art from '../src/ui/art.json'
import { fresh, maxed } from './heroes'
import type { Game } from '../src/engine/game'

const work = (g: Game) => expect(g.start({ kind: 'skill', id: 'woodcutting.pine' }).ok).toBe(true)

describe('lamp oil', () => {
  it('gives a little more experience, only while there is some', () => {
    const a = fresh(), b = fresh(); b.pourOil()
    expect(a.oilPct()).toBe(0); expect(b.oilPct()).toBe(OIL_PCT)
    for (const g of [a, b]) { work(g); g.advance(HOUR) }
    const [x, y] = [a, b].map((g) => g.s.xp.woodcutting)
    expect(x).toBeGreaterThan(0); expect(y / x).toBeGreaterThan(1.05); expect(y / x).toBeLessThan(1.25)
  })
  it('burns only while the hero is working, and then it is gone', () => {
    const g = fresh(); g.pourOil(); g.advance(3 * HOUR); expect(g.s.oil).toBe(OIL_EACH)
    work(g); g.advance(HOUR); expect(g.s.oil).toBeCloseTo(OIL_EACH - HOUR, 3)
    g.advance(2 * HOUR); expect(g.s.oil).toBe(0); expect(g.oilPct()).toBe(0)
  })
  it('fills to eight hours and no further, however often it is poured', () => {
    const g = fresh(); let n = 0; while (g.pourOil().ok) expect(++n).toBeLessThan(10)
    expect(n).toBe(OIL_MAX / OIL_EACH); expect(g.s.oil).toBe(OIL_MAX)
    expect(repair(JSON.parse(JSON.stringify({ ...g.s, oil: 1e12 }))).oil).toBe(OIL_MAX); expect(repair(JSON.parse(JSON.stringify({ ...g.s, oil: 'lots' }))).oil).toBe(0)
  })
  it('never burns for a Lantern Keeper, and being one is never written in a save', () => {
    const g = fresh(); g.pourOil(); g.keeper = true; work(g); g.advance(5 * HOUR)
    expect(g.s.oil).toBe(OIL_EACH); expect(g.oilPct()).toBe(OIL_PCT); expect(pack(g.s)).not.toContain('keeper')
  })
  it('makes nobody hit harder', () => { const a = maxed(), b = maxed(); b.keeper = true; b.dirty(); expect(b.maxHp()).toBe(a.maxHp()); const { 'xp.all': _x, ...am } = a.mods() as Record<string, number>, { 'xp.all': _y, ...bm } = b.mods() as Record<string, number>; expect(bm).toEqual(am) })
})
describe('reminders', () => {
  it('say nothing when nothing is under way', () => expect(ahead(fresh(), 0)).toEqual([]))
  it('come when the lamp burns down, or sooner if the work runs out', () => {
    const g = fresh(); work(g); const now = 1e12, [one] = ahead(g, now)
    expect(one.id).toBe(1); expect(one.at - now).toBeGreaterThan(5 * 60_000); expect(one.at - now).toBeLessThanOrEqual(g.offlineHours() * HOUR)
  })
  it('never repeat a number, so one cannot hide another', () => { const g = maxed(); work(g); const ids = ahead(g, 0).map((r) => r.id); expect(new Set(ids).size).toBe(ids.length) })
})
describe('saves on a phone', () => {
  it('can be read back at once, and are sent to the phone in order', () => {
    const sent: [string, string | null][] = [], store = new HeldStore({}, (k, v) => { sent.push([k, v]) }), s = newSave('Pip', 0, 1), saver = new Saver(store)
    s.gold = 5; saver.save(s, 1); s.gold = 6; saver.save(s, 2)
    expect(saver.load().save?.gold).toBe(6); expect(unpack(sent.filter(([k]) => k === 'save').at(-1)![1]!)?.gold).toBe(6)
  })
  it('say so when the phone will not keep them', async () => {
    const store = new HeldStore({}, () => Promise.reject(new Error('full'))); store.write('save', 'x'); await Promise.resolve(); await new Promise((r) => setTimeout(r, 0)); expect(store.works()).toBe(false)
  })
})
describe('looks that can be bought', () => {
  it('have a picture for every hero and colours for every frame', () => {
    for (let i = 1; i <= 12; i++) expect(`people/hero_${i}` in art.big || `people/hero_${i}` in art.at).toBe(true)
    for (const f of ['starlit', 'cinder', 'rime', 'lamplit']) expect(FRAMES[f].colours).toHaveLength(3)
  })
})
