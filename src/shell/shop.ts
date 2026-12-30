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

function own(all: string[]) {
  const ids = [...new Set(all)].filter((i) => i !== ID.tip)
  owned = new Set(ids.map((i) => NAME[i]).filter(Boolean))
  if (app.g) { app.g.keeper = has('keeper'); app.g.dirty() }
  void Preferences.set({ key: KEY, value: JSON.stringify(ids) }).catch(() => {})
  bump()
}
/** before the game starts: the last answer at once, and a fresh one when it comes */
export async function opening() {
  try { owned = new Set((JSON.parse((await Preferences.get({ key: KEY })).value ?? '[]') as string[]).map((i) => NAME[i]).filter(Boolean)) } catch { /* nothing remembered */ }
  void Shop.owned().then((r) => own(r.ids)).catch(() => { /* no signal: the last answer stands */ })
  void Shop.addListener('changed', (e) => void again(e))
}
const HERE: Record<Thing, string> = { keeper: 'Your lamp is always lit now, and never needs filling.', looks: 'Your new heroes are under Character.', tip: 'That was kind, and it helps.' }
/** Asks what is owned now: when something was approved or refunded outside the game, on coming back to the game, and on opening The Lamp.
 *  Word of one purchase can come a moment before Apple's own list has it, so the word counts. */
export async function again(news?: { id: string; gone: boolean }) {
  try {
    const { ids } = await Shop.owned(), had = owned
    own(!news ? ids : news.gone ? ids.filter((i) => i !== news.id) : [...ids, news.id])
    const come = [...owned].filter((x) => !had.has(x)); if (news && !news.gone && NAME[news.id] === 'tip') come.push('tip')
    if (app.g) for (const x of come) toast({ tone: 'gold', big: true, icon: 'items/last_lantern', text: 'Thank you', sub: HERE[x] })
  } catch { /* no signal: the last answer stands */ }
}
export async function look() {
  if (!status.busy) void again()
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
  if (state === 'bought') { own([...[...owned].map((o) => ID[o]), ID[x], ...(await Shop.owned().catch(() => ({ ids: [] as string[] }))).ids]); toast({ tone: 'gold', big: true, icon: 'items/last_lantern', text: 'Thank you', sub: x === 'tip' ? 'That was kind, and it helps.' : 'It is yours, on every iPhone and iPad you sign in to.' }) }
  else if (SAID[state]) toast({ tone: 'plain', text: SAID[state] })
})
export const restore = () => alone('restore', async () => { const { ids } = await Shop.restore(); own(ids); toast(ids.length ? { tone: 'good', text: 'Everything you bought is back' } : { tone: 'plain', text: 'Nothing has been bought with this Apple account' }) })
export const watch = () => alone('advert', async () => {
  let state: Awaited<ReturnType<typeof Adverts.watch>>['state'] = 'none'
  // with no advert account set up, the oil is simply free
  try {
    const said = store.adverts.rewarded ? await Adverts.watch({ unit: store.adverts.rewarded }) : { state: 'earned' as const }
    state = said.state
    if (__TRY__) void Preferences.set({ key: 'advert', value: JSON.stringify(said) }) // for apps/test.sh
  } catch { /* said below */ }
  if (state === 'earned') { const r = app.g.pourOil(); toast(r.ok ? { tone: 'gold', icon: 'items/last_lantern', text: 'The lamp burns brighter', sub: '+10% experience for another 2 hours' } : { tone: 'plain', text: r.why }) }
  else toast({ tone: 'plain', text: state === 'closed' ? 'It has to be watched to the end to count' : state === 'refused' ? 'No adverts without your say-so' : 'There is no advert to show just now', sub: state === 'none' ? 'Try again in a while' : undefined })
})
export const choices = async () => { try { if (!(await Adverts.choices()).shown) toast({ tone: 'plain', text: 'There are no advert choices to make where you are' }) } catch { toast({ tone: 'plain', text: 'Your advert choices could not be opened just now' }) } }
export const links = store.links, adverts = !!store.adverts.rewarded
