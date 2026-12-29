/** Short words for writing quests with. */
import type { Mods, Objective, Quest, Requirement, SkillId } from '../../engine/types'

export const talk = (npc: string, ...lines: string[]): Objective => ({ do: 'talk', npc, lines })
export const ask = (npc: string, lines: string[], options: { text: string; reply: string; flag?: string; right?: boolean }[]): Objective => ({ do: 'choice', npc, lines, options })
export const bring = (item: string, n: number, text?: string): Objective => ({ do: 'bring', item, n, text })
export const kill = (monster: string, n: number, text?: string): Objective => ({ do: 'kill', monster, n, text })
export const hunt = (family: string, n: number, text: string): Objective => ({ do: 'kill', family, n, text })
export const act = (activity: string, n: number, text: string): Objective => ({ do: 'act', activity, n, text })
export const work = (skill: SkillId, n: number, text: string): Objective => ({ do: 'act', skill, n, text })
export const lvl = (skill: SkillId, level: number): Objective => ({ do: 'level', skill, level })
export const survey = (region: string, pct: number): Objective => ({ do: 'survey', region, pct })
export const puzzle = (npc: string, text: string, options: string[], answer: number[], hint: string): Objective => ({ do: 'puzzle', npc, text, options, answer, hint })
export const dun = (dungeon: string, n = 1): Objective => ({ do: 'dungeon', dungeon, n })
export const count = (stat: string, n: number, text: string, page: string): Objective => ({ do: 'stat', stat, n, text, page })

type Extra = { mods?: Mods; modText?: string; title?: string; flag?: string; pet?: string }
const pairs = (s: string) => (s ? s.split(' ').map((x) => { const [a, n] = x.split(':'); return [a, Number(n ?? 1)] as [string, number] }) : [])
export const pay = (gold: number, xp: string, items = '', extra: Extra = {}): Quest['reward'] => ({ gold, xp: pairs(xp) as [SkillId, number][], ...(items && { items: pairs(items) }), ...extra })
export const quest = (id: string, name: string, kind: Quest['kind'], line: Quest['line'], region: string, giver: string, minutes: number, req: Requirement | undefined, blurb: string, steps: Objective[], reward: Quest['reward'], outro: string): Quest =>
  ({ id, name, kind, line, region, giver, minutes, blurb, ...(req && { req }), steps, reward, outro })
