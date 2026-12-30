/** Everybody who lives on this device, the hard rules a new one can take on, and what happens when a One Life ends. */
import { useState } from 'preact/hooks'
import { FRAME_AT, RULE, RULES, STARLESS, TITLE_AT, type RuleId, type Rules } from '../data/rules'
import { SLOTS } from '../engine/roster'
import { leave } from '../engine/online'
import { ruled, starless } from '../engine/rules'
import { play } from '../audio/sound'
import { fmt } from './format'
import { Art, Btn, Icon, Panel, Sheet } from './kit'
import { Portrait } from './pages/character'
import { another, app, bump, close, open, playAs, restart, saveNow, useGame } from './store'

/** the marks beside a name: which rules still hold, and whether a life has been lost */
export function RuleMarks({ rules, fell, s = 22 }: { rules?: Rules; fell?: string; s?: number }) {
  const l = rules ? ruled(rules) : []
  if (!l.length && !fell) return null
  return <span class="rmarks">{l.length === RULES.length ? <Art k={STARLESS.icon} s={s} alt={STARLESS.name} /> : l.map((r) => <Art k={r.icon} s={s} alt={r.name} key={r.id} />)}{fell && <Art k={RULE.one.icon} s={s} alt={`Fell to ${fell}`} cls="spentlife" />}</span>
}
/** choosing them, at the very start and never again */
export function RulePick({ rules, set }: { rules: Rules; set: (r: Rules) => void }) {
  const flip = (id: RuleId) => { const r = { ...rules }; if (r[id]) delete r[id]; else r[id] = 1; play('tap'); set(r) }
  return <div class="rulepick">{RULES.map((r) => <button type="button" key={r.id} role="switch" aria-checked={!!rules[r.id]} class={rules[r.id] ? 'on' : ''} style={{ '--c': r.colour }} onClick={() => flip(r.id)}><Art k={r.icon} s={58} /><span><b>{r.name}</b><small>{r.text}</small>{rules[r.id] && <ul>{r.more.map((x) => <li key={x}>{x}</li>)}</ul>}</span><i>{rules[r.id] ? <Icon n="check" s={18} /> : null}</i></button>)}
    {starless(rules) && <p class="allthree"><Art k={STARLESS.icon} s={40} /><span><b>{STARLESS.name}</b><small>{STARLESS.text}</small></span></p>}
    {ruled(rules).length > 0 && <small class="dim">You cannot add a rule later. Total level {FRAME_AT} wins a frame for all of your heroes, and level {fmt(TITLE_AT)} a title.</small>}</div>
}
const ago = (t: number) => { const d = Math.floor((Date.now() - t) / 86400000); return d < 1 ? 'Played today' : d === 1 ? 'Played yesterday' : `Played ${d} days ago` }
export function Heroes() {
  const g = useGame(), h = app.heroes, room = h.list.length < SLOTS.length
  return <Sheet wide title={<>Your heroes<small>{h.list.length} of {SLOTS.length} places on this device</small></>} icon="items/steel_helm" foot={room ? <Btn kind="gold" onClick={() => { close(); another() }}>Start somebody new</Btn> : undefined}>
    <p class="dim">Each hero has a bank, a name on the Hi Scores and a story of their own. Whoever you leave carries on with what they were doing.</p>
    <div class="list">{h.list.map((c) => { const here = c.slot === h.now, s = here ? { ...c, name: g.s.name, skin: g.s.look.skin, frame: g.s.look.frame, rules: g.s.rules, total: g.total(), combat: g.combatLevel(), fell: g.s.fell?.by } : c; return <div class={`rowcard herocard ${here ? 'on' : ''}`} key={c.slot}><Portrait s={58} of={{ name: s.name, look: { skin: s.skin, frame: s.frame } }} /><span><b>{s.name} <RuleMarks rules={s.rules} fell={s.fell} /></b><small>Total level {fmt(s.total)}, combat {s.combat}</small><small>{ruled(s.rules).map((r) => r.name).join(', ')}{ruled(s.rules).length ? '. ' : ''}{here ? '' : ago(s.last)}</small></span>{here ? <em class="cta">Playing</em> : <Btn kind="gold sm" onClick={() => { play('open'); void playAs(c.slot) }}>Play</Btn>}</div> })}</div>
    {!room && <p class="dim">There is no room for another. To make some, play the one you would like to part with, and delete them under Settings.</p>}
    <h3>Want it harder?</h3><p>A new hero can take on hard rules. Each has its own Hi Scores.</p>
    <div class="list">{RULES.map((r) => <div class="rowcard" key={r.id}><Art k={r.icon} s={46} /><span><b>{r.name}</b><small>{r.text}</small></span></div>)}</div>
  </Sheet>
}
/** the panel on the hero's own page */
export function HeroesPanel() {
  const g = app.g, l = ruled(g.s.rules), n = app.heroes.list.length
  return <Panel title={l.length ? starless(g.s.rules) ? STARLESS.name : 'The hard way' : 'Your heroes'} right={<Btn kind="sm" onClick={() => open(() => <Heroes />)}>{n > 1 ? 'Change hero' : 'Start another'}</Btn>}>
    {l.length ? <div class="list">{l.map((r) => <div class="rowcard" key={r.id}><Art k={r.icon} s={46} /><span><b>{r.name}</b><small>{r.text}</small></span></div>)}</div> : g.s.fell ? <p>{g.s.name} had one life, and lost it to {g.s.fell.by}, at total level {fmt(g.s.fell.total)}. They are carrying on.</p> : <p>You can have up to {SLOTS.length} heroes here. A new one can take on hard rules, such as one life, or no shops, with Hi Scores of their own.</p>}
    {g.total() < FRAME_AT && l.length > 0 && <p class="dim">Total level {FRAME_AT} wins the {l.map((r) => r.name).join(' and ')} {l.length > 1 ? 'frames' : 'frame'}, for every hero you have.</p>}</Panel>
}
/** a One Life has just ended */
export function Fell() {
  const g = app.g, f = g.s.fell, [bury, setBury] = useState(false)
  if (!app.fell || !f) return null
  const on = () => { app.fell = null; saveNow(); bump() }
  return <div class="veil over"><div class="fellbox" role="dialog" aria-modal="true" aria-label="The One Life is over"><Art k="items/last_lantern" s={110} cls="outlamp" /><small>{f.all ? 'One Life, Self-Made, in a Fierce World' : 'One Life'}</small><h2>{g.s.name} has fallen</h2><p>To {f.by}, at total level {fmt(f.total)}, with {fmt(f.xp)} experience.</p>
    <p class="dim">{bury ? `Everything ${g.s.name} has goes with them${g.s.scores ? ', and their name comes off the Hi Scores' : ''}. This cannot be undone.` : `The One Life is over. ${g.s.scores ? 'Their best stays on the board, with a mark beside it. ' : ''}Somebody carries ${g.s.name} home, and they wake up as an ordinary hero, with everything they had.`}</p>
    {bury ? <div class="row centre"><Btn kind="red" onClick={() => { app.fell = null; layToRest() }}>Lay them to rest</Btn><Btn onClick={() => setBury(false)}>No, go back</Btn></div>
      : <div class="row centre"><Btn kind="gold huge" onClick={on}>Carry on without it</Btn><Btn onClick={() => setBury(true)}>Lay {g.s.name} to rest</Btn></div>}</div></div>
}
function layToRest() { void leave(app.g).catch(() => { /* offline: the scores stay, but nobody can add to them */ }); restart() }
