/** What this hero shares with other people, kept fresh while somebody is looking and quietly now and then when nobody is. */
import * as O from '../engine/online'
import { waiting } from '../engine/clan'
import { EVENTS, weekNo } from '../data/clans'
import { play } from '../audio/sound'
import { app, bump, note, saveNow, shared, toast } from './store'
import { scoresOn } from './pages/scores'
import { forgetRoom } from './raidroom'
import { skillName } from './kit'

const FLAG = 'starmend.together'
const read = () => { try { return localStorage.getItem(FLAG) === '1' } catch { return false } }
export const T = { on: read(), state: null as O.Shared | null, at: 0, tried: 0, lost: false, busy: false, drift: 0 }
/** the clan, races and event pages are there once the database has them */
export const togetherOn = () => scoresOn() && T.on
/** the time where the clans are kept, which is what every countdown goes by */
export const serverTime = () => Date.now() + T.drift
/** time until the day turns over there */
export const dayLeft = () => 86_400_000 - (serverTime() % 86_400_000)
export const weekLeft = () => { const n = serverTime(), d = (new Date(n).getUTCDay() + 6) % 7; return (6 - d) * 86_400_000 + dayLeft() }

/** takes in an answer: what it says about this hero goes in the save, and anything new is announced */
function hear(r: O.Shared) {
  const g = app.g, s = g.s, was = T.state, c = r.clan, had = JSON.stringify([s.clan, s.boon])
  T.state = r; T.at = Date.now(); T.lost = false; T.drift = r.now - T.at
  s.clan = c ? { id: c.id, name: c.name, badge: c.badge, colour: c.colour, hall: Object.fromEntries(Object.entries(c.hall).filter(([, [n]]) => n > 0).map(([k, [n]]) => [k, n])), ...(c.last?.rank === 1 && { crown: 1 as const }) } : null
  // kept by the game's own clock, so that it also runs out for somebody with no signal
  const until = r.event.boon ? s.clock + r.event.boon - r.now : 0
  if (!until || Math.abs(until - s.boon) > 60_000) s.boon = until
  if (JSON.stringify([s.clan, s.boon]) !== had) g.dirty()
  const now = waiting(g, r.chests).length, before = was ? waiting(g, was.chests).length : 0
  if (now > before && was) { play('quest'); toast({ tone: 'gold', icon: 'items/casket_2', text: now - before === 1 ? 'A shared chest is waiting' : `${now - before} shared chests are waiting`, sub: 'You earned your share of it', key: 'chest' }); note('items/casket_2', 'Earned a shared chest', 'gold') }
  if (was) {
    for (const x of r.races) {
      const y = was.races.find((q) => q.id === x.id)
      if (!y && x.asked && !x.ends) { play('quest'); toast({ tone: 'plain', icon: `skills/${x.skill}`, text: `${x.with} wants to race you`, sub: `${skillName(x.skill)}, for a day. Have a look at Friend Races`, key: `race${x.id}` }) }
      if (y && !y.ends && x.ends) toast({ tone: 'good', icon: `skills/${x.skill}`, text: `The race with ${x.with} has begun`, sub: `Who learns the most ${skillName(x.skill)} in 24 hours`, key: `race${x.id}` })
      if (y && !y.over && x.over) toast({ tone: x.mine > x.theirs ? 'gold' : 'plain', big: x.mine > x.theirs, icon: `skills/${x.skill}`, text: x.mine > x.theirs ? `You beat ${x.with}` : x.mine === x.theirs ? `A dead heat with ${x.with}` : `${x.with} won this one`, sub: skillName(x.skill), key: `race${x.id}` })
    }
    const w = c?.war, x = was.clan?.id === c?.id ? was.clan?.war : undefined
    if (w && x) {
      if (w.now && x.now?.id !== w.now.id) { play('horn'); toast({ tone: 'gold', big: true, icon: 'wars/fight', text: 'War', sub: `Against ${w.now.them[0]}, for a week`, key: 'war' }) }
      if (w.last && x.now?.id === w.last.id) { play(w.last.won === 1 ? 'rare' : 'quest'); toast({ tone: w.last.won === 1 ? 'gold' : 'plain', big: true, icon: w.last.won === 1 ? 'wars/cup_1' : 'wars/spoon', text: w.last.won === 1 ? 'You won the war' : w.last.won === 0 ? 'The war ended even' : 'The war is lost', sub: `Against ${w.last.them[0]}`, key: 'war' }) }
      if (c.leader) for (const q of w.asked) if (!x.asked.some((y) => y.id === q.id)) { play('quest'); toast({ tone: 'plain', icon: 'wars/fight', text: `${q.name} want a war`, sub: 'Have a look on the clan page', key: `war${q.id}` }) }
    }
    if (was.week === r.week && was.event.done < was.event.goal && r.event.done >= r.event.goal) toast({ tone: 'gold', big: true, icon: EVENTS[r.event.kind].icon, text: EVENTS[r.event.kind].name, sub: 'Done, by everybody together' })
  }
}
/** asks for everything again; quick, if that was a moment ago. Never throws. */
export async function sync(force = false): Promise<void> {
  if (T.busy || !togetherOn() || !app.g?.s.scores || app.otherTab) return
  if (!force && Date.now() - T.tried < 20_000) return
  T.busy = true; T.tried = Date.now()
  try {
    const r = await O.together(app.g)
    if (r.ok) hear(r); else if (r.why === 'unknown') { T.state = null; app.g.s.clan = null; app.g.dirty() }
  } catch { T.lost = true }
  T.busy = false
  bump()
}
/** called each time the game saves: every few minutes for somebody with company, every ten otherwise */
let probed = Date.now()
shared.beat = (now) => {
  if (!scoresOn()) return false
  if (!T.on) { if (now - probed > 600_000) { probed = now; void probe() } return false }
  const s = T.state, near = s && (s.clan || s.races.some((r) => r.ends && !r.over) || chestsOf('clan').length)
  if (now - T.tried > (near ? 240_000 : 600_000)) void sync()
  return true
}
/** does something with other people in it, and takes in the answer. Says why when it cannot be done. */
export async function ask(what: Promise<O.Reply>, sound = 'tap'): Promise<O.Shared | null> {
  try {
    const r = await what
    if (!r.ok) { play('bad'); toast({ tone: 'bad', text: r.why === 'unknown' ? 'Choose a player name first' : r.why, key: r.why }); return null }
    hear(r); play(sound); saveNow(); bump()
    return r
  } catch { T.lost = true; toast({ tone: 'bad', text: 'Nobody is answering. Please try again in a while', key: 'lost' }); return null }
}
/** has the database been given the clans yet? Asked once each time the game opens, until it has. */
export async function probe() {
  if (!scoresOn()) return
  try { const on = await O.hasClans(); if (on !== T.on) { T.on = on; try { if (on) localStorage.setItem(FLAG, '1'); else localStorage.removeItem(FLAG) } catch { /* no room */ } bump() } } catch { /* offline: whatever was so last time */ }
  void sync(true)
}
/** races somebody else is waiting on, and chests not yet opened */
export const invites = () => T.state?.races.filter((r) => r.asked && !r.ends && !r.declined).length ?? 0
export const chestsOf = (kind: 'clan' | 'event' | 'race') => (T.state ? waiting(app.g, T.state.chests).filter((c) => (kind === 'clan' ? /^[tbw]:/ : kind === 'event' ? /^e:/ : /^r:/).test(c.id)) : [])
export const eventNow = () => EVENTS[T.state?.event.kind ?? ((weekNo(serverTime()) % EVENTS.length) + EVENTS.length) % EVENTS.length]
/** somebody else has been picked up: what was known was about the last one */
shared.turned = () => { forgetRoom(); T.state = null; T.at = 0; T.tried = 0; T.lost = false; if (togetherOn() && app.g.s.scores) void sync(true) }
/** off the Hi Scores is out of the clan as well */
export function forget() { forgetRoom(); T.state = null; if (app.g.s.clan) { app.g.s.clan = null; app.g.dirty() } }
