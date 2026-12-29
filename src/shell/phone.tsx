/** The phone app: saves in the phone's own storage, reminders, vibration, the share sheet, and a fair way to support the game. */
import { App as Phone } from '@capacitor/app'
import { Directory, Filesystem } from '@capacitor/filesystem'
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics'
import { LocalNotifications } from '@capacitor/local-notifications'
import { Preferences } from '@capacitor/preferences'
import { Share } from '@capacitor/share'
import { ahead } from '../engine/ahead'
import type { Game } from '../engine/game'
import { HeldStore } from '../engine/save'
import { type Buzz, shell } from '../ui/shell'
import { app, heard } from '../ui/store'
import { Lamp } from './lamp'
import { Shop } from './native'
import { again, has, opening } from './shop'

const PRE = 'starmend.'
async function saves() {
  const have: Record<string, string> = {}, { keys } = await Preferences.keys()
  await Promise.all(keys.filter((k) => k.startsWith(PRE)).map(async (k) => { const { value } = await Preferences.get({ key: k }); if (value !== null) have[k.slice(PRE.length)] = value }))
  // one at a time and in order, so that a slow write can never land on top of a newer one
  let last: Promise<unknown> = Promise.resolve()
  return new HeldStore(have, (slot, data) => (last = last.catch(() => {}).then(() => (data === null ? Preferences.remove({ key: PRE + slot }) : Preferences.set({ key: PRE + slot, value: data }))).then(() => true)))
}

const on = () => app.g?.s.settings
function buzz(how: Buzz) {
  if (!on()?.buzz) return
  const done = how === 'tap' ? Haptics.impact({ style: ImpactStyle.Light }) : how === 'good' ? Haptics.impact({ style: ImpactStyle.Medium }) : Haptics.notification({ type: how === 'big' ? NotificationType.Success : NotificationType.Warning })
  void done.catch(() => { /* some phones and all tablets have nothing to shake */ })
}
/** what will be ready while the game is shut, told to the phone on the way out and taken back on the way in */
async function leave(g: Game) {
  try {
    await quiet()
    if (!g.s.settings.remind || (await LocalNotifications.checkPermissions()).display !== 'granted') return
    const list = ahead(g, Date.now())
    if (list.length) await LocalNotifications.schedule({ notifications: list.map((r) => ({ id: r.id, title: r.title, body: r.body, schedule: { at: new Date(r.at) } })) })
  } catch { /* reminders are a kindness, never a reason to stop */ }
}
async function quiet() { const { notifications } = await LocalNotifications.getPending(); if (notifications.length) await LocalNotifications.cancel({ notifications: notifications.map(({ id }) => ({ id })) }) }

/** asks for a rating once, ever, a moment after a quest is finished by somebody who has clearly settled in */
async function rate() {
  if ((await Preferences.get({ key: 'rated' })).value) return
  heard.add(function ask(e) {
    if (e.type !== 'quest' || e.what !== 'done' || Object.keys(app.g.s.questsDone).length < 12) return
    heard.delete(ask); void Preferences.set({ key: 'rated', value: '1' }); setTimeout(() => void Shop.rate().catch(() => {}), 4000)
  })
}

export async function ready() {
  Object.assign(shell, {
    where: 'phone', store: await saves(), lamp: () => <Lamp />, buzz,
    heroes: () => [...(has('looks') ? [8, 9, 10] : []), ...(has('keeper') ? [11] : [])],
    frames: () => [...(has('looks') ? ['starlit', 'cinder', 'rime'] : []), ...(has('keeper') ? ['lamplit'] : [])],
    loaded: (g: Game) => { g.keeper = has('keeper') },
    left: (g: Game) => void leave(g), back: () => void quiet().catch(() => {}),
    remind: async () => { try { return (await LocalNotifications.requestPermissions()).display === 'granted' } catch { return false } },
    share: async (png: string, file: string, text: string) => {
      const { uri } = await Filesystem.writeFile({ path: file, data: png.slice(png.indexOf(',') + 1), directory: Directory.Cache })
      await Share.share({ text, files: [uri] })
    },
  } satisfies Partial<typeof shell>)
  // play alongside somebody's music, and keep quiet when the phone is on silent
  const sound = (navigator as unknown as { audioSession?: { type: string } }).audioSession
  if (sound) sound.type = 'ambient'
  await opening()
  // the phone can put the app to sleep without telling the page
  void Phone.addListener('pause', () => { if (app.g && !app.fresh) shell.left(app.g) })
  void Phone.addListener('resume', () => { shell.back(); void again() })
  shell.back()
  void rate()
  if (__TRY__) await (await import('./try')).tried()
}
