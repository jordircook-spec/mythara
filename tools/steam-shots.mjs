/** Ten pictures of play for the Steam page, 1920 by 1080, nothing drawn over them: the game as a player sees it.
 *  npm run build && npx tsx tools/trailer/saves.ts <saves> && node tools/steam-shots.mjs <saves> <out> [one picture's name]
 */
import { mkdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { preview } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const [, , saves, out, only] = process.argv
const web = await preview({ preview: { port: 4644, strictPort: false }, logLevel: 'silent' }), url = web.resolvedUrls.local[0], b = await chromium.launch()
const press = (s, text) => (p) => p.locator(s, text ? { hasText: text } : {}).first().evaluate((e) => e.click())
const SHOTS = [
  ['01-boss', 'late', 'combat-bosses', [press('.foe', 'Smoulderhorn'), 300, press('.sheet .btn.gold'), 9000]],
  ['02-skill', 'mid', 'skill-mining', [press('.act .hit', 'Mithril'), 5200]],
  ['03-world', 'late', 'world', []],
  ['04-kingdom', 'film', 'kingdoms-winnow', [press('.btn.gold', 'Raise it'), 1800]],
  ['05-harbour', 'late', 'harbour', []],
  ['06-sky', 'late', 'sky', []],
  ['07-fair', 'late', 'fair', []],
  ['08-away', 'away', 'home', [], true],
  ['09-bosses', 'late', 'combat-bosses', []],
  ['10-skills', 'late', 'skills', []],
].filter(([n]) => !only || n === only)
mkdirSync(out, { recursive: true })
async function shoot([name, save, at, steps, keep]) {
  const c = await b.newContext({ viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1.25, serviceWorkers: 'block' })
  await c.addInitScript((t) => { if (!localStorage.getItem('starmend.save')) localStorage.setItem('starmend.save', t) }, readFileSync(`${saves}/${save}.txt`, 'utf8'))
  const p = await c.newPage(); p.on('pageerror', (e) => { console.error(name, e.message); process.exitCode = 1 })
  await p.goto(`${url}#${at}`); await p.waitForSelector('#main'); await p.waitForTimeout(1500)
  if (!keep) await p.evaluate(() => document.querySelector('.away .btn')?.click())
  for (const s of steps) await (typeof s === 'number' ? p.waitForTimeout(s) : s(p))
  await p.waitForLoadState('networkidle'); await p.waitForTimeout(900)
  await p.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().endTime < 1e5).map((a) => a.finished.catch(() => {}))))
  await p.evaluate(() => { for (const t of document.querySelectorAll('.toasts')) t.style.display = 'none' })
  await p.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 92 }); await c.close(); console.log(name)
}
await Promise.all([0, 1, 2].map(async (i) => { for (let j = i; j < SHOTS.length; j += 3) await shoot(SHOTS[j]) }))
await b.close(); await web.close()
