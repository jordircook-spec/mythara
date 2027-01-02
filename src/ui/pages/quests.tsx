import { useState } from 'preact/hooks'
import { ACTIVITIES, ACTIVITY } from '../../data/activities'
import { ITEMS } from '../../data/items'
import { ACHIEVEMENTS, PET } from '../../data/meta'
import { pageOpen } from '../../engine/guide'
import { FAMILIES, MONSTER } from '../../data/monsters'
import { QUEST, QUESTS } from '../../data/quests'
import { SOURCES } from '../../data/registry'
import { SKILL } from '../../data/skills'
import { DUNGEON, NPC, REGION } from '../../data/world'
import type { Objective, Quest } from '../../engine/types'
import { MARK } from '../../data/choices'
import { endOf, heard, holds, outroOf } from '../../engine/choices'
import { fmt } from '../format'
import { ItemSheet } from '../item'
import { Art, artUrl, Bar, Btn, Cell, Gold, Head, Icon, Lock, Panel, Sheet, Tabs, Vignette } from '../kit'
import { act, app, bump, close, go, open, useGame } from '../store'
import { Choices, DecidedIn, hello, People, Post, postBadge } from './remember'

export function stepText(o: Objective): string {
  switch (o.do) {
    case 'talk': return `Speak with ${NPC[o.npc].name}`
    case 'choice': return `Decide what to tell ${NPC[o.npc].name}`
    case 'puzzle': return 'Solve the riddle'
    case 'bring': return o.text ?? `Bring ${o.n} ${ITEMS[o.item].name}`
    case 'act': return o.text
    case 'kill': return o.text ?? (o.n === 1 ? `Defeat ${MONSTER[o.monster!].name}` : `Defeat ${o.n} × ${o.monster ? MONSTER[o.monster].name : FAMILIES[o.family!]}`)
    case 'level': return `Reach ${SKILL[o.skill].name} ${o.level}`
    case 'survey': return `Survey ${REGION[o.region].name} to ${o.pct}%`
    case 'dungeon': return o.n === 1 ? `Clear ${DUNGEON[o.dungeon].name}` : `Clear ${DUNGEON[o.dungeon].name} ${o.n} times`
    case 'wear': case 'stat': return o.text
  }
}
/** the level a step quietly asks for, when the hero has not got it yet: the way in, or the easiest way to make or find what is wanted */
export function stepNeeds(o: Objective): string {
  const g = app.g
  if (o.do === 'act' && o.activity) { const a = ACTIVITY[o.activity], n = g.level(a.skill); return a.level > n ? `Needs ${SKILL[a.skill].name} level ${a.level}. You are level ${n}.` : '' }
  if (o.do === 'bring' && g.count(o.item) < o.n) {
    const ways = ACTIVITIES.filter((a) => a.outputs?.some(([i]) => i === o.item))
    if (!ways.length || ways.some((a) => a.level <= g.level(a.skill)) || SOURCES[o.item]?.some((x) => ['shops', 'monster', 'dungeons'].includes(x.go?.[0] ?? ''))) return ''
    const a = ways.sort((x, y) => x.level - g.level(x.skill) - (y.level - g.level(y.skill)))[0]
    return `${ITEMS[o.item].name} can be had with ${SKILL[a.skill].name} level ${a.level}. You are level ${g.level(a.skill)}.`
  }
  return ''
}
/** takes you to where the current step happens */
export function goStep(o: Objective) {
  if (o.do === 'act') { if (o.activity) go('skill', ACTIVITY[o.activity].skill); else go('skill', o.skill) }
  else if (o.do === 'kill') go('combat', o.monster ?? '')
  else if (o.do === 'level') go('skill', o.skill)
  else if (o.do === 'survey') go('skill', 'cartography')
  else if (o.do === 'dungeon') go('dungeons')
  else if (o.do === 'bring') open(() => <ItemSheet id={o.item} />)
  else if (o.do === 'stat') { const [p, a] = o.page.split(':'); go(p, a) }
}
type F = 'active' | 'open' | 'locked' | 'done'
const LINE: Record<Quest['line'], string> = { main: 'The Meridian', well: 'The Wishing Well', side: 'Side stories', skill: 'Lessons', faction: 'Factions', hidden: 'Hidden', boss: 'Great hunts' }
const SHOWN = 12
const AREAS = [['quests', 'Quests', 'items/scroll'], ['people', 'People', 'people/elder_maren'], ['choices', 'Choices', 'items/wishpenny'], ['post', 'Post', 'items/unposted_wish']] as const
export function Quests() {
  const at = AREAS.find(([k]) => k === app.arg)?.[0] ?? 'quests', n = postBadge()
  return (
    <>
      <Head region="hearthmere" icon="items/scroll" title="Journal" sub={`${Object.keys(app.g.s.questsDone).length} of ${QUESTS.length} quests finished. ${Object.keys(app.g.s.questsDone).some((x) => x.startsWith('main')) ? '' : 'It starts with a shard and a barley field.'}`}><div class="xprow"><Bar pct={(Object.keys(app.g.s.questsDone).length / QUESTS.length) * 100} cls="gold" label="Quests finished" /></div></Head>
      <div class="areas" role="tablist">{AREAS.map(([k, name, icon]) => <button type="button" role="tab" key={k} aria-selected={k === at} class={k === at ? 'on' : ''} onClick={() => go('quests', k === 'quests' ? '' : k)}><Art k={icon} s={28} />{name}{k === 'post' && n > 0 && <b class="dot">{n}</b>}</button>)}</div>
      {at === 'people' ? <People /> : at === 'choices' ? <Choices /> : at === 'post' ? <Post /> : <List />}
    </>
  )
}
function List() {
  const g = app.g
  const by = (s: F) => QUESTS.filter((q) => g.questState(q.id) === s && !(q.line === 'hidden' && s === 'locked'))
  const all = { active: by('active'), open: by('open'), locked: by('locked'), done: by('done') }
  const [f, setF] = useState<F>(all.active.length ? 'active' : all.open.length ? 'open' : 'locked')
  const [find, setFind] = useState(''), [line, setLine] = useState<Quest['line'] | 'all'>('all'), [more, setMore] = useState<string[]>([])
  if (app.arg && QUEST[app.arg] && jumped !== app.arg) { jumped = app.arg; const q = QUEST[app.arg]; queueMicrotask(() => open(() => <QuestSheet q={q} />)) }
  const word = find.trim().toLowerCase(), list = all[f].filter((q) => (line === 'all' || q.line === line) && (!word || `${q.name} ${q.blurb} ${q.kind} ${NPC[q.giver].name} ${REGION[q.region].name} ${(q.req?.skills ? Object.keys(q.req.skills) : []).join(' ')}`.toLowerCase().includes(word)))
  const lines = (Object.keys(LINE) as Quest['line'][]).filter((l) => all[f].some((q) => q.line === l))
  return (
    <>
      <Tabs items={[['active', 'Under way', all.active.length || false], ['open', 'Available', all.open.length || false], ['locked', `Not yet ${all.locked.length}`], ['done', `Finished ${all.done.length}`]]} value={f} set={(x) => { setF(x); setMore([]) }} />
      {all[f].length > 8 && <div class="tools"><label class="search"><Icon n="search" s={18} /><input id="quest-find" type="search" placeholder="Find a quest, a person or a place" value={find} onInput={(e) => setFind(e.currentTarget.value)} aria-label="Find a quest" /></label></div>}
      {lines.length > 1 && <div class="row chips scroll">{(['all', ...lines] as const).map((l) => <button type="button" key={l} class={line === l ? 'on' : ''} onClick={() => setLine(l)}>{l === 'all' ? 'All' : LINE[l]} <small>{l === 'all' ? all[f].length : all[f].filter((q) => q.line === l).length}</small></button>)}</div>}
      {lines.map((l) => { const x = list.filter((q) => q.line === l), cut = !word && line === 'all' && !more.includes(l) && x.length > SHOWN; return x.length ? <div key={l}><h2 class="rule">{LINE[l]}</h2><div class="quests">{(cut ? x.slice(0, SHOWN) : x).map((q) => <Row q={q} key={q.id} />)}</div>{cut && <div class="row centre"><Btn onClick={() => setMore([...more, l])}>Show all {x.length}</Btn></div>}</div> : null })}
      {!list.length && <p class="dim centre">{word ? 'No quest here answers to that.' : f === 'active' ? 'Nothing under way. There is usually somebody who needs something.' : f === 'done' ? 'Finished quests are kept here, with their stories.' : 'Nothing here right now. New levels bring new quests.'}</p>}
      {f === 'active' && pageOpen(g, 'achievements') && <><h2 class="rule">Achievements</h2><button type="button" class="rowcard goes" onClick={() => go('achievements')}><Art k="nav/achievements" s={64} /><span><b>{Object.keys(g.s.achieved).length} of {ACHIEVEMENTS.length}</b><Bar pct={(Object.keys(g.s.achieved).length / ACHIEVEMENTS.length) * 100} cls="gold" label="Achievements" /></span></button></>}
    </>
  )
}
let jumped = ''
function Row({ q }: { q: Quest }) {
  const g = app.g, st = g.questState(q.id), o = g.objective(q.id), ready = st === 'active' && g.questReady(q.id)
  const p = st === 'active' ? g.questProgress(q.id) : null
  return <button type="button" class={`quest goes ${st} ${ready ? 'ready' : ''}`} onClick={() => open(() => <QuestSheet q={q} />)}>
    <Vignette region={q.region} k={NPC[q.giver].art} w={84} h={72} s={66} /><span><b>{q.name}</b><small>{st === 'active' && o ? stepNeeds(o) ? `${stepText(o)}. ${stepNeeds(o)}` : stepText(o) : st === 'locked' ? `Needs ${g.lacks(q.req).join(', ')}` : q.blurb}</small>{p && p[1] > 1 && <Bar pct={(p[0] / p[1]) * 100} cls="mini gold" />}</span>
    <i>{q.kind}{ready && <em>Ready</em>}{g.s.tracked === q.id && !ready && <em class="t">Followed</em>}</i></button>
}
export function Rewards({ q }: { q: Quest }) {
  const r = q.reward
  return <div class="rewards">{r.gold ? <span><Gold n={r.gold} s={26} /></span> : null}{r.xp?.map(([k, n]) => <span key={k}><Art k={`skills/${k}`} s={30} />{fmt(n)} {SKILL[k].name} XP</span>)}{r.items?.map(([i, n]) => <Cell key={i} id={i} n={n} s={44} />)}{r.modText && <span class="mod"><Icon n="star" s={16} />{r.modText}, for good</span>}{r.title && <span class="mod">Title: {r.title}</span>}{r.pet && <span class="mod"><Art k={PET[r.pet].icon} s={30} />{PET[r.pet].name}</span>}</div>
}
export function QuestSheet({ q }: { q: Quest }) {
  const g = useGame(), st = g.questState(q.id), qs = g.s.quests[q.id], o = g.objective(q.id)
  const npc = NPC[q.giver]
  const [line, setLine] = useState(0)
  const [said, setSaid] = useState<{ step: number; text: string } | null>(null)
  const [picked, setPicked] = useState<number[]>([])
  const [hint, setHint] = useState(false), [wrong, setWrong] = useState(0), [told, setTold] = useState(false)
  const mark = o?.do === 'choice' && o.options.some((x) => x.flag && MARK[x.flag])
  const next = () => { setLine(0); setPicked([]); setHint(false); setWrong(0); setTold(false) }
  const end = st === 'done' ? endOf(g.s, q) : undefined, lines = o && (o.do === 'talk' || o.do === 'choice') ? heard(g.s, o.lines) : []
  const who = o && 'npc' in o && o.npc ? NPC[o.npc] : npc
  const done = q.steps.slice(0, qs?.step ?? (st === 'done' ? q.steps.length : 0)).filter((x) => x.do !== 'talk' && holds(g.s, x.when))
  return (
    <Sheet wide title={<>{q.name}<small>{q.kind} · {LINE[q.line]} · about {q.minutes} minutes</small></>} foot={
      st === 'open' ? <Btn kind="gold" onClick={() => { act(g.startQuest(q.id), 'quest') }}>Begin</Btn>
        : st === 'active' && g.s.tracked !== q.id ? <Btn onClick={() => { g.s.tracked = q.id; bump() }}>Follow this quest</Btn> : undefined}>
      <div class="talkscene" style={{ backgroundImage: artUrl(`regions/${q.region}`) }}><Art k={who.art} s={210} /><span><b>{who.name}</b><small>{who.role}</small></span></div>
      {st === 'locked' && <><p class="lore">{q.blurb}</p><Lock>Needs {g.lacks(q.req).join(', ')}</Lock></>}
      {st === 'open' && <><p class="lore">{q.blurb}</p><p class="say">{hello(q.giver)}</p></>}
      {st === 'done' && <>{said && <p class="say">{said.text}</p>}{end ? <div class="endcard"><small>How it ended for you</small><b>{end.name}</b><p>{end.outro}</p></div> : <p class="lore">{outroOf(g.s, q)}</p>}<DecidedIn quest={q.id} /></>}
      {st === 'active' && o && <>
        {said && said.step === qs!.step && <p class="say">{said.text}</p>}
        {o.do === 'talk' && <><p class="say" key={line}>{lines[line]}</p><Btn kind="gold" onClick={() => { if (line < lines.length - 1) { setLine(line + 1); act({ ok: true }) } else { next(); act(g.completeStep(q.id), 'rustle') } }}>{line < lines.length - 1 ? 'Go on' : 'Continue'}</Btn></>}
        {o.do === 'choice' && <><p class="say">{lines.join(' ')}</p><div class="list">{o.options.map((x, i) => { const can = g.mayPick(x); return !holds(g.s, x.when) ? null : <button type="button" class={`choice ${can.ok ? '' : 'locked-choice'}`} key={x.text} disabled={!can.ok} onClick={() => { if (x.right === false) { setSaid({ step: qs!.step, text: x.reply }); play_(); return } const at = qs!.step + 1; next(); act(g.completeStep(q.id, i), 'rune'); setSaid({ step: at, text: x.reply }) }}>{x.text}{!can.ok ? <small>{can.why}</small> : x.gold || x.takes ? <small>{[x.gold ? `${fmt(x.gold)} gold` : '', ...(x.takes ?? []).map(([t, n]) => `${n} ${ITEMS[t].name}`)].filter(Boolean).join(', ')}</small> : null}</button> })}</div>{mark && <p class="remembers"><Icon n="star" s={16} />People will remember what you choose.</p>}</>}
        {o.do === 'puzzle' && <><p class="say">{o.text}</p><div class="answer">{Array.from({ length: o.answer.length }, (_, i) => <span key={i}>{picked[i] !== undefined ? o.options[picked[i]] : ''}</span>)}</div><div class="row chips">{o.options.map((x, i) => <button type="button" key={x} class={picked.includes(i) ? 'on' : ''} onClick={() => { const p = picked.length >= o.answer.length ? [i] : [...picked, i]; setPicked(p); if (p.length === o.answer.length) { const at = qs!.step + 1; if (act(g.completeStep(q.id, 0, p), 'quest')) { next(); setSaid({ step: at, text: 'Something gives way.' }) } else { setWrong(wrong + 1); setTimeout(() => setPicked([]), 500) } } }}>{x}</button>)}</div>{new Set(o.answer).size < o.answer.length && <p class="dim">One of them is used more than once.</p>}{hint ? <p class="dim">{o.hint}</p> : <Btn kind="sm" onClick={() => setHint(true)}>Give me a hint</Btn>}{told ? <p class="ok" id="told">{o.answer.map((i) => o.options[i]).join(', ')}</p> : wrong >= 3 && <Btn kind="sm" onClick={() => setTold(true)}>Just tell me</Btn>}</>}
        {!['talk', 'choice', 'puzzle'].includes(o.do) && (() => { const [a, b] = g.questProgress(q.id); return <div class="task"><b>{stepText(o)}</b><Bar pct={(a / b) * 100} cls="gold tall">{fmt(a)} / {fmt(b)}</Bar>{stepNeeds(o) && <Lock>{stepNeeds(o)}</Lock>}<div class="row">{o.do === 'bring' ? <Btn kind="gold" off={a < b} onClick={() => { next(); act(g.completeStep(q.id), 'coins') }}>Hand over</Btn> : null}{!g.questReady(q.id) && <Btn onClick={() => goStep(o)}>Show me where</Btn>}</div></div> })()}
      </>}
      {done.length > 0 && <ul class="steps">{done.map((x, i) => <li class="got" key={i}><Icon n="check" s={16} />{stepText(x)}</li>)}</ul>}
      <h3>{st === 'done' ? 'You were given' : 'Reward'}</h3><Rewards q={q} />
      {end && (end.gold || end.items) ? <div class="rewards">{end.gold ? <span><Gold n={end.gold} s={26} /></span> : null}{end.items?.map(([i, n]) => <Cell key={i} id={i} n={n} s={44} />)}</div> : st !== 'done' && q.ends?.some((e) => e.gold || e.items) ? <p class="dim">And something that depends on what you choose.</p> : null}
    </Sheet>
  )
}
const play_ = () => act({ ok: true }, 'miss')
void close, void Panel
