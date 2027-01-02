/** Lets the game open with no signal once it has been opened once. Written into the build by vite.config.ts, which fills in the lists.
 *  The page itself is always asked for fresh when there is a connection, so nobody is stuck on an old version.
 *  The pictures live in a store of their own, each under its name and what was in it, so that an update only fetches the ones that changed. */
const VERSION = '__VERSION__', CORE = __CORE__, SUMS = __SUMS__, LATER = /^art\/battle\//
const NAME = `starmend-${VERSION}`, KEPT = 'starmend-kept', BASE = new URL('./', location).href
const key = (f) => `${BASE}${f}?h=${SUMS[f]}`

self.addEventListener('install', (e) => e.waitUntil(caches.open(NAME).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())))
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (/^(starmend|mythara)-/.test(k) && k !== NAME && k !== KEPT) await caches.delete(k)
  // the same game may be kept from another address on this site, and that one looks after its own
  const c = await caches.open(KEPT), now = new Set(Object.keys(SUMS).map(key))
  for (const r of await c.keys()) if (r.url.startsWith(BASE) && !now.has(r.url)) await c.delete(r)
  await self.clients.claim()
})()))
// the pictures come afterwards, a few at a time, so they never hold up the game. The ones for fights are big, and are kept as they are met
self.addEventListener('message', (e) => {
  if (e.data !== 'fill') return
  e.waitUntil((async () => {
    const c = await caches.open(KEPT), had = new Set((await c.keys()).map((r) => r.url)), todo = Object.keys(SUMS).filter((f) => !LATER.test(f)).map(key).filter((k) => !had.has(k))
    let missed = 0
    await Promise.all([0, 1, 2].map(async () => { for (let f = todo.shift(); f; f = todo.shift()) await c.add(f).catch(() => { missed++ }) }))
    e.source?.postMessage(missed ? 'part' : 'ready')
  })())
})
async function kept(f, e) {
  const k = key(f), c = await caches.open(KEPT), hit = await c.match(k, { ignoreVary: true })
  if (hit) return hit
  const r = await fetch(k)
  if (r.ok && r.type === 'basic') { const copy = r.clone(); e.waitUntil(c.put(k, copy).catch(() => { /* no room: it can be asked for again */ })) }
  return r
}
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || u.origin !== location.origin) return
  const f = decodeURIComponent(u.pathname.slice(new URL(BASE).pathname.length))
  if (/^(trailer|setup)\//.test(f)) return // the pages beside the game are not part of it
  if (e.request.mode === 'navigate') {
    // the front page is kept under one name; help and privacy are pages of their own
    const at = /\/(index\.html)?$/.test(u.pathname) ? './' : u.origin + u.pathname
    e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(NAME).then((c) => c.put(at, k))) } return r }).catch(async () => (await caches.match(at, { ignoreVary: true })) ?? (SUMS[f] && (await caches.match(key(f), { ignoreVary: true }))) ?? caches.match('./', { ignoreVary: true })))
    return
  }
  if (SUMS[f]) { e.respondWith(kept(f, e)); return }
  e.respondWith(caches.match(e.request, { ignoreSearch: true, ignoreVary: true }).then((hit) => hit ?? fetch(e.request).then((r) => { if (r.ok && r.type === 'basic') { const k = r.clone(); e.waitUntil(caches.open(NAME).then((c) => c.put(e.request, k))) } return r })))
})
