/** Somebody brand new, who does nothing but what Elder Ottoline says, on a phone and on a tablet: npm run test:guide   (builds first)
 *  SHOTS=<folder> keeps pictures. */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { tsImport } from 'tsx/esm/api'
import { preview } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const server = await preview({ preview: { port: 0, host: '127.0.0.1' }, logLevel: 'silent' }), url = server.resolvedUrls.local[0], b = await chromium.launch()
const dir = mkdtempSync(join(tmpdir(), 'starmend-')); execFileSync('npx', ['tsx', 'tools/saves.ts', dir])
const { pack, unpack } = await tsImport('../src/engine/save.ts', import.meta.url), mid = readFileSync(join(dir, 'mid.txt'), 'utf8')
let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` (${JSON.stringify(got)})`}`); if (!ok) failed++ }
const SIZE = { phone: { width: 390, height: 780 }, tablet: { width: 820, height: 1180 }, small: { width: 320, height: 568 } }
async function on(size, save = '') {
  const c = await b.newContext({ viewport: SIZE[size], hasTouch: true, serviceWorkers: 'block', reducedMotion: 'reduce', deviceScaleFactor: process.env.SHOTS ? 2 : 1 })
  // the clock can be moved on, a little at a time, as if the player had waited
  await c.addInitScript((s) => { const real = Date.now.bind(Date); globalThis.ahead = 0; Date.now = () => real() + globalThis.ahead; if (s && location.protocol.startsWith('http') && !localStorage.getItem('starmend.save')) localStorage.setItem('starmend.save', s) }, save)
  const p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => check(`${size}: no errors: ${e.message}`, false))
  await p.goto(url); await p.waitForSelector(save ? '#main' : '#begin-name')
  return { c, p, shot: async (n) => { if (process.env.SHOTS) { await p.waitForTimeout(500); await p.screenshot({ path: join(process.env.SHOTS, `guide-${size}-${n}.png`) }) } } }
}
const save = (p) => p.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('pagehide')); return JSON.parse(localStorage.getItem('starmend.save').split('|').slice(1).join('|')) })
const says = (p) => p.evaluate(() => document.querySelector('.guide p')?.innerText ?? '')
const tiles = async (p) => { await p.click('.bottom button:last-child'); await p.waitForSelector('.tiles'); const t = await p.locator('.tiles button').evaluateAll((l) => l.map((x) => x.textContent)); const foot = await p.locator('.tocome').innerText().catch(() => ''); return { t, foot } }

async function follow(size) {
  const { c, p, shot } = await on(size)
  await p.fill('#begin-name', 'Pip'); await p.click('.begin .huge'); await p.waitForSelector('.guide')
  check(`${size}: she is there from the first moment`, /awake/.test(await says(p))); await shot('1-hello')
  if (size !== 'tablet') { const { t, foot } = await tiles(p); check(`${size}: the menu is short, and says there is more`, t.length < 12 && /more pages to come/.test(foot), [t, foot]); await shot('menu'); await p.keyboard.press('Escape') }
  await p.evaluate(() => { location.hash = 'skills' }); await p.waitForSelector('.skillgrid'); const few = await p.locator('.skillcard').count(); check(`${size}: only a few skills to begin with`, few > 6 && few < 14, few); await shot('skills')
  const seen = [], t0 = Date.now(); let lit = 0, last = ''
  while (Date.now() - t0 < 55_000) {
    const now = await says(p); if (!now) break
    if (now !== last) { seen.push(now); last = now; await shot(`say-${String(seen.length).padStart(2, '0')}`) }
    // only ever what is glowing, or her own button. A sheet that nothing glows in is one that is finished with
    const glow = p.locator('[data-lit]').filter({ visible: true }).first(), mine = p.locator('.guide .btn.gold')
    if (await glow.count()) { lit++; if (lit < 4) await shot(`lit-${lit}`); await glow.click({ timeout: 3000 }).catch(() => {}) }
    else if (await p.locator('.sheet').count()) await p.keyboard.press('Escape')
    else if (/carry on without it/.test(now) && await p.locator('.skillcard').count()) await p.locator('.skillcard').first().click().then(() => p.locator('.act .hit').first().click())
    else if (await mine.count()) { const bye = /Thank you/.test(await mine.innerText()); await mine.click(); if (bye) { await p.waitForTimeout(900); await shot('bye'); break } }
    else { // she is waiting: so do they, eating when it hurts
      await p.evaluate(() => { globalThis.ahead += 9000 }); const eat = p.locator('.now button[aria-label^="Eat"], .foodbtn').first(); if (await eat.count()) await eat.click().catch(() => {}) }
    await p.waitForTimeout(130)
  }
  const s = await save(p)
  check(`${size}: doing only what she says finishes the first quest`, !!s.questsDone.main_1, [seen, s.quests.main_1])
  check(`${size}: and leaves them armed, fed and at work`, !!s.equip.weapon && !!s.equip.shield && s.task, [s.equip, s.task, seen.at(-1)])
  check(`${size}: she says goodbye with a present`, s.guide.at === -1 && (s.bank.casket_1 ?? 0) >= 1, [s.guide, seen.at(-1)])
  check(`${size}: and is gone`, !(await p.locator('.guide').count())); await shot('after')
  check(`${size}: some pages have opened by now`, s.guide.open.shops && s.guide.open.world && !s.guide.all, s.guide); console.log(`     ${seen.length} things said, ${Math.round((Date.now() - t0) / 1000)} s`)
  await c.close()
}
await Promise.all([follow('phone'), follow('tablet'), (async () => {
  { const { c, p, shot } = await on('small'); await p.click('.begin .huge'); await p.waitForSelector('.guide'); await shot('1'); await p.click('text=I know the way'); await p.waitForSelector('text=You know the way?'); await shot('skip'); await p.click('text=Show me everything now'); await p.waitForTimeout(300)
    check('she can be sent away', !(await p.locator('.guide').count())); const { t, foot } = await tiles(p); check('and everything opened at once', t.length > 24 && !foot, [t.length, foot]); await c.close() }
  { const { c, p } = await on('phone'); await p.click('.begin .huge'); await p.waitForSelector('.guide'); await p.click('text=I know the way'); await p.click('text=Let the game open up'); await p.waitForTimeout(300); const { t } = await tiles(p); check('or only she can go', !(await p.locator('.guide').count()) && t.length < 12, t.length)
    await p.click('.tocome .link'); await p.waitForTimeout(300); check('and the rest be opened from the menu', (await p.locator('.tiles button').count()) > 24); await c.close() }
  { const { c, p } = await on('phone'); await p.click('.begin .huge'); await p.waitForSelector('.guide'); await p.goto(`${url}#fair`); await p.waitForTimeout(500); check('a page that has not opened yet still works from a link', /Fair/i.test(await p.locator('#main').innerText())); const { t } = await tiles(p); check('and is on the menu from then on', t.some((x) => /Fair/i.test(x)), t); await c.close() }
  { const s = unpack(mid); s.last = Date.now(); delete s.guide; const { c, p } = await on('phone', pack(s)); await p.waitForTimeout(1500); check('a hero from before there was a guide is not shown round', !(await p.locator('.guide').count())); const { t, foot } = await tiles(p); check('and has every page, with none of them called new', t.length > 24 && !foot && !t.some((x) => /New$/.test(x)), [t.length, foot]); await c.close() }
})()])
await b.close(); await server.close()
console.log(failed ? `${failed} failed` : 'All good')
process.exit(failed ? 1 : 0)
