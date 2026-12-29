/** The desktop version, in its own window: saves as files, closing and opening again, and nothing the game page should not be able to reach.
 *  npm run test:desktop   (builds first; on Linux without a screen, put xvfb-run in front)
 */
import { existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const { _electron } = createRequire(import.meta.url)('playwright')
const at = fileURLToPath(new URL('../apps/steam/', import.meta.url)), home = mkdtempSync(join(tmpdir(), 'starmend-desk-')), packed = process.env.PACKED && resolve(process.env.PACKED)
let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` (${JSON.stringify(got)})`}`); if (!ok) failed++ }
const start = async () => {
  const extra = process.platform === 'linux' ? ['--no-sandbox'] : []
  const app = await _electron.launch({ executablePath: packed ?? createRequire(join(at, 'x.js'))('electron'), args: packed ? extra : [...extra, at], env: { ...process.env, STARMEND_HOME: home } })
  const p = await app.firstWindow(); p.setDefaultTimeout(9000); return { app, p }
}
const wrong = []
let { app, p } = await start(); p.on('pageerror', (e) => wrong.push(e.message))
await p.waitForSelector('.begin'); await p.fill('#begin-name', 'Pip'); await p.locator('button', { hasText: 'Begin' }).click(); await p.waitForSelector('#main'); await p.waitForTimeout(400)
const file = join(home, 'saves', 'save.sav')
check('a new game is kept as a file', existsSync(file) && readFileSync(file, 'utf8').includes('"name":"Pip"'))
check('with no half-written files left about', !readdirSync(join(home, 'saves')).some((f) => f.endsWith('.new')), readdirSync(join(home, 'saves')))
check('the page cannot reach the computer', await p.evaluate(() => typeof require === 'undefined' && typeof process === 'undefined' && Object.keys(window.desk).sort().join() === 'full,keep,quit,saves'))
check('and cannot write outside its folder', await p.evaluate(() => !window.desk.keep('../oops', 'x') && !window.desk.keep('a/b', 'x')) && !existsSync(join(home, 'oops.sav')))
check('or read outside it', await p.evaluate(async () => (await fetch('starmend://game/../main.cjs').catch(() => ({ status: 404 }))).status === 404 && (await fetch('starmend://game/%2e%2e%2fmain.cjs').catch(() => ({ status: 404 }))).status === 404))
await p.evaluate(() => { location.hash = 'options' }); await p.waitForTimeout(300)
const text = await p.locator('#main').innerText()
check('it has its own settings', /On this computer/.test(text) && /On a keyboard/.test(text) && !/On this phone/.test(text) && !/for sale|browser\./.test(text.replace('or the browser version.', '')))
await p.evaluate(() => { location.hash = 'character' }); await p.locator('button', { hasText: 'Change how you look' }).first().click(); await p.waitForTimeout(200)
check('all twelve heroes are included', await p.locator('.sheet .heroes').first().locator('button').count() === 12); await p.keyboard.press('Escape')
check('and there is no shop', await p.evaluate(() => !document.body.innerText.includes('Lantern Keeper')))
const heroes = await p.evaluate(() => Promise.all([9, 10, 11, 12].map((i) => fetch(`art/people/hero_${i}.webp`).then((r) => r.ok)))); check('with their pictures', heroes.every(Boolean), heroes)
await app.close()
;({ app, p } = await start()); await p.waitForSelector('#main'); check('the hero is there when it opens again', /Pip/.test(await p.locator('body').innerText()))
await app.close()
// damage the save: the game must fall back on an older copy and not lose the hero
writeFileSync(file, readFileSync(file, 'utf8').slice(0, 400)); ({ app, p } = await start()); await p.waitForSelector('#main, .begin'); await p.waitForTimeout(400)
check('a damaged save falls back on an older one', /Pip/.test(await p.locator('body').innerText()))
if (process.argv[2]) { await p.setViewportSize?.({ width: 1360, height: 800 }).catch(() => {}); await p.evaluate(() => { location.hash = 'options' }); await p.waitForTimeout(700); await p.screenshot({ path: process.argv[2] }) }
await app.close(); check('nothing broke', !wrong.length, wrong)
console.log(failed ? `${failed} failed` : 'the desktop version works'); process.exit(failed ? 1 : 0)
