/** Every page, pictured, to be looked at: node tests/looks.mjs <folder> [phone|ipad|wide] [only, a pattern]
 *  It is not a test, but it does say when something sticks out of the side of a page. Build first. */
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { preview } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const [out = 'looks', size = 'phone', only = '.'] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const SIZE = { phone: { width: 390, height: 844 }, ipad: { width: 820, height: 1180 }, wide: { width: 1180, height: 820 }, desk: { width: 1440, height: 900 }, side: { width: 844, height: 390 }, small: { width: 320, height: 568 } }[size]
const PAGES = 'home trials trials-week trials-lost skills skill-woodcutting skill-smithing skill-farming skill-prayer skill-attack skill-berserking skill-assassination skill-cartography combat combat-meadow_rat combat-spells combat-prayers combat-bosses dungeons dungeons-expeditions raids raids-cart hunt bestiary inventory equipment glims bank table shops shops-upgrades shops-winnow character builds builds-callings builds-specs builds-saved builds-mining character-outfits character-house path pets arena arena-team door quests quests-people quests-choices quests-post season achievements collections almanac world region-hearthmere region-frostveil kingdoms kingdoms-winnow harbour guilds guilds-explorers fair fair-whack sky sky-letters sky-works clan races event scores options'.split(' ').filter((p) => new RegExp(only).test(p))
const dir = mkdtempSync(join(tmpdir(), 'starmend-')); execFileSync('npx', ['tsx', 'tools/saves.ts', dir])
const save = readFileSync(join(dir, `${process.env.SAVE ?? 'mid'}.txt`), 'utf8')
const server = await preview({ preview: { port: 4399, strictPort: false }, logLevel: 'silent' }), url = server.resolvedUrls.local[0], browser = await chromium.launch()
let at = 0
await Promise.all(Array.from({ length: 4 }, async () => {
  const c = await browser.newContext({ serviceWorkers: 'block', viewport: SIZE, deviceScaleFactor: +(process.env.DPR ?? 1), hasTouch: size !== 'desk', reducedMotion: 'reduce' })
  await c.addInitScript((t) => { if (location.protocol.startsWith('http')) { if (!localStorage.getItem('starmend.save')) localStorage.setItem('starmend.save', t); globalThis.starmendScores = null } }, save)
  const p = await c.newPage(); p.on('pageerror', (e) => console.log('ERROR', e.message))
  await p.goto(`${url}#home`); await p.waitForSelector('#main'); await p.waitForTimeout(7500)
  while (at < PAGES.length) {
    const page = PAGES[at++]
    await p.keyboard.press('Escape'); await p.evaluate((h) => { location.hash = h }, page); await p.waitForTimeout(500)
    await p.waitForFunction(() => [...document.images].every((i) => i.complete || i.loading === 'lazy'), null, { timeout: 4000 }).catch(() => {})
    const over = await p.evaluate(() => { const w = innerWidth; return [...document.querySelectorAll('#main *')].filter((e) => { const r = e.getBoundingClientRect(); if (!(r.width && r.right > w + 1)) return false; for (let x = e.parentElement; x && x.id !== 'main'; x = x.parentElement) { const o = getComputedStyle(x); if (/auto|scroll|hidden|clip/.test(o.overflowX)) return false } return true }).slice(0, 2).map((e) => `${e.tagName}.${e.className}`) })
    if (over.length) console.log(page, 'sticks out:', over.join(' '))
    await p.screenshot({ path: join(out, `${page}.png`) })
  }
}))
await browser.close(); await server.close(); process.exit(0)
