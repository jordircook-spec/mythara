import { ITEMS } from '../../data/items'
import { CRATE_DAYS, KINGDOM, KINGDOMS, type Kingdom } from '../../data/road'
import { SKILL } from '../../data/skills'
import { NPC, REGION } from '../../data/world'
import * as R from '../../engine/road'
import { fmt, full } from '../format'
import { Art, artUrl, Bar, Btn, Cell, Gold, Head, Icon, Link, Lock, Panel } from '../kit'
import { ItemSheet } from '../item'
import { act, app, go, open } from '../store'

/** a kingdom starts grey and cold, and warms with every work */
export const light = (n: number, of = 9) => { const x = n / of; return `grayscale(${(1 - x) * 0.92}) brightness(${0.42 + x * 0.58}) contrast(${0.92 + x * 0.08}) saturate(${0.7 + x * 0.35})` }
export const kingdomsBadge = () => { const g = app.g; return KINGDOMS.filter((k) => R.work(g, k.id) && R.canRaise(g, k.id).ok).length + (R.crateDays(g) ? 1 : 0) }

export function Kingdoms() {
  const id = app.arg
  return KINGDOM[id] ? <One k={KINGDOM[id]} /> : <All />
}
function All() {
  const g = app.g, n = R.worksTotal(g), w = R.kingdomsWhole(g), d = R.crateDays(g), c = d ? R.crateOf(g) : null
  return (
    <>
      <Head region="kingdoms/winnow" icon="items/meridian_shard" title="The Nine Kingdoms" sub={w === 9 ? 'All nine stand. People have started complaining about the traffic.' : 'They were forgotten. That is not the same as gone.'}><div class="xprow"><Bar pct={(n / R.WORKS_TOTAL) * 100} cls="gold tall">{n} of {R.WORKS_TOTAL} works raised{w ? `, ${w} ${w === 1 ? 'kingdom' : 'kingdoms'} whole` : ''}</Bar></div></Head>
      {c && <Panel title="On the doorstep" cls="crates" right={<small class="dim">{d === 1 ? 'Today’s crates' : `${d} days of crates`}</small>}><div class="cells">{c.items.map(([i, q]) => <Cell key={i} id={i} n={q} s={46} />)}</div><div class="row"><Btn kind="gold" onClick={() => act(R.openCrates(g), 'open')}>Take it in, with <Gold n={c.gold} s={18} /></Btn></div></Panel>}
      <div class="halls realm">{KINGDOMS.map((k) => { const x = R.worksDone(g, k.id), ok = R.canStart(g, k), done = R.whole(g, k.id), can = ok.ok && !done && R.canRaise(g, k.id).ok; return <button type="button" key={k.id} class={`hall ${ok.ok ? '' : 'shut'} ${can ? 'on' : ''} ${done ? 'whole' : ''}`} style={{ '--c': k.colour }} onClick={() => go('kingdoms', k.id)}><div class="pic"><div class="view" style={{ backgroundImage: artUrl(`kingdoms/${k.id}`), filter: light(x) }} /><b>{k.name}</b><small>{done ? k.whole.title : REGION[k.region].name}</small></div><span>{ok.ok ? done ? <><Icon n="check" s={16} />Whole again</> : <><Bar pct={(x / k.works.length) * 100} cls="mini gold" /><u>{x} of {k.works.length}{can ? ' · ready to raise' : ''}</u></> : <><Icon n="lock" s={14} />{ok.why}</>}</span></button> })}</div>
      <p class="dim centre">There is no hurry. Some of this will take months, and that is what it is for. Everything you hand over is remembered, and every kingdom that stands again sends a crate each day. Crates wait up to {CRATE_DAYS} days.</p>
    </>
  )
}
function One({ k }: { k: Kingdom }) {
  const g = app.g, n = R.worksDone(g, k.id), w = R.work(g, k.id), ok = R.canStart(g, k), can = R.canRaise(g, k.id), npc = NPC[k.steward]
  const i = KINGDOMS.indexOf(k), before = KINGDOMS[i - 1], after = KINGDOMS[i + 1]
  return (
    <div class="kingdom" style={{ '--c': k.colour }}>
      <header class="head tallhead"><div class="scene" style={{ backgroundImage: artUrl(`kingdoms/${k.id}`), filter: light(n) }} /><div class="over"><div class="names"><h1>{k.name}</h1><p>{k.was}</p></div></div><div class="xprow"><Bar pct={(n / k.works.length) * 100} cls="gold tall">{n} of {k.works.length} works raised</Bar></div></header>
      <div class="row between"><Link to="kingdoms" cls="btn sm">All nine</Link><span class="row">{before && <Link to="kingdoms" arg={before.id} cls="btn sm">{before.name}</Link>}{after && <Link to="kingdoms" arg={after.id} cls="btn sm">{after.name}</Link>}</span></div>
      <div class="keeper steward"><Art k={npc.art} s={130} /><p class="say">{w ? k.before : k.after}<small>{npc.name}</small></p></div>
      {!ok.ok && <Lock>{ok.why}</Lock>}
      {w && ok.ok && <Panel cls="workpanel" title={`Next: ${w.name}`} right={<small class="dim">Work {n + 1} of {k.works.length}</small>}>
        <p class="lore">{w.line}</p>{w.text && <p class="passive">{w.text}, for good</p>}
        <div class="list goods">{w.cost.map(([item, q]) => { const got = R.given(g, k.id, item), have = g.count(item), lock = g.s.locked[item], full_ = got >= q; return <div class={`rowcard ${full_ ? 'spent' : ''}`} key={item}><button type="button" class="plain" onClick={() => open(() => <ItemSheet id={item} />)}><Art k={ITEMS[item].icon} s={42} /><span><b>{ITEMS[item].name}</b><Bar pct={(got / q) * 100} cls="mini gold" /><small>{full(got)} of {full(q)}{full_ ? '' : ` · you have ${fmt(have)}${lock ? ', kept back' : ''}`}</small></span></button>{full_ ? <span class="ok"><Icon n="check" /></span> : <Btn kind="sm" off={!have} onClick={() => act(R.giveTo(g, k.id, item), 'coins')}>Give</Btn>}</div> })}</div>
        <div class="row"><Btn off={!R.canGive(g, k.id)} onClick={() => act(R.giveTo(g, k.id), 'coins')}>Give all I have</Btn><Btn kind="gold" off={!can.ok} onClick={() => act(R.raise(g, k.id), 'quest')}>Raise it for <Gold n={w.gold} s={18} /></Btn></div>
        <p class={can.ok ? 'ok' : 'dim'}>{can.ok ? 'Everything is here. They are waiting for you to say the word.' : `${can.why}. It also takes ${SKILL[w.skill].name} ${w.level}, and you are ${g.level(w.skill)}.`}</p>
        <p class="dim">Things you have locked in the bank are kept back, unless you press Give beside them.</p>
      </Panel>}
      <Panel title="What stands">{n ? <ol class="ranks">{k.works.slice(0, n).map((x, j) => <li key={x.name} class="got"><b>{j + 1}</b><span><strong>{x.name}</strong><small>{x.line}</small>{x.text && <em>{x.text}</em>}</span><i><Icon n="check" s={16} /></i></li>)}</ol> : <p class="dim">Not much. A wall, if you are generous about the word.</p>}</Panel>
      {n < k.works.length - 1 && <Panel title="Still to come"><ol class="ranks">{k.works.slice(n + 1).map((x, j) => <li key={x.name}><b>{n + 2 + j}</b><span><strong>{x.name}</strong><small>{SKILL[x.skill].name} {x.level}{x.text ? ` · ${x.text}` : ''}</small></span></li>)}</ol></Panel>}
      <Panel title="When it is whole"><p class="passive">{k.whole.text}</p><p>The title <b class="gold2">{k.whole.title}</b>, and every day, on your doorstep:</p><div class="cells"><span class="purse"><Gold n={k.sends.gold} s={26} /></span>{k.sends.items.map(([item, q]) => <Cell key={item} id={item} n={q} s={46} />)}</div></Panel>
    </div>
  )
}
