import { useEffect, useState } from 'preact/hooks'
import { ITEMS } from '../../data/items'
import { MONSTER } from '../../data/monsters'
import { CLIMB_TITLES, FLOORS, GALLERIES, type Gallery, galleryAt, HOUSE_RULES, LOST, pegsFor, PLACINGS } from '../../data/trials'
import * as O from '../../engine/online'
import * as T from '../../engine/trials'
import { play } from '../../audio/sound'
import { dur, fmt, full } from '../format'
import { Art, artUrl, Btn, Empty, Gold, Icon, Lock, Panel, rar, Sheet, Tabs } from '../kit'
import { ItemSheet } from '../item'
import { act, app, bump, close, go, open, saveNow, toast, useGame } from '../store'
import { Portrait } from './character'
import { Join, place, scoresOn, Standing } from './scores'

const untilMonday = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate() + (7 - ((n.getDay() + 6) % 7))).getTime() - n.getTime() }
const STYLE = { melee: 'items/steel_sword', ranged: 'items/yew_longbow', magic: 'items/ember_staff' } as Record<string, string>
const windIcon = (w: { id: string; style?: string }) => (w.style ? STYLE[w.style] : w.id === 'heal' ? 'items/bread' : w.id === 'crit' ? 'items/crown_of_hours' : 'items/star_fragment')
/** somebody you have not met is only a shape */
const Face = ({ x, s }: { x: Gallery; s: number }) => { const met = (app.g.s.kills[x.keeper] ?? 0) > 0; return x.keeper === 'your_reflection' ? <span class={`inglass ${met ? '' : 'unmet'}`} style={{ width: s, height: s }}><Portrait s={s} plain /></span> : <Art k={MONSTER[x.keeper].art} s={s} cls={met ? '' : 'unmet'} /> }

export function Trials() {
  const g = app.g, [tab, setTab] = useState<'tower' | 'week' | 'lost'>(app.arg === 'week' || app.arg === 'lost' ? app.arg : 'tower')
  const best = T.climbBest(g), at = T.inTrials(g), here = galleryAt(at || Math.min(FLOORS, best + 1))
  return (
    <>
      <section class="towerhead" style={{ backgroundImage: artUrl('trials/tower') }}>
        <div><small>A hundred floors, and a Keeper on every tenth</small><h1>The Eternal Trials</h1>
          <div class="climbed"><span><b>{best || '–'}</b><i>highest floor</i></span><span><b>{T.climbWeek(g) || '–'}</b><i>this week</i></span><span><b>{Math.floor(best / 10)}</b><i>of ten Keepers</i></span></div>
          <p>{at ? `You are on floor ${at}, in ${here.name.replace(/^The/, 'the')}.` : best >= FLOORS ? 'You have stood on the roof. She kept you half the sandwich.' : best ? `Next: floor ${best + 1}, in ${here.name.replace(/^The/, 'the')}.` : 'Nobody has come down from the top, so either it is very nice up there or it is not.'}</p></div>
      </section>
      <Tabs items={[['tower', 'The tower'], ['week', 'This week'], ['lost', 'Lost Property']]} value={tab} set={setTab} />
      {tab === 'tower' ? <Tower /> : tab === 'week' ? <Week /> : <LostProperty />}
    </>
  )
}

function Tower() {
  const g = app.g, t = g.s.trials, wind = T.windNow(g), at = T.inTrials(g), from = T.startAt(g), all = T.starts(g), v = g.validate({ kind: 'dungeon', id: 'trials' }), foe = T.trialFoe(g, from)
  return <>
    <Panel title="Up you go" right={<small class="dim">{at ? 'Somebody is on the stairs' : `Floor ${from}: level ${foe.level}`}</small>}>
      {all.length > 1 && <><p class="dim">Begin at the foot of any gallery that you have climbed to.</p><div class="row chips floors">{all.map((f) => <button type="button" key={f} class={f === from ? 'on' : ''} onClick={() => { t.from = f; act({ ok: true }) }}>Floor {f}</button>)}</div></>}
      <div class="row centre">{at ? <Btn kind="gold huge" onClick={() => go('combat')}>Back to floor {at}</Btn> : <Btn kind="gold huge" off={!v.ok} onClick={() => { if (act(g.start({ kind: 'dungeon', id: 'trials' }), 'boss')) go('combat') }}>Climb from floor {from}</Btn>}
        {!at && <Btn off={!v.ok} onClick={() => act(g.enqueue({ kind: 'dungeon', id: 'trials', goal: 0 }))}><Icon n="queue" s={18} /> Climb next</Btn>}</div>
      {!v.ok && !at && <Lock>{v.why}</Lock>}
      <p class="dim centre">You climb until you fall or call it a day, and you carry on while the game is closed. {g.s.rules.one ? 'A fall in here counts, for somebody with one life.' : 'Falling costs you nothing. They put you out on the grass.'}</p>
    </Panel>
    <div class="wind"><Art k={windIcon(wind)} s={52} /><span><small>On the stairs this week</small><b>{wind.name}</b><i>{wind.text}. It is the same for everybody, and it changes in {dur(untilMonday())}.</i></span></div>
    <ol class="galleries" reversed>{[...GALLERIES].reverse().map((x) => <Landing x={x} key={x.id} />)}</ol>
    <Panel title="What they call you"><p class="dim">For the highest floor you have ever cleared.</p><ol class="ranks">{CLIMB_TITLES.map((x) => <li key={x.n} class={t.best >= x.n ? 'got' : ''}><b>{x.n}</b><span><strong>{x.title}</strong></span><i>{t.best >= x.n ? <Icon n="check" s={16} /> : null}</i></li>)}</ol></Panel>
  </>
}
function Landing({ x }: { x: Gallery }) {
  const g = app.g, i = GALLERIES.indexOf(x), lo = i * 10 + 1, hi = lo + 9, best = g.s.trials.best, at = T.inTrials(g) || Math.min(FLOORS, best + 1), here = at >= lo && at <= hi, done = best >= hi, shut = best < lo - 1
  return <li><button type="button" class={`landing ${done ? 'done' : ''} ${here ? 'here' : ''} ${shut ? 'shut' : ''}`} onClick={() => open(() => <GallerySheet x={x} />)}>
    <span class="wall" style={{ backgroundImage: artUrl(`trials/${x.id}`) }} /><b class="no">{hi}</b>
    <span class="what"><strong>{x.name}</strong><small>{x.rule === 'none' ? 'No house rules' : HOUSE_RULES[x.rule].text}</small><span class="flight" aria-hidden="true">{Array.from({ length: 10 }, (_, n) => <i key={n} class={`${lo + n <= best ? 'got' : ''} ${lo + n === at ? 'now' : ''}`} />)}</span></span>
    <Face x={x} s={74} /></button></li>
}
function GallerySheet({ x }: { x: Gallery }) {
  const g = useGame(), i = GALLERIES.indexOf(x), lo = i * 10 + 1, hi = lo + 9, m = MONSTER[x.keeper], met = (g.s.kills[x.keeper] ?? 0) > 0, p = ITEMS[x.prize], r = HOUSE_RULES[x.rule], pay = T.purse(g, hi), paid = g.s.trials.week === g.s.daily.week && g.s.trials.done.includes(hi), top = T.trialFoe(g, hi), can = T.starts(g).includes(lo) && !T.inTrials(g) && g.validate({ kind: 'dungeon', id: 'trials' }).ok
  return <Sheet wide title={<>{x.name}<small>Floors {lo} to {hi}</small></>} foot={can ? <Btn kind="gold" onClick={() => { g.s.trials.from = lo; if (act(g.start({ kind: 'dungeon', id: 'trials' }), 'boss')) { close(); go('combat') } }}>Climb from floor {lo}</Btn> : undefined}>
    <div class="portrait tall" style={{ backgroundImage: artUrl(`trials/${x.id}`) }} /><p class="lore">{x.line}</p>
    <h3>The house rule</h3><div class="rowcard"><Art k={r.icon} s={44} /><span><b>{r.name}</b><small>{r.text}</small></span></div>
    <h3>At the top, floor {hi}</h3><div class="whoskeeping"><Face x={x} s={128} /><div><b>{met ? m.name : 'Nobody you have met'}</b><small>{m.boss!.title}. Level {top.level}, {fmt(top.hp)} health</small><p>{met ? m.boss!.lore : m.desc}</p>{met && <ul class="tips">{m.boss!.tips.map((t) => <li key={t}>{t}</li>)}</ul>}</div></div>
    {met && <><h3>What it does</h3><div class="list">{m.abilities!.map((a) => <div class="rowcard" key={a.id}><span><b>{a.name}</b><small>{a.text}. {a.every ? `Every ${a.every} attacks` : `Below ${a.below}% health`}{a.windup ? ', with a warning' : ''}</small></span></div>)}</div></>}
    <h3>The first time</h3><button type="button" class="rowcard goes" onClick={() => open(() => <ItemSheet id={x.prize} />)}><Art k={p.icon} s={48} cls={g.s.log[x.prize] ? '' : 'unseen'} /><span><b class={rar(p.rarity)}>{p.name}</b><small>{g.s.trials.best >= hi ? 'Yours' : 'Certain, the first time you get past the Keeper'}{x.title ? `. And a title: ${x.title}` : ''}</small></span></button>
    <h3>Every week</h3><p class="row"><Gold n={pay.gold} /><span class="gold"><Art k={`items/${pay.casket}`} s={26} />1</span><span class="gold"><Art k="items/brass_peg" s={24} />{Array.from({ length: 10 }, (_, n) => pegsFor(lo + n)).reduce((a, b) => a + b, 0)}</span>{paid && <span class="ok">The Keeper has paid up this week</span>}</p>
  </Sheet>
}

/** the whole world's week, and the one before it */
function Week() {
  const g = useGame(), me = g.s.scores, [last, setLast] = useState(false), [from, setFrom] = useState(1), [again, setAgain] = useState(0)
  const [d, setD] = useState<{ key: string; board?: O.Board; climb?: O.Climb; soon?: boolean; lost?: boolean } | null>(null)
  const board = last ? 'lastclimb' : 'climb', key = `${board} ${from} ${me?.name ?? ''} ${again}`, on = scoresOn()
  useEffect(() => {
    if (!on) return
    let here = true
    void (async () => {
      try { await O.post(g).catch(() => null); const [climb, b] = await Promise.all([O.readClimb(g), O.readBoard(g, board, from)]); if (here) setD({ key, board: b, climb }) }
      catch (e) { if (here) setD({ key, ...((e as Error).message === '404' ? { soon: true } : { lost: true }) }) }
    })()
    return () => { here = false }
  }, [key])
  const prizes = <Panel title="When the week is over"><p class="dim">Pegs, and a name to wear. Nothing that makes anybody stronger.</p><ol class="ranks">{PLACINGS.map((p) => <li key={p.text}><b><Art k="items/brass_peg" s={28} /></b><span><strong>{p.text}</strong><small>{p.pegs} pegs{p.title ? `, and the title “${p.title}”` : ''}</small></span></li>)}</ol></Panel>
  if (!on) return <><Empty icon="season/cup_1">The world ranking needs the Hi Scores, and this copy of the game does not have them. Your floors still count.</Empty>{prizes}</>
  const now = d?.key === key ? d : null, b = now?.board, c = now?.climb, mine = b?.me
  const due = c?.last && c.week === O.sheetWeek(g) && T.placingDue(g) ? c.last : null
  const take = () => { const r = T.takePlacing(g, due!.rank); if (r.ok) { play('rare'); saveNow(); toast({ tone: 'gold', big: true, icon: 'items/brass_peg', text: `${place(due!.rank)} last week`, sub: `${T.placing(due!.rank).pegs} pegs${T.placing(due!.rank).title ? ` and a title: ${T.placing(due!.rank).title}` : ''}` }); bump() } }
  return <>
    {!me && <Join onDone={() => setAgain((x) => x + 1)} />}
    {due && <div class="wind due"><Art k={`season/cup_${Math.min(3, due.rank)}`} s={56} /><span><small>Last week you came</small><b>{place(due.rank)} of {full(due.all)}</b><i>You got to floor {due.floor}.</i></span><Btn kind="gold" onClick={take}>Take {T.placing(due.rank).pegs} pegs</Btn></div>}
    <div class="row chips"><button type="button" class={last ? '' : 'on'} onClick={() => { setLast(false); setFrom(1) }}>This week</button><button type="button" class={last ? 'on' : ''} onClick={() => { setLast(true); setFrom(1) }}>Last week</button></div>
    <div class="boardhead"><Art k="nav/trials" s={44} /><span><h2>{last ? 'Last week’s climb' : 'The week’s climb'}</h2><small>{last ? 'How it finished.' : `The highest floor since Monday, by everybody in the world. If two of you get to the same floor, whoever got there first is ahead. ${dur(untilMonday())} to go.`}</small></span></div>
    {mine && <div class="mine"><b class="rk">{mine.rank ? place(mine.rank) : '-'}</b><span><strong>You{mine.rank ? <> of {full(b!.all)}</> : null}</strong><small>{mine.ahead ? `${mine.ahead.name} is on floor ${mine.ahead.score}` : mine.rank === 1 ? 'Nobody is above you' : 'Your name is being looked at, so it is not shown for now.'}</small></span><span class="mark"><small>Floor</small><b>{mine.score}</b></span></div>}
    {me && b && !mine && !last && <p class="dim centre">You are on this one as soon as you have cleared a floor this week.</p>}
    {now?.soon ? <Empty icon="nav/trials">The world ranking opens soon. Every floor you clear is kept until then, and counts.</Empty>
      : now?.lost ? <div class="empty"><Art k="season/cup_3" s={72} /><p>The scorekeeper is not answering. Your floors still count.</p><Btn onClick={() => setAgain((x) => x + 1)}>Try again</Btn></div>
      : !b ? <div class="searching" role="status"><Art k="season/cup_1" s={72} /><p>Asking the scorekeeper</p></div>
      : !b.rows.length ? <Empty icon="season/cup_1">{last ? 'Nobody climbed last week.' : 'Nobody has climbed this week. First place is empty.'}</Empty>
      : <Standing rows={b.rows} from={from} board={board} />}
    {b && b.all > 50 && <div class="row centre pager"><Btn off={from === 1} onClick={() => setFrom(Math.max(1, from - 50))}>Up 50</Btn><Btn off={from + 50 > b.all} onClick={() => setFrom(from + 50)}>Down 50</Btn></div>}
    {prizes}
  </>
}

function LostProperty() {
  const g = useGame(), l = g.s.look, n = g.count('brass_peg')
  return <Panel title="Lost Property" right={<span class="gold"><Art k="items/brass_peg" s={24} />{fmt(n)}</span>}>
    <p class="dim">One peg for every floor, the first time each week, and six for a Keeper. Another on top past floor 50. Everything here is for looking at: nothing makes anybody stronger.</p>
    <div class="stock">{LOST.map((c) => { const own = T.lostHave(g, c.id), worn = own && l[c.kind] === c.id; return <button type="button" class={`ware ${own ? 'shut' : ''}`} key={c.id} onClick={() => { if (own) { l[c.kind] = c.id as never; act({ ok: true }) } else act(T.claimLost(g, c.id), 'coins') }}>{c.kind === 'banner' ? <div class="thumb" style={{ backgroundImage: artUrl(c.icon) }} /> : <Art k={c.icon} s={54} />}<span>{c.name}</span><em>{c.text}</em><small>{worn ? 'Wearing it' : own ? 'Yours. Tap to wear' : <span class="gold"><Art k="items/brass_peg" s={18} />{c.price}</span>}</small></button> })}</div>
  </Panel>
}
