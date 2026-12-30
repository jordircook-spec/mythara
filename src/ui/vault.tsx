/** The private code: making one, showing it, and using it on another device. */
import { useEffect, useState } from 'preact/hooks'
import { importSave } from '../engine/save'
import { readCode } from '../engine/code'
import type { Save } from '../engine/state'
import { play } from '../audio/sound'
import { dur } from './format'
import { Copy } from './homescreen'
import { Btn, Panel, Sheet } from './kit'
import { bringCopy, endCopy, K, probeVault, putAway, startCopy } from './keeper'
import { app, bump, close, open, saveNow, toast, useGame } from './store'

const LATER = 'Nobody is answering just now. Check that you are online, and try again.'
/** whatever kind of code it is, the hero in it */
export async function readAny(text: string): Promise<{ save: Save } | { error: string }> {
  const code = readCode(text)
  if (code) return bringCopy(code)
  if (!/^\s*STARMEND1/i.test(text) && text.replace(/\s/g, '').length < 40) return { error: 'That does not look like a code. A short one is a word and twelve letters and numbers, like BADGER 7K4M 92QX TR5W' }
  const r = importSave(text.trim())
  return r.save ? { save: r.save } : { error: r.error ?? 'That is not a Starmend save' }
}

/** the code, big enough to copy onto paper */
function Code() {
  const g = useGame(), v = g.s.vault
  if (!v) return null
  return <Sheet title={`${g.s.name}’s code`} icon="items/casket_2" foot={<Btn kind="gold" onClick={() => { g.s.flags.code_seen = 1; saveNow(); close() }}>I have written it down</Btn>}>
    <p>This code brings {g.s.name} back on any phone, tablet or computer. Write it on paper, or take a picture of it.</p>
    <div class="thecode" aria-label="Your private code">{v.code.split(' ').map((x) => <b key={x}>{x}</b>)}</div>
    <div class="row centre"><Copy what={() => v.code} label="Copy it" done="Copied" small /></div>
    <p><b>Keep it to yourself.</b> Anybody who has it can play as {g.s.name}. If you lose it, nobody can look it up for you, not even us.</p>
    <h3>Using it on another device</h3><p>Open the game there. On the first page press <b>I have a code</b> and type it in. If you already have a hero there, it is under <b>Settings</b>, <b>Load a code</b>.</p>
  </Sheet>
}
export async function makeCode() {
  const g = app.g
  try {
    const r = await startCopy()
    if (r.ok) { play('star'); open(() => <Code />) } else toast({ tone: 'bad', text: r.why === 'full' ? 'There is no room for another copy just now' : 'That did not work', sub: r.why === 'full' ? 'Try again in an hour, and use a long save code until then' : 'Try again in a minute' })
  } catch { toast({ tone: 'bad', text: LATER, key: 'copy' }) }
  void g
}
function Stop() {
  const g = useGame(), [bad, setBad] = useState(''), [busy, setBusy] = useState(false)
  return <Sheet title="Remove the online copy?" foot={<><Btn kind="red" off={busy} onClick={async () => { setBusy(true); try { await endCopy(); toast({ tone: 'plain', text: 'The online copy is removed', sub: `${g.s.name} is still on this device` }); close() } catch { setBad(LATER); setBusy(false) } }}>Remove it</Btn><Btn onClick={close}>Keep it</Btn></>}>
    <p>{g.s.name} stays on this device, and nothing else changes. The code stops working everywhere, for good.</p>{bad && <p class="no">{bad}</p>}</Sheet>
}
/** in Settings */
export function VaultPanel() {
  const g = app.g, v = g.s.vault, [busy, setBusy] = useState(false)
  useEffect(() => { void probeVault() }, [])
  if (!K.on && !v) return null
  const ago = K.at ? Date.now() - K.at : 0
  return <Panel title="Keep your hero online" cls={v ? '' : 'shares'}>
    {!v ? <><p>If this device is lost, or its memory is cleared, your hero goes with it. Get a short private code, and {g.s.name} can come back on any device.</p>
      <div class="row"><Btn kind="gold" off={busy} onClick={async () => { setBusy(true); await makeCode(); setBusy(false) }}>{busy ? 'Making it…' : 'Make my code'}</Btn></div>
      <p class="dim">Free. No email, no password, no account. The copy is locked with your code, so nobody else can read it.</p></>
      : <><p>{K.state === 'lost' ? 'The online copy could not be reached just now. It is tried again every few minutes while you play.' : K.state === 'full' ? 'There is no room online for a new copy just now. It is tried again while you play.' : K.at ? `${g.s.name} was copied ${ago < 60_000 ? 'just now' : `${dur(ago)} ago`}. It happens by itself every five minutes, and when you leave.` : `${g.s.name} is copied by itself every five minutes while you play, and when you leave.`}</p>
        <div class="row"><Btn kind="gold" onClick={() => open(() => <Code />)}>Show my code</Btn><Btn off={busy} onClick={async () => { setBusy(true); saveNow(); const r = await putAway(true); setBusy(false); toast(r?.ok ? { tone: 'good', icon: 'items/casket_2', text: 'Copied' } : K.state === 'lost' ? { tone: 'bad', text: LATER } : { tone: 'plain', text: 'It was copied a moment ago' }) }}>Copy now</Btn><Btn onClick={() => open(() => <Stop />)}>Remove it</Btn></div></>}
  </Panel>
}
/** on the home page, once there is something to lose */
export function VaultTip() {
  const g = app.g, s = g.s
  const due = !app.fresh && !s.vault && !s.flags.vault_tip && ((s.stats.playMs ?? 0) > 1_200_000 || g.total() >= 120)
  useEffect(() => { if (due) void probeVault() }, [due])
  if (!due || !K.on) return null
  const no = () => { s.flags.vault_tip = 1; saveNow(); bump() }
  return <Panel title={`Do not lose ${s.name}`} cls="shares" right={<Btn kind="sm" onClick={no}>Not now</Btn>}><p>A short private code brings your hero back if this device is lost or cleared. It takes ten seconds.</p><div class="row"><Btn kind="gold" onClick={() => { void makeCode() }}>Make my code</Btn></div></Panel>
}
/** a box for either kind of code */
export function CodeBox({ id, go, onSave }: { id: string; go: string; onSave: (s: Save) => string | void }) {
  const [text, setText] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  const read = async () => { setBusy(true); setErr(''); const r = await readAny(text); setBusy(false); if ('error' in r) { setErr(r.error); play('bad') } else { const no = onSave(r.save); if (no) setErr(no); else setText('') } }
  return <div class="bring"><label class="field">Your code<textarea id={id} rows={2} value={text} placeholder="BADGER 7K4M 92QX TR5W" autoCapitalize="characters" autoComplete="off" spellcheck={false} onInput={(e) => { setText(e.currentTarget.value); setErr('') }} /></label>{err && <p class="no" role="alert">{err}</p>}<Btn off={!text.trim() || busy} onClick={() => void read()}>{busy ? 'Looking…' : go}</Btn></div>
}
