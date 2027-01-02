/** Visitors, the Pet Ring, and more than one hero, played in a real browser.
 *  npm run test:callers   (builds first; needs Playwright's Chromium)
 *  SHOTS=<folder> keeps pictures, WIDE=1 on a tablet, ONLY=door|ring|heroes for one part.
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
const [{ pack, unpack }, { Game }, D, A, { VISITORS }, { RIVALS }, { RIDDLES }, web, browser] = await Promise.all([ts('../src/engine/save.ts'), ts('../src/engine/game.ts'), ts('../src/engine/door.ts'), ts('../src/engine/arena.ts'), ts('../src/data/visitors.ts'), ts('../src/data/arena.ts'), ts('../src/data/visitors.ts'), preview({ preview: { port: 4431, strictPort: false }, logLevel: 'silent' }), chromium.launch()])
const url = web.resolvedUrls.local[0], only = process.env.ONLY
let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` (${JSON.stringify(got)?.slice(0, 600)})`}`); if (!ok) failed++ }
const load = (f) => unpack(readFileSync(join(dir, f), 'utf8'))
/** a page with a save in it, changed first if need be */
async function open(save, hash = 'home', more = {}) {
  const c = await browser.newContext({ serviceWorkers: 'block', viewport: process.env.WIDE ? { width: 1180, height: 820 } : { width: 390, height: 844 }, deviceScaleFactor: process.env.SHOTS ? 2 : 1, hasTouch: true })
  c.setDefaultTimeout(9000)
  const p = await c.newPage()
  p.on('pageerror', (e) => check(`no errors: ${e.message}`, false))
  p.on('console', (m) => { if (m.type() === 'error' && !/404|ERR_|Failed to load/.test(m.text())) check(`nothing wrong in the console: ${m.text().slice(0, 200)}`, false) })
  await p.route(/supabase\.co/, (r) => r.abort())
  await p.goto(`${url}privacy.html`)
  if (save) await p.evaluate(([t, m]) => { localStorage.setItem('starmend.save', t); for (const k in m) localStorage.setItem(k, m[k]) }, [pack(save), more])
  await p.goto(`${url}#${hash}`)
  if (save) await p.waitForSelector('#main'); else await p.waitForSelector('#begin-name')
  await p.waitForTimeout(350)
  return p
}
const text = (p, s = '#main') => p.locator(s).first().innerText()
const shot = async (p, n) => { if (process.env.SHOTS) { await p.waitForTimeout(450); const hush = process.env.QUIET && await p.addStyleTag({ content: '.toasts{display:none!important}' }); await p.screenshot({ path: join(process.env.SHOTS, `${n}.png`) }); if (hush) await hush.evaluate((e) => e.remove()) } }
const fits = (p, s = '#main') => p.evaluate((q) => { const m = document.querySelector(q); return m.scrollWidth <= m.clientWidth + 1 }, s)
const saved = async (p, slot = '') => { await p.evaluate(() => dispatchEvent(new Event('pagehide'))); return unpack(await p.evaluate((k) => localStorage.getItem(k), `starmend.${slot}save`)) }
const caller = (id) => { const s = load('mid.txt'), g = new Game(s); s.last = Date.now(); s.gold = 1e6; g.putBack('oak_logs', 400); g.putBack('trout', 200); g.putBack('iron_ore', 300); s.door.met[id] = 2; const c = D.knock(g, id); if (!c) throw new Error(`${id} would not come`); return s }

async function door() {
  await Promise.all([0, 1, 2, 3].map(async (lane) => { for (const v of VISITORS.filter((_, i) => i % 4 === lane)) {
    const s = caller(v.id), a = s.door.here.ask, p = await open(s, 'home')
    check(`${v.name} knocks, and nothing is covered`, (await text(p, '.knocking')).includes(v.name))
    if (v.id === 'pedlar') await shot(p, 'door-knock')
    await p.click('.knocking >> text=Answer'); await p.waitForSelector('.doorstep'); await shot(p, `visit-${v.id}`)
    check(`${v.name}: the visit fits`, await fits(p, '.sheet .body'))
    if ('bargains' in a) { await p.click('.sheet >> text=/^(Buy|Swap)$/ >> nth=0'); await p.click('text=That is all, thank you') }
    else if ('lanes' in a) for (const l of a.lanes) { await p.click(`.answers button >> nth=${l.right}`); await p.waitForTimeout(80) }
    else if ('home' in a) { await p.click('text=Ask her something else'); check('Posy remembers another thing', await p.locator('.clues li').count() === 2); await p.click(`.homes button >> nth=${a.among.indexOf(a.home)}`) }
    else if ('songs' in a) await p.click('.sheet .rowcard >> nth=0')
    else if ('riddle' in a) await p.click(`.answers >> text="${RIDDLES[a.riddle].right}"`)
    else if ('feeds' in a) await p.click('.sheet .cells .cell >> nth=0')
    else if ('hen' in a) { await p.click('text=Go after her'); for (let i = 0; i < 120 && await p.locator('.hen').count(); i++) { const b = await p.locator('.hen').boundingBox().catch(() => null); if (b) await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); if (i === 1) await shot(p, 'visit-hen-2'); await p.waitForTimeout(260) } }
    else if ('stars' in a) { await p.click('.starsky button'); check('every star is there to be counted', await p.locator('.starsky i').count() === a.stars); await p.waitForTimeout(700); await shot(p, 'visit-counter-2'); await p.waitForSelector('.answers', { timeout: 12000 }); await p.click(`.answers >> text="${a.stars}"`) }
    else if ('letters' in a) { const used = [a.letters.indexOf(a.name[0])]; for (const x of a.name.slice(1)) { const i = [...a.letters].findIndex((y, j) => y === x && !used.includes(j)); used.push(i); await p.click(`.scrabble button >> nth=${i}`) } await p.click('text=Is that you?') }
    else if ('buys' in a) await p.click('.sheet >> text=/^Sell/')
    else if ('part' in a) await p.click('text=Listen to the end')
    else { await p.click('text=I will see to it'); await p.waitForSelector('.sheet', { state: 'detached' }); check('the order waits on the Front Door page', (await saved(p)).door.order?.item === a.item); await p.evaluate(() => { location.hash = 'door' }); await p.waitForSelector('text=For the palace'); await shot(p, 'door-order'); await p.context().close(); continue }
    await p.waitForSelector('text=Close the door'); await p.waitForTimeout(200)
    check(`${v.name}: a third good visit leaves a keepsake`, (await text(p, '.sheet')).includes(v.gift.name), await text(p, '.sheet')); await shot(p, `left-${v.id}`)
    await p.click('text=Close the door'); check(`${v.name} has gone`, !(await p.locator('.knocking').count())); check('and it is written down', (await saved(p)).door.met[v.id] === 3)
    await p.context().close()
  } }))
  { const p = await open(caller('hen'), 'door'); check('the visitors’ book', /Marigold is at the door/.test(await text(p)) && await fits(p)); await shot(p, 'door-book'); await p.click('.knocking >> [title="Not now"]'); await p.waitForSelector('.knocking', { state: 'detached' }); check('not now is allowed', true); await p.click('text=Let visitors knock'); check('and so is never', (await saved(p)).settings.visitors === false); await p.context().close() }
}
/** plays a bout to its end by pressing what can be pressed */
async function fight(p, name) {
  for (let i = 0; i < 200; i++) {
    if (await p.locator('.afterbout').count()) return
    const b = p.locator('.moves button:not([disabled])'); if (await b.count()) { if (i === 1) await shot(p, `${name}-mid`); await b.nth(Math.min(1, await b.count() - 1)).click({ timeout: 1500 }).catch(() => {}) }
    await p.waitForTimeout(120)
  }
  check(`${name} came to an end`, false)
}
async function ring() {
  await Promise.all([
    (async () => {
      const s = load('mid.txt'); s.last = Date.now(); s.pets = {}; s.petOut = []; const p = await open(s, 'arena')
      check('somebody with no pets is welcome', /The Barnyard Cup/.test(await text(p)) && await fits(p)); await shot(p, 'ring-new')
      await p.click('text=Elder Ottoline'); await p.waitForSelector('text=Into the ring'); check('and is lent three', /borrowing/.test(await text(p, '.sheet'))); await shot(p, 'ring-meet'); await p.click('text=Into the ring')
      await p.waitForSelector('.ringview'); check('the bout fits', await fits(p)); await p.evaluate(() => { document.getElementById('main').scrollTop = 9999 }); await p.waitForTimeout(80); check('and the pets stay in sight while a move is picked', await p.evaluate(() => { const m = document.getElementById('main').getBoundingClientRect(), b = document.querySelector('.beast').getBoundingClientRect(); return b.top >= m.top - 60 && b.bottom <= m.bottom })); await p.evaluate(() => { document.getElementById('main').scrollTop = 0 }); await shot(p, 'bout-start'); await p.click('text=Faster'); await fight(p, 'bout'); await shot(p, 'bout-end')
      const t = await saved(p); check('a bout is written down either way', t.arena.won + t.arena.lost === 1, t.arena)
      await p.click('text=Back to the ring'); await p.waitForSelector('text=Anybody from the village'); await p.context().close()
    })(),
    (async () => {
      const s = load('late.txt'), g = new Game(s); s.last = Date.now(); s.arena.ribbons = 200; for (const id of ['biscuit', 'slip', 'sol', 'ash', 'nipper']) s.pets[id] = 60 * 30 ** 2; s.petOut = ['ash']; for (const r of RIVALS.slice(0, 8)) s.arena.beat[r.id] = 1; void g
      const p = await open(s, 'arena-team'); check('three on the team', await p.locator('.tcard').count() === 3 && await fits(p)); await shot(p, 'ring-team')
      await p.click('.tcard >> nth=0 >> text=Change'); await p.waitForSelector('.sheet'); await shot(p, 'ring-pick'); await p.click('.sheet .rowcard >> nth=4'); await p.waitForSelector('.sheet', { state: 'detached' }); check('and can be changed', (await saved(p)).arena.team.length === 3)
      await p.evaluate(() => { location.hash = 'arena-stall' }); await p.waitForSelector('text=The practice yard'); await shot(p, 'ring-stall'); await p.click('text=Red Collar'); await p.click('text=/^Buy for/'); await p.click('text=Put it on somebody'); await p.waitForSelector('.tcard'); await p.click('.tcard >> nth=0 >> text=Give a collar'); await p.click('.sheet .rowcard >> nth=0'); check('a collar can be bought and worn', Object.values((await saved(p)).arena.collars)[0]?.length > 2); await p.keyboard.press('Escape')
      await p.evaluate(() => { location.hash = 'arena-stall' }); await p.click('text=Send somebody >> nth=0'); await p.click('.sheet .rowcard:not([disabled]) >> nth=0'); check('and somebody sent to practise', (await saved(p)).arena.yard.length === 1); await p.keyboard.press('Escape'); await p.click('text=A bag of treats'); await p.click('.sheet >> text=Give >> nth=0'); check('and fed', (await saved(p)).arena.ribbons === 200 - 30 - 6); await p.keyboard.press('Escape')
      await p.evaluate(() => { location.hash = 'arena' }); await p.click('text=Who wants a go?'); await p.click('text=Into the ring'); await p.click('text=Faster'); await p.click('text=Let them get on with it'); await p.waitForSelector('.afterbout', { timeout: 60000 }); check('a bout can be watched', true); await shot(p, 'bout-watched')
      await p.evaluate(() => { location.hash = 'arena-friends' }); await p.waitForTimeout(300); check('the friends’ page says so when nobody answers', /Put your name|not answering|Behind the mill|Back to the ring/.test(await text(p)), await text(p)); await p.context().close()
    })(),
  ])
}
async function heroes() {
  const s = load('mid.txt'); s.last = Date.now(); s.name = 'Wren'
  const p = await open(s, 'character'); await p.click('text=Start another'); await p.waitForSelector('text=Your heroes'); await shot(p, 'heroes-one'); await p.click('text=Start somebody new'); await p.waitForSelector('#begin-name')
  check('nobody is wiped by looking', !!(await p.evaluate(() => localStorage.getItem('starmend.save'))) && !(await p.evaluate(() => localStorage.getItem('starmend.h1.save'))))
  await p.click('text=Back to Wren'); await p.waitForSelector('#main'); check('and there is a way back', (await text(p)).includes('Wren'))
  await p.evaluate(() => { location.hash = 'character' }); await p.click('text=Start another'); await p.click('text=Start somebody new')
  await p.fill('#begin-name', 'Ada'); await p.click('.rulepick >> text=One Life'); await p.click('.rulepick >> text=Self-Made'); await shot(p, 'heroes-begin'); await p.click('.rulepick >> text=Fierce World'); check('all three has a name', /Starless/.test(await text(p, '.rulepick'))); await p.click('.rulepick >> text=Fierce World'); await p.click('button.gold.huge'); await p.waitForSelector('#main')
  const b = await saved(p, 'h1.'); check('a second hero, with their rules', b.name === 'Ada' && b.rules.one === 1 && b.rules.self === 1 && !b.rules.fierce, b.rules); check('and the first is where they were', (await saved(p)).name === 'Wren' && unpack(await p.evaluate(() => localStorage.getItem('starmend.save'))).xp.mining === s.xp.mining)
  await p.evaluate(() => { location.hash = 'character' }); await p.waitForSelector('text=The hard way'); await shot(p, 'heroes-hard')
  await p.evaluate(() => { location.hash = 'shops' }); await p.waitForSelector('text=You are Self-Made'); await shot(p, 'heroes-shop'); check('shops are shut to them', await p.locator('.ware.shut').count() > 3)
  await p.reload(); await p.waitForSelector('#main'); check('the game opens on whoever was played last', /Ada/.test(await p.evaluate(() => document.body.innerText)))
  await p.evaluate(() => { location.hash = 'character' }); await p.click('text=Change hero'); await p.waitForSelector('.herocard'); await shot(p, 'heroes-two'); await p.click('.herocard >> text=/^Play$/'); await p.waitForTimeout(500); check('and swaps back', /Well met, Wren/.test(await text(p)), (await text(p)).slice(0, 80))
  await p.context().close()
  // the end of a One Life
  const d = load('mid.txt'); d.last = Date.now(); d.name = 'Bel'; d.rules = { one: 1 }; d.auto.retreat = false; d.food = d.food.map(() => null); d.upgrades.autoeat = 0; const g = new Game(d); g.putBack('oak_logs', 1)
  const q = await open(d, 'combat'); await q.click('.foes button, .monsters button >> nth=0').catch(() => {}); await q.context().close()
  g.start({ kind: 'fight', id: 'thornback_boar' }); d.equip = {}; d.xp.defence = 0; d.xp.hitpoints = 1000; d.hp = 1; d.rules = { one: 1 }; d.fight && (d.fight.foe = null)
  const r = await open(d, 'combat'); await r.waitForSelector('.fellbox', { timeout: 40000 }); check('a One Life ends out loud', /Bel has fallen/.test(await text(r, '.fellbox'))); await shot(r, 'heroes-fell'); const old = await r.evaluate(() => localStorage.getItem('starmend.save'))
  await r.click('text=Carry on without it'); await r.waitForSelector('.fellbox', { state: 'detached' }); const e = await saved(r); check('and the hero carries on', !e.rules.one && e.fell.by.length > 2 && !!old, e.fell)
  // putting an old save back does not undo it
  const back = structuredClone(d); await r.goto('about:blank'); await r.goto(`${url}privacy.html`); await r.evaluate((t) => localStorage.setItem('starmend.save', t), pack(back)); await r.goto(`${url}#character`); await r.waitForSelector('#main'); check('an earlier save does not bring it back', /lost it to/.test(await text(r)), (await text(r)).slice(0, 300)); await r.context().close()
  // wiping one leaves the other
  const w = await open(s, 'options', { 'starmend.h1.save': pack(b) }); await w.click('text=Delete everything'); await w.fill('#wipe', 'delete'); await w.click('.sheet footer >> text=Delete'); await w.waitForTimeout(500); check('deleting one hero hands over to the other', /Ada/.test(await w.evaluate(() => document.body.innerText)) && !(await w.evaluate(() => localStorage.getItem('starmend.save'))) && !!(await w.evaluate(() => localStorage.getItem('starmend.h1.save')))); await w.context().close()
}
const parts = { door, ring, heroes }
try { for (const k in parts) if (!only || only === k) await parts[k]().catch((e) => check(`${k}: ${e.message.slice(0, 400)}`, false)) } finally { await browser.close(); await new Promise((r) => web.httpServer.close(r)) }
console.log(failed ? `${failed} failed` : 'visitors, pets and heroes all behave')
process.exit(failed ? 1 : 0)
