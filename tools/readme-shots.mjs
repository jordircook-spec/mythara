/** The phone pictures on the GitHub page. Build first.
 *  npx tsx tools/trailer/saves.ts <saves> ; node tools/readme-shots.mjs <saves> [only, a pattern]
 *  The ones with other people or other moments in them come from the tests:
 *  QUIET=1 SHOTS=<folder> node tests/callers.mjs (and raids, together, journal, path, warpage) ; node tools/readme-shots.mjs from <folder> */
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { preview } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const [, , saves, arg = '.'] = process.argv, OUT = 'docs/readme', b = await chromium.launch()
const c0 = { viewport: { width: 390, height: 780 }, deviceScaleFactor: 2 }, jpg = { type: 'jpeg', quality: 84 }
if (saves === 'from') {
  const TAKEN = { '13-clan': 'clan-6-half', '14-giant': 'clan-9-giant', '15-event': 'event-1', '16-race': 'race-3-running', '17-door': 'visit-thief', '18-ring': 'bout-start', '19-team': 'ring-team', '20-rules': 'heroes-begin', '21-path': 'path-phone-choose', '23-raid': 'raid-phone-stage', '24-war': 'war-phone-3-war', '26-ask': 'ask', '27-letter': 'letter', '30-tower': 'trials-tower', '31-gallery': 'trials-keeper', '32-keeper': 'trials-fight', '33-lost': 'trials-lost' }
  const p = await (await b.newContext(c0)).newPage()
  for (const [to, from] of Object.entries(TAKEN)) {
    const f = `${arg}/${from}.png`; if (!existsSync(f)) { console.log('no', f); continue }
    await p.setContent(`<body style="margin:0;background:#090812"><img style="width:390px;display:block" src="data:image/png;base64,${readFileSync(f).toString('base64')}">`); await p.waitForFunction(() => document.images[0].complete)
    await p.screenshot({ path: `${OUT}/${to}.jpg`, ...jpg })
  }
  await b.close(); process.exit(0)
}
const press = (s, hasText) => (p) => p.locator(s, hasText ? { hasText } : {}).first().evaluate((e) => e.click())
const SHOTS = [
  ['1-skills', 'mid', 'skill-mining', [press('.act .hit', 'Mithril'), 5200]],
  ['2-combat', 'late', 'combat-bosses', [press('.foe', 'Smoulderhorn'), 300, press('.sheet .btn.gold'), 8000]],
  ['3-world', 'late', 'world', []],
  ['29-hero', 'late', 'equipment', []],
  ['5-quest', 'mid', 'quests-side_farm', []],
  ['6-away', 'away', 'home', [], true],
  ['7-sky', 'late', 'sky', [press('.btn', 'Put one back'), 2600]],
  ['8-plan', 'plan', 'home', [(p) => p.click('[title="Find anything"]'), 400, (p) => p.fill('#find', 'Celestial Longsword'), 500, (p) => p.keyboard.press('Enter'), 700, press('.sheet .btn', 'Plan it'), 700]],
  ['9-kingdom', 'late', 'kingdoms-winnow', []],
  ['10-fair', 'late', 'fair', []],
  ['11-harbour', 'late', 'harbour', []],
  ['12-hunt', 'late', 'hunt', []],
  ['22-outfits', 'late', 'character-outfits', []],
  ['25-pennyfall', 'late', 'region-pennyfall', []],
  ['28-below', 'late', 'world', [(p) => p.evaluate(() => document.querySelector('.below')?.scrollIntoView({ block: 'center' })), 400]],
].filter(([n]) => new RegExp(arg).test(n))
const web = await preview({ preview: { port: 4655, strictPort: false }, logLevel: 'silent' }), url = web.resolvedUrls.local[0]
await Promise.all([0, 1, 2, 3].map(async (i) => { for (let j = i; j < SHOTS.length; j += 4) {
  const [name, save, at, steps, keep] = SHOTS[j], c = await b.newContext({ ...c0, serviceWorkers: 'block', hasTouch: true })
  await c.addInitScript((t) => { if (!localStorage.getItem('starmend.save')) localStorage.setItem('starmend.save', t); globalThis.starmendScores = null }, readFileSync(`${saves}/${save}.txt`, 'utf8'))
  const p = await c.newPage(); p.on('pageerror', (e) => { console.error(name, e.message); process.exitCode = 1 })
  await p.goto(`${url}#${at}`); await p.waitForSelector('#main'); await p.waitForTimeout(1500)
  if (!keep) await p.evaluate(() => document.querySelector('.away .btn')?.click())
  await p.waitForTimeout(1200)
  for (const s of steps) await (typeof s === 'number' ? p.waitForTimeout(s) : s(p))
  await p.addStyleTag({ content: '.toasts{display:none!important}' }); await p.waitForLoadState('networkidle'); await p.waitForTimeout(900)
  await p.screenshot({ path: `${OUT}/${name}.jpg`, ...jpg }); await c.close()
} }))
await b.close(); await web.close(); process.exit(process.exitCode ?? 0)
