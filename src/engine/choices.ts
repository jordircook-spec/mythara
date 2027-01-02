/** What was decided, who remembers it, and the letters it brings. */
import { CHOICES, MARK, type Mark } from '../data/choices'
import { POST, POSTS } from '../data/post'
import { NPC, REGIONS, SHOPS } from '../data/world'
import { QUEST, QUESTS } from '../data/quests'
import { ITEMS } from '../data/items'
import type { Game, Ok } from './game'
import type { Save } from './state'
import type { Ending, Line, Mods, Objective, Quest } from './types'

/** Whether a condition is met. Words are flags, or `quest:id` for a finished quest. `!` in front means not, `|` between means either, and a space means both. */
export const holds = (s: Pick<Save, 'flags' | 'questsDone'>, when: string | undefined): boolean =>
  !when || when.split(' ').every((all) => all.split('|').some((x) => { const no = x[0] === '!', k = no ? x.slice(1) : x; return (k.startsWith('quest:') ? k.slice(6) in s.questsDone : !!s.flags[k]) !== no }))
/** the lines this hero hears */
export const heard = (s: Save, lines: Line[]): string[] => lines.flatMap((l) => (typeof l === 'string' ? [l] : holds(s, l[0]) ? l.slice(1) : []))
/** the steps this hero takes: those that belong to the way they chose */
export const stepsOf = (s: Save, q: Quest): Objective[] => q.steps.filter((o) => holds(s, o.when))
/** how it ended for this hero, when it can end in more than one way */
export const endOf = (s: Save, q: Quest): Ending | undefined => q.ends?.find((e) => holds(s, e.when))
export const outroOf = (s: Save, q: Quest): string => endOf(s, q)?.outro ?? q.outro

/** everything decided so far, in the order it is told */
export const decided = (s: Save): Mark[] => CHOICES.flatMap((c) => c.picks.filter((p) => s.flags[p.flag]).slice(0, 1).map((p) => MARK[p.flag]))
export function choiceMods(g: Game, add: (m: Mods | undefined) => void) { for (const m of decided(g.s)) add(m.pick.mods) }
/** what this person remembers about you */
export const recalls = (s: Save, npc: string): { mark: Mark; says: string }[] => decided(s).flatMap((mark) => mark.pick.says.filter(([who]) => who === npc).map(([, says]) => ({ mark, says })))
/** what this person says when you turn up: usually something you did, if there is anything */
export function greeting(s: Save, npc: string, n: number): string {
  const all = NPC[npc].hello, own = recalls(s, npc), k = Math.floor(n / 3) * 2 + (n % 3)
  return own.length && n % 3 !== 2 ? own[k % own.length].says : all[n % all.length]
}
/** the people this hero has met: they have asked for something, been spoken to, or keep a counter somewhere open */
export function met(g: Game): string[] {
  const s = g.s, known = new Set<string>()
  for (const q of QUESTS) {
    const at = q.id in s.questsDone ? q.steps.length : s.quests[q.id] ? s.quests[q.id].step + 1 : 0
    if (!at) continue
    known.add(q.giver)
    q.steps.slice(0, at).forEach((o) => { if ((o.do === 'talk' || o.do === 'choice') && holds(s, o.when)) known.add(o.npc) })
  }
  for (const r of REGIONS) if (s.regions[r.id]) for (const x of r.shops) known.add(SHOPS.find((y) => y.id === x)!.keeper)
  return Object.keys(NPC).filter((x) => known.has(x))
}

// ------------------------------------------------------------ the post
export const FIRST_POST = 30 * 60_000
export const POST_GAP = 4 * 3_600_000
/** letters that could come now */
const due = (s: Save) => POSTS.filter((p) => !(p.id in s.post.got) && holds(s, p.when))
/** One letter at a time, a while apart, so that somebody who has already done a great deal is not buried in them. */
export function postCheck(g: Game) {
  const s = g.s, p = s.post
  const next = due(s)[0]
  if (!next) { p.next = 0; return }
  if (!p.next) { p.next = s.clock + FIRST_POST; return }
  if (s.clock < p.next) return
  p.got[next.id] = s.clock
  p.next = due(s).length ? s.clock + POST_GAP : 0
  if (g.tally) g.tally.secrets.push(`A letter from ${NPC[next.from].name}`)
  g.emit({ type: 'post', id: next.id })
  g.touch()
}
export const unread = (s: Save) => Object.keys(s.post.got).filter((id) => !s.post.read[id])
/** opens a letter, and takes whatever was folded into it */
export function readPost(g: Game, id: string): Ok {
  const p = g.s.post, l = POST[id]
  if (!l || !(id in p.got)) return { ok: false, why: 'There is no such letter' }
  if (p.read[id]) return { ok: true }
  p.read[id] = 1
  if (l.gold) g.gold(l.gold)
  for (const [i, n] of l.items ?? []) g.give(i, n, ITEMS[i].rarity !== 'common')
  g.stat('post')
  g.touch()
  return { ok: true }
}
/** everything wrong with the choices and the post, for the checker */
export function choiceTrouble(): string[] {
  const bad: string[] = [], set = new Set<string>()
  for (const q of QUESTS) for (const o of q.steps) if (o.do === 'choice') for (const x of o.options) if (x.flag) set.add(x.flag)
  const cond = (w: string | undefined, at: string) => { for (const x of (w ?? '').split(/[ |]/).filter(Boolean).map((y) => y.replace('!', ''))) if (x.startsWith('quest:') ? !QUEST[x.slice(6)] : !set.has(x)) bad.push(`${at}: nobody can choose "${x}"`) }
  const line = (l: Line, at: string) => { if (typeof l !== 'string') cond(l[0], at) }
  for (const q of QUESTS) {
    for (const o of q.steps) {
      cond(o.when, q.id)
      if (o.do === 'talk' || o.do === 'choice') { o.lines.forEach((l) => line(l, q.id)); if (!o.lines.some((l) => typeof l === 'string')) bad.push(`${q.id}: ${o.npc} might have nothing to say`) }
      if (o.do === 'choice') { o.options.forEach((x) => cond(x.when, q.id)); if (!o.options.some((x) => x.right !== false && !x.when && !x.needs && !x.gold && !x.takes)) bad.push(`${q.id}: a choice that somebody could be stuck at`) }
    }
    q.ends?.forEach((e) => cond(e.when, q.id))
    if (q.steps[0].when) bad.push(`${q.id}: begins with a step that is not for everybody`)
    if (q.ends && !q.outro) bad.push(`${q.id}: no words for when it ends some other way`)
  }
  for (const c of CHOICES) for (const p of c.picks) {
    if (!set.has(p.flag)) bad.push(`choice ${c.id}: nothing sets "${p.flag}"`)
    if (!QUEST[c.quest]) bad.push(`choice ${c.id}: no quest`)
    else if (!QUEST[c.quest].steps.some((o) => o.do === 'choice' && o.options.some((x) => x.flag === p.flag))) bad.push(`choice ${c.id}: "${p.flag}" is not decided in ${c.quest}`)
    for (const [who] of p.says) if (!NPC[who]) bad.push(`choice ${c.id}: nobody called ${who}`)
  }
  for (const p of POSTS) { cond(p.when, `letter ${p.id}`); if (!NPC[p.from]) bad.push(`letter ${p.id}: from nobody`); for (const [i] of p.items ?? []) if (!ITEMS[i]) bad.push(`letter ${p.id}: no item ${i}`) }
  return bad
}
