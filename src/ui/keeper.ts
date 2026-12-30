/** Keeps a hero's online copy up to date while they play, and notices when another device has played on. */
import { canKeep, dropCopy, fetchCopy, hasVault, keep, type Kept, newCode, type Vault } from '../engine/vault'
import type { Save } from '../engine/state'
import { app, bump, device, saveNow, shared, take, toast } from './store'

export const K = { /** the database can do it */ on: false, state: 'idle' as 'idle' | 'busy' | 'lost' | 'full', /** when this visit last put one away */ at: 0 }
/** inside Claude the account keeps the hero instead */
const here = () => canKeep() && !(window as unknown as { claude?: unknown }).claude
export async function probeVault() { if (!here() || K.on) return K.on; try { K.on = await hasVault() } catch { /* offline: asked again when Settings is opened */ } if (K.on) bump(); return K.on }

const EVERY = 300_000, SLACK = 90_000
let tried = 0, busy = false
const mineNow = (s: Save) => app.g.s === s && !app.otherTab && !app.clash && !app.fresh
/** the copy was taken away, here or on another device */
const gone = (s: Save) => { delete s.vault; toast({ tone: 'plain', icon: 'items/casket_2', text: 'The online copy has been removed', sub: 'This hero is still on this device' }); saveNow() }

export async function putAway(last = false, again = 0): Promise<Kept | null> {
  const s = app.g?.s, v = s?.vault, now = Date.now()
  if (!s || !v || busy || !mineNow(s) || !here() || (!last && now - tried < EVERY) || s.last === v.at) return null
  busy = true; tried = now; K.state = 'busy'
  const at = s.last
  let r: Kept | null = null
  try {
    v.by = device()
    r = await keep(v, s, last)
    if (r.ok) { v.ver = r.ver; v.at = at; K.at = Date.now(); K.state = 'idle'; if (app.g.s === s) app.saver.save(s) }
    else if (r.why === 'wait') { tried = now - EVERY + 12_000; K.state = 'idle' }
    else if (r.why === 'full' || r.why === 'too big') K.state = 'full'
    else K.state = 'idle'
  } catch { K.state = 'lost' }
  busy = false
  if (r && !r.ok && mineNow(s)) {
    if (r.why === 'gone') gone(s)
    // it may only be our own last one, whose answer never came
    else if (r.why === 'newer' && again < 2) { const c = await fetchCopy(v.code, v.ver).catch(() => null); if (c?.save?.vault?.by === device()) { v.ver = c.ver; tried = 0; return putAway(last, again + 1) } if (c && mineNow(s)) { app.saver.save(s); app.otherTab = 'device' } }
  }
  bump()
  return r
}
/** on coming back: `stood` is where this device's own hero stood before the time away was counted */
async function lookAgain(stood: number) {
  const s = app.g.s, v = s.vault
  if (!v || busy || !here() || !mineNow(s)) return
  let c: Awaited<ReturnType<typeof fetchCopy>>
  try { c = await fetchCopy(v.code, v.ver) } catch { return }
  if (!mineNow(s) || s.vault !== v) return
  if (!c) { if (v.ver) gone(s); return }
  if (c.same || !c.save) return
  if (c.save.vault?.by === device()) { v.ver = c.ver; void putAway(true); return }
  c.save.vault = { ...v, ver: c.ver, at: c.save.last }
  if (stood - v.at < SLACK) { await take(c.save); toast({ tone: 'good', icon: 'items/casket_2', text: `${c.save.name} has caught up`, sub: 'With what you did on your other device' }) } else app.clash = { here: s, there: c.save, copy: c.ver }
  bump()
}
shared.copy = (last) => { void putAway(last) }
shared.look = (stood) => { void lookAgain(stood) }

/** the first copy, and the code for it */
export async function startCopy(): Promise<Kept> {
  const s = app.g.s, v: Vault = { code: newCode(), ver: 0, at: s.last, by: device() }
  s.vault = v
  let r: Kept
  try { r = await keep(v, s) } catch (e) { delete s.vault; throw e }
  if (r.ok) { v.ver = r.ver; tried = K.at = Date.now(); K.state = 'idle'; saveNow() } else delete s.vault
  bump()
  return r
}
export async function endCopy() { const v = app.g.s.vault; if (!v) return; await dropCopy(v.code); delete app.g.s.vault; saveNow(); bump() }
/** the hero kept under a code, ready to be played here */
export async function bringCopy(code: string): Promise<{ save: Save } | { error: string }> {
  if (!here()) return { error: 'Codes like that do not work in this version of the game. Use a long save code instead' }
  try {
    if (!(await hasVault())) return { error: 'Online copies are not switched on yet. Use a long save code for now' }
    const c = await fetchCopy(code)
    if (!c) return { error: 'There is no hero under that code. Check each letter against what you wrote down' }
    if (!c.save) return { error: 'That hero is there, but this copy of the game is older than they are. Close it, open it twice, and try again' }
    c.save.vault = { code, ver: c.ver, at: c.save.last, by: '' }
    return { save: c.save }
  } catch { return { error: 'Nobody is answering. Check that you are online, and try again' } }
}
