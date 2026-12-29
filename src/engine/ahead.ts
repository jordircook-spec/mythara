/** What will be ready while the game is closed, and when: what the phone app's reminders are made from. */
import { ACTIVITY, PLOTS } from '../data/activities'
import { EXPEDITION } from '../data/world'
import { HOUR, taskName, type Game } from './game'

export interface Reminder { id: number; at: number; title: string; body: string }
const SOON = 5 * 60_000

export function ahead(g: Game, now: number): Reminder[] {
  const s = g.s, out: Reminder[] = []
  if (s.task) {
    const lamp = g.offlineHours() * HOUR, a = s.task.kind === 'skill' ? ACTIVITY[s.task.id] : null, t = s.task
    // when the work has a known end and nothing is waiting behind it, that comes before the lamp
    const left = a && !s.queue.length ? Math.min(g.canMake(a), t.goal ? t.goal - t.done : Infinity, t.until ? Math.ceil((t.until.n - g.count(t.until.item)) / Math.max(1, g.yieldOf(a, t.until.item))) : Infinity) * g.rateNow().ms : Infinity
    if (left < lamp) out.push({ id: 1, at: now + left, title: `${taskName(t)} is finished`, body: 'Your hero is standing about. Give them something to do.' })
    else out.push({ id: 1, at: now + lamp, title: 'Your lamp has burned down', body: `${g.offlineHours()} hours of work are waiting to be collected.` })
  }
  const crops = PLOTS.map((p) => g.plotState(p.id)).filter((x) => x && !x.ready && !x.sick)
  if (crops.length) out.push({ id: 2, at: now + Math.max(...crops.map((x) => x!.left)), title: 'Ready to harvest', body: crops.length === 1 ? `Your ${crops[0]!.crop.name.toLowerCase()} is ripe.` : 'Everything in your fields is ripe.' })
  s.expeditions.forEach((x, i) => { if (!g.expeditionReady(i)) out.push({ id: 10 + i, at: now + x.ms - (s.clock - x.at), title: 'A party is back', body: `${EXPEDITION[x.id].name}: see what they found.` }) })
  return out.filter((r) => r.at - now > SOON).sort((x, y) => x.at - y.at)
}
