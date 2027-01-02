/** two characters to test with: one who has just arrived, and one who can do anything */
import { expect } from 'vitest'
import { GAMES } from '../src/data/fair'
import { LETTERS } from '../src/data/letters'
import { MONSTERS } from '../src/data/monsters'
import { KINGDOMS } from '../src/data/road'
import { QUESTS } from '../src/data/quests'
import { SKILL_IDS } from '../src/data/skills'
import { DUNGEONS } from '../src/data/world'
import { Game } from '../src/engine/game'
import { newSave } from '../src/engine/state'
import { xpFor } from '../src/engine/xp'

export const fresh = (seed = 7) => new Game(newSave('Test', Date.UTC(2026, 0, 5), seed))
/** a character who can do anything */
export const maxed = (seed = 7) => {
  const g = fresh(seed)
  for (const k of SKILL_IDS) g.s.xp[k] = xpFor(99)
  g.s.upgrades = { bank: 16, autoeat: 3, foodbag: 0 }
  g.dirty()
  for (const q of QUESTS) g.s.questsDone[q.id] = 1
  for (const f of ['first_echo', 'first_echo_place', 'tome_of_storms', 'tome_of_curses', 'tome_of_wards', 'tome_of_ancients', 'lamplighter', 'fair_after_dark']) g.s.flags[f] = 1
  for (const m of MONSTERS) g.s.kills[m.id] = 1
  for (const d of DUNGEONS) g.s.stats[`dungeon:${d.id}`] = 1
  g.dirty()
  g.checkUnlocks()
  g.checkUnlocks()
  g.s.hp = g.maxHp()
  return g
}
/** good armour, a good sword and a great deal of fish */
export const arm = (g: Game) => {
  for (const id of ['celestial_sword', 'celestial_shield', 'celestial_helm', 'celestial_platebody', 'celestial_platelegs', 'celestial_gauntlets', 'celestial_boots']) { g.putBack(id, 1); g.equip(id) }
  g.putBack('abyssmaw', 9000); g.setFood(0, 'abyssmaw')
  return g
}
/** brings a counter up to where a quest wants it, the way the game itself would hold it */
export const reach = (g: Game, stat: string, n: number) => {
  if (stat === 'works' || stat === 'kingdoms') for (const k of KINGDOMS) g.s.road.works[k.id] = k.works.length
  else if (stat === 'pages') g.s.almanac.stamps.midwinter = [2026]
  else if (stat === 'medalsNow') for (const x of GAMES) g.s.fair.medals[x.id] = 3
  else if (stat === 'huntbest') g.s.hunt.best = n
  else if (stat === 'letters') for (const x of LETTERS) g.s.letters[x.id] = 1
  else g.s.stats[stat] = Math.max(g.s.stats[stat] ?? 0, n)
  expect(g.measure(stat), stat).toBeGreaterThanOrEqual(n)
  g.check()
}
