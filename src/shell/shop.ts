/** What can be bought in the phone app, and what already has been. The App Store is the judge; the phone remembers its last answer for when there is no signal. */
import { Preferences } from '@capacitor/preferences'
import store from '../../apps/store.json'
import { app, bump, toast } from '../ui/store'
import { Adverts, type Bought, Shop } from './native'

export type Thing = keyof typeof store.products
const ID = store.products, NAME = Object.fromEntries(Object.entries(ID).map(([k, v]) => [v, k])) as Record<string, Thing>
const KEY = 'owned'
let owned = new Set<Thing>()
export const has = (x: Thing) => owned.has(x)
export const prices: Partial<Record<Thing, string>> = {}
export const status = { busy: '' as '' | Thing | 'restore' | 'advert', asked: false }

function own(ids: string[]) {
  owned = new Set(ids.map((i) => NAME[i]).filter(Boolean))
  if (app.g) { app.g.keeper = has('keeper'); app.g.dirty() }
  void Preferences.set({ key: KEY, value: JSON.stringify(ids) }).catch(() => {})
  bump()
}
/** before the game starts: the last answer at once, and a fresh one when it comes */
export async function opening() {
  try { owned = new Set((JSON.parse((await Preferences.get({ key: KEY })).value ?? '[]') as string[]).map((i) => NAME[i]).filter(Boolean)) } catch { /* nothing remembered */ }
  void Shop.owned().then((r) => own(r.ids)).catch(() => { /* no signal: the last answer stands */ })
  void Shop.addListener('changed', () => { void Shop.owned().then((r) => own(r.ids)).catch(() => {}) })
}
export async function look() {
  try { for (const p of (await Shop.products({ ids: Object.values(ID) })).products) prices[NAME[p.id]] = p.price } catch { /* the page says so */ }
  status.asked = true
  bump()
}
const SAID: Record<Bought, string> = { bought: '', cancelled: '', pending: 'Waiting for somebody to approve it. It will turn up by itself.', missing: 'The App Store does not have this just now.', unverified: 'The App Store could not check that purchase. You have not lost anything: try Restore.' }
const alone = async (what: typeof status.busy, f: () => Promise<void>) => {
  if (status.busy) return
  status.busy = what; bump()
  try { await f() } catch { toast({ tone: 'bad', text: 'The App Store is not answering', sub: 'Nothing was charged by the game. Try again in a while.' }) }
  status.busy = ''; bump()
}
export const buy = (x: Thing) => alone(x, async () => {
  const { state } = await Shop.buy({ id: ID[x] })
  if (state === 'bought') { own([...new Set([...[...owned].map((o) => ID[o]), ...(x === 'tip' ? [] : [ID[x]]), ...(await Shop.owned().catch(() => ({ ids: [] as string[] }))).ids])]); toast({ tone: 'gold', big: true, icon: 'items/last_lantern', text: 'Thank you', sub: x === 'tip' ? 'That was kind, and it helps.' : 'It is yours, on every iPhone and iPad you sign in to.' }) }
  else if (SAID[state]) toast({ tone: 'plain', text: SAID[state] })
})
export const restore = () => alone('restore', async () => { const { ids } = await Shop.restore(); own(ids); toast(ids.length ? { tone: 'good', text: 'Everything you bought is back' } : { tone: 'plain', text: 'Nothing has been bought with this Apple account' }) })
export const watch = () => alone('advert', async () => {
  let state: Awaited<ReturnType<typeof Adverts.watch>>['state'] = 'none'
  // with no advert account set up, the oil is simply free
  try { state = store.adverts.rewarded ? (await Adverts.watch({ unit: store.adverts.rewarded })).state : 'earned' } catch { /* said below */ }
  if (state === 'earned') { const r = app.g.pourOil(); toast(r.ok ? { tone: 'gold', icon: 'items/last_lantern', text: 'The lamp burns brighter', sub: '+10% experience for another 2 hours' } : { tone: 'plain', text: r.why }) }
  else toast({ tone: 'plain', text: state === 'closed' ? 'It has to be watched to the end to count' : state === 'refused' ? 'No adverts without your say-so' : 'There is no advert to show just now', sub: state === 'none' ? 'Try again in a while' : undefined })
})
export const choices = async () => { try { if (!(await Adverts.choices()).shown) toast({ tone: 'plain', text: 'There are no advert choices to make where you are' }) } catch { toast({ tone: 'plain', text: 'Your advert choices could not be opened just now' }) } }
export const links = store.links, adverts = !!store.adverts.rewarded
