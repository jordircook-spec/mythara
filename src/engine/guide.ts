/** Somebody new is shown one thing at a time. Nothing is ever locked: a page that has not opened yet is only left off the menus, and every link to it works. */
import { GUIDE, GUIDE_GIFT, type GuideStep, PAGES_AT, SKILLS_AT, SOONER } from '../data/guide'
import type { Game } from './game'
import type { SkillId } from './types'

const SKILL_AT = Object.fromEntries(SKILLS_AT.flatMap(([n, l]) => l.map((k) => [k, n]))) as Partial<Record<SkillId, number>>
const key = (k: SkillId) => `s:${k}`
export const guideNow = (g: Game): GuideStep | null => GUIDE[g.s.guide.at] ?? null
export const pageOpen = (g: Game, id: string) => !!g.s.guide.all || !(id in PAGES_AT) || !!g.s.guide.open[id]
export const skillOpen = (g: Game, k: SkillId) => !!g.s.guide.all || !(k in SKILL_AT) || !!g.s.guide.open[key(k)] || g.s.xp[k] > 0
/** the next few to come, soonest first */
export const pagesToCome = (g: Game) => Object.entries(PAGES_AT).filter(([id]) => !pageOpen(g, id)).sort((a, b) => a[1] - b[1])
/** a way of fighting opens with its skill, or as soon as somebody has begun to teach it to you */
export const artOpen = (g: Game, k: 'berserking' | 'assassination') => skillOpen(g, k) || !!g.s.quests[k === 'berserking' ? 'rage_1' : 'hush_1']
export const skillsToCome = (g: Game) => SKILLS_AT.map(([n, l]) => [n, l.filter((k) => !skillOpen(g, k))] as const).filter(([, l]) => l.length)

/** moves on past whatever has been done, and opens what is due. Returns what has just opened */
export function guideTick(g: Game): { pages: string[]; skills: SkillId[] } {
  const u = g.s.guide, pages: string[] = [], skills: SkillId[] = []
  while (u.at >= 0 && GUIDE[u.at]?.done(g)) u.at++
  // one thing at a time: nothing new opens while she is still talking
  if (u.all || u.at >= 0) return { pages, skills }
  const total = g.total()
  for (const id in PAGES_AT) if (!u.open[id] && (total >= PAGES_AT[id] || SOONER[id]?.(g))) { u.open[id] = 1; pages.push(id) }
  for (const [n, l] of SKILLS_AT) if (total >= n) for (const k of l) if (!u.open[key(k)]) { u.open[key(k)] = 1; if (!(g.s.xp[k] > 0)) skills.push(k) }
  u.fresh.push(...pages, ...skills.map(key))
  if (Object.keys(PAGES_AT).every((id) => u.open[id]) && total >= SKILLS_AT.at(-1)![0]) { u.all = 1; u.open = {} }
  return { pages, skills }
}
/** somebody went there by themselves: from then on it is on the menus */
export function visited(g: Game, id: string) {
  const u = g.s.guide, i = u.fresh.indexOf(id)
  if (i >= 0) u.fresh.splice(i, 1)
  if (!u.all && !u.open[id] && (id in PAGES_AT || id.startsWith('s:'))) u.open[id] = 1
}
/** the last thing she asks is finished by saying so, and she has a present for it */
export function guideDone(g: Game): boolean {
  const s = guideNow(g)
  if (!s?.last?.(g)) return false
  g.s.guide.at = -1
  g.earn(GUIDE_GIFT.gold)
  for (const [i, n] of GUIDE_GIFT.items) g.give(i, n)
  return true
}
export const dropGuide = (g: Game) => { g.s.guide.at = -1 }
export function openAll(g: Game) { const u = g.s.guide; u.all = 1; u.open = {}; u.fresh = [] }
