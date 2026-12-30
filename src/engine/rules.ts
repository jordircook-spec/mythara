/** What the harder ways to play change, and nothing else about them. */
import { ACTIVITIES, CROP } from '../data/activities'
import { VOYAGES } from '../data/harbour'
import { MONSTERS } from '../data/monsters'
import { FRAME_AT, RULES, STARLESS, TITLE_AT, type RuleId, type Rules } from '../data/rules'
import { DUNGEONS, EXPEDITIONS, SHOPS } from '../data/world'
import type { Game } from './game'
import type { Drop } from './types'

export const ruled = (r: Rules) => RULES.filter((x) => r[x.id])
export const starless = (r: Rules) => ruled(r).length === RULES.length
/** how a set of rules is written down for the Hi Scores */
export const rulesText = (r: Rules) => ruled(r).map((x) => x.id).join()
export const readRules = (t: string): Rules => Object.fromEntries(t.split(',').filter((x) => RULES.some((r) => r.id === x)).map((x) => [x, 1])) as Rules

/** everything that can be come by without a shop, working outward from what needs nothing */
function withoutShops(): Set<string> {
  const got = new Set<string>(), all = [...ACTIVITIES]
  // something that turns up once in a blue moon does not count as having another way to get it
  const often = (l?: Drop[]) => { for (const d of l ?? []) if (d.odds <= 40) got.add(d.item) }
  for (const m of MONSTERS) often(m.drops)
  for (const d of DUNGEONS) often(d.chest)
  for (const e of EXPEDITIONS) often(e.drops)
  for (const v of VOYAGES) often(v.drops)
  for (let grew = true; grew;) {
    grew = false
    const add = (id: string) => { if (!got.has(id)) { got.add(id); grew = true } }
    for (const a of all) if ((a.inputs ?? []).every(([i]) => got.has(i))) { for (const [i] of a.outputs ?? []) add(i); for (const d of a.drops ?? []) if (d.odds <= 40) add(d.item) }
    for (const c of Object.values(CROP)) if (got.has(c.seed)) add(c.yield[0])
  }
  return got
}
let kept: Set<string> | null = null
/** what a self-made hero may still buy: there is no other fair way to come by it */
export function shopOnly(): Set<string> {
  if (kept) return kept
  const free = withoutShops(), out = new Set<string>()
  for (const s of SHOPS) { for (const x of s.stock) if (!x.currency && !free.has(x.item)) out.add(x.item); for (const x of s.rotating?.pool ?? []) if (!free.has(x.item)) out.add(x.item) }
  return (kept = out)
}
export const mayBuy = (g: Game, item: string, currency?: string) => !g.s.rules.self || (!!currency && currency !== 'gold') || shopOnly().has(item)

/** frames and titles for getting somewhere the hard way */
export function rulesCheck(g: Game) {
  const s = g.s, l = ruled(s.rules)
  if (!l.length) return
  const total = g.total(), won = (x: { frame: string; title: string; name: string; icon: string }) => {
    if (total >= FRAME_AT && !s.season.frames.includes(x.frame)) { s.season.frames.push(x.frame); g.emit({ type: 'frame', id: x.frame }); g.toast(`The ${x.name} frame is yours, on every hero you have`, 'gold', x.icon) }
    if (total >= TITLE_AT && !s.season.titles.includes(x.title)) { s.season.titles.push(x.title); g.toast(`A new title: ${s.name} ${x.title}`, 'gold', x.icon) }
  }
  for (const x of l) won(x)
  if (starless(s.rules)) won(STARLESS)
}
/** the one life is spent */
export function lose(g: Game, rule: RuleId, by: string) {
  const s = g.s
  if (!s.rules[rule]) return
  const all = starless(s.rules)
  delete s.rules[rule]
  s.fell = { by, at: g.today().getTime(), total: g.total(), xp: Math.floor(g.totalXp()), ...(all && { all: 1 as const }) }
  g.emit({ type: 'fell', by })
}
