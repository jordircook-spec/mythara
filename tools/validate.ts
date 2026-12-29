import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { ACTIVITIES } from '../src/data/activities'
import { ITEMS } from '../src/data/items'
import { SPELLS, PRAYERS } from '../src/data/magic'
import { ACHIEVEMENTS, PETS, ROOMS, TALENTS } from '../src/data/meta'
import { BOSSES, MONSTERS } from '../src/data/monsters'
import { QUESTS } from '../src/data/quests'
import { artKeys, validate } from '../src/data/registry'
import { SKILLS } from '../src/data/skills'
import { DUNGEONS, EXPEDITIONS, REGIONS, SHOPS } from '../src/data/world'

const bad = validate()
console.log(`skills ${SKILLS.length} · activities ${ACTIVITIES.length} · items ${Object.keys(ITEMS).length} · monsters ${MONSTERS.length - BOSSES.length} · bosses ${BOSSES.length} · quests ${QUESTS.length} · spells ${SPELLS.length} · prayers ${PRAYERS.length} · regions ${REGIONS.length} · dungeons ${DUNGEONS.length} · expeditions ${EXPEDITIONS.length} · shops ${SHOPS.length} · achievements ${ACHIEVEMENTS.length} · pets ${PETS.length} · rooms ${ROOMS.length} · talents ${TALENTS.length}`)
for (const b of bad) console.log('✗', b)
const art = JSON.parse(readFileSync('src/ui/art.json', 'utf8')) as { grid: number; sheets: string[]; at: Record<string, number>; big: Record<string, number[]> }
const file = (k: string) => (k in art.at ? `public/art/${art.sheets[Math.floor(art.at[k] / art.grid ** 2)]}` : `public/art/${k}.webp`)
// the pictures behind page titles are named in the pages themselves
const heads = readdirSync('src/ui/pages').flatMap((f) => [...readFileSync(`src/ui/pages/${f}`, 'utf8').matchAll(/<Head region="([^"]+)"/g)].map((m) => (m[1].includes('/') ? m[1] : `regions/${m[1]}`)))
const asked = [...new Set([...artKeys(), ...heads])]
const missing = asked.filter((k) => !(k in art.at || k in art.big) || !existsSync(file(k)))
console.log(`pictures asked for: ${asked.length}, missing: ${missing.length}`)
if (missing.length) console.log('✗ missing:', missing.join(' '))
if (bad.length || missing.length) process.exit(1)
