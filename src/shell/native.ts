/** The two things the phone app does through its own small plug-in (apps/native): the App Store, and adverts the player asks for. */
import { registerPlugin } from '@capacitor/core'

export type Bought = 'bought' | 'cancelled' | 'pending' | 'missing' | 'unverified'
export interface ShopPlugin {
  /** names and prices as the App Store gives them, in the player's own money */
  products(o: { ids: string[] }): Promise<{ products: { id: string; name: string; price: string }[] }>
  buy(o: { id: string }): Promise<{ state: Bought }>
  /** everything this Apple account owns, checked by the phone */
  owned(): Promise<{ ids: string[] }>
  /** asks the App Store again, for a new phone */
  restore(): Promise<{ ids: string[] }>
  /** Apple's own box asking for a rating */
  rate(): Promise<void>
  /** something changed outside the game: a purchase approved by a parent, or a refund */
  addListener(event: 'changed', f: (e: { id: string; gone: boolean }) => void): Promise<unknown>
}
export type Watched = 'earned' | 'closed' | 'none' | 'refused'
export interface AdvertPlugin {
  /** asks for consent where the law wants it, finds one advert, plays it, and says whether it was watched to the end.
   *  late: the word that it was came after it had closed; told: Google said that it had closed, and the game did not have to look;
   *  asked: when, in seconds since 1970; finding and showing: how many seconds each took */
  watch(o: { unit: string }): Promise<{ state: Watched; late?: boolean; told?: boolean; asked?: number; finding?: number; showing?: number }>
  /** opens the consent choices again; shown is false where there are none to make */
  choices(): Promise<{ shown: boolean }>
}
// a build made with --mode phone-try pretends, so that all of this can be tested in an ordinary browser
const pretend = __TRY__ ? () => import('./pretend') : null
export const Shop = registerPlugin<ShopPlugin>('Shop', pretend ? { web: () => pretend().then((m) => m.shop) } : undefined)
export const Adverts = registerPlugin<AdvertPlugin>('Adverts', pretend ? { web: () => pretend().then((m) => m.adverts) } : undefined)
