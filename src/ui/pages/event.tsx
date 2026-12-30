import { BOON, EVENTS, weekNo } from '../../data/clans'
import { Asking, Chests, Stale, useShared } from '../clanbits'
import { dur, full } from '../format'
import { Art, artUrl, Bar, Btn, Icon, Panel } from '../kit'
import { app, go, open } from '../store'
import { chestsOf, eventNow, serverTime, sync, weekLeft } from '../together'
import { Portrait } from './character'
import { Join, Rival } from './scores'

/** one giant goal for everybody who plays, new every Monday */
export function WorldEvent() {
  const g = app.g, me = g.s.scores, st = useShared(), e = eventNow(), x = st?.event, q = x ? Math.min(4, Math.floor((x.done / x.goal) * 4)) : 0, safe = !!x && x.mine >= x.need
  const next = EVENTS[(((weekNo(serverTime()) + 1) % EVENTS.length) + EVENTS.length) % EVENTS.length]
  return <>
    <section class="quarry worldq" style={{ backgroundImage: artUrl(`regions/${e.region}`) }}><div class="named"><small>World event · {dur(weekLeft())} left</small><h1>{e.name}</h1><p>{e.line}</p></div><Art k={e.icon} s={200} /></section>
    {!me ? <Join why="Everybody who plays works on this together. Choose a name on the Hi Scores, and what you do counts too." onDone={() => void sync(true)} /> : !x ? <Asking /> : <>
      <Stale />
      <Chests list={chestsOf('event')} />
      <Panel title={x.done >= x.goal ? 'It is done' : 'So far'} right={<small class="dim">{full(x.helpers)} {x.helpers === 1 ? 'person has' : 'people have'} helped</small>}>
        <div class="worldbar"><Bar pct={(x.done / x.goal) * 100} cls="gold tall" label={e.name}>{full(x.done)} of {full(x.goal)}</Bar>{[1, 2, 3, 4].map((i) => <i key={i} style={{ left: `${i * 25}%` }} class={q >= i ? 'on' : ''}><Art k={`items/casket_${i}`} s={34} /></i>)}</div>
        <p class="dim centre">{e.does} At every quarter there is a chest for each person who has done their share.</p>
        <p class={`centre ${safe ? 'ok' : ''}`}>{safe ? <><Icon n="check" s={15} /> You have done your share: {full(x.mine)}. Every chest this week is yours as it comes.</> : <>You have done <b>{full(x.mine)}</b> of the <b>{full(x.need)}</b> that make up your share.</>}</p>
        <div class="row centre">{e.skills.length ? e.skills.map((k) => <Btn key={k} onClick={() => go('skill', k)}><Art k={`skills/${k}`} s={28} />{k[0].toUpperCase() + k.slice(1)}</Btn>) : <Btn kind="gold" onClick={() => go(...e.go)}>Go and help</Btn>}</div>
      </Panel>
    </>}
    {x && <div class="two">
      <Panel title="What has happened"><ol class="tale">{e.parts.map((p, i) => <li key={i} class={q > i ? 'got' : ''}><b>{i + 1}</b><span>{q > i ? p : i === q ? 'Not yet. Keep going.' : ''}</span></li>)}</ol></Panel>
      <Panel title="Most help this week">{x.top.length ? <ol class="board">{x.top.map((r, i) => <li key={r.name}><button type="button" class={r.you ? 'you' : ''} onClick={() => open(() => <Rival name={r.name} />)}><b class={`rk r${i + 1}`}>{i + 1}</b><Portrait s={38} of={r} /><span><strong>{r.name}</strong></span><span class="mark"><b>{full(r.n)}</b></span></button></li>)}</ol> : <p class="dim">Nobody yet. You could be the first name here.</p>}</Panel>
    </div>}
    <Panel title="When it is finished"><p>Everybody who plays learns {BOON}% faster, in everything, until the end of the week after.{g.s.boon > g.s.clock ? <> <b class="gold2">That is on right now, for another {dur(g.s.boon - g.s.clock)}.</b></> : null}</p><p class="dim">Next Monday: {next.name}.</p></Panel>
  </>
}
