import { useState } from 'preact/hooks'
import { PART, PARTS, VOYAGE, VOYAGES, type PartId, type Voyage } from '../../data/harbour'
import { ITEMS } from '../../data/items'
import * as P from '../../engine/places'
import { dur, fmt, odds } from '../format'
import { Art, artUrl, Bar, Btn, Cell, Gold, Head, Icon, Link, Lock, Need, Panel, Sheet, Tabs } from '../kit'
import { act, app, bump, close, open, useGame } from '../store'

const when = (ms: number) => (ms < 60_000 ? 'just now' : `${dur(ms)} ago`)
type T = 'voyages' | 'ship' | 'log' | 'keeps'
export function Harbour() {
  const g = app.g, h = g.s.harbour, hull = h.ship.hull ?? 0, can = PARTS.filter((x) => P_ready(x.id)).length
  const [tab, setTab] = useState<T>(hull ? 'voyages' : 'ship')
  return (
    <>
      <Head region={h.out ? `voyages/${h.out.id}` : 'coast'} icon="skills/sailing" title="The Harbour" sub="One ship, ten places, and a logbook nobody else is allowed to read." />
      <Ship />
      <Tabs items={[['voyages', 'Voyages'], ['ship', 'Your ship', can || false], ['log', 'Logbook'], ['keeps', `Keepsakes ${Object.keys(h.curios).length}/${VOYAGES.length}`]]} value={tab} set={setTab} />
      {tab === 'voyages' && <div class="halls">{VOYAGES.map((v) => { const c = P.canSail(g, v.id), been = h.been[v.id] ?? 0; return <button type="button" key={v.id} class={`hall ${c.ok ? '' : 'shut'} ${h.out?.id === v.id ? 'on' : ''}`} onClick={() => open(() => <VoyageSheet v={v} />)}><div class="pic" style={{ backgroundImage: artUrl(`voyages/${v.id}`) }}><b>{v.name}</b><small>{dur(P.voyageMs(g, v.id))} there and back</small></div><span>{h.out?.id === v.id ? 'She is on her way there now' : !c.ok ? <><Icon n="lock" s={14} />{c.why}</> : <>{been ? `Visited ${fmt(been)} ${been === 1 ? 'time' : 'times'}` : 'Never visited'}{h.curios[v.id] ? <> · <Art k={`curios/${v.id}`} s={22} /> found</> : ''}</>}</span></button> })}</div>}
      {tab === 'ship' && <>{PARTS.map((x) => <PartRow id={x.id} key={x.id} />)}<p class="dim centre">Better parts are for good. Sailing goes up each time you fit one.</p></>}
      {tab === 'log' && <Panel title="The logbook" right={<small class="dim">{fmt(g.s.stats.voyages ?? 0)} voyages</small>}>{h.log.length ? <div class="logbook">{h.log.map((x, i) => <article key={`${x.at}${i}`}><div class="thumb" style={{ backgroundImage: artUrl(`voyages/${x.id}`) }} /><p><b>{VOYAGE[x.id].name}</b><small>{when(g.s.clock - x.at)}</small><br />{VOYAGE[x.id].log[x.line % VOYAGE[x.id].log.length]}{x.curio ? <em>Brought home {VOYAGE[x.id].curio.name}.</em> : null}</p></article>)}</div> : <p class="dim">The first page is blank, apart from a ring where somebody put down a mug.</p>}</Panel>}
      {tab === 'keeps' && <><p class="dim">Every place has one thing worth keeping. Each visit makes it likelier, and what you find works for you for good.</p><div class="keepsakes">{VOYAGES.map((v) => { const got = !!h.curios[v.id]; return <div key={v.id} class={got ? 'got' : ''}><Art k={`curios/${v.id}`} s={76} cls={got ? '' : 'unseen'} /><b>{got ? v.curio.name : 'Not found yet'}</b><small>{got ? v.curio.desc : v.name}</small>{got ? <em>{v.curio.text}</em> : <small>{h.been[v.id] ? `${Math.round(P.curioPct(g, v.id))}% likely next time` : 'Go and look'}</small>}</div> })}</div></>}
    </>
  )
}
function P_ready(id: PartId) {
  const g = app.g, t = PART[id].tiers[g.s.harbour.ship[id] ?? 0]
  return !!t && g.level('sailing') >= t.level && g.s.gold >= t.gold && t.cost.every(([i, n]) => g.has(i, n))
}
/** the ship herself: in the harbour, away, or back with something under a sheet */
function Ship() {
  const g = app.g, h = g.s.harbour, hull = h.ship.hull ?? 0, o = h.out, back = P.home(g)
  const left = o ? o.ms - (g.s.clock - o.at) : 0
  return (
    <section class={`berth ${o && !back ? 'away' : ''}`} style={{ backgroundImage: artUrl(o && !back ? `voyages/${o.id}` : 'regions/coast') }}>
      <Art k={`ships/ship_${hull}`} s={230} cls="boat" />
      <div>
        <button type="button" class="shipname" onClick={() => open(() => <Rename />)} aria-label={`${h.name}. Change her name`}><b>{h.name}</b><small>Change her name</small></button>
        <small>{hull ? PART.hull.tiers[hull - 1].name : 'At the moment, mostly a plan'}</small>
        {!hull ? <p>She needs a hull before she needs anything else. {g.level('sailing') < PART.hull.tiers[0].level ? <>Learn some <Link to="skill" arg="sailing">Sailing</Link> first: level {PART.hull.tiers[0].level} will do.</> : 'Everything she needs is listed below.'}</p>
          : !o ? <p>In harbour and bored. Pick somewhere to go.</p>
            : back ? <><p>Back from {VOYAGE[o.id].name}, and sitting low in the water.</p><Btn kind="gold" onClick={() => act(P.unload(g), 'open')}>Unload her</Btn></>
              : <><p>On her way to {VOYAGE[o.id].name} and back</p><Bar pct={(1 - left / o.ms) * 100} cls="gold tall" label="Voyage">{dur(left, true)}</Bar></>}
      </div>
    </section>
  )
}
function Rename() {
  const g = app.g, [n, setN] = useState(g.s.harbour.name), ok = n.trim().length > 0
  const save = () => { if (!ok) return; g.s.harbour.name = n.trim().slice(0, 24); act({ ok: true }, 'rustle'); close() }
  return <Sheet title="What is she called?" icon="skills/sailing" foot={<Btn kind="gold" off={!ok} onClick={save}>Paint it on</Btn>}><label class="field">Her name<input id="ship-name" maxLength={24} value={n} onInput={(e) => setN(e.currentTarget.value)} onKeyDown={(e) => { if (e.key === 'Enter') save() }} /></label><p class="dim">The first <i>Unsinkable</i> is a story for another evening.</p></Sheet>
}
function PartRow({ id }: { id: PartId }) {
  const g = app.g, x = PART[id], n = g.s.harbour.ship[id] ?? 0, t = x.tiers[n], low = t && g.level('sailing') < t.level
  return (
    <Panel cls="part" title={<><Art k={x.icon} s={34} /> {x.name}: {n ? x.tiers[n - 1].name : 'none yet'}</>} right={<span class="pips" aria-label={`${n} of ${x.tiers.length}`}>{x.tiers.map((_, i) => <i key={i} class={i < n ? 'on' : ''} />)}</span>}>
      <p class="dim">{x.desc}{n ? ` ${x.tiers[n - 1].text}.` : ''}</p>
      {t ? <div class="next"><div><b>Next: {t.name}</b><small>{t.text}</small></div><div class="needs big">{t.cost.map(([i, q]) => <Need key={i} id={i} have={g.count(i)} need={q} />)}</div>{low ? <Lock>Needs Sailing {t.level}</Lock> : <Btn kind="gold" off={!P_ready(id)} onClick={() => act(P.improve(g, id), 'craft')}>Fit it for <Gold n={t.gold} s={18} /></Btn>}</div> : <p class="ok"><Icon n="check" s={18} /> There is nothing left to improve.</p>}
    </Panel>
  )
}
function VoyageSheet({ v }: { v: Voyage }) {
  const g = useGame(), h = g.s.harbour, c = P.canSail(g, v.id), short = v.cost.some(([i, n]) => !g.has(i, n)), got = !!h.curios[v.id]
  return (
    <Sheet wide title={<>{v.name}<small>{dur(P.voyageMs(g, v.id))} there and back, Sailing {v.level}</small></>} foot={<Btn kind="gold" off={!c.ok || !!h.out || short} onClick={() => { if (act(P.setSail(g, v.id), 'splash')) close() }}>{h.out ? 'She is already at sea' : 'Set sail'}</Btn>}>
      <div class="portrait tall" style={{ backgroundImage: artUrl(`voyages/${v.id}`) }} /><p class="lore">{v.desc}</p>{!c.ok && <Lock>{c.why}</Lock>}
      <h3>To take with her</h3><div class="needs big">{v.cost.map(([i, n]) => <Need key={i} id={i} have={g.count(i)} need={n} />)}</div>
      <h3>She may bring home</h3><div class="cells">{v.drops.map((d) => <Cell key={d.item} id={d.item} dim={!g.s.log[d.item]} s={46} tag={d.rare ? odds(g.dropOdds(d, P.lamp(g))) : undefined} />)}</div><p class="dim">She looks for {P.voyageRolls(g, v.id)} things on each trip.</p>
      <h3>The keepsake</h3><div class="rowcard"><Art k={`curios/${v.id}`} s={54} cls={got ? '' : 'unseen'} /><span><b>{got ? v.curio.name : 'Something worth keeping'}</b><small>{got ? `${v.curio.desc} ${v.curio.text}.` : `${v.curio.text}, for good. ${Math.round(P.curioPct(g, v.id))}% likely on this trip${(h.been[v.id] ?? 0) ? ', and rising with every visit' : ''}.`}</small></span></div>
    </Sheet>
  )
}
export const harbourBadge = () => (P.home(app.g) ? 1 : 0)
void ITEMS, void bump
