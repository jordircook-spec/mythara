import { useEffect, useState } from 'preact/hooks'
import { SKILL_IDS } from '../../data/skills'
import * as O from '../../engine/online'
import type { SkillId } from '../../engine/types'
import { levelFor, TOP_LEVEL } from '../../engine/xp'
import { Asking, Chests, Stale, useShared } from '../clanbits'
import { dur, fmt, full } from '../format'
import { Art, Bar, Btn, Empty, Head, Panel, Sheet, skillName } from '../kit'
import { app, close, go, open, saveNow, toast, useGame } from '../store'
import { ask, chestsOf, serverTime, sync, T } from '../together'
import { Portrait } from './character'
import { Join, Rival } from './scores'

const lv = (xp: number) => levelFor(xp, TOP_LEVEL)

export function Races() {
  const g = app.g, me = g.s.scores, st = useShared()
  const head = <Head region="verdant" icon="items/horn_whistle" title="Friend Races" sub="One skill, one day, and whoever learns the most." />
  if (!me) return <>{head}<Join why="Races go by the name you have on the Hi Scores, so choose that first. It takes a moment." onDone={() => void sync(true)} /><How /></>
  if (!st) return <>{head}<Asking /></>
  const now = serverTime(), asked = st.races.filter((r) => r.asked && !r.ends && !r.declined), out = st.races.filter((r) => !r.asked && !r.ends), on = st.races.filter((r) => r.ends && !r.over), over = st.races.filter((r) => r.over)
  const say = async (r: O.Race, yes: boolean) => { const x = await ask(O.answerRace(g, r.id, yes), yes ? 'quest' : 'tap'); if (x) saveNow() }
  return <>
    {head}
    <Stale />
    <Chests list={chestsOf('race')} />
    {asked.length > 0 && <Panel title="They want to race you">{asked.map((r) => <div class="rowcard on ask" key={r.id}><Portrait s={50} of={{ name: r.with, look: r.look }} /><span><b>{r.with}</b><small><Art k={`skills/${r.skill}`} s={18} /> {skillName(r.skill)}, for a day</small></span><span class="row"><Btn kind="gold" onClick={() => void say(r, true)}>Race</Btn><Btn onClick={() => void say(r, false)}>Not today</Btn></span></div>)}</Panel>}
    {on.length > 0 && <Panel title="Running now">{on.map((r) => <Lane key={r.id} r={r} now={now} />)}</Panel>}
    <Panel title="Race somebody" right={<Btn kind="gold" onClick={() => open(() => <AskRace />)}>Choose</Btn>}>
      {out.length ? <div class="list">{out.map((r) => <div class="rowcard" key={r.id}><Art k={`skills/${r.skill}`} s={42} /><span><b>{r.with}</b><small>{r.declined ? 'They said not today. Ask again tomorrow' : `${skillName(r.skill)}: waiting for them to say yes`}</small></span>{!r.declined && <Btn kind="sm" onClick={() => void say(r, false)}>Take it back</Btn>}</div>)}</div> : <p class="dim">Pick a friend and a skill. When they say yes, you both have 24 hours, and it counts everything that you learn, even while you are away.</p>}
    </Panel>
    {over.length > 0 && <Panel title="Finished"><div class="list">{over.map((r) => { const w = r.mine > r.theirs, t = r.mine === r.theirs; return <button type="button" class={`rowcard ${w ? 'on' : ''}`} key={r.id} onClick={() => open(() => <Rival name={r.with} />)}><Art k={w ? 'season/cup_1' : t ? 'season/cup_2' : 'season/cup_3'} s={42} /><span><b>{w ? `You beat ${r.with}` : t ? `A dead heat with ${r.with}` : `${r.with} won`}</b><small>{skillName(r.skill)}: {fmt(r.mine)} against {fmt(r.theirs)} XP</small></span></button> })}</div></Panel>}
    {!on.length && !asked.length && !over.length && <How />}
  </>
}
const How = () => <Panel title="How it goes"><ol class="howto"><li>Ask somebody, and choose a skill.</li><li>When they say yes, the day begins for both of you.</li><li>Whoever learns the most in it wins. The winner gets a casket and so does the other one, only a smaller one.</li></ol><p class="dim">Your first two races each day have a chest in them. After that they are for the fun of it.</p></Panel>
/** the two of them, neck and neck */
function Lane({ r, now }: { r: O.Race; now: number }) {
  const g = app.g, top = Math.max(1, r.mine, r.theirs), left = (r.ends ?? 0) - now, ahead = r.mine - r.theirs
  return <div class="racelane">
    <header><Art k={`skills/${r.skill}`} s={40} /><b>{skillName(r.skill)}</b><small class="dim">{left > 0 ? `${dur(left)} left` : 'Counting up. It is settled as soon as they next open the game'}</small></header>
    <div class="runner"><Portrait s={40} /><Bar pct={(r.mine / top) * 100} cls="gold tall" label="You">You: {fmt(r.mine)} XP</Bar></div>
    <div class="runner"><Portrait s={40} of={{ name: r.with, look: r.look }} /><Bar pct={(r.theirs / top) * 100} cls="tall" label={r.with}>{r.with}: {fmt(r.theirs)} XP</Bar></div>
    <div class="row between"><small class={ahead > 0 ? 'ok' : 'dim'}>{ahead > 0 ? `You are ${fmt(ahead)} ahead` : ahead < 0 ? `${r.with} is ${fmt(-ahead)} ahead` : 'Neck and neck'}</small>{left > 0 && !(g.s.task?.kind === 'skill' && g.s.task.id.startsWith(`${r.skill}.`)) && <Btn kind="sm" onClick={() => go('skill', r.skill)}>Go and train</Btn>}</div>
  </div>
}
/** choosing who, and at what */
export function AskRace({ name = '', hero }: { name?: string; hero?: O.Hero }) {
  const g = useGame(), me = g.s.scores
  const [who, setWho] = useState(name), [typed, setTyped] = useState(''), [h, setH] = useState<O.Hero | null | undefined>(hero), [skill, setSkill] = useState<SkillId | ''>(''), [busy, setBusy] = useState(false)
  useEffect(() => { if (!who || hero) return; let on = true; setH(undefined); O.readHero(who).then((x) => { if (on) setH(x) }, () => { if (on) setH(null) }); return () => { on = false } }, [who])
  if (!me) return <Sheet title="Race somebody" icon="items/horn_whistle"><p>Join the Hi Scores first.</p></Sheet>
  const people = [...new Set([...me.friends, ...(T.state?.clan?.members.filter((x) => !x.you).map((x) => x.name) ?? [])])]
  const send = async () => { if (!skill || busy) return; setBusy(true); const r = await ask(O.askRace(g, h?.name ?? who, skill), 'quest'); setBusy(false); if (r) { close(); go('races'); toast({ tone: 'good', icon: `skills/${skill}`, text: `${h?.name ?? who} has been asked`, sub: 'The day begins when they say yes' }) } }
  if (!who) return <Sheet title="Who do you want to race?" icon="items/horn_whistle">
    {people.length ? <div class="list">{people.map((n) => <button type="button" class="rowcard" key={n} onClick={() => setWho(n)}><Art k="items/horn_whistle" s={34} /><span><b>{n}</b></span></button>)}</div> : <Empty icon="season/cup_2">Friends that you follow and people in your clan are listed here.</Empty>}
    <form class="findhero" onSubmit={(e) => { e.preventDefault(); if (typed.trim()) setWho(typed.trim()) }}><label class="field">Or type a name<input value={typed} maxLength={16} autoComplete="off" autoCapitalize="words" onInput={(e) => setTyped(e.currentTarget.value)} /></label><Btn off={!typed.trim()} onClick={() => setWho(typed.trim())}>Next</Btn></form>
  </Sheet>
  if (h === null) return <Sheet title={who} icon="season/cup_3"><p>Nobody of that name was found on the Hi Scores.</p><Btn onClick={() => { setWho(''); setH(undefined) }}>Choose somebody else</Btn></Sheet>
  if (h === undefined) return <Sheet title={who} icon="items/horn_whistle"><p class="dim">Looking them up.</p></Sheet>
  const both = SKILL_IDS.map((k) => ({ k, a: lv(g.life(k)), b: lv(h.scores?.[k]?.[0] ?? 0) })), even = (x: { a: number; b: number }) => Math.abs(x.a - x.b) <= Math.max(3, Math.max(x.a, x.b) * 0.12)
  const at = both.find((x) => x.k === skill)
  return <Sheet title={`Race ${h.name}`} icon="items/horn_whistle" foot={<Btn kind="gold" off={!skill || busy} onClick={() => void send()}>{busy ? 'One moment' : skill ? `Ask for a ${skillName(skill)} race` : 'Choose a skill'}</Btn>}>
    <p class="dim">The ones with a light on them are where you are about even, which makes the best race.</p>
    <div class="versus racepick">{[...both].sort((x, y) => Number(even(y)) - Number(even(x))).map((x) => <button type="button" key={x.k} title={skillName(x.k)} aria-pressed={x.k === skill} class={`${x.k === skill ? 'on' : ''} ${even(x) ? 'even' : ''}`} onClick={() => setSkill(x.k)}><Art k={`skills/${x.k}`} s={34} /><b>{x.a}</b><i>{x.b}</i></button>)}</div>
    {at && <p class="centre"><b>{skillName(at.k)}</b><br />You are level {full(at.a)}. {h.name} is level {full(at.b)}.</p>}
  </Sheet>
}
