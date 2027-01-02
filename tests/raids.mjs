/** The raids in a real browser: choosing who goes, fighting one all the way, the chest, the cart, and coming back to a fight after closing the game.
 *  npm run test:raids   (builds first; needs Playwright's Chromium)
 *  SHOTS=<folder> keeps pictures, WIDE=1 on a tablet, ONLY=<part of a name> runs some of it.
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { preview } from 'vite'
import { tsImport } from 'tsx/esm/api'
const { chromium } = createRequire(import.meta.url)('playwright')

const dir = mkdtempSync(join(tmpdir(), 'starmend-'))
execFileSync('npx', ['tsx', 'tools/saves.ts', dir])
const ts = (f) => tsImport(f, import.meta.url)
const [{ pack, unpack }, { Game }, P, M, R, { RAIDS, PIECES }, web, browser] = await Promise.all([ts('../src/engine/save.ts'), ts('../src/engine/game.ts'), ts('../src/engine/paths.ts'), ts('../src/engine/muster.ts'), ts('../src/engine/raid.ts'), ts('../src/data/raids.ts'), preview({ preview: { port: 0 } }), chromium.launch()])
const url = web.resolvedUrls.local[0]
let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` (${JSON.stringify(got)?.slice(0, 600)})`}`); if (!ok) failed++ }
const load = (f, path = 'ranger', lv = 20) => { const s = unpack(readFileSync(join(dir, f), 'utf8')); s.last = Date.now(); s.task = null; s.fight = null; for (const k of ['paths', 'raids', 'wars']) s.stats[`news:${k}`] = 1; if (path) { const g = new Game(s); P.walk(g, path); s.path.xp[path] = P.pathNeed(lv) } return s }
async function open(save, hash = 'raids', still = true) {
  const c = await browser.newContext({ serviceWorkers: 'block', viewport: process.env.WIDE ? { width: 1180, height: 820 } : { width: 390, height: 844 }, deviceScaleFactor: process.env.SHOTS ? 2 : 1, hasTouch: true, ...(still && { reducedMotion: 'reduce' }) })
  c.setDefaultTimeout(9000)
  const p = await c.newPage()
  p.on('pageerror', (e) => check(`no errors: ${e.message}`, false))
  p.on('console', (m) => { if (m.type() === 'error' && !/404|ERR_|Failed to load/.test(m.text())) check(`nothing wrong in the console: ${m.text().slice(0, 200)}`, false) })
  await p.route(/supabase\.co/, (r) => r.abort())
  await p.goto(`${url}privacy.html`); await p.evaluate((t) => localStorage.setItem('starmend.save', t), pack(save))
  await p.goto(`${url}#${hash}`); await p.waitForSelector('#main'); await p.waitForTimeout(350)
  return p
}
const text = (p, s = '#main') => p.locator(s).first().innerText()
const shot = async (p, n) => { if (process.env.SHOTS) { await p.waitForTimeout(450); const hush = process.env.QUIET && await p.addStyleTag({ content: '.toasts{display:none!important}' }); await p.screenshot({ path: join(process.env.SHOTS, `raid-${process.env.WIDE ? 'wide' : 'phone'}-${n}.png`) }); if (hush) await hush.evaluate((e) => e.remove()) } }
const fits = (p, s = '#main') => p.evaluate((q) => { const m = document.querySelector(q); return m.scrollWidth <= m.clientWidth + 1 }, s)
const saved = async (p) => { await p.evaluate(() => dispatchEvent(new Event('pagehide'))); return unpack(await p.evaluate(() => localStorage.getItem('starmend.save'))) }

const parts = {
  async list() {
    const p = await open(load('mid.txt', null))
    check('somebody with no path is told to choose one first', /Choose a hero path/.test(await text(p)) && await p.locator('.bigcard:not(:disabled)').count() === 0, await text(p))
    await p.click('button:has-text("Choose a hero path")'); check('and is taken there', /#path/.test(p.url())); await p.context().close()
    const q = await open(load('peak.txt')); check('all four are on the page, and it fits', await q.locator('.bigcard').count() === 4 && await fits(q)); await q.waitForTimeout(700); await shot(q, 'list')
    await q.click('text=How does it work?'); await q.waitForSelector('.howlist'); check('the rules are explained, with every kind of thing it does', await q.locator('.sheet .rowcard').count() === 15 && await fits(q, '.sheet .body')); await q.keyboard.press('Escape'); await q.waitForTimeout(250)
    await q.click('.tabs >> text=The cart'); check('the cart has all twenty-four, and none can be had yet', await q.locator('.ware').count() === PIECES.length && await fits(q)); await shot(q, 'cart')
    await q.locator('.ware').first().click(); check('something from somebody not beaten cannot be bought', await q.locator('.sheet footer button').first().isDisabled()); await q.context().close()
  },
  async party() {
    const p = await open(load('mid.txt', 'mage'))
    await p.locator('.bigcard:not(:disabled)').first().click(); await p.waitForSelector('.fourpick'); await p.waitForTimeout(700); await shot(p, 'party')
    check('four are going, and the stars after the first are shut', await p.locator('.fourpick>*').count() === 4 && await p.locator('.starpick button:not(:disabled)').count() === 1 && await fits(p, '.sheet .body'))
    const was = await text(p, '.fourpick'); await p.locator('.fourpick button').nth(2).click(); await p.click('.sheet .rowcard:has-text("Hob Merrin")'); await p.waitForSelector('.fourpick')
    check('anybody can be swapped for somebody else', /Hob Merrin/.test(await text(p, '.fourpick')) && was !== await text(p, '.fourpick'))
    await p.locator('.fourpick button').nth(0).click(); await p.click('.sheet .rowcard:has-text("Hob Merrin")'); await p.waitForSelector('.fourpick')
    check('nobody can go twice', (await text(p, '.fourpick')).match(/Hob Merrin/g).length === 1, await text(p, '.fourpick'))
    await p.click('text=Off we go'); await p.waitForSelector('.raidpage'); const s = await saved(p)
    check('and off they go, the same four', s.raid.now?.setup.seats.length === 4 && s.raid.now.setup.seats[0].path === 'mage' && s.raid.now.setup.seats.some((x) => x.npc === 'hob'), s.raid.now); await p.context().close()
  },
  async fight() {
    const s = load('peak.txt', 'ranger', 30), p = await open(s, 'raids', false)
    await p.locator('.bigcard').first().click(); await p.click('text=Off we go'); await p.waitForSelector('.coming')
    const t = await text(p); check('it says what is coming, and to whom', /What is coming/.test(t) && await p.locator('.hero4').count() === 4 && await fits(p), t); await shot(p, 'fight')
    check('every move is there, with what it does', await p.locator('.moves button').count() === 5, await p.locator('.moves button').count()); check('there is an idea for somebody new', await p.locator('.moves .idea').count() === 1)
    await p.click('text=Hide ideas'); check('which can be turned off', await p.locator('.moves .idea').count() === 0)
    await p.click('text=Faster'); await p.click('.moves button:has(b:text-is("Strike"))'); await p.waitForTimeout(500); await shot(p, 'round'); await p.waitForSelector('.coming', { timeout: 20000 })
    let x = await saved(p); check('a round is played, and kept', x.raid.now.rounds.length === 1 && x.raid.now.rounds[0][0] === 'strike', x.raid.now?.rounds)
    await p.locator('.moves .trick:not(:disabled)').first().click(); await p.waitForTimeout(100); await p.reload(); await p.waitForSelector('.coming')
    x = await saved(p); const f = R.replay(x.raid.now.setup, x.raid.now.rounds); check('closing the game in the middle of a round loses nothing', x.raid.now.rounds.length === 2 && f.round === 3 && (await text(p)).includes('Round 3'), [f.round, await text(p, '.raidview')])
    await p.click('text=Faster'); await p.click('text=Play it for me'); let seen = false
    for (let i = 0; i < 400 && !await p.locator('.afterbout').count(); i++) { await p.waitForTimeout(150); if (!seen && await p.locator('.stagename').count()) { seen = true; await shot(p, 'stage') } }
    check('it goes through its stages', seen); x = await saved(p); const won = x.raid.won.stook === 1
    check('a hero who is far too good for it wins', won && x.raid.best.stook === 1 && !x.raid.now, x.raid); const b = await text(p, '.afterbout'); await shot(p, 'after')
    check('the first win always has a piece in it, and coins', /In the chest/.test(b) && RAIDS[0].loot.some((id) => x.bank[id]) && x.bank.muster_coin > 0 && await fits(p), b)
    await p.click('text=Back to the fire'); await p.waitForSelector('.bigcard'); check('back at the fire', await p.locator('.bigcard .rstars .lit').count() === 1)
    await p.locator('.bigcard').first().click(); check('two stars are open now', await p.locator('.starpick button:not(:disabled)').count() === 2 && /opened today/.test(await text(p, '.sheet'))); await p.context().close()
  },
  async cart() {
    const s = load('peak.txt'); s.raid.won.stook = 3; s.bank.muster_coin = 100; s.order.push('muster_coin'); const p = await open(s, 'raids-cart')
    await p.click('.ware:has-text("The Crowscarer")'); await p.click('.sheet footer >> text=Buy for'); await p.waitForTimeout(300); const x = await saved(p)
    check('coins buy a piece, once', x.bank.crowscarer === 1 && x.bank.muster_coin === 41 && !/Buy for/.test(await text(p, '.sheet footer')), [x.bank.crowscarer, x.bank.muster_coin])
    await p.click('text=Look at it'); await p.waitForTimeout(250); check('and it can be looked at and worn', /Crowscarer/.test(await text(p, '.sheet')) && !/Sell/.test(await text(p, '.sheet')), await text(p, '.sheet')); await shot(p, 'piece'); await p.context().close()
  },
}
const only = process.env.ONLY?.split(','), run = Object.entries(parts).filter(([k]) => !only || only.includes(k))
await Promise.all(run.map(([k, f]) => f().catch((e) => check(`${k}: ${e.message.split('\n')[0]}`, false))))
await browser.close(); web.httpServer.close()
console.log(failed ? `${failed} failed` : 'All good')
process.exit(failed ? 1 : 0)
