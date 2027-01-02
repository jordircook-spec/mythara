/** Opens the built game once, takes the connection away, and opens it again; then puts out an update and counts what it fetches: node tests/offline.mjs   (after npm run build) */
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import { extname, join } from 'node:path'
const { chromium } = createRequire(import.meta.url)('playwright')
const dist = process.env.DIST ?? 'dist', TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' }
// a file put here is what everybody is given instead of the one in the folder: that is how an update is put out
const instead = {}; let asked = []
const server = createServer((q, r) => {
  let f = decodeURIComponent(new URL(q.url, 'http://x').pathname.slice(1)); if (!f || f.endsWith('/')) f += 'index.html'
  asked.push(f); try { const b = instead[f] ?? readFileSync(join(dist, f)); r.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream', 'cache-control': 'no-cache' }); r.end(b) } catch { r.writeHead(404); r.end() }
})
await new Promise((r) => server.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${server.address().port}/`
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(), bad = []
p.on('pageerror', (e) => bad.push(e.message))
const ok = (x, what) => { console.log(x ? 'ok  ' : 'FAIL', what); if (!x) process.exitCode = 1 }
const count = () => p.evaluate(async () => (await (await caches.open('starmend-kept')).keys()).length)
await p.goto(url); await p.fill('#begin-name', 'Wren'); await p.locator('.begin .huge').click()
await p.waitForFunction(() => localStorage.getItem('starmend.offline'), null, { timeout: 90000 }); ok(true, 'the game is kept on the device after the first visit')
const first = asked.filter((f) => f.startsWith('art/')), all = await count(); ok(first.length > 200 && !first.some((f) => f.startsWith('art/battle/')), `everything it needs is there (${all} files), and the big pictures for fights wait until there is a fight`)
await p.goto(`${url}trailer/`); await p.waitForTimeout(400); await p.goto(url) // the page beside the game must not be kept in the game's place
const home = await p.evaluate(async () => { for (const k of await caches.keys()) { const r = await (await caches.open(k)).match('./', { ignoreVary: true }); if (r) return r.text() } return '' })
ok(home.includes('id="app"') && !home.includes('starmend-trailer'), 'watching the trailer leaves the kept game alone')
// an update in which one picture is different and nothing else is
const sw = readFileSync(join(dist, 'sw.js'), 'utf8'), pic = 'art/regions/frostveil.webp', was = sw.match(new RegExp(`"${pic}":"(\\w+)"`))?.[1]
ok(!!was, 'the list knows what is in each picture'); asked = []; instead['sw.js'] = sw.replace(/VERSION = '\w+'/, "VERSION = 'anotherone'").replace(`"${pic}":"${was}"`, `"${pic}":"0123456789"`); instead[pic] = readFileSync(join(dist, 'art/regions/verdant.webp'))
await p.reload()
for (let i = 0; i < 60; i++) { await p.waitForTimeout(500); if (await p.evaluate(async () => (await caches.keys()).includes('starmend-anotherone') && (await (await caches.open('starmend-kept')).keys()).some((r) => r.url.endsWith('?h=0123456789'))).catch(() => false)) break }
await p.waitForTimeout(800)
const again = asked.filter((f) => f.startsWith('art/')); ok(again.length === 1 && again[0] === pic, `an update fetches the one picture that changed, and no others (${again.length})`)
const names = await p.evaluate(async () => (await caches.keys()).join()), left = await count(); ok(left === all && names.split(',').length === 2, `and the old one is thrown away, with the old version (${left}, ${names})`)
await p.reload(); await p.waitForTimeout(1500); await c.setOffline(true); server.closeAllConnections(); await new Promise((r) => server.close(r))
await p.reload(); await p.waitForSelector('nav >> visible=true'); ok(await p.getByText('Wren').filter({ visible: true }).count() > 0, 'it opens with no connection, and the hero is still there')
for (const h of ['world', 'combat', 'skill-mining', 'collections']) { await p.evaluate((h) => { location.hash = h }, h); await p.waitForTimeout(500) }
await p.evaluate(() => { location.hash = 'region-frostveil' }); await p.waitForTimeout(700)
ok(await p.evaluate(() => [...document.images].every((i) => i.naturalWidth > 0)), 'no picture is missing')
// a fight whose big pictures were never fetched is still a fight
await p.evaluate(() => { location.hash = 'combat-meadow_rat' }); await p.waitForTimeout(500); await p.locator('.sheet button', { hasText: /^Fight/ }).first().click(); await p.waitForSelector('.arena .mob', { timeout: 15000 }); ok(true, 'and a fight with no connection still has somebody in it')
ok(!bad.length, bad[0] ?? 'nothing broke'); await b.close(); process.exit()
