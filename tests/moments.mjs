/** The big cards that stop you (a kingdom raised, a chest opened, a constellation mended) can be seen on every size of screen.
 *  npm run test:moments   (builds first; needs Playwright's Chromium)
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { preview } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')

const dir = mkdtempSync(join(tmpdir(), 'starmend-')); execFileSync('npx', ['tsx', 'tools/trailer/saves.ts', dir])
const save = readFileSync(join(dir, 'film.txt'), 'utf8')
const [web, browser] = await Promise.all([preview({ preview: { port: 4398, strictPort: false }, logLevel: 'silent' }), chromium.launch()]), url = web.resolvedUrls.local[0]
const CARDS = {
  'a kingdom raised': ['kingdoms-winnow', '.raised', (p) => p.locator('.btn.gold', { hasText: 'Raise it' }).first().click()],
  'a chest opened': ['bank', '.opened', async (p) => { await p.locator('.cell[aria-label*="asket"], .cell[title*="asket"]').first().click(); await p.locator('.sheet .btn', { hasText: /^Open/ }).first().click() }],
  'a constellation mended': ['sky', '.mended', (p) => p.getByText('Put them all back').click()],
}
let failed = 0
await Promise.all([[390, 844], [844, 390], [820, 1180], [1360, 765], [1920, 1080]].map(async ([width, height]) => {
  for (const [name, [page, card, go]] of Object.entries(CARDS)) {
    const c = await browser.newContext({ serviceWorkers: 'block', viewport: { width, height } }); await c.addInitScript((t) => { if (location.protocol.startsWith('http')) localStorage.setItem('starmend.save', t) }, save)
    const p = await c.newPage(); p.setDefaultTimeout(9000); let ok = false, why = ''
    try { await p.goto(`${url}#${page}`); await p.waitForSelector('#main'); await p.waitForTimeout(500); await go(p); await p.waitForSelector(card, { state: 'visible' }); await p.waitForTimeout(500); const b = await p.locator(card).boundingBox(); const v = await p.locator(`.veil:has(${card})`).boundingBox(); ok = b.width > 200 && b.x >= 0 && b.x + b.width <= width + 1 && v.x <= 0 && v.width >= width; why = JSON.stringify([b, v]); if (process.env.SHOTS) await p.screenshot({ path: join(process.env.SHOTS, `moment-${width}-${card.slice(1)}.png`) }) } catch (e) { why = e.message.split('\n')[0] }
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} at ${width} by ${height}${ok ? '' : ` (${why})`}`); if (!ok) failed++; await c.close()
  }
}))
await browser.close(); await web.close(); console.log(failed ? `${failed} failed` : 'every card can be seen'); process.exit(failed ? 1 : 0)
