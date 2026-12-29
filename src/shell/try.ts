/** Only in the copy the build machine plays with: opens the page it asks for, and writes down what each part of the phone answered. */
import { LocalNotifications } from '@capacitor/local-notifications'
import { Preferences } from '@capacitor/preferences'
import store from '../../apps/store.json'
import { Adverts, Shop } from './native'

export async function tried() {
  const { value } = await Preferences.get({ key: 'open' })
  if (value) location.hash = value
  const said: Record<string, unknown> = {}
  const ask = async (name: string, f: () => Promise<unknown>) => { said[name] = await Promise.race([f().catch((e) => `failed: ${(e as Error).message}`), new Promise((r) => setTimeout(() => r('no answer'), 15_000))]); await Preferences.set({ key: 'tried', value: JSON.stringify(said) }) }
  void (async () => {
    await ask('reminders', () => LocalNotifications.checkPermissions())
    await ask('owned', () => Shop.owned())
    await ask('products', () => Shop.products({ ids: Object.values(store.products) }))
    if (value === 'lamp') { await ask('choices', () => Adverts.choices()); await ask('advert', () => Adverts.watch({ unit: store.adverts.rewarded })) }
  })()
}
