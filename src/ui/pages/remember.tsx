/** The other half of the Journal: the people you have met, what you decided, and the letters it brought. */
import { useState } from 'preact/hooks'
import { CHOICES, MARK, type Mark } from '../../data/choices'
import { POST } from '../../data/post'
import { QUEST, QUESTS } from '../../data/quests'
import { NPC, REGION, REGIONS, SHOPS } from '../../data/world'
import { decided, greeting, met, readPost, recalls, unread } from '../../engine/choices'
import { Art, artUrl, Btn, Cell, Gold, Icon, Sheet } from '../kit'
import { act, app, go, open, useGame } from '../store'
import { QuestSheet } from './quests'

/** how many times you have said hello to each of them since the game was opened, so that they do not repeat themselves */
const hellos: Record<string, number> = {}
export const hello = (npc: string) => greeting(app.g.s, npc, hellos[npc] ?? 0)
export const waved = (npc: string) => { hellos[npc] = (hellos[npc] ?? 0) + 1 }

// ---------------------------------------------------------------- people
export function People() {
  const g = app.g, known = met(g), left = Object.keys(NPC).length - known.length
  const people = known.map((id) => ({ id, n: recalls(g.s, id).length })).sort((a, b) => b.n - a.n || NPC[a.id].name.localeCompare(NPC[b.id].name))
  return <>
    <p class="dim">Everybody you have met. Some of them have something to say about what you did.</p>
    <div class="people">{people.map(({ id, n }) => <button type="button" class={`person ${n ? 'knows' : ''}`} key={id} onClick={() => { waved(id); open(() => <Person id={id} />) }}><i style={{ backgroundImage: artUrl(`regions/${NPC[id].region}`) }}><Art k={NPC[id].art} s={108} /></i><b>{NPC[id].name}</b><small>{n ? `Remembers ${n} thing${n === 1 ? '' : 's'}` : NPC[id].role}</small></button>)}</div>
    {left > 0 && <p class="dim centre">{left} more {left === 1 ? 'person' : 'people'} to meet.</p>}
  </>
}
export function Person({ id }: { id: string }) {
  const g = useGame(), p = NPC[id], mine = recalls(g.s, id), [, again] = useState(0)
  const quests = QUESTS.filter((q) => q.giver === id && ['open', 'active'].includes(g.questState(q.id))), helped = QUESTS.filter((q) => q.giver === id && q.id in g.s.questsDone).length
  const shops = SHOPS.filter((s) => s.keeper === id && REGIONS.some((r) => r.shops.includes(s.id) && g.s.regions[r.id]))
  return <Sheet wide title={<>{p.name}<small>{p.role} · {REGION[p.region].name}</small></>}>
    <button type="button" class="talkscene" aria-label={`Talk to ${p.name}`} style={{ backgroundImage: artUrl(`regions/${p.region}`) }} onClick={() => { waved(id); again((n) => n + 1); act({ ok: true }, 'rustle') }}><Art k={p.art} s={210} /><span><b>{p.name}</b><small>Tap to talk</small></span></button>
    <p class="say" key={hellos[id]}>{hello(id)}</p>
    {mine.length > 0 && <><h3>{p.name} remembers</h3><div class="list">{mine.map(({ mark }) => <button type="button" class="rowcard" key={mark.pick.flag} onClick={() => open(() => <Choice m={mark} />)}><Icon n="star" s={18} /><span><b>{mark.choice.title}</b><small>{mark.pick.did}</small></span><Icon n="right" /></button>)}</div></>}
    {quests.length > 0 && <><h3>{quests.some((q) => g.questState(q.id) === 'open') ? 'Could do with some help' : 'Under way'}</h3><div class="list">{quests.map((q) => <button type="button" class="rowcard" key={q.id} onClick={() => open(() => <QuestSheet q={q} />)}><Art k="items/scroll" s={36} /><span><b>{q.name}</b><small>{g.questState(q.id) === 'active' ? 'Under way' : q.blurb}</small></span><Icon n="right" /></button>)}</div></>}
    {shops.length > 0 && <div class="row">{shops.map((s) => <Btn key={s.id} onClick={() => go('shops', s.id)}>{s.name}</Btn>)}</div>}
    {helped > 0 && <p class="dim">You have finished {helped} quest{helped === 1 ? '' : 's'} for {p.name}.</p>}
  </Sheet>
}

// ---------------------------------------------------------------- what you chose
export function Choices() {
  const g = app.g, mine = decided(g.s).slice().reverse()
  return <>
    <p class="dim">What you decided, and what came of it. Nothing here was the wrong answer, and nothing can be taken back.</p>
    {mine.length ? <div class="chosen">{mine.map((m) => <button type="button" class="chose" key={m.pick.flag} onClick={() => open(() => <Choice m={m} />)}><Art k={NPC[m.choice.who].art} s={72} /><span><small>{m.choice.title}</small><b>{m.pick.did}</b><em>{m.pick.came}</em></span></button>)}</div>
      : <p class="dim centre">Nothing decided yet. Sooner or later a quest will ask you what you think.</p>}
    {mine.length > 0 && mine.length < CHOICES.length && <p class="dim centre">{mine.length} of {CHOICES.length} decisions made.</p>}
  </>
}
export function Choice({ m }: { m: Mark }) {
  const says = m.pick.says
  return <Sheet title={<>{m.choice.title}<small>{QUEST[m.choice.quest].name}</small></>} icon="items/scroll">
    <p class="big">{m.pick.did}.</p><p class="lore">{m.pick.came}</p>
    <p class="passive">{m.pick.text}, for good</p>
    {says.map(([who, text]) => <div class="recall" key={who}><Art k={NPC[who].art} s={64} /><p class="say">{text}<small>{NPC[who].name}</small></p></div>)}
  </Sheet>
}
/** what was decided along the way of one quest */
export const DecidedIn = ({ quest }: { quest: string }) => { const mine = decided(app.g.s).filter((m) => m.choice.quest === quest); return mine.length ? <><h3>What you chose</h3><div class="list">{mine.map((m) => <button type="button" class="rowcard" key={m.pick.flag} onClick={() => open(() => <Choice m={m} />)}><Art k={NPC[m.choice.who].art} s={44} /><span><b>{m.pick.did}</b><small>{m.pick.text}, for good</small></span><Icon n="right" /></button>)}</div></> : null }

// ---------------------------------------------------------------- the post
export const postBadge = () => unread(app.g.s).length
export function Post() {
  const g = app.g, p = g.s.post, got = Object.keys(p.got).sort((a, b) => Number(!!p.read[a]) - Number(!!p.read[b]) || p.got[b] - p.got[a])
  return <>
    <p class="dim">Some of the people you helped write to you afterwards. There is usually something folded into it.</p>
    {got.length ? <div class="letters post">{got.map((id) => { const l = POST[id], isNew = !p.read[id]; return <button type="button" key={id} class={`envelope ${isNew ? 'unread' : ''}`} onClick={() => open(() => <Letter id={id} />)}><u><Art k={NPC[l.from].art} s={56} /></u><b>{l.title}</b><small>{isNew ? `Not opened. From ${NPC[l.from].name}` : NPC[l.from].name}</small></button> })}</div>
      : <p class="dim centre">{decided(g.s).length ? 'Nothing yet. Letters take a little while to arrive.' : 'Nothing yet. Letters come from people whose lives you changed, a little while afterwards.'}</p>}
  </>
}
/** opening a letter is what gives you what was in it */
export function Letter({ id }: { id: string }) {
  const g = useGame(), l = POST[id], done = !!g.s.post.read[id]
  const gift = <div class="rewards">{l.gold ? <span><Gold n={l.gold} s={26} /></span> : null}{l.items?.map(([i, n]) => <Cell key={i} id={i} n={n} s={44} />)}</div>
  return <Sheet title={<>{l.title}<small>From {NPC[l.from].name}, {REGION[NPC[l.from].region].name}</small></>} icon="items/scroll" foot={done ? undefined : <Btn kind="gold" onClick={() => act(readPost(g, id), 'coins')}>Take what was in it</Btn>}>
    <div class="paper">{l.body.map((p, i) => <p key={i}>{p}</p>)}<p class="sig">{l.sign}</p></div>
    <h3>{done ? 'You took out' : 'There is something folded into it'}</h3>{gift}
    <button type="button" class="rowcard" onClick={() => { const m = l.when.split(' ').map((x) => MARK[x]).find(Boolean); if (m) open(() => <Choice m={m} />) }}><Art k={NPC[l.from].art} s={44} /><span><b>Why it came</b><small>{l.when.split(' ').map((x) => MARK[x]?.pick.did).find(Boolean)}</small></span><Icon n="right" /></button>
  </Sheet>
}
