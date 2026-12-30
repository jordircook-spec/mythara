/** Putting the browser version on a phone's or tablet's Home Screen, hero and all.
 *  On iPhone and iPad the Home Screen copy keeps saves of its own, apart from Safari's, so the hero has to be carried across. Android shares them. */
import { useState } from 'preact/hooks'
import type { ComponentChildren } from 'preact'
import { exportSave } from '../engine/save'
import { play } from '../audio/sound'
import { Btn, Panel, Sheet } from './kit'
import { shell } from './shell'
import { app, bump, livesHere, loadInto, open, saveNow, toast } from './store'
import { readAny } from './vault'

const w = window as unknown as { claude?: unknown; navigator: Navigator & { standalone?: boolean } }
const ua = navigator.userAgent
/** an iPad says it is a Mac, but no Mac has a touch screen */
export const apple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
const android = /Android/.test(ua)
/** a page opened inside another app, which has no Home Screen to offer and forgets everything */
const inside = apple ? !/Safari\//.test(ua) || /FBAN|FBAV|Instagram|Snapchat|Pinterest|Twitter|Line\//.test(ua) : /; wv\)|FBAN|FBAV|Instagram|Snapchat/.test(ua)
const browser = () => shell.where === 'browser' && !w.claude && window.top === window
export const onHomeScreen = () => browser() && (!!w.navigator.standalone || matchMedia('(display-mode: standalone)').matches)
/** in a tab, on something with a Home Screen */
export const canAdd = () => browser() && (apple || android) && !onHomeScreen()

/** Android's own question, when it lets the page ask it */
interface Ask extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> }
let asking: Ask | null = null
if (android) {
  addEventListener('beforeinstallprompt', (e) => { if (!browser()) return; e.preventDefault(); asking = e as Ask; bump() })
  addEventListener('appinstalled', () => { asking = null; if (app.g && !app.fresh) { app.g.s.flags.home_tip = 1; saveNow() } bump() })
}
/** asks the browser not to clear the game away to make room. Firefox would put up a question, so it is left alone. */
export const hold = () => { if (browser() && !app.fresh && !/Firefox/.test(ua)) void navigator.storage?.persist?.().catch(() => {}) }

const copy = async (text: string) => {
  try { await navigator.clipboard.writeText(text); return true } catch { /* the older way */ }
  const t = document.createElement('textarea'); t.value = text; t.readOnly = true; t.style.cssText = 'position:fixed;top:0;opacity:0'
  document.body.append(t); t.select(); t.setSelectionRange(0, text.length)
  const ok = document.execCommand('copy'); t.remove(); return ok
}
const Share = () => <svg class="glyph" viewBox="0 0 24 24" role="img" aria-label="Share"><path d="M12 3v12M8 6.500 12 2.800l4 3.700M8.500 10H6v11h12V10h-2.500" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" /></svg>
const Dots = ({ up }: { up?: boolean }) => <svg class="glyph" viewBox="0 0 24 24" role="img" aria-label="three dots">{[5, 12, 19].map((n) => <circle key={n} cx={up ? 12 : n} cy={up ? n : 12} r="2" fill="currentColor" />)}</svg>
const Step = ({ n, children }: { n: number; children: ComponentChildren }) => <li><b>{n}</b><div>{children}</div></li>

/** a button that copies, and says so. When the browser will not, the text is there to copy by hand. */
export function Copy({ what, label, done, small }: { what: () => string; label: string; done: string; small?: boolean }) {
  const [state, set] = useState<'' | 'done' | 'hand'>(''), [text, setText] = useState('')
  return <><Btn kind={state === 'done' ? 'gold done' : small ? '' : 'gold'} onClick={async () => { const t = what(); setText(t); const ok = await copy(t); play(ok ? 'quest' : 'bad'); set(ok ? 'done' : 'hand') }}>{state === 'done' ? done : label}</Btn>
    {state === 'hand' && <textarea readOnly rows={3} value={text} aria-label="Copy this by hand" onFocus={(e) => e.currentTarget.select()} />}</>
}
const hero = () => { const s = app.g.s; saveNow(); delete s.flags.carried; const c = exportSave(s); s.flags.carried = 1; saveNow(); return c }

/** what to press, on this device */
export function HomeScreen() {
  const has = !app.fresh, name = app.g.s.name
  const add = <><p>Press <Share /> <b>Share</b>.</p><small>If you cannot see it, press <Dots /> first.</small></>
  const list = inside ? [
    <><p>Copy the address of the game.</p><Copy what={() => location.href.split('#')[0]} label="Copy the address" done="Copied" /></>,
    <p>Open <b>{apple ? 'Safari' : 'Chrome'}</b>, paste it at the top, and go.</p>,
    ...(has ? [<><p>Come back here and copy {name}.</p><Copy what={hero} label={`Copy ${name}`} done="Copied" /></>, <p>In {apple ? 'Safari' : 'Chrome'}, press <b>I have a save code</b> and paste.</p>] : []),
  ] : apple ? [
    ...(has ? [<><p>Copy {name}, so that they can come with you.</p><Copy what={hero} label={`Copy ${name}`} done={`${name} is copied`} /></>] : []),
    add,
    <p>Choose <b>Add to Home Screen</b>, then <b>Add</b>. You may have to scroll down to find it.</p>,
    has ? <p>Open Starmend from its new icon, and press <b>Paste my hero</b>.</p> : <p>Open Starmend from its new icon, and begin there.</p>,
  ] : [
    <p>Press <Dots up /> at the top of the page.</p>,
    <p>Choose <b>Add to Home screen</b> or <b>Install app</b>, and say yes.</p>,
    <p>Open Starmend from its new icon.{has && ` ${name} is already there.`}</p>,
  ]
  return <Sheet title={inside ? `Open it in ${apple ? 'Safari' : 'Chrome'}` : 'Put it on your Home Screen'} icon="items/last_lantern">
    <p>{inside ? 'You are looking at the game inside another app, which can forget your hero when you close it.' : apple ? 'It opens like an app, fills the whole screen, and Safari will not clear your hero away.' : 'It opens like an app, and fills the whole screen.'}</p>
    {asking && !inside ? <><Btn kind="gold huge" onClick={async () => { const a = asking!; asking = null; await a.prompt(); await a.userChoice; bump() }}>Add Starmend</Btn>{has && <p class="dim">{name} comes too.</p>}</> : <ol class="presses">{list.map((x, i) => <Step key={i} n={i + 1}>{x}</Step>)}</ol>}
    {apple && !inside && has && <p class="dim">After that, always play from the icon. This page would keep a second {name} of its own.</p>}
  </Sheet>
}
const show = () => open(() => <HomeScreen />)
const put = () => { app.g.s.flags.home_tip = 1; saveNow(); bump() }

/** on the home page, once there is a hero worth keeping. Said once, and always there in Settings. */
export function HomeTip() {
  const s = app.g.s
  if (!canAdd() || s.flags.home_tip || (s.stats.playMs ?? 0) < 300_000) return null
  return <Panel title={inside ? `Keep ${s.name} safe` : s.flags.carried && apple ? 'Have you moved?' : `Keep ${s.name} safe`} cls="shares" right={<Btn kind="sm" onClick={put}>{s.flags.carried && apple ? 'Got it' : 'Not now'}</Btn>}>
    <p>{inside ? `The app you opened this in can forget your hero. Open the game in ${apple ? 'Safari' : 'Chrome'} instead.` : s.flags.carried && apple ? `If ${s.name} is on your Home Screen now, play from there. What you do on this page stays on this page.` : apple ? 'Safari can clear a game away if you do not open it for a week. On your Home Screen it is safe, and it opens like an app.' : 'Put the game on your Home Screen, and it opens like an app.'}</p>
    <div class="row"><Btn kind="gold" onClick={show}>Show me how</Btn></div></Panel>
}
/** the same, in Settings */
export const HomeRow = () => (canAdd() ? <><h3>{inside ? 'You are inside another app' : 'On your Home Screen'}</h3><p>{inside ? 'It can forget your hero when you close it.' : apple ? 'It opens like an app, and Safari will not clear it away.' : 'It opens like an app.'}</p><div class="row"><Btn onClick={show}>Show me how</Btn></div></> : null)

/** on the very first page. In a tab: go there first, and there is nothing to move. On an iPhone's or iPad's Home Screen: bring the hero from Safari. */
export function BeginTip({ done }: { done: () => void }) {
  const [by, setBy] = useState(false), [text, setText] = useState(''), [err, setErr] = useState('')
  if (canAdd()) return <button type="button" class="homecard" onClick={show}>{apple ? <Share /> : <Dots up />}<span><b>{inside ? `Open it in ${apple ? 'Safari' : 'Chrome'} first` : 'Put it on your Home Screen first'}</b><small>{inside ? 'So that your hero is not forgotten' : 'It opens like an app, and your hero is safe'}</small></span></button>
  if (!apple || !onHomeScreen()) return null
  const bring = async (t: string) => { const r = await readAny(t); if ('error' in r) return r.error; const twin = livesHere(r.save); if (twin) return `${twin.name} is here already`; r.save.flags = { ...r.save.flags, home_tip: 1 }; loadInto(r.save); done(); toast({ tone: 'gold', text: `Welcome back, ${r.save.name}`, sub: 'Everything came with you' }); return true }
  const paste = async () => { try { const t = await navigator.clipboard.readText(), r = await bring(t); if (r !== true) { setErr(t.trim() ? 'What you copied is not a hero. In Safari, copy your hero again and come back.' : 'Nothing has been copied yet. Copy your hero in Safari first.'); setBy(true) } } catch { setBy(true) } }
  return <div class="homecard open"><b>Did you begin in Safari?</b><small>Copy your hero there, then paste them here.</small>
    <Btn onClick={paste}>Paste my hero</Btn>{err && <p class="no">{err}</p>}
    {by && <><label class="field">Or hold here, and choose Paste<textarea id="home-code" rows={2} value={text} spellcheck={false} onInput={(e) => { setText(e.currentTarget.value); setErr('') }} /></label><Btn off={!text.trim()} onClick={async () => { const r = await bring(text); if (r !== true) setErr(r) }}>Carry on</Btn></>}</div>
}
