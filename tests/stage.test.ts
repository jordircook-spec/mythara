import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ITEMS } from '../src/data/items'
import { SPELLS } from '../src/data/magic'
import { MONSTER, MONSTERS } from '../src/data/monsters'
import { heroArt, LOOKS as SKINS } from '../src/data/outfits'
import { DUNGEONS, REGIONS } from '../src/data/world'
import { GIANTS } from '../src/data/clans'
import battle from '../src/ui/stage/battle.json'
import { airOf, casting, edge, floorOf, HOLDS, magicLook, magicSize, trick } from '../src/ui/stage/casting'
import { LOOKS } from '../src/ui/stage/fx'

describe('the fights, acted out', () => {
  it('have a picture for every hero and every creature, and know where they are in it', () => {
    const heroes = new Set(Array.from({ length: SKINS }, (_, i) => heroArt(i).split('/')[1]))
    const H = battle.heroes as Record<string, number[][]>, F = battle.foes as Record<string, number[]>
    expect([...heroes].filter((h) => !H[h] || !existsSync(`public/art/battle/${h}.webp`))).toEqual([])
    for (const k of heroes) { expect(H[k], k).toHaveLength(8); for (const m of H[k]) for (const v of m) expect(v).toBeGreaterThan(-0.2) }
    const foes = [...MONSTERS.map((m) => m.id), ...GIANTS.map((m) => m.id)].filter((id) => id !== 'your_reflection')
    expect(foes.filter((k) => !F[k] || !existsSync(`public/art/battle/${k}.webp`))).toEqual([])
    for (const k of foes) { const [x0, y0, x1, y1] = F[k]; expect(x1 - x0, k).toBeGreaterThan(0.2); expect(y1 - y0, k).toBeGreaterThan(0.2) }
  })
  it('know how everybody fights', () => {
    for (const m of MONSTERS) {
      const c = casting(m); expect(c.look in LOOKS && c.bits in LOOKS, m.id).toBe(true); expect(c.size, m.id).toBeGreaterThan(0.4); expect(c.size, m.id).toBeLessThan(2.4)
      for (const a of m.abilities ?? []) { const t = trick(m, a.id)!; expect(t.look in LOOKS, `${m.id} ${a.id}`).toBe(true); expect(['breath', 'rush', 'rain', 'slam', 'self', 'wave', 'many']).toContain(t.way); if (a.hit === 0) expect(t.way, `${m.id} ${a.name}`).toBe('self') }
    }
  })
  it('go by whole words: a bat drains you, it does not rain on you', () => { const bat = MONSTER.cave_bat, a = bat.abilities!.find((x) => /drain/i.test(x.name)); if (a) expect(trick(bat, a.id)!.way).not.toBe('rain') })
  it('know how to hold every weapon and throw every spell', () => {
    for (const i of Object.values(ITEMS)) if (i.equip?.slot === 'weapon') { expect(i.equip.kind! in HOLDS, i.id).toBe(true); expect(edge(i.equip, i.id) in LOOKS, i.id).toBe(true) }
    for (const s of SPELLS) { expect(magicLook(s.id) in LOOKS, s.id).toBe(true); expect(magicSize(s.id)).toBeGreaterThan(0) }
  })
  it('have weather and a floor everywhere', () => { for (const k of [...REGIONS.map((r) => `regions/${r.id}`), ...DUNGEONS.map((d) => `dungeons/${d.id}`)]) { expect(airOf(k).length, k).toBeGreaterThan(0); expect(floorOf(k)).toHaveLength(3) } })
})
