import { leave } from '../../engine/online'
import { useEffect, useState } from 'preact/hooks'
import { exportSave } from '../../engine/save'
import { OIL_PCT, type Save } from '../../engine/state'
import { full } from '../format'
import { Btn, Head, Panel, Sheet } from '../kit'
import { HomeRow } from '../homescreen'
import { Heroes } from '../heroes'
import { shell } from '../shell'
import { CodeBox, VaultPanel } from '../vault'
import { endCopy } from '../keeper'
import { app, applySettings, close, livesHere, loadInto, open, restart, saveNow, toast, useGame } from '../store'

/** only in the desktop app */
function Desk() {
  const [full, setFull] = useState(false)
  useEffect(() => { const look = () => void shell.desk!.full().then(setFull); look(); addEventListener('resize', look); return () => removeEventListener('resize', look) }, [])
  return <Panel title="On this computer">
    <label class="check"><input id="set-full" type="checkbox" checked={full} onChange={(e) => void shell.desk!.full(e.currentTarget.checked).then(setFull)} />Fill the whole screen (F11)</label>
    <p>Everything is included. Your lamp is always lit, so everything you do teaches <b>{OIL_PCT}% more</b>, and all twelve heroes are yours.</p>
    <div class="row"><Btn onClick={() => { saveNow(); shell.desk!.quit() }}>Save and quit</Btn></div></Panel>
}
export function Options() {
  const g = app.g, o = g.s.settings
  const [code, setCode] = useState('')
  const flip = (k: 'motion' | 'confirmSell' | 'big' | 'toasts' | 'buzz' | 'visitors', t: string) => <label class="check"><input id={`set-${k}`} type="checkbox" checked={o[k]} onChange={(e) => { o[k] = e.currentTarget.checked; applySettings(); saveNow() }} />{t}</label>
  const backups = app.saver.backups()
  return (
    <>
      <Head region="rooms/workshop" icon="items/ancient_cog" title="Settings" />
      <VaultPanel />
      <Panel title="Sound and display">
        <label class="field">Sound<input id="set-sound" type="range" min={0} max={1} step={0.05} value={o.sound} onInput={(e) => { o.sound = +e.currentTarget.value; applySettings() }} onChange={saveNow} /></label>
        <label class="field">Music<input id="set-music" type="range" min={0} max={1} step={0.05} value={o.music} onInput={(e) => { o.music = +e.currentTarget.value; applySettings() }} onChange={saveNow} /></label>
        {flip('motion', 'Animations')}{flip('big', 'Larger text')}{flip('toasts', 'Small messages, such as mastery and discoveries')}{flip('confirmSell', 'Ask before selling anything valuable')}{flip('visitors', 'Let visitors knock at the door')}
        <label class="check"><input id="set-numbers" type="checkbox" checked={o.numbers === 'short'} onChange={(e) => { o.numbers = e.currentTarget.checked ? 'short' : 'full'; applySettings(); saveNow() }} />Shorten big numbers (1.2M)</label>
      </Panel>
      {shell.remind && <Panel title="On this phone">
        {flip('buzz', 'Vibrate for level ups, rare finds and big moments')}
        <label class="check"><input id="set-remind" type="checkbox" checked={o.remind} onChange={async (e) => { const want = e.currentTarget.checked; o.remind = want && (await shell.remind!()); if (want && !o.remind) toast({ tone: 'plain', text: 'Reminders are switched off for Starmend', sub: 'You can allow them in the phone’s own Settings, under Notifications' }); applySettings(); saveNow() }} />Tell me when something is ready</label>
        <p class="dim">One quiet message when your lamp burns down, your crops are ripe or a party is home. Never to nag you back.</p></Panel>}
      {shell.desk && <Desk />}
      {shell.where !== 'phone' && <Panel title="On a keyboard" cls="keysonly"><p><kbd>/</kbd> finds anything. In a fight, <kbd>E</kbd> eats, <kbd>S</kbd> uses your special attack and <kbd>B</kbd> braces. <kbd>Esc</kbd> closes whatever is open.</p></Panel>}
      <Panel title="Your save">
        <p>{app.cloud === 'on' ? 'Saved on this device every few seconds, and to your Claude account about once a minute, so you can carry on from another device.' : app.cloud === 'checking' ? 'Looking for your account save…' : app.cloud === 'error' ? 'Saved on this device every few seconds. Your account copy could not be reached just now, so it has been left as it was.' : app.saver.store.works() ? shell.where === 'desktop' ? 'Saved on this computer every few seconds. A save code moves your hero anywhere: to another computer, a phone, or the browser version.' : shell.where === 'phone' ? 'Saved on this device every few seconds, and kept in your iCloud or computer backups. A save code moves your hero anywhere: to another phone, or to and from the browser version.' : g.s.vault ? 'Saved on this device every few seconds, and online under your private code. A long save code is a copy of this moment, to keep as well if you like.' : 'Saved on this device every few seconds, in this browser. Copy a save code now and then if it matters to you: clearing the browser’s data clears the game too.' : shell.where === 'desktop' ? 'The computer is not letting the game store anything. The disk may be full. Copy a save code before you close the game.' : shell.where === 'phone' ? 'The phone is not letting the game store anything. It may be out of space. Copy a save code before you close the game.' : 'This browser is not letting the game store anything. Copy a save code before you close the page.'}</p>
        <div class="row"><Btn kind="gold" onClick={() => { saveNow(); const c = exportSave(g.s); setCode(c); navigator.clipboard?.writeText(c).then(() => toast({ tone: 'good', text: 'Save code copied' })).catch(() => {}) }}>Copy a long save code</Btn></div>
        {code && <textarea id="save-out" readOnly rows={3} value={code} onFocus={(e) => e.currentTarget.select()} aria-label="Your save code" />}
        <HomeRow />
        <h3>Load a code</h3><p class="dim">Either kind: the short private one, or a long one that starts with STARMEND1.</p><CodeBox id="save-in" go="Load it" onSave={(x) => { const twin = livesHere(x); if (twin) return `${twin.name} is one of your other heroes here already`; open(() => <Replace s={x} />) }} />
        {backups.length > 0 && <><h3>Earlier saves</h3><div class="list">{backups.map((b) => <div class="rowcard" key={b.slot}><span><b>{new Date(b.save.last).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</b><small>{b.save.name}, {full(Object.values(b.save.xp).reduce((x, y) => x + y, 0))} experience</small></span><Btn kind="sm" onClick={() => open(() => <Replace s={b.save} />)}>Go back to this</Btn></div>)}</div></>}
      </Panel>
      <Panel title="Your heroes" right={<Btn kind="sm" onClick={() => open(() => <Heroes />)}>{app.heroes.list.length > 1 ? 'Change hero' : 'Start another'}</Btn>}><p>{app.heroes.list.length > 1 ? `You have ${app.heroes.list.length} heroes on this device. A save code holds one of them, so copy one for each.` : 'Keep this one and start another beside them, with hard rules if you like.'}</p></Panel>
      <Panel title="Start again"><p>{app.heroes.list.length > 1 ? `Wipes ${g.s.name} and their backups on this device. Your other heroes are not touched.` : 'Wipes this character and every backup on this device.'}</p><Btn kind="red" onClick={() => open(() => <Wipe />)}>Delete everything</Btn></Panel>
      <p class="dim centre">Starmend: The Forgotten Kingdoms. {shell.where !== 'browser' ? 'Made from scratch, with love for the great idle games.' : 'Free, with nothing for sale. Coming to iOS, Android and Steam. Inspired by the great idle games, made from scratch.'}</p>
    </>
  )
}
function Replace({ s }: { s: Save }) { const g = useGame(); return <Sheet title="Replace your character?" foot={<><Btn kind="red" onClick={() => { loadInto(s) }}>Replace</Btn><Btn onClick={close}>Keep what I have</Btn></>}><p>You are playing <b>{g.s.name}</b>, with {full(g.totalXp())} experience.</p><p>This would load <b>{s.name}</b>, with {full(Object.values(s.xp).reduce((x, y) => x + y, 0))} experience, instead.</p></Sheet> }
function Wipe() { useGame(); const [t, setT] = useState(''), [also, setAlso] = useState(true), v = app.g.s.vault; return <Sheet title="Delete everything?" foot={<><Btn kind="red" off={t.trim().toLowerCase() !== 'delete'} onClick={() => { if (v && also) void endCopy().catch(() => { /* offline: it stays, and so does the code */ }); void leave(app.g).catch(() => { /* offline: the scores stay, but nobody can add to them */ }); restart() }}>Delete</Btn><Btn onClick={close}>Keep my character</Btn></>}><p>Every level, item and quest goes, along with the backups. This cannot be undone.{app.g.s.scores ? ' Your name comes off the Hi Scores too.' : ''}</p>{v && <label class="check"><input id="wipe-copy" type="checkbox" checked={also} onChange={(e) => setAlso(e.currentTarget.checked)} />Remove the online copy too, so that the code stops working</label>}<label class="field">Type “delete” to be sure<input id="wipe" value={t} autoComplete="off" onInput={(e) => setT(e.currentTarget.value)} /></label></Sheet> }
