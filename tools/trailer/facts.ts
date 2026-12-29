/** What the film says about the game, taken from the game: npx tsx tools/trailer/facts.ts <stage folder>
 *  Writes creatures.json for the wall of creatures, and stops if a number on the screen is no longer true. */
import { readFileSync, writeFileSync } from 'node:fs'
import '../../src/data/capes'
import { GAMES } from '../../src/data/fair'
import { BOSSES, MONSTERS } from '../../src/data/monsters'
import { QUESTS } from '../../src/data/quests'
import { KINGDOMS } from '../../src/data/road'
import { SKILLS } from '../../src/data/skills'
writeFileSync(`${process.argv[2]}/creatures.json`, JSON.stringify(MONSTERS.map((m) => ({ id: m.id, name: m.name, region: m.region, boss: !!m.boss, level: m.level }))))
const film = readFileSync(new URL('film.py', import.meta.url), 'utf8')
const said = { skills: SKILLS.length, quests: QUESTS.length, kingdoms: KINGDOMS.length, 'fair games': GAMES.length, creatures: MONSTERS.length, bosses: BOSSES.length }
for (const [what, n] of Object.entries(said)) {
  const m = film.match(new RegExp(`'(\\d+) ${what}'`))
  if (!m || +m[1] !== n) throw new Error(`the film says ${m?.[1] ?? 'nothing about'} ${what}, the game has ${n}`)
}
console.log('true:', JSON.stringify(said))
