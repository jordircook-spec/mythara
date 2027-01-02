/** Clan wars: finding one, how it is going on its three fronts, and what is on the wall afterwards. */
import { useState } from 'preact/hooks'
import * as O from '../../engine/online'
import { ClanBadge } from '../clanbits'
import { dur, full } from '../format'
import { Art, artUrl, Btn, Empty, Icon, Panel, Sheet } from '../kit'
import { app, close, go, open, toast, useGame } from '../store'
import { ask, serverTime } from '../together'
import { Portrait } from './character'
import { Rival } from './scores'

const FRONTS = [
  { icon: 'wars/gather', name: 'Gathering', text: 'Wood, ore, fish, honey, crops, and the odd pocket.', go: 'skills' },
  { icon: 'wars/make', name: 'Making', text: 'Cooking, smithing, sewing, brewing, songs and maps.', go: 'skills' },
  { icon: 'wars/fight', name: 'Fighting', text: 'Creatures, bosses, dungeons and slayer contracts.', go: 'combat' },
] as const
/** one of these for each way it can end, and the best one for taking all three */
const prize = (t: Pick<O.War, 'won' | 'fronts'>) => (t.won !== 1 ? 'wars/spoon' : t.fronts.every(([a, b]) => a > b) ? 'wars/cup_2' : 'wars/cup_1')
const doing = () => { const [busy, set] = useState(false); return [busy, async (what: () => Promise<O.Reply>, sound?: string) => { if (busy) return null; set(true); const r = await ask(what(), sound); set(false); return r }] as const }

export function War({ c, w }: { c: O.Clan; w: O.WarRoom }) {
  return <>{w.now ? <Raging c={c} w={w.now} /> : <Peace c={c} w={w} />}{!w.now && w.last && serverTime() - w.last.ends < 7 * 86_400_000 && <Last w={w.last} />}</>
}
const Side = ({ s, house }: { s: O.WarSide; house?: boolean }) => <div class="wside"><ClanBadge badge={s[1]} colour={s[2]} s={74} /><b>{s[0]}</b><small>{house ? 'A house clan' : `${s[3]} ${s[3] === 1 ? 'member' : 'members'} about`}</small></div>
function Fronts({ w }: { w: O.War }) {
  return <div class="fronts">{FRONTS.map((f, i) => { const [a, b] = w.fronts[i], sum = a + b, over = w.won !== null; return <div class={`warfront ${a > b ? 'ahead' : a < b ? 'behind' : ''}`} key={f.name}>
    <Art k={f.icon} s={54} /><div><header><b>{f.name}</b><small>{sum === 0 ? (over ? 'Nobody came' : 'Nothing yet') : a > b ? (over ? 'Won' : 'You are ahead') : a < b ? (over ? 'Lost' : 'They are ahead') : 'Level'}</small></header>
      <div class="tug" role="img" aria-label={`${f.name}: us ${full(a)}, them ${full(b)}`}><i style={{ width: `${sum ? Math.max(4, Math.min(96, (a / sum) * 100)) : 50}%` }} /><span>{full(a)}</span><span>{full(b)}</span></div>
      {!over && <small class="dim">{f.text}</small>}</div></div> })}</div>
}
function Raging({ c, w }: { c: O.Clan; w: O.War }) {
  const ahead = w.fronts.filter(([a, b]) => a > b).length, behind = w.fronts.filter(([a, b]) => a < b).length, mine = w.mine.reduce((x, y) => x + y, 0), left = w.ends - serverTime()
  return <>
    <section class="warhead" style={{ backgroundImage: artUrl('halls/war') }}><Side s={w.us} /><div class="vs"><b>{ahead}</b><small>to</small><b>{behind}</b></div><Side s={w.them} house={w.house} /></section>
    <Panel title="How it is going" right={<small class="timer"><Icon n="clock" s={15} />{left > 0 ? `${dur(left)} left` : 'Being counted'}</small>}>
      <Fronts w={w} />
      <p class="dim centre">Whoever is ahead on two of the three at the end has won. The numbers are for each member who has been about, so a small clan has the same chance as a big one.</p>
      {w.house && <p class="dim centre">{w.them[0]} are a house clan. They are not real people. They stand in when nobody else is looking for a war.</p>}
    </Panel>
    <Panel title="Your part in it" right={<small class="dim">{full(mine)} points</small>}>
      <p class={mine >= w.need ? 'ok centre' : 'centre'}>{mine >= w.need ? <><Icon n="check" s={15} /> A chest is yours when it is over. It is a better one if you win.</> : `${full(w.need - mine)} more points this week earn you a chest, win or lose.`}</p>
      <div class="three">{FRONTS.map((f, i) => <button type="button" class="rowcard" key={f.name} onClick={() => go(f.go)}><Art k={f.icon} s={40} /><span><b>{full(w.mine[i])}</b><small>{f.name}</small></span></button>)}</div>
      <p class="dim centre">Whatever you do counts by itself, even while you are away. Half an hour is about 100 points. After a long day on one front the rest counts for less, so nobody has to stay up. Open the game before the end, so that the last of it is counted.</p>
    </Panel>
    <Panel title={`Who has helped ${c.name}`}>{w.top?.length ? <ol class="board">{w.top.map((x, i) => <li key={x.name}><button type="button" class={x.you ? 'you' : ''} onClick={() => open(() => <Rival name={x.name} />)}><b class="rk">{i + 1}</b><Portrait s={38} of={x} /><span><strong>{x.name}</strong></span><span class="mark"><b>{full(x.n)}</b><small>points</small></span></button></li>)}</ol> : <p class="dim">Nobody yet. Somebody has to be first.</p>}</Panel>
  </>
}
function Last({ w }: { w: O.War }) {
  return <Panel title={w.won === 1 ? 'You won the last one' : w.won === 0 ? 'The last one ended even' : 'You lost the last one'} right={<Art k={prize(w)} s={54} />}><p class="dim">Against {w.them[0]}{w.house ? ', a house clan' : ''}.</p><Fronts w={w} /></Panel>
}
function Peace({ c, w }: { c: O.Clan; w: O.WarRoom }) {
  const g = app.g, [busy, run] = doing(), [name, setName] = useState('')
  const challenge = async () => { const r = await run(() => O.askWar(g, name.trim()), 'horn'); if (r) { if (!r.clan?.war?.now) toast({ tone: 'good', icon: 'wars/fight', text: 'They have been asked', sub: 'They have three days to answer' }); setName('') } }
  return <>
    <section class="warhead quiet" style={{ backgroundImage: artUrl('halls/war') }}><div class="named"><h1>Clan wars</h1><p>Two clans, one week, and three things to be better at.</p></div></section>
    {c.leader && w.asked.map((x) => <Panel key={x.id} cls="shares"><div class="rowcard"><ClanBadge badge={x.badge} colour={x.colour} s={50} /><span><b>{x.name} want a war</b><small>{x.members} {x.members === 1 ? 'member' : 'members'}. It would begin at once, and last a week.</small></span></div><div class="row"><Btn kind="gold" off={busy} onClick={() => void run(() => O.answerWar(g, x.id, true), 'horn')}>Yes, let us have it</Btn><Btn off={busy} onClick={() => void run(() => O.answerWar(g, x.id, false))}>Not this week</Btn></div></Panel>)}
    <Panel title={w.looking ? 'Looking for somebody' : 'Shall we?'}>
      {w.looking ? <>
        <p>The scouts have been out for {dur(Math.max(60_000, serverTime() - w.looking))}. The war begins the moment that another clan is looking too.</p>
        <p class="dim">If nobody turns up in half a day, a house clan takes their place. They are not real people, but they are not easy either.</p>
        {c.leader && <div class="row"><Btn kind="gold" off={busy} onClick={() => void run(() => O.findWar(g, { house: true }), 'horn')}>Take on a house clan now</Btn><Btn off={busy} onClick={() => void run(() => O.findWar(g, { stop: true }))}>Call them back</Btn></div>}
      </> : <>
        <ul class="tellme">{FRONTS.map((f) => <li key={f.name}><Art k={f.icon} s={44} /><span><b>{f.name}</b><small>{f.text}</small></span></li>)}</ul>
        <p class="dim">Win two of the three, and there is a trophy for the hall. Everybody who helps gets a chest, win or lose. Nothing is ever taken from anybody.</p>
        {c.leader ? <div class="row"><Btn kind="gold" off={busy} onClick={() => void run(() => O.findWar(g), 'horn')}>Find us a war</Btn><Btn off={busy} onClick={() => void run(() => O.findWar(g, { house: true }), 'horn')}>Take on a house clan now</Btn></div> : <p class="lockline"><Icon n="clock" s={15} />{c.members.find((x) => x.leader)?.name ?? 'The leader'} decides when. Have a word.</p>}
      </>}
    </Panel>
    {c.leader && <Panel title="Ask a clan you know"><form class="findhero" onSubmit={(e) => { e.preventDefault(); if (name.trim().length > 2) void challenge() }}><label class="field">Their name<input id="war-name" value={name} maxLength={20} autoComplete="off" autoCapitalize="words" onInput={(e) => setName(e.currentTarget.value)} /></label><Btn kind="gold" off={busy || name.trim().length < 3} onClick={() => void challenge()}>Ask them</Btn></form>
      {w.asking.length > 0 && <div class="list">{w.asking.map((x) => <div class="rowcard" key={x.id}><ClanBadge badge={x.badge} colour={x.colour} s={42} /><span><b>{x.name}</b><small>{x.no ? 'They said not this week' : 'Asked. They have not said yet'}</small></span>{!x.no && <Btn off={busy} onClick={() => void run(() => O.answerWar(g, x.id, false))}>Take it back</Btn>}</div>)}</div>}</Panel>}
    {!w.trophies.length && <Empty icon="wars/cup_1">There is a bare shelf in the hall, just the right size.</Empty>}
  </>
}

/** the shelf in the hall */
export function Trophies({ w }: { w: O.WarRoom }) {
  if (!w.trophies.length) return null
  const [won, even, lost] = w.record
  return <Panel title="The trophy shelf" right={<small class="dim">{won} won, {lost} lost{even ? `, ${even} even` : ''}</small>}>
    <div class="shelf">{w.trophies.map((t) => <button type="button" key={t.id} title={`Against ${t.them[0]}`} onClick={() => open(() => <Told t={t} />)}><Art k={prize(t)} s={76} /><small>{t.them[0]}</small></button>)}</div></Panel>
}
function Told({ t }: { t: O.Trophy }) {
  useGame()
  return <Sheet title={t.won === 1 ? 'Won' : t.won === 0 ? 'Even' : 'Lost'} icon={prize(t)} foot={<Btn onClick={close}>Put it back</Btn>}>
    <div class="makerow"><ClanBadge badge={t.them[1]} colour={t.them[2]} s={64} /><span><b>Against {t.them[0]}</b><br /><small class="dim">{t.house ? 'A house clan. ' : ''}It ended on {new Date(t.ends).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}.</small></span></div>
    <Fronts w={{ ...t, begins: 0, need: 0, mine: [0, 0, 0], us: ['', 0, 0, 1] }} />
    <p class="lore">{t.won === 1 ? (t.fronts.every(([a, b]) => a > b) ? 'All three. They sent it round with a note that says “fine”.' : 'It needs polishing. Everybody agrees that somebody should.') : t.won === 0 ? 'Nobody could agree who should have the cup, so you each got a spoon.' : 'A wooden spoon. It is a very good spoon.'}</p>
  </Sheet>
}
