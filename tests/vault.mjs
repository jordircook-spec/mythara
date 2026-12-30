/** A hero kept online under a private code, against a real database on this machine: made on a phone, brought back on a tablet, played on both, wiped, and with nobody answering.
 *  npm run test:vault   (builds first; needs Postgres and Playwright's Chromium)
 *  SHOTS=<folder> keeps pictures. */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { tsImport } from 'tsx/esm/api'
import { preview } from 'vite'
import { postgres, rest } from './pg.mjs'
const { chromium } = createRequire(import.meta.url)('playwright')
const dir = mkdtempSync(join(tmpdir(), 'starmend-')); execFileSync('npx', ['tsx', 'tools/saves.ts', dir])
const { pack, unpack } = await tsImport('../src/engine/save.ts', import.meta.url), hero = () => { const s = unpack(readFileSync(join(dir, 'mid.txt'), 'utf8')); s.last = Date.now(); s.flags = { ...s.flags, home_tip: 1 }; return s }
const [db, web, b] = await Promise.all([postgres({ clock: true }), preview({ preview: { port: 0, host: '127.0.0.1' }, logLevel: 'silent' }), chromium.launch()])
const api = await rest(db), url = web.resolvedUrls.local[0]
let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` (${JSON.stringify(got)?.slice(0, 500)})`}`); if (!ok) failed++ }
async function device(name, save = '', { size = { width: 390, height: 780 }, to = api.url } = {}) {
  const c = await b.newContext({ viewport: size, serviceWorkers: 'block', reducedMotion: 'reduce', deviceScaleFactor: process.env.SHOTS ? 2 : 1 })
  await c.addInitScript(([s, o]) => { if (!location.protocol.startsWith('http')) return; if (s && !localStorage.getItem('starmend.save') && !localStorage.getItem('wiped')) localStorage.setItem('starmend.save', s); globalThis.starmendScores = o
    // the page can be put away and looked at again, as a phone does it
    let h = false; Object.defineProperty(document, 'hidden', { get: () => h }); Object.defineProperty(document, 'visibilityState', { get: () => (h ? 'hidden' : 'visible') }); globalThis.away = (x) => { h = x; document.dispatchEvent(new Event('visibilitychange')) }
    const real = Date.now.bind(Date); let ahead = +(sessionStorage.getItem('ahead') ?? 0); Date.now = () => real() + ahead; globalThis.later = (ms) => { ahead += ms; sessionStorage.setItem('ahead', ahead) } }, [save, { url: to, key: 'sb_publishable_test' }])
  const p = await c.newPage(); p.setDefaultTimeout(7000); p.on('pageerror', (e) => check(`${name}: no errors: ${e.message}`, false))
  const d = {
    c, p, open: async (hash = '') => { await p.goto(`${url}?${Math.random()}${hash}`); await p.waitForSelector('#main, #begin-name') },
    page: async (id) => { await p.evaluate((h) => { location.hash = h }, id); await p.waitForTimeout(250) },
    says: (t) => p.locator(`text=${t}`).filter({ visible: true }).count(),
    save: () => p.evaluate(() => { const t = localStorage.getItem('starmend.save'); return t ? JSON.parse(t.split('|').slice(1).join('|')) : null }),
    // closing a phone and coming back to it
    shut: async () => { await p.evaluate(() => globalThis.away(true)); await p.waitForTimeout(700) }, back: async (ms = 0) => { await p.evaluate((x) => { globalThis.later(x); globalThis.away(false) }, ms); await p.waitForTimeout(900) },
    shot: async (n) => { if (process.env.SHOTS) { await p.waitForTimeout(400); await p.screenshot({ path: join(process.env.SHOTS, `vault-${n}.png`) }) } },
  }
  return d
}
const row = async () => (await db.run('select ver from public.hs_backups order by at desc limit 1'))
try {
  const a = await device('phone', pack(hero())); await a.open('#options')
  await a.p.waitForSelector('text=Keep your hero online'); await a.shot('settings-off')
  check('nothing goes online until it is asked for', (await row()) === '')
  await a.p.click('text=Make my code'); await a.p.waitForSelector('.thecode'); await a.shot('code')
  const code = (await a.p.locator('.thecode').innerText()).replace(/\s+/g, ' ').trim()
  check('a code of one word and twelve letters', /^[A-Z]+ [A-Z0-9]{4} [A-Z0-9]{4} [A-Z0-9]{4}$/.test(code), code)
  check('the first copy is there', (await row()) === '1', await row())
  await a.p.click('text=I have written it down'); await a.p.waitForSelector('text=Show my code'); check('Settings says so', await a.says('was copied just now')); await a.shot('settings-on')

  // a new tablet, where nothing has ever been played
  const t = await device('tablet', '', { size: { width: 820, height: 1180 } }); await t.open()
  await t.p.click('text=I have a code'); await t.p.fill('#begin-code', 'badger'); await t.p.click('text=Carry on from it'); await t.p.waitForSelector('text=does not look like a code'); check('half a code is explained', true)
  await t.p.fill('#begin-code', 'BADGER 7K4M 93QX TR3W'); await t.p.click('text=Carry on from it'); await t.p.waitForSelector('text=no hero under that code'); check('so is one that belongs to nobody', true); await t.shot('begin')
  await t.p.fill('#begin-code', code.toLowerCase().replaceAll(' ', '')); await t.p.click('text=Carry on from it'); await t.p.waitForSelector('#main'); await t.p.waitForTimeout(400)
  const [sa, st] = [await a.save(), await t.save()]; check('the hero comes back whole on a new device', st.name === sa.name && st.gold === sa.gold && st.created === sa.created && st.vault.code === code, [sa.gold, st.gold, st.vault]); await t.shot('restored')

  // played on the tablet, put away, and picked up on the phone
  await a.shut(); await db.pass('1 minute')
  await t.page('skill-mining'); await t.p.locator('.act .hit').first().click(); await t.p.waitForTimeout(300); await t.shut(); const v1 = await row(); check('leaving the tablet puts a copy away', +v1 >= 2, v1)
  await a.back(120_000); const s2 = await a.save(); check('the phone picks up where the tablet left off', s2.task?.id === (await t.save()).task?.id && s2.vault.ver === +(await row()), [s2.task, s2.vault, await row()]); check('and says so', await a.says('has caught up')); await a.shot('caught-up')

  // both have moved on: the phone plays for a while with no signal, and so does the tablet
  await db.pass('1 minute'); await a.c.setOffline(true); await a.p.evaluate(() => globalThis.later(30_000)); await a.p.waitForTimeout(500); for (let i = 0; i < 5; i++) { await a.p.evaluate(() => globalThis.later(40_000)); await a.p.waitForTimeout(400) } await a.shut()
  await t.back(200_000); await t.p.waitForTimeout(400); await db.pass('1 minute'); await t.page('skill-fishing'); await t.p.locator('.act .hit').first().click(); await t.p.waitForTimeout(300); await t.shut()
  await a.c.setOffline(false); await a.back(70_000); await a.p.waitForSelector('.clash'); check('when both have moved on, the player is asked', await a.says('On the other device')); await a.shot('ask')
  const here = (await a.save()).task?.id; await a.p.locator('.clash button.btn, .clash .cardpick, .clash button').filter({ hasText: /other device|this|Carry on|Play/i }).last().click(); await a.p.waitForTimeout(700)
  check('and nothing is asked twice', !(await a.p.locator('.clash').count())); const s3 = await a.save(); check('the choice is kept, with the other one in the backups', s3.vault.code === code && !!(await a.p.evaluate(() => Object.keys(localStorage).some((k) => /backup/.test(k)))), [here, s3.task?.id])

  // the phone is wiped, and the code still works
  await a.shut(); await a.p.evaluate(() => { localStorage.clear(); localStorage.setItem('wiped', '1') }); await a.p.evaluate(() => { globalThis.localStorage.setItem = () => {} }); await a.open(); check('a wiped phone starts at the beginning', await a.p.locator('#begin-name').count() === 1)
  await a.p.click('text=I have a code'); await a.p.fill('#begin-code', code); await a.p.click('text=Carry on from it'); await a.p.waitForSelector('#main'); check('and the hero comes back', (await a.save())?.name === sa.name)

  // taken away on one, noticed on the other
  await db.pass('1 minute'); await a.page('options'); await a.p.click('text=Remove it'); await a.p.waitForSelector('text=Remove the online copy?'); await a.shot('stop'); await a.p.locator('.sheet footer .btn.red').click(); await a.p.waitForSelector('text=The online copy is removed'); check('it can be taken away', (await row()) === '' && !(await a.save()).vault, await row())
  await t.back(200_000); check('the other device is told, and keeps its hero', (await t.says('has been removed')) && !(await t.save()).vault && (await t.save()).name === sa.name, (await t.save()).vault)
  await Promise.all([a.c.close(), t.c.close()])

  await Promise.all([
    (async () => { const x = await device('nobody there', pack(hero()), { to: 'http://127.0.0.1:9' }); await x.open('#options'); await x.p.waitForTimeout(500); check('with no signal the game says nothing about it', !(await x.says('Keep your hero online')) && await x.says('Copy a long save code')); await x.c.close() })(),
    (async () => { const x = await device('old database', pack(hero())); await x.p.route(/rpc\/read_backup/, (r) => r.fulfill({ status: 404, headers: { 'access-control-allow-origin': '*' }, body: '{"code":"PGRST202"}' })); await x.open('#options'); await x.p.waitForTimeout(500); check('nor before the database has been given it', !(await x.says('Keep your hero online'))); await x.p.fill('#save-in', 'BADGER 7K4M 93QX TR3W'); await x.p.click('text=Load it'); await x.p.waitForSelector('text=not switched on yet'); check('and a short code is told why', true); await x.c.close() })(),
    (async () => { const s = hero(); delete s.flags.vault_tip; const x = await device('tip', pack(s)); await x.open(); await x.p.waitForSelector('text=Do not lose'); await x.shot('tip'); await x.p.locator('.panel', { hasText: 'Do not lose' }).locator('text=Not now').click(); await x.open(); await x.p.waitForTimeout(700); check('the tip on the home page goes away when told, for good', !(await x.says('Do not lose'))); await x.c.close() })(),
    (async () => { const s = hero(); s.rules = { one: 1 }; const x = await device('one life', pack(s)); await x.open('#options'); await x.p.click('text=Make my code'); await x.p.waitForSelector('.thecode'); check('a hard hero can be kept too', true); await x.c.close() })(),
  ])
} finally { await Promise.all([b.close(), web.close(), api.stop()]); await db.stop() }
console.log(failed ? `${failed} failed` : 'All good')
process.exit(failed ? 1 : 0)
