/** Field notes: the more of a creature you have met, the better you know where to put the pointy end. */
import { FAMILIES, MONSTERS } from './monsters'

export const NOTES: [name: string, beast: number, boss: number, text: string][] = [
  ['Sighted', 1, 1, 'You know what it looks like, and roughly how fast you can run.'],
  ['Studied', 25, 5, 'You have drawn it. The drawing is not flattering.'],
  ['Understood', 150, 20, 'You know what it is about to do slightly before it does.'],
  ['Mastered', 750, 60, 'It has started leaving when you arrive.'],
  ['Legendary', 3000, 150, 'Its children tell each other about you.'],
]
/** more damage to that creature, for each note after the first */
export const NOTE_PCT = 2
/** and to its whole family, once every member of it has reached Understood, or Mastered */
export const FAMILY_PCT: [note: number, pct: number][] = [[3, 3], [4, 7]]
export const FAMILY_LIST = Object.keys(FAMILIES).map((id) => ({ id, name: FAMILIES[id], beasts: MONSTERS.filter((m) => m.family === id && !m.boss?.secret) })).filter((f) => f.beasts.length)
export const NOTE_TOTAL = FAMILY_LIST.reduce((t, f) => t + f.beasts.length * NOTES.length, 0)
