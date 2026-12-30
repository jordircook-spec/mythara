/** Clan wars in real browsers against a real database whose clock can be moved: two clans, a challenge, a week of work, a trophy, and a house clan.
 *  npm run test:warpage   (builds first; needs Postgres and Playwright's Chromium)
 *  SHOTS=<folder> keeps pictures, WIDE=1 on a tablet
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { preview } from 'vite'
import { tsImport } from 'tsx/esm/api'
import { postgres, rest } from './pg.mjs'
const { chromium } = createRequire(import.meta.url)('playwright')

const dir = mkdtempSync(join(tmpdir(), 'starmend-'))
execFileSync('npx', ['tsx', 'tools/saves.ts', dir])
const [{ pack, unpack }, web, browser, db] = await Promise.all([tsImport('../src/engine/save.ts', import.meta.url), preview({ preview: { port: 0, host: '127.0.0.1' } }), chromium.launch(), postgres({ clock: true })])
const api = await rest(db), url = web.resolvedUrls.local[0]
let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` (${JSON.stringify(got)?.slice(0, 700)})`}`); if (!ok) failed++ }
const key = (n) => `${n}-`.padEnd(32, 'k'), done = {}
const did = ['did:mining', 'did:cooking', 'kills']
/** work done by somebody whose phone is not open here */
const send = (who, more = {}) => { done[who] ??= Object.fromEntries(did.map((k) => [k, 0])); for (const [k, n] of Object.entries(more)) done[who][k] += n; return db.rpc('together', { key: key(who), sent: { xp: { mining: 0 }, more: {}, did: done[who] } }) }
async function phone(name) {
  const c = await browser.newContext({ serviceWorkers: 'block', viewport: process.env.WIDE ? { width: 1180, height: 820 } : { width: 390, height: 844 }, deviceScaleFactor: process.env.SHOTS ? 2 : 1, hasTouch: true, reducedMotion: 'reduce' })
  c.setDefaultTimeout(9000); await c.addInitScript((o) => { globalThis.starmendScores = o }, { url: api.url, key: 'test' })
  const p = await c.newPage(); p.on('pageerror', (e) => check(`${name}: no errors: ${e.message}`, false))
  const s = unpack(readFileSync(join(dir, 'peak.txt'), 'utf8')); s.last = Date.now(); s.task = null; s.fight = null; s.name = name; s.scores = { key: key(name), name, friends: [] }; for (const k of ['paths', 'raids', 'wars']) s.stats[`news:${k}`] = 1
  await p.goto(`${url}privacy.html`); await p.evaluate((t) => { localStorage.setItem('starmend.save', t); localStorage.setItem('starmend.together', '1') }, pack(s))
  return { p, name, open: async (h) => { await p.goto(`${url}?${Math.random()}#${h}`); await p.waitForSelector('#main'); await p.waitForSelector('.clanhead') }, tap: (t) => p.click(t), save: async () => { await p.evaluate(() => dispatchEvent(new Event('pagehide'))); return unpack(await p.evaluate(() => localStorage.getItem('starmend.save'))) } }
}
const text = (x, s = '#main') => x.p.locator(s).first().innerText()
const shot = async (x, n) => { if (process.env.SHOTS) { await x.p.waitForTimeout(500); await x.p.screenshot({ path: join(process.env.SHOTS, `war-${process.env.WIDE ? 'wide' : 'phone'}-${n}.png`), fullPage: false }) } }
const fits = (x) => x.p.evaluate(() => { const m = document.querySelector('#main'); return m.scrollWidth <= m.clientWidth + 1 })
try {
  for (const n of ['Wren', 'Pip', 'Moss', 'Bram']) await db.rpc('join_hiscores', { key: key(n), name: n })
  const a = await db.rpc('make_clan', { key: key('Wren'), name: 'The Lanterns', badge: 0, colour: 2 }), b = await db.rpc('make_clan', { key: key('Moss'), name: 'Night Shift', badge: 4, colour: 7 })
  await db.rpc('join_clan', { key: key('Pip'), code: a.clan.code }); await db.rpc('join_clan', { key: key('Bram'), code: b.clan.code }); await send('Pip'); await send('Bram')
  const [w, m, p] = await Promise.all(['Wren', 'Moss', 'Pip'].map(phone))
  await Promise.all([w.open('clan-war'), m.open('clan-war')])
  await w.p.waitForSelector('text=Find us a war'); check('a leader can find a war, and it fits', await fits(w)); await shot(w, '1-peace')
  await w.p.fill('#war-name', 'night shift'); await w.tap('text=Ask them'); await w.p.waitForSelector('text=They have not said yet'); check('a clan can be asked by name', true)
  await m.open('clan-war'); await m.p.waitForSelector('text=The Lanterns want a war'); await shot(m, '2-asked'); await m.tap('text=Yes, let us have it'); await m.p.waitForSelector('.fronts'); check('and says yes', /Night Shift/.test(await text(m, '.warhead')) && /The Lanterns/.test(await text(m, '.warhead')))
  await db.pass('30 hours'); await send('Pip', { 'did:mining': 3400, 'did:cooking': 700, kills: 260 }); await send('Bram', { 'did:mining': 1500, 'did:cooking': 1100, kills: 300 })
  await db.pass('1 minute'); await w.open('clan-war'); await w.p.waitForSelector('.fronts'); const t = await text(w)
  check('it says how all three are going', /You are ahead/.test(t) && /They are ahead/.test(t) && /Gathering/.test(t) && /Making/.test(t) && /5d|6d/.test(t), t.slice(0, 700)); check('who has helped', /Pip/.test(t)); check('and what this hero has done', /300 more points/.test(t), t.slice(600, 1300)); check('it fits', await fits(w)); await shot(w, '3-war')
  await p.open('clan-war'); await p.p.waitForSelector('text=A chest is yours when it is over'); check('somebody who has done their part is told so', true)
  await db.pass('7 days'); await p.open('clan-war'); await p.p.waitForSelector('text=A clan war'); const e = await text(p); check('when it is over there is a chest, and how it went', /You (won|lost) the last one/.test(e) && /Your share/i.test(e), e.slice(0, 600)); await shot(p, '4-after')
  await p.tap('.rowcard:has-text("A clan war") >> .btn'); await p.p.waitForTimeout(300); const s = await p.save(); check('opening it counts', s.stats.wars === 1 && s.opened.some((x) => x.startsWith('w:')), [s.stats.wars, s.opened])
  await p.open('clan-hall'); await p.p.waitForSelector('.shelf'); check('there is a trophy on the shelf, or a spoon', /Night Shift/.test(await text(p, '.shelf')) && await fits(p)); await shot(p, '5-shelf')
  await p.tap('.shelf button'); await p.p.waitForSelector('.sheet .fronts'); check('and it can be taken down and looked at', /Against Night Shift/.test(await text(p, '.sheet'))); await shot(p, '6-trophy')
  await p.open('clan-war'); check('somebody who is not the leader is told who to ask', /Wren decides when/.test(await text(p)) && await p.p.locator('text=Find us a war').count() === 0)
  await w.open('clan-war'); await w.tap('text=Find us a war'); await w.p.waitForSelector('text=The scouts have been out'); check('looking for one says so', true); await shot(w, '7-looking')
  await w.tap('text=Take on a house clan now'); await w.p.waitForSelector('.warhead:has-text("A house clan")').catch(() => {});  check('a house clan says that it is one', /A house clan/.test(await text(w, '.warhead')) && /They are not real people/.test(await text(w)), (await text(w)).slice(0, 500)); await shot(w, '8-house')
} catch (e) { check(`nothing went wrong along the way: ${e.message.split('\n').slice(0, 3).join(' ')}`, false) }
await browser.close(); await api.stop(); await db.stop(); web.httpServer.close()
console.log(failed ? `${failed} failed` : 'All good')
process.exit(failed ? 1 : 0)
