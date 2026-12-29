/** A make-believe App Store and advert, for testing the phone version in a browser. Never part of the app itself. */
import store from '../../apps/store.json'
import type { AdvertPlugin, Bought, ShopPlugin, Watched } from './native'

type Try = { news?: (e: { id: string; gone: boolean }) => void; buy?: Bought; watch?: Watched; owned?: string[]; prices?: boolean; rated?: number }
const how = () => ((window as unknown as { __try?: Try }).__try ??= {})
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const PRICE: Record<string, [string, string]> = { [store.products.keeper]: ['Lantern Keeper', '£4.99'], [store.products.looks]: ['Three More Heroes', '£2.99'], [store.products.tip]: ['A Tip', '£0.99'] }
export const shop: ShopPlugin = {
  async products({ ids }) { await wait(60); return { products: how().prices === false ? [] : ids.map((id) => ({ id, name: PRICE[id][0], price: PRICE[id][1] })) } },
  async buy({ id }) { await wait(120); const state = how().buy ?? 'bought'; if (state === 'bought' && id !== store.products.tip) how().owned = [...(how().owned ?? []), id]; return { state } },
  async owned() { return { ids: how().owned ?? [] } },
  async restore() { await wait(120); return { ids: how().owned ?? [] } },
  async rate() { how().rated = (how().rated ?? 0) + 1 },
  async addListener(_, f) { how().news = f; return {} },
}
export const adverts: AdvertPlugin = {
  async watch() { await wait(200); return { state: how().watch ?? 'earned' } },
  async choices() { return { shown: false } },
}
