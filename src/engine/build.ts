/** Builds: what you have chosen on the skill tree, the callings you follow, and your specialisations. */
import { BUILDS_MAX, CALL_AT, CALLING, READY } from '../data/calls'
import { TALENT, TALENTS } from '../data/meta'
import { SKILL, SKILL_IDS } from '../data/skills'
import { SPEC, SPEC_AT, SPEC_GROWS, SPEC_STYLE, specCost, type Spec } from '../data/specs'
import type { Game, Ok } from './game'
import { TOP_LEVEL } from './xp'
import type { Mods, SkillId } from './types'

export interface Build { name: string; talents: Record<string, number>; calls: string[] }
const yes: Ok = { ok: true }
const no = (why: string): Ok => ({ ok: false, why })
const busy = (g: Game) => !!g.s.fight
type Add = (m: Mods | undefined, k?: number) => void

// ---------------------------------------------------------------- specialisations
export const specOf = (g: Game, skill: SkillId): Spec | undefined => (g.s.specs[skill] ? SPEC[g.s.specs[skill]!] : undefined)
/** how strong a specialisation is by now: it goes on growing with the skill */
export const specPower = (g: Game, skill: SkillId) => 1 + Math.max(0, g.ever(skill, TOP_LEVEL) - SPEC_AT) / SPEC_GROWS
export const specReady = (g: Game, skill: SkillId) => g.ever(skill) >= SPEC_AT
/** skills that are waiting for you to choose */
export const specsDue = (g: Game) => SKILL_IDS.filter((k) => !g.s.specs[k] && specReady(g, k))
export const specPrice = (g: Game, skill: SkillId) => (g.s.specs[skill] ? specCost(g.ever(skill)) : 0)
export function pickSpec(g: Game, id: string): Ok {
  const x = SPEC[id]
  if (!x) return no('There is no such thing')
  if (!specReady(g, x.skill)) return no(`Needs ${SKILL[x.skill].name} ${SPEC_AT}`)
  if (g.s.specs[x.skill] === id) return no('That is what you are already')
  if (busy(g)) return no('Finish the fight first')
  const cost = specPrice(g, x.skill)
  if (g.s.gold < cost) return no(`Changing your mind costs ${cost.toLocaleString('en-GB')} gold`)
  if (cost) g.gold(-cost)
  g.s.specs[x.skill] = id
  g.stat('specialised')
  g.dirty()
  g.check()
  return yes
}
/** what it does everywhere: the part that names its own skill, and all of it for those that always work */
function specMods(g: Game, add: Add) {
  for (const k in g.s.specs) {
    const skill = k as SkillId, x = specOf(g, skill)
    if (!x) continue
    const style = SPEC_STYLE[skill]
    if (style && g.style() !== style) continue
    const p = specPower(g, skill)
    if (x.always) { add(x.mods, p); continue }
    for (const m in x.mods) if (m.endsWith(`.${skill}`)) add({ [m]: x.mods[m] }, p)
  }
}
/** what it does only while you are at it */
export function specHere(g: Game, skill: SkillId, m: Mods) {
  const x = specOf(g, skill)
  if (x && !x.always) for (const k in x.mods) if (!k.endsWith(`.${skill}`)) m[k] = (m[k] ?? 0) + x.mods[k] * specPower(g, skill)
}
/** what it turns up while you work on something of this level, and after how many milliseconds of that */
export const specFind = (g: Game, skill: SkillId, level: number) => findOf(g, specOf(g, skill), level)
export function findOf(g: Game, x: Spec | undefined, level: number): { item: string; n: number; every: number } | null {
  const f = x?.find
  if (!f) return null
  let item = f.of[0][1]
  for (const [at, id] of f.of) if (level >= at) item = id
  return { item, n: f.n ?? 1, every: (f.every * 60_000) / specPower(g, x.skill) }
}

// ---------------------------------------------------------------- callings
export const callSlots = (g: Game) => { const n = g.talentSpent(); return CALL_AT.filter((x) => n >= x).length }
export const follows = (g: Game, id: string) => g.s.calls.includes(id)
/** a calling can be given up, or taken up in place of the one you have followed the longest */
export function follow(g: Game, id: string): Ok {
  if (!CALLING[id]) return no('There is no such thing')
  if (busy(g)) return no('Finish the fight first')
  const n = callSlots(g), now = g.s.calls
  if (now.includes(id)) { g.s.calls = now.filter((x) => x !== id); g.dirty(); return yes }
  if (!n) return no(`Put ${CALL_AT[0]} points on the tree first`)
  if (now.length >= n) return no(n < CALL_AT.length ? `You can follow ${n === 1 ? 'one' : 'two'} for now. There is room for another at ${CALL_AT[n]} points` : 'Nobody can follow more than three')
  g.s.calls = [...now, id]
  g.stat('called')
  g.dirty()
  g.check()
  return yes
}
/** fewer points on the tree can mean fewer callings */
export const trimCalls = (g: Game) => { const n = callSlots(g); if (g.s.calls.length > n) g.s.calls = g.s.calls.slice(0, n) }

/** every skill that Jack of All Trades is helping: the ten you are worst at */
export const lowest = (g: Game) => SKILL_IDS.slice().sort((a, b) => g.s.xp[a] - g.s.xp[b]).slice(0, 10)
let jackBag: Mods | null = null, jackSet = new Set<SkillId>()
/** more experience from a calling, as a percentage */
export function callXp(g: Game, skill: SkillId): number {
  const c = g.s.calls
  if (!c.length) return 0
  let n = 0
  if (c.includes('jack')) { const bag = g.mods(); if (bag !== jackBag) { jackBag = bag; jackSet = new Set(lowest(g)) } if (jackSet.has(skill)) n += 25 }
  if (g.tally && c.includes('sleeper')) n += 8
  return n
}
export const GROOVE_TOP = 15
/** faster, for having stuck at it */
export const grooveOf = (g: Game, activity: string) => { const t = g.s.task; return t?.kind === 'skill' && t.id === activity && follows(g, 'groove') ? Math.min(GROOVE_TOP, Math.floor(t.done / 20)) : 0 }
export const WARM_TOP = 30
/** harder, for having been at it a while */
export const warmOf = (g: Game) => (follows(g, 'warming') ? Math.min(WARM_TOP, Math.floor((g.s.fight?.foe?.age ?? 0) / 5000) * 2) : 0)
export const petsCount = (g: Game) => (follows(g, 'pack') ? 1.5 : 1)

export function buildMods(g: Game, add: Add) {
  for (const id of g.s.calls) add(CALLING[id]?.mods)
  specMods(g, add)
}

/** one calling in place of another */
export function swapCall(g: Game, out: string, into: string): Ok {
  if (!follows(g, out)) return no('You do not follow that one')
  if (busy(g)) return no('Finish the fight first')
  if (follows(g, into)) return no('You follow that one already')
  g.s.calls = g.s.calls.filter((x) => x !== out)
  return follow(g, into)
}

// ---------------------------------------------------------------- builds you have put by
const same = (a: Record<string, number>, b: Record<string, number>) => { const k = Object.keys(a); return k.length === Object.keys(b).length && k.every((x) => a[x] === b[x]) }
export const isBuild = (g: Game, b: Build) => same(g.s.talents, b.talents) && b.calls.length === g.s.calls.length && b.calls.every((x) => g.s.calls.includes(x))
const copy = (g: Game, name: string): Build => ({ name: name.trim().slice(0, 24) || 'A build', talents: { ...g.s.talents }, calls: [...g.s.calls] })
export function saveBuild(g: Game, name: string, at = g.s.builds.length): Ok {
  if (!g.talentSpent()) return no('There is nothing on the tree to remember')
  if (at >= BUILDS_MAX) return no(`There is room for ${BUILDS_MAX}`)
  g.s.builds[Math.min(at, g.s.builds.length)] = copy(g, name)
  g.stat('buildsSaved')
  g.touch()
  g.check()
  return yes
}
export function dropBuild(g: Game, at: number): Ok { g.s.builds.splice(at, 1); g.touch(); return yes }
function wear(g: Game, talents: Record<string, number>, calls: string[]): Ok {
  g.s.talents = { ...talents }
  g.s.calls = calls.slice(0, callSlots(g))
  g.dirty()
  return yes
}
export function useBuild(g: Game, at: number): Ok {
  const b = g.s.builds[at]
  if (!b) return no('There is nothing there')
  if (busy(g)) return no('Finish the fight first')
  return wear(g, b.talents, b.calls)
}
/** where a ready-made build would put the points you have */
export function readyPoints(points: number, paths: readonly string[]) {
  const out: Record<string, number> = {}
  for (const p of paths) for (const t of TALENTS.filter((x) => x.path === p).sort((a, b) => a.at[0] - b.at[0])) {
    if (points <= 0) return out
    if (t.needs && (out[t.needs] ?? 0) < (t.keystone ? TALENT[t.needs].max : 1)) continue
    const n = Math.min(t.max, points)
    out[t.id] = n
    points -= n
  }
  return out
}
export function useReady(g: Game, id: string): Ok {
  const r = READY.find((x) => x.id === id)
  if (!r) return no('There is no such build')
  if (busy(g)) return no('Finish the fight first')
  if (g.talentPoints() < 1) return no('You get your first talent point at total level 25')
  return wear(g, readyPoints(g.talentPoints(), r.paths), r.calls)
}
/** things on the page that are waiting for you */
export const buildDue = (g: Game) => g.talentSpare() + specsDue(g).length + Math.max(0, callSlots(g) - g.s.calls.length)

// ---------------------------------------------------------------- from a save
export function mendBuild(r: Record<string, unknown>, obj: (x: unknown) => Record<string, unknown>): { specs: Partial<Record<SkillId, string>>; calls: string[]; builds: Build[] } {
  const calls = (x: unknown) => [...new Set((Array.isArray(x) ? x : []).filter((id): id is string => typeof id === 'string' && id in CALLING))].slice(0, CALL_AT.length)
  const specs: Partial<Record<SkillId, string>> = {}
  for (const [k, id] of Object.entries(obj(r.specs))) if (typeof id === 'string' && SPEC[id]?.skill === k) specs[k as SkillId] = id
  const builds = (Array.isArray(r.builds) ? r.builds : []).map(obj).slice(0, BUILDS_MAX).map((b): Build => {
    const talents: Record<string, number> = {}
    for (const [id, n] of Object.entries(obj(b.talents))) if (id in TALENT && typeof n === 'number' && n >= 1) talents[id] = Math.min(TALENT[id].max, Math.floor(n))
    return { name: typeof b.name === 'string' ? b.name.slice(0, 24) : 'A build', talents, calls: calls(b.calls) }
  })
  return { specs, calls: calls(r.calls), builds }
}
