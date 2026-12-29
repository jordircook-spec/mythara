/** Two more characters, standing where the film needs them: npx tsx tools/trailer/saves.ts <folder with the usual saves> */
import { writeFileSync } from 'node:fs'
import { KINGDOMS } from '../../src/data/road'
import { VOYAGES } from '../../src/data/harbour'
import { ITEMS } from '../../src/data/items'
import { Game } from '../../src/engine/game'
import { giveTo } from '../../src/engine/road'
import { pack } from '../../src/engine/save'
import { hero } from '../saves'
const out = process.argv[2]
{ // one piece of work away from a finished kingdom
  const s = hero('Wren', 97, 7), g = new Game(s), k = KINGDOMS[0]
  s.road.works[k.id] = k.works.length - 1; for (const [i, n] of k.works.at(-1)!.cost) g.give(i, n)
  s.upgrades.bank = 90; g.dirty(); for (const [i, n] of k.works.at(-1)!.cost) if (g.count(i) < n) g.give(i, n)
  s.gold = 9_000_000; g.dirty(); giveTo(g, k.id); s.harbour.out = null as never
  for (const v of VOYAGES) for (const [i, n] of v.cost) if (ITEMS[i]) g.give(i, n)
  g.give('casket_3', 3); s.sky.found = 60
  writeFileSync(`${out}/film.txt`, pack(s))
}
