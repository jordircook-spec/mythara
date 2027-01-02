/** Short words for writing quests with. */
import type { Ending, Line, Mods, Objective, Option, Quest, Requirement, SkillId } from '../../engine/types'

export const talk = (npc: string, ...lines: Line[]): Objective => ({ do: 'talk', npc, lines })
export const ask = (npc: string, lines: Line[], options: Option[]): Objective => ({ do: 'choice', npc, lines, options })
/** an answer people will remember */
export const opt = (text: string, reply: string, flag: string, more: Partial<Option> = {}): Option => ({ text, reply, flag, ...more })
/** a step that only belongs to one way of going about it */
export const when = (cond: string, step: Objective): Objective => ({ ...step, when: cond })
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
export const quest = (id: string, name: string, kind: Quest['kind'], line: Quest['line'], region: string, giver: string, minutes: number, req: Requirement | undefined, blurb: string, steps: Objective[], reward: Quest['reward'], outro: string, ends?: Ending[]): Quest =>
  ({ id, name, kind, line, region, giver, minutes, blurb, ...(req && { req }), steps, reward, outro, ...(ends && { ends }) })
