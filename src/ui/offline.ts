import { toast } from './store'

/** Keeps a copy of the game on the device, so that it opens with no signal. Only for the game on its own page, not inside another. */
export function keep() {
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD || window.top !== window || !/^https?:$/.test(location.protocol)) return
  const go = async () => {
    try {
      navigator.serviceWorker.addEventListener('message', (e) => {
        if (e.data !== 'ready' || localStorage.getItem('starmend.offline')) return
        localStorage.setItem('starmend.offline', '1'); toast({ tone: 'plain', icon: 'items/last_lantern', text: 'Saved to this device', sub: 'Starmend now opens without a signal' })
      })
      // on a metered connection only what is looked at is kept
      const fill = (w?: ServiceWorker | null) => { if (!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData) w?.postMessage('fill') }
      // an update has just taken over: it fetches what has changed straight away, so that the next time it opens it is all there
      navigator.serviceWorker.addEventListener('controllerchange', () => fill(navigator.serviceWorker.controller))
      await navigator.serviceWorker.register('./sw.js'); fill((await navigator.serviceWorker.ready).active)
    } catch { /* private windows and embedded pages may refuse, and the game is fine without it */ }
  }
  setTimeout(go, 6000)
}
