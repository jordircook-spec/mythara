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
    if (value === 'lamp') await ask('choices', () => Adverts.choices())
  })()
  // is the page being drawn at all? frames asked for and given, and the size it thinks it has
  let frames = 0; const tick = () => { frames++; requestAnimationFrame(tick) }; requestAnimationFrame(tick)
  setInterval(() => { const m = document.querySelector('#main')?.getBoundingClientRect(); void Preferences.set({ key: 'beat', value: `${Math.round(performance.now() / 1000)}s ${frames} frames ${document.visibilityState} ${innerWidth}x${innerHeight} main ${Math.round(m?.width ?? 0)}x${Math.round(m?.height ?? 0)}` }) }, 3000)
  // the page is up: say so, and how long it took, so that nobody takes a picture of the front door
  const look = setInterval(() => {
    if (!document.querySelector('#main h1')) return
    clearInterval(look); void Preferences.set({ key: 'drawn', value: `${value ?? 'home'} ${Math.round(performance.now())}` })
  }, 250)
}
