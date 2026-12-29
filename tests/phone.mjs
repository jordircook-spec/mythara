/** The phone version, played in a browser with a pretend App Store: saves, lamp oil, adverts, buying, changing your mind, refunds and reminders.
 *  npm run test:phone   (builds first; needs Playwright's Chromium)
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { preview } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')

const dir = mkdtempSync(join(tmpdir(), 'starmend-')); execFileSync('npx', ['tsx', 'tools/saves.ts', dir])
const mid = readFileSync(join(dir, 'mid.txt'), 'utf8'), away = readFileSync(join(dir, 'away.txt'), 'utf8')
const code = execFileSync('npx', ['tsx', '-e', `import { readFileSync } from 'node:fs'; import { exportSave, unpack } from './src/engine/save'; process.stdout.write(exportSave(unpack(readFileSync('${join(dir, 'mid.txt')}', 'utf8'))!))`]).toString()
const [web, browser] = await Promise.all([preview({ build: { outDir: 'dist-try' }, preview: { port: 4497, strictPort: false }, logLevel: 'silent' }), chromium.launch()]), url = web.resolvedUrls.local[0]
let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` (${JSON.stringify(got)})`}`); if (!ok) failed++ }
const KEEP = 'com.starmendgame.keeper', LOOKS = 'com.starmendgame.looks'
/** one visit: what the pretend App Store does, the save already on the phone, and what to do */
async function visit({ store = {}, save = mid, at = 'lamp', kept = {}, shut = true }, f) {
  const c = await browser.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true })
  await c.addInitScript(([store, save, kept]) => {
    window.CapacitorCustomPlatform = { name: 'ios', plugins: {} }; window.__try = store
    if (sessionStorage.getItem('begun')) return
    sessionStorage.setItem('begun', '1'); if (save) localStorage.setItem('CapacitorStorage.starmend.save', save)
    for (const [k, v] of Object.entries(kept)) localStorage.setItem(`CapacitorStorage.${k}`, v)
  }, [store, save, kept])
  const p = await c.newPage(); p.setDefaultTimeout(8000); const wrong = []; p.on('pageerror', (e) => wrong.push(e.message))
  const on = { p, press: (t) => p.locator('button', { hasText: t }).first().click(), text: () => p.locator('#main').innerText(), toast: () => p.locator('.toasts').innerText(), saved: () => p.evaluate(() => JSON.parse(localStorage.getItem('CapacitorStorage.starmend.save').replace(/^[^|]*\|/, ''))) }
  try { await p.goto(`${url}#${at}`); await p.waitForSelector(save ? '#main' : '.begin'); await p.waitForTimeout(400); const report = p.locator('.away .btn.gold'); if (shut && await report.count()) await report.click(); await f(on) } catch (e) { check(`${at} with ${JSON.stringify(store)}`, false, e.message.split('\n')[0]) }
  if (wrong.length) check('nothing breaks', false, wrong)
  await c.close()
}
const JOBS = [
  () => visit({ save: '', at: 'home' }, async ({ p, press, saved }) => {
    await press('I have a save code'); await p.fill('#begin-code', 'nonsense'); await press('Carry on from it'); check('a wrong code is turned down on the first screen', await p.locator('.begin .no').count() === 1)
    await p.fill('#begin-code', code); await press('Carry on from it'); await p.waitForSelector('#main'); await p.waitForTimeout(400); check('a hero from the browser version comes across', (await saved()).name === 'Wren')
  }),
  () => visit({ save: away, at: 'home', shut: false }, async ({ p, saved }) => {
    const offer = p.locator('.away .btn', { hasText: 'Tell me next time' }); check('reminders are offered after the first time away', await offer.count() === 1); await p.locator('.away .btn.gold').click(); await p.waitForTimeout(200)
    check('and only once', (await saved()).flags.asked_remind === 1 && !(await saved()).settings.remind)
  }),
  () => visit({ save: '', at: 'home' }, async ({ p, press, saved }) => {
    check('only the eight free heroes are offered at the start', await p.locator('.heroes button').count() === 8)
    await p.fill('#begin-name', 'Pip'); await press('Begin'); await p.waitForSelector('#main'); await p.waitForTimeout(500)
    check('a new game is kept in the phone’s own storage', (await saved()).name === 'Pip')
    check('and not in the web page’s', await p.evaluate(() => !localStorage.getItem('starmend.save')))
    await p.reload(); await p.waitForSelector('#main'); check('and it is there after closing', /Pip/.test(await p.locator('.who').innerText()))
  }),
  () => visit({}, async ({ p, press, text, toast }) => {
    check('the lamp starts empty', /Empty/.test(await text()))
    await press('Watch an advert'); await p.waitForTimeout(500)
    check('watching an advert pours two hours', /(2h 0m|1h 59m) left/.test(await text()) && /\+10% experience/.test(await text()), await text())
    for (let i = 0; i < 3; i++) { await press('Watch an advert'); await p.waitForTimeout(450) }
    check('the lamp holds eight hours and no more', /(8h 0m|7h 59m) left/.test(await text()) && await p.locator('button', { hasText: 'The lamp is full' }).isDisabled(), await toast())
  }),
  () => visit({ store: { watch: 'closed' } }, async ({ p, press, text, toast }) => { await press('Watch an advert'); await p.waitForTimeout(400); check('an advert closed early gives nothing, and says so', /Empty/.test(await text()) && /watched to the end/.test(await toast())) }),
  () => visit({ store: { watch: 'none' } }, async ({ p, press, text, toast }) => { await press('Watch an advert'); await p.waitForTimeout(400); check('no advert to show is said plainly', /Empty/.test(await text()) && /no advert to show/.test(await toast())) }),
  () => visit({ store: { watch: 'refused' } }, async ({ p, press, text }) => { await press('Watch an advert'); await p.waitForTimeout(400); check('no consent, no advert', /Empty/.test(await text())) }),
  () => visit({}, async ({ p, press, text, toast }) => {
    check('prices come from the App Store', /£4\.99/.test(await text()) && /£2\.99/.test(await text()) && /£0\.99/.test(await text()))
    await press('£4.99'); await p.waitForTimeout(500)
    check('buying Lantern Keeper lights the lamp for good', /never needs filling/.test(await text()) && !/Watch an advert/.test(await text()), await text())
    check('and says thank you once', (await toast()).match(/Thank you/g)?.length === 1)
    await p.evaluate(() => { location.hash = 'character' }); await press('Change how you look'); await p.waitForTimeout(200)
    check('and the Lamplighter can be worn', await p.locator('.sheet .heroes').first().locator('button').count() === 9 && await p.locator('.sheet', { hasText: 'Lamplit Frame' }).count() === 1)
  }),
  () => visit({}, async ({ p, press }) => { await press('£2.99'); await p.waitForTimeout(500); await p.evaluate(() => { location.hash = 'character' }); await press('Change how you look'); await p.waitForTimeout(200); check('three more heroes means three more heroes', await p.locator('.sheet .heroes').first().locator('button').count() === 11) }),
  () => visit({ store: { buy: 'cancelled' } }, async ({ p, press, text }) => { await press('£4.99'); await p.waitForTimeout(400); check('changing your mind buys nothing', /£4\.99/.test(await text()) && /Watch an advert/.test(await text())) }),
  () => visit({ store: { buy: 'pending' } }, async ({ p, press, text, toast }) => { await press('£4.99'); await p.waitForTimeout(400); check('a purchase waiting for a parent gives nothing yet, and says so', /£4\.99/.test(await text()) && /approve/.test(await toast())) }),
  () => visit({ store: { buy: 'pending' } }, async ({ p, press, text, toast }) => {
    await press('£2.99'); await p.waitForTimeout(400)
    await p.evaluate((id) => window.__try.news({ id, gone: false }), LOOKS); await p.waitForTimeout(300)  // Apple's own list does not have it yet
    check('when the parent says yes, it turns up by itself, with thanks', !/£2\.99/.test(await text()) && /Yours\./.test(await text()) && /new heroes are under Character/.test(await toast()), await toast())
    await p.evaluate((id) => window.__try.news({ id, gone: true }), LOOKS); await p.waitForTimeout(300)
    check('and a refund puts it back in the shop', /£2\.99/.test(await text()))
  }),
  () => visit({ store: { buy: 'pending' } }, async ({ p, press, text, toast }) => {
    await press('£4.99'); await p.waitForTimeout(400)
    await p.evaluate((id) => { window.__try.owned = [id]; document.dispatchEvent(new Event('visibilitychange')) }, KEEP); await p.waitForTimeout(400)
    check('a yes that nobody announced is found on coming back to the game', /never needs filling/.test(await text()) && /always lit now/.test(await toast()), await toast())
  }),
  () => visit({ store: { buy: 'bought' } }, async ({ p, press, text, toast }) => { await press('£0.99'); await p.waitForTimeout(400); check('a tip is thanked and changes nothing', /Thank you/.test(await toast()) && /Watch an advert/.test(await text()) && /£0\.99/.test(await text())) }),
  () => visit({ kept: { owned: JSON.stringify([KEEP]) }, store: { owned: [] } }, async ({ p, text }) => { await p.waitForTimeout(300); check('a refund takes it back', /Watch an advert/.test(await text())) }),
  () => visit({ store: { owned: [KEEP, LOOKS] } }, async ({ p, press, text, toast }) => { await p.waitForTimeout(300); check('what was bought is there on a new phone', /never needs filling/.test(await text())); await press('Restore what I bought'); await p.waitForTimeout(400); check('and Restore says so', /is back/.test(await toast())) }),
  () => visit({ store: { prices: false } }, async ({ p, text }) => { await p.waitForTimeout(300); check('with no App Store there is nothing to press', /not answering/.test(await text()) && await p.locator('button', { hasText: '£' }).count() === 0) }),
  () => visit({ at: 'options' }, async ({ p, text, saved }) => {
    const t = await text(); check('the phone has its own settings', /On this phone/.test(t) && !/On a keyboard/.test(t))
    await p.uncheck('#set-buzz'); await p.waitForTimeout(200); check('vibration can be switched off', (await saved()).settings.buzz === false)
  }),
  () => visit({ at: 'home' }, async ({ p }) => {
    const said = []
    for (const at of ['home', 'options', 'lamp', 'character', 'scores', 'season', 'shops', 'world', 'quests', 'sky', 'fair', 'harbour']) { await p.evaluate((h) => { location.hash = h }, at); await p.waitForTimeout(120); if (/\b(Steam|Android|browser)\b/i.test((await p.locator('#main').innerText()).replace(/to and from the browser version/, ''))) said.push(at) }
    check('no page talks about other shops or browsers', !said.length, said)
    check('nothing is wider than the screen', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }),
]
for (let i = 0; i < JOBS.length; i += 4) await Promise.all(JOBS.slice(i, i + 4).map((f) => f()))
await browser.close(); await web.close(); console.log(failed ? `${failed} failed` : 'the phone version works'); process.exit(failed ? 1 : 0)
