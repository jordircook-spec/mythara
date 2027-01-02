/** The skill tree: four branches, twelve callings, a specialisation for every skill, and builds to swap between. */
import { useState } from 'preact/hooks'
import { ACTIVITIES } from '../../data/activities'
import { BUILDS_MAX, CALL_AT, CALLING, CALLINGS, READY, TREES, type Calling } from '../../data/calls'
import { ITEMS } from '../../data/items'
import { TALENT, TALENTS } from '../../data/meta'
import { SKILL, SKILL_IDS } from '../../data/skills'
import { SPEC_AT, SPEC_STYLE, specsOf, type Spec } from '../../data/specs'
import { callSlots, dropBuild, findOf, follow, follows, isBuild, pickSpec, readyPoints, saveBuild, specOf, specPower, specPrice, specReady, specsDue, swapCall, useBuild, useReady } from '../../engine/build'
import { pageOpen } from '../../engine/guide'
import type { SkillId, Talent } from '../../engine/types'
import { TOP_LEVEL } from '../../engine/xp'
import { dur, fmt } from '../format'
import { Art, Btn, Cell, Gold, Head, Icon, Lock, ModList, Panel, Sheet, Tabs } from '../kit'
import { act, app, close, go, open, useGame } from '../store'
import { ItemSheet } from '../item'

type Branch = Talent['path']
const BRANCHES = Object.keys(TREES) as Branch[]
const size = (p: Branch) => TALENTS.filter((t) => t.path === p).reduce((a, t) => a + t.max, 0)
const spent = (talents: Record<string, number>, p: Branch) => TALENTS.reduce((a, t) => a + (t.path === p ? talents[t.id] ?? 0 : 0), 0)
const points = (n: number) => `${n} point${n === 1 ? '' : 's'}`
type Tab = 'tree' | 'callings' | 'specs' | 'saved'

export function Builds() {
  const g = app.g, skill = app.arg in SKILL ? (app.arg as SkillId) : null
  const [tab, setTab] = useState<Tab>(skill ? 'specs' : (['callings', 'specs', 'saved'] as string[]).includes(app.arg) ? (app.arg as Tab) : 'tree')
  if (skill && !app.sheet && asked !== skill) { asked = skill; queueMicrotask(() => open(() => <SpecSheet k={skill} />)) }
  if (!skill) asked = ''
  const due = specsDue(g).length, free = Math.max(0, callSlots(g) - g.s.calls.length), spare = g.talentSpare()
  return <>
    <Head region="regions/verdant" icon="nav/builds" title="Skill Tree" sub="Nobody can do everything at once. This is where you decide what sort of hero you are, and it costs nothing to think again." />
    <Tabs items={[['tree', 'The tree', spare > 0 ? spare : false], ['callings', 'Callings', free > 0 ? free : false], ['specs', 'Specialise', due > 0 ? due : false], ['saved', 'Builds']]} value={tab} set={setTab} />
    {tab === 'tree' ? <Tree /> : tab === 'callings' ? <Callings /> : tab === 'specs' ? <Specs /> : <Saved />}
  </>
}
let asked = ''

// ---------------------------------------------------------------- the tree
let at: Branch = 'warlord'
function Tree() {
  const g = app.g, spare = g.talentSpare(), [on, setOn] = useState(at), full = TALENTS.every((t) => (g.s.talents[t.id] ?? 0) >= t.max)
  const pick = (p: Branch) => { at = p; setOn(p) }
  return <>
    <div class="treetop"><b class={spare ? 'some' : ''}>{spare}</b><span><strong>{spare === 1 ? 'point to spend' : 'points to spend'}</strong><small>{full ? 'There is nothing left to learn here' : `The next comes at total level ${(Math.floor(g.total() / 25) + 1) * 25}, or from a Talent Star`}</small></span>{g.talentSpent() > 0 && <Btn kind="sm" onClick={() => open(() => <StartOver />)}>Start over</Btn>}</div>
    <div class="branchpick">{BRANCHES.map((p) => <button type="button" key={p} class={p === on ? 'on' : ''} style={{ '--p': TREES[p].colour }} onClick={() => pick(p)}><b>{TREES[p].name.replace('The ', '')}</b><small>{spent(g.s.talents, p)} of {size(p)}</small></button>)}</div>
    <div class="branches">{BRANCHES.map((p) => <section key={p} class={`branch ${p === on ? 'on' : ''}`} style={{ '--p': TREES[p].colour }}><h3>{TREES[p].name}<small>{spent(g.s.talents, p)} of {size(p)}</small></h3><p>{TREES[p].of}</p><Limb p={p} /></section>)}</div>
  </>
}
const across = (t: Talent) => 50 + t.at[1] * 31
function Limb({ p }: { p: Branch }) {
  const g = app.g, all = TALENTS.filter((t) => t.path === p)
  return <div class="limb">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{all.filter((t) => t.needs).map((t) => { const from = TALENT[t.needs!]; return <line key={t.id} class={g.s.talents[t.id] ? 'got' : g.s.talents[from.id] ? 'can' : ''} x1={across(from)} y1={from.at[0] * 20 - 12} x2={across(t)} y2={t.at[0] * 20 - 12} /> })}</svg>
    {all.map((t) => {
      const n = g.s.talents[t.id] ?? 0, shut = !!t.needs && (g.s.talents[t.needs] ?? 0) < (t.keystone ? TALENT[t.needs].max : 1)
      return <button type="button" key={t.id} class={`node ${n ? 'got' : ''} ${n >= t.max ? 'full' : ''} ${shut && !n ? 'shut' : ''} ${t.keystone ? 'key' : ''}`} style={{ left: `${across(t)}%`, top: `${t.at[0] * 20 - 20}%` }} onClick={() => open(() => <TalentSheet t={t} />)}><Art k={t.icon} s={t.keystone ? 66 : 56} /><small>{t.name}</small><b>{n}/{t.max}</b></button>
    })}
  </div>
}
function TalentSheet({ t }: { t: Talent }) {
  const g = useGame(), n = g.s.talents[t.id] ?? 0, need = t.needs ? TALENT[t.needs] : undefined, want = t.keystone && need ? need.max : 1, shut = !!need && (g.s.talents[need.id] ?? 0) < want
  return <Sheet title={<>{t.name}<small>{n} of {t.max} learned</small></>} icon={t.icon} foot={<Btn kind="gold" off={n >= t.max} onClick={() => act(g.learn(t.id), 'mastery')}>{n >= t.max ? 'Fully learned' : 'Learn'}</Btn>}>
    <p>{t.text}{t.max > 1 ? ', for each point' : ''}.</p>{n > 0 && t.max > 1 && <><h3>So far</h3><ModList mods={t.mods} scale={n} /></>}{shut && <Lock>{want > 1 ? `Learn all of ${need!.name} first` : `Learn ${need!.name} first`}</Lock>}<p class="dim">You have {points(g.talentSpare())} to spend.</p></Sheet>
}
function StartOver() {
  const g = useGame()
  return <Sheet title="Start over" icon="nav/builds" foot={<><Btn onClick={close}>Leave it</Btn><Btn kind="gold" onClick={() => { if (act(g.resetTalents(), 'rune')) close() }}>Take them back</Btn></>}><p>You get all {g.talentSpent()} of your points back, to spend again any way you like. It costs nothing.</p>{g.s.calls.length > 0 && <p>You will stop following your {g.s.calls.length === 1 ? 'calling' : 'callings'} until there are enough points on the tree again.</p>}<p class="dim">If you might want this one back, keep it first, under Builds.</p></Sheet>
}

// ---------------------------------------------------------------- callings
function Callings() {
  const g = app.g, slots = callSlots(g), n = g.talentSpent()
  return <>
    <p class="dim">A calling changes how you play. There are twelve, and you can follow three at the very most, so choose the ones that suit each other.</p>
    <div class="callslots">{CALL_AT.map((need, i) => { const c = CALLING[g.s.calls[i]]; return c ? <button type="button" key={i} style={{ '--p': TREES[c.path].colour }} class="on" onClick={() => open(() => <CallSheet c={c} />)}><Art k={c.icon} s={72} /><b>{c.name}</b></button> : <div key={i} class={i < slots ? 'free' : 'shut'}><span>{i < slots ? '' : <Icon n="lock" s={20} />}</span><b>{i < slots ? 'Room for one' : `At ${need} points`}</b>{i >= slots && <small>{need - n} to go</small>}</div> })}</div>
    {BRANCHES.map((p) => <Panel key={p} title={TREES[p].name}><div class="callcards">{CALLINGS.filter((c) => c.path === p).map((c) => <button type="button" key={c.id} class={follows(g, c.id) ? 'on' : ''} style={{ '--p': TREES[p].colour }} onClick={() => open(() => <CallSheet c={c} />)}><Art k={c.icon} s={68} /><span><b>{c.name}</b><small>{c.text}</small></span></button>)}</div></Panel>)}
  </>
}
function CallSheet({ c }: { c: Calling }) {
  const g = useGame(), on = follows(g, c.id), slots = callSlots(g), full = !on && slots > 0 && g.s.calls.length >= slots
  return <Sheet title={<>{c.name}<small>{on ? 'You follow this one' : `A calling for ${TREES[c.path].name}`}</small></>} icon={c.icon}
    foot={full ? undefined : <Btn kind={on ? '' : 'gold'} off={!slots} onClick={() => act(follow(g, c.id), on ? 'click' : 'mastery')}>{on ? 'Stop following it' : 'Follow this calling'}</Btn>}>
    <p class="lore">{c.line}</p><p>{c.text}</p>{Object.keys(c.mods).length > 0 && <ModList mods={c.mods} />}
    {!slots && <Lock>Put {CALL_AT[0]} points on the tree first. You have {g.talentSpent()} there</Lock>}
    {full && <><h3>Follow it instead of</h3><div class="list">{g.s.calls.map((id) => <button type="button" class="rowcard" key={id} onClick={() => act(swapCall(g, id, c.id), 'mastery')}><Art k={CALLING[id].icon} s={48} /><span><b>{CALLING[id].name}</b><small>{CALLING[id].text}</small></span><i>Swap</i></button>)}</div>{slots < CALL_AT.length && <p class="dim">There is room for another at {CALL_AT[slots]} points on the tree.</p>}</>}
  </Sheet>
}

// ---------------------------------------------------------------- specialisations
/** the level of the best thing you could be doing in a skill */
const best = (k: SkillId) => { const l = app.g.level(k); return ACTIVITIES.reduce((a, x) => (x.skill === k && x.level <= l ? Math.max(a, x.level) : a), 1) }
function What({ x }: { x: Spec }) {
  const g = app.g, p = specReady(g, x.skill) ? specPower(g, x.skill) : 1, f = findOf(g, x, best(x.skill)), style = SPEC_STYLE[x.skill]
  return <>{f && <p class="finds"><Art k={ITEMS[f.item].icon} s={34} /><span>Turns up {f.n > 1 ? `${f.n} × ` : ''}<b>{ITEMS[f.item].name}</b> about every {dur(f.every)} while you work</span></p>}{Object.keys(x.mods).length > 0 && <ModList mods={x.mods} scale={p} />}{style && <small class="dim">While you fight with {style === 'melee' ? 'a blade' : style === 'ranged' ? 'a bow' : 'magic'}</small>}{!x.always && !f && Object.keys(x.mods).some((m) => !m.endsWith(`.${x.skill}`)) && <small class="dim">While you work at it</small>}</>
}
export function SpecSheet({ k }: { k: SkillId }) {
  const g = useGame(), now = specOf(g, k), ok = specReady(g, k), cost = specPrice(g, k), lv = g.ever(k, TOP_LEVEL), [sure, setSure] = useState(''), name = SKILL[k].name
  const choose = (x: Spec) => { if (now && sure !== x.id) { setSure(x.id); return } if (act(pickSpec(g, x.id), 'level')) setSure('') }
  return <Sheet wide title={<>{name}<small>{now ? now.name : ok ? 'Choose what to specialise in' : `You choose at level ${SPEC_AT}. You are level ${g.ever(k)}`}</small></>} icon={`skills/${k}`}>
    <div class="speccards">{specsOf(k).map((x) => <div key={x.id} class={x === now ? 'on' : ''}><Art k={x.icon} s={84} /><b>{x.name}</b><p class="lore">{x.line}</p><What x={x} />
      {x.find && x.find.of.length > 1 && <div class="findrow">{x.find.of.map(([at, id]) => <Cell key={id} id={id} s={40} tag={String(at)} dim={at > best(k)} onClick={(i) => open(() => <ItemSheet id={i} />)} />)}</div>}
      {x === now ? <Btn kind="sm" off>This is you</Btn> : ok ? <Btn kind={now ? 'sm' : 'gold'} onClick={() => choose(x)}>{!now ? 'Choose this' : sure === x.id ? <>Yes, for <Gold n={cost} s={16} /></> : 'Change to this'}</Btn> : null}</div>)}</div>
    <p class="dim">{now ? `It grows with the skill: ${Math.round((specPower(g, k) - 1) * 100)}% stronger than when you chose it${lv < TOP_LEVEL ? ', and there is more to come' : ''}. Changing your mind costs ${fmt(cost)} gold.` : 'The first choice is free, and it grows stronger with every level you gain from there.'}{specsOf(k).some((x) => x.find && x.find.of.length > 1) && ' The small numbers are the level of the work that turns each thing up.'}</p>
  </Sheet>
}
/** the line about it on a skill's own page */
export function SpecLine({ k }: { k: SkillId }) {
  const g = app.g, x = specOf(g, k), ok = specReady(g, k), three = specsOf(k)
  if (!pageOpen(g, 'builds') && !ok) return null
  return <button type="button" class={`specline ${x ? 'got' : ok ? 'due' : ''}`} onClick={() => open(() => <SpecSheet k={k} />)}>{x ? <Art k={x.icon} s={54} /> : <span class="trio">{three.map((t) => <Art key={t.id} k={t.icon} s={42} />)}</span>}<span><small>{x ? 'Specialised in' : ok ? 'Choose your specialisation' : `At level ${SPEC_AT}, choose one`}</small><b>{x ? x.name : three.map((t) => t.name).join(', ')}</b></span>{!x && ok && <i>Choose</i>}</button>
}
function Specs() {
  const g = app.g, due = specsDue(g), got = SKILL_IDS.filter((k) => g.s.specs[k]), later = SKILL_IDS.filter((k) => !g.s.specs[k] && !specReady(g, k)).sort((a, b) => g.ever(b) - g.ever(a))
  const row = (k: SkillId) => { const x = specOf(g, k); return <button type="button" class={`rowcard ${x ? '' : 'due'}`} key={k} onClick={() => open(() => <SpecSheet k={k} />)}><Art k={x ? x.icon : `skills/${k}`} s={54} /><span><b>{x ? x.name : SKILL[k].name}</b><small>{x ? SKILL[k].name : specsOf(k).map((t) => t.name).join(', ')}</small></span><i>{x ? '' : 'Choose'}</i></button> }
  return <>
    <p class="dim">At level {SPEC_AT} every skill asks what sort of miner, cook or archer you want to be. There are three answers, and you can have one.</p>
    {due.length > 0 && <Panel title="Ready to choose" right={<small class="dim">{due.length}</small>}><div class="specrows">{due.map(row)}</div></Panel>}
    {got.length > 0 && <Panel title="What you are" right={<small class="dim">{got.length} of {SKILL_IDS.length}</small>}><div class="specrows">{got.map(row)}</div></Panel>}
    {later.length > 0 && <Panel title={`At level ${SPEC_AT}`}><div class="soonspecs">{later.map((k) => <button type="button" key={k} onClick={() => open(() => <SpecSheet k={k} />)}><Art k={`skills/${k}`} s={46} /><b>{SKILL[k].name}</b><small>{g.ever(k)} of {SPEC_AT}</small></button>)}</div></Panel>}
  </>
}

// ---------------------------------------------------------------- builds
const Shape = ({ talents, calls }: { talents: Record<string, number>; calls: string[] }) => <span class="shape">{BRANCHES.map((p) => <i key={p} title={`${TREES[p].name}: ${spent(talents, p)}`} style={{ '--p': TREES[p].colour, '--n': `${(spent(talents, p) / size(p)) * 100}%` }} />)}{calls.map((id) => <Art key={id} k={CALLING[id].icon} s={38} alt={CALLING[id].name} />)}</span>
function Saved() {
  const g = app.g, [name, setName] = useState(''), all = g.s.builds, full = all.length >= BUILDS_MAX, known = all.some((b) => isBuild(g, b))
  return <>
    <Panel title="Your builds" right={<small class="dim">{all.length} of {BUILDS_MAX}</small>}>
      {all.length ? <div class="list">{all.map((b, i) => <button type="button" class={`rowcard ${isBuild(g, b) ? 'on' : ''}`} key={i} onClick={() => open(() => <BuildSheet at={i} />)}><span><b>{b.name}</b><Shape {...b} /></span><i>{isBuild(g, b) ? 'In use' : 'Open'}</i></button>)}</div> : <p>Keep the tree and the callings that you have now, and you can come back to them in one press. One for bosses, perhaps, and one for going to bed.</p>}
      {!full && !known && g.talentSpent() > 0 && <div class="row keepbuild"><input id="build-name" type="text" maxLength={24} placeholder="Give it a name" aria-label="Name for this build" value={name} onInput={(e) => setName(e.currentTarget.value)} /><Btn kind="gold" onClick={() => { if (act(saveBuild(g, name || `Build ${all.length + 1}`), 'mastery')) setName('') }}>Keep this build</Btn></div>}
      {!g.talentSpent() && <p class="dim">There is nothing on your tree yet. Put some points on it first, or try one of these.</p>}
    </Panel>
    <Panel title="Ready-made"><p class="dim">If you would rather be told. Your points go where they do most good, and you can change anything afterwards.</p><div class="list">{READY.map((r) => <button type="button" class="rowcard" key={r.id} onClick={() => open(() => <ReadySheet id={r.id} />)}><Art k={CALLING[r.calls[0]].icon} s={58} /><span><b>{r.name}</b><small>{r.text}</small></span></button>)}</div></Panel>
  </>
}
const Calls = ({ ids, slots }: { ids: string[]; slots: number }) => <div class="list">{ids.map((id, i) => <div class={`rowcard still ${i < slots ? '' : 'notyet'}`} key={id}><Art k={CALLING[id].icon} s={50} /><span><b>{CALLING[id].name}</b><small>{i < slots ? CALLING[id].text : `When there are ${CALL_AT[i]} points on the tree`}</small></span></div>)}</div>
const Spread = ({ talents }: { talents: Record<string, number> }) => <ul class="spread">{BRANCHES.map((p) => <li key={p} style={{ '--p': TREES[p].colour, '--n': `${(spent(talents, p) / size(p)) * 100}%` }}><b>{TREES[p].name.replace('The ', '')}</b><span /><i>{spent(talents, p)}</i></li>)}</ul>
function BuildSheet({ at: i }: { at: number }) {
  const g = useGame(), b = g.s.builds[i], [bin, setBin] = useState(false)
  if (!b) { queueMicrotask(close); return null }
  const on = isBuild(g, b)
  return <Sheet title={b.name} icon="nav/builds" foot={<><Btn kind={bin ? 'red' : ''} onClick={() => { if (!bin) { setBin(true); return } dropBuild(g, i); act({ ok: true }); close() }}>{bin ? 'Yes, forget it' : 'Forget it'}</Btn>{on ? <Btn kind="gold" off>In use</Btn> : <Btn kind="gold" onClick={() => { if (act(useBuild(g, i), 'mastery')) close() }}>Use this build</Btn>}</>}>
    <Spread talents={b.talents} />{b.calls.length > 0 && <><h3>Callings</h3><Calls ids={b.calls} slots={3} /></>}
    {!on && g.talentSpent() > 0 && <Btn onClick={() => { if (act(saveBuild(g, b.name, i), 'rune')) close() }}>Write over it with what I have now</Btn>}<p class="dim">Changing builds costs nothing. You can do it whenever you are not in a fight.</p></Sheet>
}
function ReadySheet({ id }: { id: string }) {
  const g = useGame(), r = READY.find((x) => x.id === id)!, n = g.talentPoints(), t = readyPoints(n, r.paths), put = Object.values(t).reduce((a, x) => a + x, 0), lost = g.talentSpent() > 0 && !g.s.builds.some((b) => isBuild(g, b)) && !isBuild(g, { name: '', talents: t, calls: r.calls.slice(0, CALL_AT.filter((x) => put >= x).length) })
  const slots = CALL_AT.filter((x) => put >= x).length, on = isBuild(g, { name: '', talents: t, calls: r.calls.slice(0, slots) })
  return <Sheet title={r.name} icon={CALLING[r.calls[0]].icon} foot={<Btn kind="gold" off={on || !n} onClick={() => { if (act(useReady(g, id), 'mastery')) close() }}>{on ? 'In use' : 'Use this build'}</Btn>}>
    <p class="lore">{r.text}</p><Spread talents={t} /><h3>Callings</h3><Calls ids={r.calls} slots={slots} />
    {lost && <div class="keepfirst"><p>The build you have now is not kept anywhere.</p>{g.s.builds.length < BUILDS_MAX ? <Btn kind="sm" onClick={() => act(saveBuild(g, `Build ${g.s.builds.length + 1}`), 'rune')}>Keep it first</Btn> : <Btn kind="sm" onClick={() => { close(); go('builds', 'saved') }}>Make room for it</Btn>}</div>}</Sheet>
}
