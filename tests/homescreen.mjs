/** Putting the browser version on a Home Screen, and carrying the hero there: npm run test:homescreen   (builds first)
 *  An iPhone and an iPad keep the Home Screen's saves apart from Safari's, so here they are two browsers that share nothing but what was copied.
 *  SHOTS=<folder> keeps pictures. */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { tsImport } from 'tsx/esm/api'
import { preview } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const server = await preview({ preview: { port: 0, host: '127.0.0.1' }, logLevel: 'silent' }), url = server.resolvedUrls.local[0]
const dir = mkdtempSync(join(tmpdir(), 'starmend-')); execFileSync('npx', ['tsx', 'tools/saves.ts', dir]); const { pack, unpack } = await tsImport('../src/engine/save.ts', import.meta.url), hero = unpack(readFileSync(join(dir, 'mid.txt'), 'utf8')); hero.stats.playMs = 3_600_000; const mid = pack(hero)
let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` (${JSON.stringify(got)})`}`); if (!ok) failed++ }
const V = 'AppleWebKit/605.1.15 (KHTML, like Gecko)', UA = {
  iphone: `Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) ${V} Version/26.1 Mobile/15E148 Safari/604.1`,
  ipad: `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ${V} Version/26.1 Safari/605.1.15`,
  mac: `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ${V} Version/26.1 Safari/605.1.15`,
  inapp: `Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) ${V} Mobile/15E148 Instagram 400.0`,
  android: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36',
}
const b = await chromium.launch(), wrong = []
const shot = async (p, n) => { if (process.env.SHOTS) { await p.waitForTimeout(400); await p.screenshot({ path: join(process.env.SHOTS, `home-${n}.png`) }) } }
async function on(kind, { home = false, save = '', clip = '', deny = false } = {}) {
  const c = await b.newContext({ userAgent: UA[kind], serviceWorkers: 'block', viewport: kind === 'ipad' ? { width: 820, height: 1180 } : kind === 'mac' ? { width: 1300, height: 820 } : { width: 390, height: 780 }, hasTouch: kind !== 'mac', isMobile: kind !== 'mac', deviceScaleFactor: process.env.SHOTS ? 2 : 1, reducedMotion: 'reduce' })
  // each has a clipboard of its own, which a test can read and fill
  await c.addInitScript(([s, h, text, no, touch]) => {
    if (!location.protocol.startsWith('http')) return
    if (s && !localStorage.getItem('starmend.save')) localStorage.setItem('starmend.save', s)
    if (h) Object.defineProperty(navigator, 'standalone', { value: true })
    Object.defineProperty(navigator, 'maxTouchPoints', { value: touch })
    globalThis.clip = text
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { if (no) throw new Error('no'); globalThis.clip = t }, readText: async () => { if (no) throw new Error('no'); return globalThis.clip } } })
    if (no) document.execCommand = () => false
  }, [save, home, clip, deny, kind === 'mac' ? 0 : 5])
  const p = await c.newPage(); p.setDefaultTimeout(6000); p.on('pageerror', (e) => wrong.push(`${kind}: ${e.message}`))
  await p.goto(url); await p.waitForSelector(save ? '#main' : '.begin'); await p.waitForTimeout(250); return { c, p }
}
const says = (p, t) => p.locator(`text=${t}`).filter({ visible: true }).count()
const total = (p) => p.evaluate(() => { const s = JSON.parse(localStorage.getItem('starmend.save').split('|').slice(1).join('|')); return [s.name, Math.round(s.xp.mining), s.gold > 0, s.flags] })

await Promise.all([
  (async () => {
    const { c, p } = await on('iphone', { save: mid }); check('an iPhone is told, in a tab', await says(p, 'Keep Wren safe')); await shot(p, 'tip')
    await p.click('text=Show me how'); await shot(p, 'steps'); check('the hero is copied first', /Copy Wren/.test(await p.locator('.presses li').first().innerText()) && /Paste my hero/.test(await p.locator('.presses li').last().innerText()))
    await p.click('.presses .btn'); await p.waitForSelector('text=Wren is copied'); const code = await p.evaluate(() => globalThis.clip), was = await total(p); check('as a save code', code.startsWith('STARMEND1.'), code.slice(0, 20))
    await p.keyboard.press('Escape'); check('and the old page says where to play', await says(p, 'What you do on this page stays on this page')); await p.click('text=Got it'); await p.waitForTimeout(300); await p.reload(); await p.waitForSelector('#main'); await p.waitForTimeout(300); check('once', !(await says(p, 'Show me how')))
    await p.evaluate(() => { location.hash = 'options' }); await p.waitForTimeout(300); check('and it is still there in Settings', await says(p, 'Show me how')); await c.close()
    const h = await on('iphone', { home: true, clip: code }); await shot(h.p, 'paste'); check('the Home Screen copy begins empty, and offers to bring the hero', await says(h.p, 'Paste my hero')); await h.p.click('text=Paste my hero'); await h.p.waitForSelector('#main'); await h.p.waitForTimeout(600)
    const now = await total(h.p); check('the hero comes across whole', now[0] === was[0] && now[1] >= was[1] && now[2], [was, now]); check('with nothing left to be told', !(await says(h.p, 'Show me how')) && now[3].home_tip === 1 && !now[3].carried, now[3]); await h.c.close()
  })(),
  (async () => {
    const { c, p } = await on('ipad'); check('an iPad that says it is a Mac is still an iPad', await says(p, 'Put it on your Home Screen first')); await shot(p, 'ipad'); await p.click('.homecard'); check('with no hero yet there is nothing to copy', (await p.locator('.presses li').count()) === 3 && !(await says(p, 'Copy'))); await shot(p, 'ipad-steps')
    await p.keyboard.press('Escape'); await p.fill('#begin-name', 'Pip'); await p.click('.begin .huge'); await p.waitForSelector('#main'); check('somebody new is left in peace at first', !(await says(p, 'Show me how'))); await c.close()
    const x = await on('mac', { save: mid }); check('a real Mac is not told', !(await says(x.p, 'Show me how'))); await x.c.close()
  })(),
  (async () => {
    const { c, p } = await on('iphone', { home: true }); await p.click('text=Paste my hero'); await p.waitForSelector('text=Nothing has been copied yet'); check('an empty clipboard is explained', true); await c.close()
    const x = await on('iphone', { home: true, clip: 'milk, eggs' }); await x.p.click('text=Paste my hero'); await x.p.waitForSelector('text=is not a hero'); check('so is a shopping list', true); await x.p.click('.begin .huge'); await x.p.waitForSelector('#main'); check('and a new game can still be begun', true); await x.c.close()
    const n = await on('iphone', { save: mid, deny: true }); await n.p.click('text=Show me how'); await n.p.click('.presses .btn'); await n.p.waitForSelector('.presses textarea'); const code = await n.p.inputValue('.presses textarea'); check('when copying is refused the code can be copied by hand', code.startsWith('STARMEND1.')); await n.c.close()
    const m = await on('iphone', { home: true, deny: true }); await m.p.click('text=Paste my hero'); await m.p.fill('#home-code', code); await m.p.click('.homecard .btn >> text=Carry on'); await m.p.waitForSelector('#main'); check('and pasted by hand', (await total(m.p))[0] === 'Wren'); await m.c.close()
  })(),
  (async () => {
    const { c, p } = await on('inapp', { save: mid }); check('inside another app they are sent to Safari', await says(p, 'Open the game in Safari instead')); await p.click('text=Show me how'); await shot(p, 'inside'); await p.click('.btn >> text=Copy the address'); check('with the address to take there', (await p.evaluate(() => globalThis.clip)) === url); check('and the hero after it', await says(p, 'Copy Wren')); await c.close()
    const a = await on('android', { save: mid }); await a.p.click('text=Show me how'); check('Android needs no copying', !(await a.p.locator('.presses .btn').count()) && await says(a.p, 'Wren is already there')); await shot(a.p, 'android'); await a.p.keyboard.press('Escape')
    await a.p.evaluate(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = async () => { globalThis.asked = 1 }; e.userChoice = Promise.resolve({ outcome: 'accepted' }); dispatchEvent(e) }); await a.p.click('text=Show me how'); await a.p.click('text=Add Starmend'); check('and asks for itself when it can', await a.p.evaluate(() => globalThis.asked === 1))
    await a.p.keyboard.press('Escape'); await a.p.evaluate(() => dispatchEvent(new Event('appinstalled'))); await a.p.waitForTimeout(400); check('and stops once it is done', !(await says(a.p, 'Show me how'))); await a.c.close()
  })(),
])
check('nothing broke', !wrong.length, wrong); await b.close(); await server.close()
console.log(failed ? `${failed} failed` : 'the Home Screen tip works'); process.exit(failed ? 1 : 0)
