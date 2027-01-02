import { describe, expect, it } from 'vitest'
import { CHOICES, MARK } from '../src/data/choices'
import { FIGHTING } from '../src/data/arena'
import { ACHIEVEMENTS, PETS } from '../src/data/meta'
import { MONSTERS } from '../src/data/monsters'
import { POST, POSTS } from '../src/data/post'
import { QUEST, QUESTS } from '../src/data/quests'
import { NPC, REGIONS } from '../src/data/world'
import { choiceTrouble, decided, endOf, FIRST_POST, greeting, heard, holds, met, outroOf, POST_GAP, readPost, recalls, stepsOf, unread } from '../src/engine/choices'
import { Game, HOUR } from '../src/engine/game'
import { repair } from '../src/engine/save'
import { fresh, maxed, reach } from './heroes'

const asking = QUESTS.filter((q) => q.steps.some((o) => o.do === 'choice'))
/** does a quest again from the start, giving the answers that are asked for */
function walk(g: Game, id: string, answers: number[]) {
  delete g.s.questsDone[id]
  g.s.quests[id] = { step: 0, n: 0, flags: [] }
  const seen: string[] = [], said: string[] = []
  let k = 0, guard = 0
  while (g.questState(id) === 'active' && guard++ < 60) {
    const o = g.objective(id)!
    expect(holds(g.s, o.when), `${id}: a step that is not for them`).toBe(true)
    seen.push(o.do === 'talk' || o.do === 'choice' ? o.npc : o.do)
    if (o.do === 'talk' || o.do === 'choice') { const l = heard(g.s, o.lines); expect(l.length, `${id}: ${o.npc} says nothing`).toBeGreaterThan(0); said.push(...l) }
    if (o.do === 'choice') { const r = g.completeStep(id, answers[k++]); if (!r.ok) return { why: r.why, seen, said } }
    else if (o.do === 'puzzle') g.completeStep(id, 0, o.answer)
    else if (o.do === 'bring') { g.putBack(o.item, o.n); g.completeStep(id) }
    else if (o.do === 'act') g.count_('act', o.activity ?? '', o.n, o.skill)
    else if (o.do === 'kill') g.count_('kill', o.monster ?? MONSTERS.find((m) => m.family === o.family)!.id, o.n)
    else if (o.do === 'dungeon') g.count_('dungeon', o.dungeon, o.n)
    else if (o.do === 'survey') { g.s.survey[o.region] = 1e9; g.check(); if (g.objective(id) === o) g.completeStep(id) }
    else if (o.do === 'stat') { reach(g, o.stat, o.n); g.completeStep(id) }
    else if (o.do === 'level') { g.addXp(o.skill, 5); if (g.objective(id) === o) g.completeStep(id) }
    else g.completeStep(id)
  }
  return { why: '', seen, said }
}
const forget = (g: Game) => { for (const f of Object.keys(MARK)) delete g.s.flags[f]; g.dirty() }
/** every set of answers a quest can be given */
const ways = (id: string): number[][] => QUEST[id].steps.reduce<number[][]>((all, o) => (o.do === 'choice' ? all.flatMap((w) => o.options.map((_, i) => [...w, i])) : all), [[]])

describe('choices', () => {
  it('have nothing wrong with them', () => expect(choiceTrouble()).toEqual([]))
  it('let every quest be finished whichever way it is answered', () => {
    const g = maxed(), stuck: string[] = [], reached = new Set<string>()
    g.s.gold = 1e9
    for (const q of asking) for (const w of ways(q.id)) {
      forget(g)
      const wrong = q.steps.filter((o) => o.do === 'choice').some((o, i) => o.do === 'choice' && o.options[w[i]].right === false)
      const r = walk(g, q.id, w)
      if (wrong) continue
      if (r.why || g.questState(q.id) !== 'done') { stuck.push(`${q.id} [${w}]: ${r.why || 'never ended'}`); continue }
      const e = endOf(g.s, q)
      if (e) reached.add(`${q.id}: ${e.name}`)
      expect(outroOf(g.s, q).length).toBeGreaterThan(20)
      expect(stepsOf(g.s, q).length).toBeLessThanOrEqual(q.steps.length)
    }
    expect(stuck).toEqual([])
    // an ending that nobody can reach is not an ending
    const missing = QUESTS.flatMap((q) => (q.ends ?? []).map((e) => `${q.id}: ${e.name}`)).filter((x) => !reached.has(x))
    // this one turns on something decided two quests earlier, so it is walked by hand below
    expect(missing.filter((x) => !x.startsWith('well_6'))).toEqual([])
  }, 30_000)
  it('are taken one way or the other, never both', () => {
    const g = maxed(); g.s.gold = 1e9
    for (const c of CHOICES) {
      const q = QUEST[c.quest]
      for (const p of c.picks) {
        forget(g)
        const w = ways(q.id).find((x) => q.steps.filter((o) => o.do === 'choice').some((o, i) => o.do === 'choice' && o.options[x[i]].flag === p.flag))!
        const r = walk(g, q.id, w); expect([r.why, g.questState(q.id)], `${q.id} ${r.seen} ${JSON.stringify(g.objective(q.id))}`).toEqual(['', 'done'])
        expect(decided(g.s).filter((m) => m.choice.id === c.id).map((m) => m.pick.flag), c.id).toEqual([p.flag])
      }
    }
  }, 30_000)
  it('are worth the same whichever is picked, so nobody can pick wrong', () => {
    for (const c of CHOICES) {
      const size = c.picks.map((p) => Object.values(p.mods).length)
      expect(Math.min(...size), c.id).toBeGreaterThan(0)
      expect(c.picks.length, c.id).toBeGreaterThan(1)
      expect(new Set(c.picks.map((p) => p.did)).size, c.id).toBe(c.picks.length)
      for (const p of c.picks) for (const v of Object.values(p.mods)) expect(Math.abs(v!), p.flag).toBeLessThanOrEqual(5)
    }
  })
  it('count once, even in a save that says both', () => {
    const one = maxed(); forget(one); 
    const both = maxed(); forget(both); const c = CHOICES[0]
    for (const p of c.picks) both.s.flags[p.flag] = 1
    both.dirty()
    expect(decided(both.s).length).toBe(1)
    const first = decided(both.s)[0].pick.flag
    forget(one); one.s.flags[first] = 1; one.dirty()
    expect(JSON.stringify(both.mods())).toBe(JSON.stringify(one.mods()))
  })
  it('are remembered by the people they touched, and by nobody else', () => {
    const g = maxed(); forget(g)
    for (const n of Object.keys(NPC)) expect(recalls(g.s, n)).toEqual([])
    for (const c of CHOICES) for (const p of c.picks) {
      forget(g); g.s.flags[p.flag] = 1
      expect(p.says.length, p.flag).toBeGreaterThan(0)
      for (const [who, says] of p.says) { expect(recalls(g.s, who).map((r) => r.says), p.flag).toEqual([says]); expect(greeting(g.s, who, 0)).toBe(says); expect([0, 1, 2, 3, 4, 5].some((n) => NPC[who].hello.includes(greeting(g.s, who, n)))).toBe(true) }
    }
  })
  it('ask for nothing that somebody could be stuck behind', () => {
    // a hero who has only just reached the quest always has one answer open to them
    const g = fresh()
    for (const q of asking) for (const o of q.steps) if (o.do === 'choice') expect(o.options.some((x) => x.right !== false && g.mayPick(x).ok), q.id).toBe(true)
  })
  it('can not be paid for without the money', () => {
    const g = fresh(), at = asking.flatMap((q) => q.steps.map((o, step) => ({ q, o, step }))).filter(({ o }) => o.do === 'choice' && o.options.some((x) => x.gold || x.takes || x.needs))
    for (const { q, o, step } of at) if (o.do === 'choice') o.options.forEach((x, i) => {
      if (!x.gold && !x.takes && !x.needs) return
      g.s.gold = 0; g.s.quests[q.id] = { step, n: 0, flags: [] }
      expect(g.completeStep(q.id, i).ok, `${q.id} ${i}`).toBe(false)
      expect(g.s.quests[q.id].step).toBe(step)
      if (x.flag) expect(g.s.flags[x.flag]).toBeUndefined()
    })
  })
})
describe('the Old Well', () => {
  const answers = (...flags: string[]) => (id: string) => QUEST[id].steps.flatMap((o) => (o.do === 'choice' ? [Math.max(0, o.options.findIndex((x) => x.flag && flags.includes(x.flag)))] : []))
  it('ends the way it was chosen, and says so afterwards', () => {
    const ends = QUEST.well_9.ends!
    expect(new Set(ends.map((e) => e.name)).size).toBe(ends.length)
    for (const e of ends) {
      const g = maxed(); forget(g)
      for (let i = 1; i <= 8; i++) walk(g, `well_${i}`, answers('x')(`well_${i}`))
      const flag = e.when.split(/[ |]/)[0]
      const r = walk(g, 'well_9', answers(flag)('well_9'))
      expect(r.why).toBe('')
      expect(endOf(g.s, QUEST.well_9)!.name).toBe(e.name)
    }
  })
  it('tells the sixth part the way the hero went about it', () => {
    const q = QUEST.well_6, all = q.steps.flatMap((o) => (o.do === 'choice' ? o.options.map((x) => x.flag!) : [])), got = new Set<string>()
    for (const f of all) { const g = maxed(); forget(g); walk(g, 'well_6', answers(f)('well_6')); got.add(endOf(g.s, q)!.name) }
    expect(got.size).toBe(q.ends!.length)
  })
  it('opens the two lands below, in order', () => {
    const g = maxed()
    for (const id of ['pennyfall', 'lowdark']) delete g.s.regions[id]
    for (let i = 1; i <= 9; i++) delete g.s.questsDone[`well_${i}`]
    g.checkUnlocks()
    expect([g.s.regions.pennyfall, g.s.regions.lowdark]).toEqual([undefined, undefined])
    walk(g, 'well_1', [0]); g.checkUnlocks(); expect(g.s.regions.pennyfall).toBeTruthy(); expect(g.s.regions.lowdark).toBeUndefined()
    for (let i = 2; i <= 7; i++) walk(g, `well_${i}`, [0, 0, 0]); g.checkUnlocks()
    expect(g.s.regions.lowdark).toBeTruthy()
  })
  it('gives its two friends something to fight with', () => { for (const id of ['clause', 'some']) { expect(PETS.some((p) => p.id === id)).toBe(true); expect(FIGHTING[id]).toBeTruthy() } })
  it('is met by people one at a time', () => {
    const g = fresh(), before = met(g).length
    expect(before).toBeLessThan(8)
    expect(met(g)).not.toContain('adeline')
    expect(met(maxed()).length).toBe(Object.keys(NPC).length)
  })
  it('has every land on one map or the other', () => { expect(REGIONS.filter((r) => r.below).map((r) => r.id)).toEqual(['pennyfall', 'lowdark']) })
})
describe('the post', () => {
  it('brings one letter at a time, a while apart, and never the same one twice', () => {
    const g = maxed(); forget(g); g.s.post = { next: 0, got: {}, read: {} }
    for (const c of CHOICES) g.s.flags[c.picks[0].flag] = 1
    g.dirty()
    const came: string[] = []; g.on((e) => { if (e.type === 'post') came.push(e.id) })
    g.check(); expect(came).toEqual([])
    g.advance(FIRST_POST - 60_000); expect(came).toEqual([])
    g.advance(2 * 60_000); expect(came.length).toBe(1)
    g.advance(POST_GAP - 10 * 60_000); expect(came.length).toBe(1)
    g.advance(20 * 60_000); expect(came.length).toBe(2)
    for (let i = 0; i < 80 * 5; i++) g.advance(HOUR)
    expect(new Set(came).size).toBe(came.length)
    expect(came.length).toBe(POSTS.filter((p) => holds(g.s, p.when)).length)
  }, 30_000)
  it('gives what was folded into it once', () => {
    const g = fresh(), l = POSTS.find((p) => p.gold)!
    expect(readPost(g, l.id).ok).toBe(false)
    g.s.post.got[l.id] = 1
    expect(unread(g.s)).toEqual([l.id])
    const had = g.s.gold
    readPost(g, l.id); expect(g.s.gold).toBeGreaterThan(had); const now = g.s.gold
    readPost(g, l.id); expect(g.s.gold).toBe(now); expect(unread(g.s)).toEqual([])
    expect(g.measure('post')).toBe(1)
  })
  it('is always from somebody it makes sense to hear from', () => {
    expect(new Set(POSTS.map((p) => p.id)).size).toBe(POSTS.length)
    expect(new Set(POSTS.map((p) => p.title)).size).toBe(POSTS.length)
    for (const p of POSTS) { expect(p.body.length, p.id).toBeGreaterThan(0); expect(!!p.gold || !!p.items?.length, p.id).toBe(true); expect(POST[p.id]).toBe(p) }
  })
})
describe('an older save', () => {
  it('keeps what it had, and finds out that people remember', () => {
    const g = maxed(); forget(g)
    const old = CHOICES.find((c) => !c.quest.startsWith('well') && !c.quest.startsWith('wish'))!
    g.s.flags[old.picks[1].flag] = 1
    const raw = JSON.parse(JSON.stringify(g.s)); delete raw.post
    const back = new Game(repair(raw))
    expect(back.s.post).toEqual({ next: 0, got: {}, read: {} })
    expect(decided(back.s).map((m) => m.pick.flag)).toEqual([old.picks[1].flag])
    expect(back.measure('choices')).toBe(1)
    expect(recalls(back.s, old.picks[1].says[0][0]).length).toBe(1)
  })
  it('is mended when the post is nonsense', () => {
    const g = fresh(), raw = JSON.parse(JSON.stringify(g.s))
    raw.post = { next: 'x', got: { nobody: 1, [POSTS[0].id]: 5 }, read: 7 }
    const back = repair(raw)
    expect(Object.keys(back.post.got)).toEqual([POSTS[0].id]); expect(back.post.read).toEqual({}); expect(back.post.next).toBe(0)
  })
  it('has something to aim at', () => { for (const s of ['choices', 'post', 'quest:well_9']) expect(ACHIEVEMENTS.some((a) => a.stat === s), s).toBe(true) })
})
