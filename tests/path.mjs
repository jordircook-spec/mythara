/** Taking up a hero path, using its moves in a fight, and wearing what comes with it, in a real browser.
 *  npm run test:path   (builds first; needs Playwright's Chromium)
 *  SHOTS=<folder> keeps pictures, WIDE=1 on a tablet.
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
const [{ pack, unpack }, { Game }, P, { PATHS }, { OUTFITS, skinOf }, web, browser] = await Promise.all([ts('../src/engine/save.ts'), ts('../src/engine/game.ts'), ts('../src/engine/paths.ts'), ts('../src/data/paths.ts'), ts('../src/data/outfits.ts'), preview({ preview: { port: 0, host: '127.0.0.1' }, logLevel: 'silent' }), chromium.launch()])
const url = web.resolvedUrls.local[0]
let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` (${JSON.stringify(got)?.slice(0, 600)})`}`); if (!ok) failed++ }
const load = (f) => { const s = unpack(readFileSync(join(dir, f), 'utf8')); s.last = Date.now(); return s }
async function open(save, hash = 'home', raw = '') {
  const c = await browser.newContext({ serviceWorkers: 'block', viewport: process.env.WIDE ? { width: 1180, height: 820 } : { width: 390, height: 844 }, deviceScaleFactor: process.env.SHOTS ? 2 : 1, hasTouch: true })
  c.setDefaultTimeout(9000)
  const p = await c.newPage()
  p.on('pageerror', (e) => check(`no errors: ${e.message}`, false))
  p.on('console', (m) => { if (m.type() === 'error' && !/404|ERR_|Failed to load/.test(m.text())) check(`nothing wrong in the console: ${m.text().slice(0, 200)}`, false) })
  await p.route(/supabase\.co/, (r) => r.abort())
  await p.goto(`${url}privacy.html`); await p.evaluate((t) => localStorage.setItem('starmend.save', t), raw || pack(save))
  await p.goto(`${url}#${hash}`); await p.waitForSelector('#main'); await p.waitForTimeout(350)
  return p
}
const text = (p, s = '#main') => p.locator(s).first().innerText()
const shot = async (p, n) => { if (process.env.SHOTS) { await p.waitForTimeout(500); const hush = process.env.QUIET && await p.addStyleTag({ content: '.toasts{display:none!important}' }); await p.screenshot({ path: join(process.env.SHOTS, `path-${process.env.WIDE ? 'wide' : 'phone'}-${n}.png`) }); if (hush) await hush.evaluate((e) => e.remove()) } }
const fits = (p, s = '#main') => p.evaluate((q) => { const m = document.querySelector(q); return m.scrollWidth <= m.clientWidth + 1 }, s)
const saved = async (p) => { await p.evaluate(() => dispatchEvent(new Event('pagehide'))); return unpack(await p.evaluate(() => localStorage.getItem('starmend.save'))) }

async function choosing() {
  const s = load('mid.txt'); s.stats['news:paths'] = 1; s.task = null; s.fight = null
  const p = await open(s)
  check('somebody without a path is asked about it at home', await p.locator('.pathtip').count() === 1); await p.locator('.pathtip').scrollIntoViewIfNeeded(); await shot(p, 'tip')
  await p.click('.pathtip'); await p.waitForSelector('.pathcards')
  check('there are six to choose from, and they fit', await p.locator('.pathcards button').count() === 6 && await fits(p)); await shot(p, 'choose')
  for (const x of PATHS) {
    await p.click(`.pathcards button:has(b:text-is("${x.name}"))`); await p.waitForSelector('.pathtop')
    const t = await text(p, '.sheet'); check(`${x.name}: says what the moves are and what to expect`, x.moves.every((m) => t.includes(m.name)) && x.steps.every((m) => t.includes(m.name)) && await fits(p, '.sheet .body'), t)
    if (['knight', 'keeper'].includes(x.id)) await shot(p, `sheet-${x.id}`)
    await p.keyboard.press('Escape'); await p.waitForTimeout(260)
  }
  await p.click('.pathcards button:has(b:text-is("Ranger"))'); await p.click('text=Be a Ranger'); await p.waitForSelector('.reveal'); await shot(p, 'chosen')
  await p.click('.sheet >> text=Wear it'); await p.waitForTimeout(300)
  let t = await saved(p); check('choosing one is kept, and so is the outfit that comes with it', t.path.id === 'ranger' && t.look.skin === skinOf('ranger') && t.outfits.ranger === 2, [t.path, t.look, t.outfits])
  check('and the page is about that path now', /Path level 1/.test(await text(p)) && await fits(p), await text(p)); await shot(p, 'mine')
  await p.click('text=Have a look'); check('the other five can still be looked at', await p.locator('.pathcards button').count() === 5)
  await p.goto(`${url}#home`); await p.waitForTimeout(200); check('nobody is asked twice', await p.locator('.pathtip').count() === 0)
}
async function fighting() {
  const s = load('peak.txt'), g = new Game(s); s.stats['news:paths'] = 1; s.task = null; s.fight = null; P.walk(g, 'mage'); s.path.xp.mage = P.pathNeed(20); s.auto.moves = false; s.food = [{ id: 'abyssmaw', n: 9000 }, null]; s.last = Date.now()
  g.start({ kind: 'fight', id: 'void_gazer' })
  const p = await open(s, 'combat'); await p.waitForSelector('.movesrow')
  check('the moves are in the fight', await p.locator('.movesrow button').count() === 3 && await fits(p), await text(p))
  check('one that is not learned yet says when it will be', /Level 25/.test(await p.locator('.movesrow button').nth(2).innerText()), await text(p, '.movesrow'))
  const two = p.locator('.movesrow button').nth(1); await p.locator('.movesrow').scrollIntoViewIfNeeded()
  for (let i = 0; i < 40 && !/ready/.test(await two.getAttribute('class')); i++) await p.waitForTimeout(250)
  for (let i = 0; i < 20; i++) { await two.click(); await p.waitForTimeout(120); if (/\d+s/.test(await two.innerText())) break; await p.waitForTimeout(300) }
  check('pressing one uses it, and then it has to be waited for', /\d+s/.test(await two.innerText()), await two.innerText()); await shot(p, 'fight')
  const used = (await saved(p)).stats.moves; check('and it was used once', used === 1, used)
  await p.waitForTimeout(1500); check('nothing is used by itself when that is off', (await saved(p)).stats.moves === 1)
  await p.goto(`${url}#path`); await p.waitForSelector('#own-moves'); await p.check('#own-moves'); await shot(p, 'walking')
  await p.waitForTimeout(3500); const after = (await saved(p)).stats.moves; check('and everything is when it is on', after > 1, after)
  await p.goto(`${url}#path-knight`); await p.waitForSelector('.pathtop'); check('a path cannot be changed in the middle of a fight', /Finish the fight first/.test(await text(p, '.sheet')))
}
async function wearing() {
  const s = load('peak.txt'); s.stats['news:paths'] = 1; s.outfits = {}; s.look.skin = 0
  const p = await open(s, 'character-outfits'); await p.waitForSelector('.outfits'); await p.waitForTimeout(500)
  check('every outfit is there to be seen', await p.locator('.outfit').count() === OUTFITS.length && await fits(p), await p.locator('.outfit').count()); await shot(p, 'outfits')
  const got = p.locator('.outfit:not(.shut)'), n = await got.count(); check('a hero who has done a lot is owed some at once', n > 3, n)
  await got.first().click(); await p.waitForSelector('.reveal'); await shot(p, 'outfit'); await p.click('.sheet >> text=Wear it'); await p.waitForTimeout(200)
  let t = await saved(p); const on = t.look.skin; check('one can be worn', on >= 12, on)
  await p.click('.sheet >> text=Wear something else'); await p.waitForTimeout(400); check('and the old heroes are still there', await p.locator('.sheet .skins button, .sheet .looks button, .sheet button').count() >= 12); await shot(p, 'look')
  await p.keyboard.press('Escape'); await p.waitForTimeout(300)
  const shut = p.locator('.outfit.shut'); if (await shut.count()) { await shut.first().click(); await p.waitForSelector('.reveal'); check('one that is not earned cannot be worn, and says how', await p.locator('.sheet >> text=Wear it').count() === 0 && await p.locator('.lockline').count() === 1); await shot(p, 'locked') }
  await p.reload(); await p.waitForSelector('#main'); t = await saved(p); check('it is still on after closing the game', t.look.skin === on, t.look.skin)
}
/** a save from the game that is live today */
async function older() {
  const s = load('mid.txt'); delete s.path; delete s.outfits; delete s.auto.moves; s.look.skin = 5
  const p = await open(s, 'home'); check('a save from before there were paths opens', /\S/.test(await text(p)))
  check('and is told what is new, the newest first', /New: glims/i.test(await text(p, '.shares')), await text(p)); await p.click('.shares >> text=Got it'); await p.waitForTimeout(300); check('and then the one before', /fights worth watching/i.test(await text(p, '.shares')), await text(p)); await p.click('.shares >> text=Got it'); await p.waitForTimeout(300); check('and then the thing before that', /the Eternal Trials/i.test(await text(p, '.shares')), await text(p)); await shot(p, 'news')
  const t = await saved(p); check('with the same hero in it', t.look.skin === 5 && t.path.id === null && t.name === s.name && t.gold >= s.gold)
}
await Promise.all([choosing(), fighting(), wearing(), older()])
await browser.close(); await web.close()
console.log(failed ? `${failed} FAILED` : 'hero paths and outfits all work'); process.exit(failed ? 1 : 0)
