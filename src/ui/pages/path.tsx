/** The hero path: choosing one, and then the long walk along it. */
import { useState } from 'preact/hooks'
import { GRAND_AT, PATH, PATHS, PATH_TOP, ROLES, type Boost, type Path as PathDef, type PathId, type Role } from '../../data/paths'
import { heroArt, OUTFIT, skinOf } from '../../data/outfits'
import { canWalk, movePower, moveWait, pathLevel, pathNow, pathProgress, walk } from '../../engine/paths'
import { useMove } from '../../engine/combat'
import type { Mods } from '../../engine/types'
import { play } from '../../audio/sound'
import { fmt } from '../format'
import { Art, Bar, Btn, Head, Icon, ModList, Panel, Sheet } from '../kit'
import { act, app, bump, close, go, open, saveNow, since, useGame } from '../store'
import { Portrait } from './character'

export const RoleTag = ({ role, s = 24 }: { role: Role; s?: number }) => <span class="role"><Art k={ROLES[role].icon} s={s} />{ROLES[role].name}</span>
const every = (sec: number) => (sec >= 60 ? `${Math.floor(sec / 60)} minute${sec >= 120 ? 's' : ''}${sec % 60 ? ` ${sec % 60} seconds` : ''}` : `${sec} seconds`)
const scaled = (m: Mods, k: number) => Object.fromEntries(Object.entries(m).map(([a, b]) => [a, b * k]))

export function HeroPath() {
  const g = app.g, p = pathNow(g)
  const want = PATH[app.arg as PathId]
  if (want && !app.sheet && asked !== app.arg) { asked = app.arg; queueMicrotask(() => open(() => <PathSheet p={want} />)) }
  if (!want) asked = ''
  return p ? <Mine p={p} /> : <>
    <Head region="regions/shattered" icon="paths/striker" title="Choose your path" sub="What sort of hero are you? Each path has its own moves in a fight, its own look, and its own part to play when you fight beside other people." />
    <p class="dim">Nothing here is for ever. Try one, and change your mind any time that you are not in a fight. What you learn on a path is kept for when you come back to it.</p>
    <Cards />
  </>
}
let asked = ''
function Cards({ but }: { but?: PathId }) {
  const g = app.g
  return <div class="pathcards">{PATHS.filter((p) => p.id !== but).map((p) => {
    const l = p.id in g.s.path.xp ? pathLevel(g, p.id) : 0
    return <button type="button" key={p.id} style={{ '--p': p.colour }} onClick={() => open(() => <PathSheet p={p} />)}><Art k={heroArt(skinOf(l >= GRAND_AT ? `${p.id}_fine` : p.id))} s="100%" /><b>{p.name}</b><RoleTag role={p.role} s={20} /><small>{p.line}</small>{l > 0 && <em>Level {l}</em>}</button>
  })}</div>
}
/** the moves of a path, with what each one does */
const Moves = ({ p, level, walking }: { p: PathDef; level: number; walking?: boolean }) => <div class="list pathmoves">{p.moves.map((m) => <div class={`rowcard still ${walking && level < m.level ? 'notyet' : ''}`} key={m.id}><Art k={m.icon} s={54} /><span><b>{m.name}</b><small>{m.text}</small><small class="dim">{level >= m.level || m.level === 1 ? `Every ${every(m.every)}` : <><Icon n="lock" s={13} /> Path level {m.level}. Every {every(m.every)}</>}</small></span></div>)}</div>
const Steps = ({ p, level }: { p: PathDef; level: number }) => <ul class="steps pathsteps">{[...p.steps.map((s) => ({ level: s.level, name: s.name, text: s.text })), { level: GRAND_AT, name: OUTFIT[`${p.id}_fine`].name, text: 'A finer outfit, and everybody will know why' }].sort((a, b) => a.level - b.level).map((s) => <li key={s.level} class={level >= s.level ? 'got' : ''}><b>{s.level}</b><span><strong>{s.name}</strong>{s.text}</span></li>)}</ul>

function PathSheet({ p }: { p: PathDef }) {
  const g = useGame(), on = g.s.path.id === p.id, l = p.id in g.s.path.xp ? pathLevel(g, p.id) : 0, c = canWalk(g)
  const choose = () => { if (act(walk(g, p.id), 'mastery')) { saveNow(); open(() => <Chosen p={p} />) } }
  return <Sheet wide title={<>{p.name}<small>{l > 0 ? `Path level ${l}` : ROLES[p.role].text}</small></>} icon={p.icon}
    foot={on ? <Btn onClick={close}>This is your path</Btn> : <Btn kind="gold huge" off={!c.ok} onClick={choose}>{c.ok ? `${g.s.path.id ? 'Become' : 'Be'} a ${p.name}` : 'Finish the fight first'}</Btn>}>
    <div class="pathtop" style={{ '--p': p.colour }}><Art k={heroArt(skinOf(p.id))} s={190} /><div><RoleTag role={p.role} s={30} /><p class="lore">{p.text}</p><ModList mods={scaled(p.each, l > 9 ? l : 10)} /><small class="dim">{l > 9 ? 'That, and a little more with every level' : 'With every ten levels'}</small></div></div>
    <h3>Three moves</h3><Moves p={p} level={l} />
    <h3>Along the way</h3><Steps p={p} level={l} />
    <p class="dim">Fighting is what teaches it: every blow you land counts. It works with any weapon.</p>
  </Sheet>
}
/** straight after choosing: the outfit that comes with it, and a choice about that as well */
function Chosen({ p }: { p: PathDef }) {
  const g = useGame(), skin = skinOf(p.id), worn = g.s.look.skin === skin
  return <Sheet title={<>You are a {p.name} now</>} icon={p.icon} foot={worn ? <Btn kind="gold" onClick={close}>Good</Btn> : <><Btn onClick={close}>Keep how I look</Btn><Btn kind="gold" onClick={() => { g.s.look.skin = skin; g.s.outfits[p.id] = 2; play('mastery'); saveNow(); bump(); close() }}>Wear it</Btn></>}>
    <div class="reveal" style={{ '--p': p.colour }}><Art k={heroArt(skin)} s={240} /></div>
    <p>{worn ? 'You look the part already.' : <>This came with it. <b>{OUTFIT[p.id].name}</b>: {OUTFIT[p.id].text}</>}</p>
    <p class="dim">Your first move is <b>{p.moves[0].name}</b>. It is used by itself when you fight, or you can turn that off under Tactics and choose the moment.</p>
  </Sheet>
}

function Mine({ p }: { p: PathDef }) {
  const g = app.g, x = pathProgress(g, p.id), [all, setAll] = useState(false)
  const next = [...p.moves.filter((m) => m.level > x.level).map((m) => [m.level, m.name] as const), ...p.steps.filter((s) => s.level > x.level).map((s) => [s.level, s.name] as const), ...(x.level < GRAND_AT ? [[GRAND_AT, `the outfit ${OUTFIT[`${p.id}_fine`].name}`] as const] : [])].sort((a, b) => a[0] - b[0])[0]
  return <>
    <Head region="regions/shattered" icon={p.icon} title={p.name} sub={p.line} right={<Portrait s={92} />} />
    <Panel cls="mypath"><div class="pathbar" style={{ '--p': p.colour }}><Art k={p.icon} s={72} /><span><b>Path level {x.level}{x.level >= PATH_TOP ? '. There is no more path' : ''}</b><Bar pct={x.pct} cls="gold tall">{x.level >= PATH_TOP ? 'All of it' : `${fmt(x.into)} / ${fmt(x.need)}`}</Bar><small>{next ? `Level ${next[0]} brings ${next[1]}` : `You may call yourself ${p.title}`}</small></span><RoleTag role={p.role} s={30} /></div></Panel>
    <div class="two"><div>
      <Panel title="Your moves" right={<small class="dim">{Math.round((movePower(g) - 1) * 100)}% stronger</small>}><Moves p={p} level={x.level} walking />
        <label class="check"><input type="checkbox" id="own-moves" checked={g.s.auto.moves} onChange={(e) => { g.s.auto.moves = e.currentTarget.checked; bump() }} />Use them by themselves when I fight</label>
        <Btn onClick={() => go('combat')}>Find somebody to try them on</Btn></Panel>
    </div><div>
      <Panel title="What it gives you">{x.level > 9 ? <ModList mods={scaled(p.each, x.level)} /> : <><ModList mods={scaled(p.each, 10)} /><p class="dim">By level 10, a little with each level.</p></>}<Steps p={p} level={x.level} /></Panel>
      <Panel title="How you look"><div class="row"><Btn onClick={() => go('character', 'outfits')}>Outfits</Btn></div></Panel>
    </div></div>
    <Panel title="Other paths" right={<Btn kind="sm" onClick={() => setAll(!all)}>{all ? 'Put them away' : 'Have a look'}</Btn>}>{all ? <Cards but={p.id} /> : <p class="dim">You can change whenever you are not fighting, and you will still be level {x.level} when you come back.</p>}</Panel>
  </>
}

// ---------------------------------------------------------------- in the fight
const BOOST: Record<Boost, [string, string]> = { guard: ['Holding', '#6fa0e0'], focus: ['Steady', '#8fc46a'], nimble: ['Not there', '#b9c2e4'], haste: ['Quick', '#f0d060'], warmth: ['Warm', '#f0a860'], full: ['Well fed', '#f0c070'] }
/** what your moves are doing for you just now, beside anything else that is the matter with you */
export function Boosts() {
  const f = app.g.s.fight
  return f && <>{Object.entries(f.boost ?? {}).map(([k, b]) => <span key={k} style={{ '--c': BOOST[k as Boost][1] }}>{BOOST[k as Boost][0]} {Math.ceil(b!.left / 1000)}s</span>)}{!!f.barrier && <span key="barrier" style={{ '--c': '#7fd8ff' }}>Not today: {fmt(f.barrier)}</span>}</>
}
/** the moves you know, and how soon each is ready */
export function MoveRow() {
  const g = app.g, p = pathNow(g), l = pathLevel(g)
  if (!p) return null
  return <div class="controls movesrow" style={{ '--p': p.colour }}>{p.moves.map((m) => {
    const w = moveWait(g, m), shut = l < m.level, n = Math.ceil(w / 1000)
    return <button type="button" key={m.id} class={`ctl move ${shut ? 'shut' : w > 0 ? '' : 'ready'}`} title={m.text} aria-label={shut ? `${m.name}, at path level ${m.level}` : m.name} onClick={() => act(useMove(g, m.id), 'special')}>
      {!shut && w > 0 && <Bar f={() => Math.max(0, moveWait(app.g, m) - since()) / (m.every * 1000)} cls="cool" label={`${m.name} is getting ready`} />}
      <Art k={m.icon} s={40} /><small>{shut ? `Level ${m.level}` : w > 0 ? `${n}s` : m.name}</small></button>
  })}</div>
}
