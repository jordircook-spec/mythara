/** Four phones, one raid: real browsers and a real database. Finding each other, choosing, one of them losing its signal, one going home, and everybody seeing the same fight.
 *  npm run test:raidfriends   (builds first; needs Postgres and Playwright's Chromium)
 *  SHOTS=<folder> keeps pictures, ONLY=<part of a name> runs some of it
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
const ts = (f) => tsImport(f, import.meta.url)
const [{ pack, unpack }, { Game }, P, R, web, browser, db] = await Promise.all([ts('../src/engine/save.ts'), ts('../src/engine/game.ts'), ts('../src/engine/paths.ts'), ts('../src/engine/raid.ts'), preview({ preview: { port: 0, host: '127.0.0.1' } }), chromium.launch(), postgres()])
const api = await rest(db), url = web.resolvedUrls.local[0]
let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` (${JSON.stringify(got)?.slice(0, 700)})`}`); if (!ok) failed++ }
const key = (n) => `${n}-`.padEnd(32, 'k')
async function phone(name, path, file = 'peak.txt', w = 390) {
  const c = await browser.newContext({ serviceWorkers: 'block', viewport: { width: w, height: w > 600 ? 820 : 844 }, deviceScaleFactor: process.env.SHOTS ? 2 : 1, hasTouch: true, reducedMotion: 'reduce', permissions: ['clipboard-read', 'clipboard-write'] })
  c.setDefaultTimeout(12000)
  await c.addInitScript((o) => { globalThis.starmendScores = o }, { url: api.url, key: 'test' })
  const p = await c.newPage()
  p.on('pageerror', (e) => check(`${name}: no errors: ${e.message}`, false))
  p.on('console', (m) => { if (m.type() === 'error' && !/404|ERR_|Failed to load/.test(m.text())) check(`${name}: nothing wrong in the console: ${m.text().slice(0, 200)}`, false) })
  const s = unpack(readFileSync(join(dir, file), 'utf8')); s.last = Date.now(); s.task = null; s.fight = null; s.name = name; s.id = `${s.id ?? ''}${name}`; for (const k of ['paths', 'raids', 'wars']) s.stats[`news:${k}`] = 1
  P.walk(new Game(s), path); s.path.xp[path] = P.pathNeed(20)
  if (name) { await db.rpc('join_hiscores', { key: key(name), name }); s.scores = { key: key(name), name, friends: ['Wren', 'Pip', 'Bram', 'Moss', 'Dot', 'Eli'].filter((x) => x !== name) } }
  await p.goto(`${url}privacy.html`); await p.evaluate((t) => localStorage.setItem('starmend.save', t), pack(s))
  await p.goto(`${url}#raids`); await p.waitForSelector('#main')
  return { p, c, name, tap: (t) => p.click(t), save: async () => { await p.evaluate(() => dispatchEvent(new Event('pagehide'))); return unpack(await p.evaluate(() => localStorage.getItem('starmend.save'))) } }
}
const text = (x, s = '#main') => x.p.locator(s).first().innerText()
const shot = async (x, n) => { if (process.env.SHOTS) { await x.p.waitForTimeout(500); await x.p.screenshot({ path: join(process.env.SHOTS, `friends-${n}.png`) }) } }
const fits = (x) => x.p.evaluate(() => { const m = document.querySelector('#main'); return m.scrollWidth <= m.clientWidth + 1 })
const tab = (x, t) => x.p.click(`.tabs >> text=${t}`)
const go = async (w, code, ...others) => { for (const x of others) { await tab(x, 'With friends'); await x.p.fill('#raid-code', code); await x.p.keyboard.press('Enter'); await x.p.waitForSelector('text=Waiting for') } await w.p.waitForSelector(`text=Off we go, the ${['', '', 'two', 'three'][others.length + 1]} of us`); await w.p.click('text=Off we go, the'); await Promise.all([w, ...others].map((x) => x.p.waitForSelector('.coming'))) }
const call = async (w, who = 'Friends') => { await tab(w, 'With friends'); await w.tap('.callwho >> text=Father Stook'); await w.tap(`.whopick >> text=${who}`); await w.tap('text=Blow the horn'); await w.p.waitForSelector('.thecode'); return (await text(w, '.thecode')).trim() }
const round = (x, n) => x.p.waitForFunction((k) => document.querySelector('.cplate small')?.textContent === `Round ${k}` && document.querySelector('.coming'), n, { timeout: 25000 })
const move = (x, m) => x.tap(`.moves button:has(b:text-is("${m}"))`)
const same = async (xs) => { const n = (await Promise.all(xs.map((x) => x.save()))).map((s) => s.raid.now).filter((q) => q?.room), k = Math.min(...n.map((q) => q.rounds.length)); return new Set(n.map((q) => { const r = q.rounds.slice(0, k), f = R.replay(q.setup, r); return JSON.stringify([r, f.hp, f.heroes.map((h) => h.hp)]) })).size === 1 }

const parts = {
  /** finding each other, and a round */
  async meet() {
    const [w, p, b] = await Promise.all([phone('Wren', 'ranger'), phone('Pip', 'bearer'), phone('Bram', 'knight', 'peak.txt', 1180)])
    await tab(w, 'With friends'); await w.p.waitForSelector('text=Call a raid'); check('there is a place to find friends, and it fits', await fits(w)); await shot(w, '1-call')
    const code = await call(w); check('a code to give out', /^[A-Z]{4}$/.test(code), code)
    await w.tap('text=Copy a message'); await w.p.waitForTimeout(200); const said = await w.p.evaluate(() => navigator.clipboard.readText()); check('and a message with it in', said.includes(code) && said.includes('Father Stook') && said.includes('http'), said)
    await tab(p, 'With friends'); await p.p.fill('#raid-code', 'qqqq'); await p.tap('text=Join them'); await p.p.waitForSelector('text=Nobody is waiting with that code'); check('a wrong code says so', true)
    await p.p.fill('#raid-code', code.toLowerCase()); await p.tap('text=Join them'); await p.p.waitForSelector('text=Waiting for Wren'); check('a friend is in', (await text(p, '.fourpick')).includes('Wren'))
    await tab(b, 'With friends'); await b.p.fill('#raid-code', code); await b.p.keyboard.press('Enter'); await b.p.waitForSelector('text=Waiting for Wren')
    await w.p.waitForFunction(() => /Pip/.test(document.querySelector('.fourpick').innerText) && /Bram/.test(document.querySelector('.fourpick').innerText)); check('and the first one sees them come', await fits(w)); await shot(w, '2-room')
    // one of them wanders off to look at something else, and is fetched
    await b.p.evaluate(() => { location.hash = '#bank' }); await b.p.waitForTimeout(300)
    await w.tap('text=Off we go, the three of us'); await Promise.all([w, p, b].map((x) => x.p.waitForSelector('.coming'))); check('all three are off together, wherever they were', true)
    const S = (await Promise.all([w, p, b].map((x) => x.save()))).map((x) => x.raid.now)
    check('the same fight, seen from three places', new Set(S.map((n) => JSON.stringify(n.setup))).size === 1 && S.map((n) => n.me).join() === '0,1,2' && S[0].setup.seats[3].npc && S[0].setup.seats.filter((x) => !x.npc).length === 3, S)
    for (const x of [w, p, b]) await x.tap('text=Faster')
    await w.p.waitForSelector('text=Your move'); check('it says who is thinking', /Thinking/.test(await text(w, '.four'))); await shot(w, '3-think')
    await move(w, 'Strike'); await w.p.waitForSelector('.moves .told'); await p.p.waitForFunction(() => /Strike/.test(document.querySelector('.four').innerText)); check('what one chooses, the others see', true)
    check('and who is being waited for', /Waiting for (Pip and Bram|Bram and Pip)/.test(await text(w, '.waitline')), await text(w, '.waitline')); await shot(w, '4-wait')
    await move(w, 'Brace'); await w.p.waitForFunction(() => document.querySelector('.moves .told b')?.textContent === 'Brace'); check('minds can be changed', true)
    await move(p, 'Strike'); await move(b, 'Strike'); await Promise.all([w, p, b].map((x) => round(x, 2)))
    check('the round went the same way on every phone', await same([w, p, b])); check('and is what was chosen', (await w.save()).raid.now.rounds[0].slice(0, 3).join() === 'brace,strike,strike', (await w.save()).raid.now.rounds)
  },
  /** all the way, with one losing its signal and another closing the game */
  async through() {
    const [w, p, b] = await Promise.all([phone('Ada', 'ranger'), phone('Bea', 'bearer'), phone('Cass', 'knight', 'peak.txt', 1180)]), all = [w, p, b]
    await go(w, await call(w), p, b); for (const x of all) await x.tap('text=Faster')
    await p.c.setOffline(true); await w.tap('text=Play it for me'); await b.tap('text=Play it for me')
    await p.p.waitForSelector('text=Nobody is answering', { timeout: 20000 }); check('a phone with no signal says so, and can go on alone', await p.p.locator('text=Go on without them').count() === 1); await shot(p, '5-lost')
    await p.tap('text=Play it for me'); await p.p.waitForTimeout(1500); await p.c.setOffline(false); await p.p.waitForSelector('text=Nobody is answering', { state: 'detached', timeout: 20000 })
    await round(b, 2); await b.p.reload(); await b.p.waitForSelector('.moves'); await b.tap('text=Faster'); await b.tap('text=Play it for me'); await Promise.all([w, p].map((x) => round(x, 3))); check('they catch up', await same(all))
    await Promise.all(all.map((x) => x.p.waitForSelector('.afterbout', { timeout: 75000 })))
    const done = await Promise.all(all.map((x) => x.save()))
    check('all three have beaten it, and each has a piece of their own', done.every((s) => s.raid.won.stook === 1 && !s.raid.now && s.bank.muster_coin > 0 && s.stats.raidfriends === 1), done.map((s) => [s.raid, s.stats.raidfriends])); await shot(w, '6-after'); await shot(b, '6-after-wide')
    await w.p.waitForTimeout(800); check('and the room is swept up behind them', (await db.run("select count(*) from public.rd_seats where name in ('Ada', 'Bea', 'Cass')")) === '0')
    await w.tap('text=Back to the fire'); await w.p.waitForSelector('text=Call a raid'); await w.p.waitForTimeout(3000); check('nobody is dragged back into it', await w.p.locator('.raidpage').count() === 0)
  },
  /** friends who are asleep, fires for anybody, going home, and a room that disappears */
  async others() {
    const [w, b] = await Promise.all([phone('Dot', 'ranger'), phone('Eli', 'knight', 'peak.txt', 1180)]); await w.p.waitForTimeout(900)
    await w.p.reload(); await w.p.waitForSelector('.bigcard'); await w.p.waitForTimeout(900); await w.p.locator('.bigcard').first().click(); await w.p.locator('.fourpick button').first().click(); await w.p.waitForSelector('.sheet >> text=Friends')
    check('friends are in the list of who to ask', /Eli/.test(await text(w, '.sheet'))); await shot(w, '7-ask'); await w.tap('.sheet .rowcard:has-text("Eli")'); await w.tap('text=Off we go'); await w.p.waitForSelector('.coming')
    let s = await w.save(); check('and their hero comes along by itself', s.raid.now.setup.seats[1].name === 'Eli' && s.raid.now.setup.seats[1].npc === 'friend' && !s.raid.now.room, s.raid.now.setup.seats)
    await w.tap('text=Go home'); await w.tap('text=Yes, go home'); await w.p.waitForSelector('.bigcard')
    await call(w, 'Anybody'); await tab(b, 'With friends'); await b.tap('text=Look again'); await b.p.waitForSelector('.rowcard:has-text("Dot")'); check('anybody can see a fire that is for anybody', await fits(b)); await shot(b, '8-fires'); await b.tap('.rowcard:has-text("Dot") >> text=Join'); await b.p.waitForSelector('text=Waiting for Dot')
    await w.p.waitForSelector('text=Off we go, the two of us'); await w.tap('text=Off we go, the two of us'); await Promise.all([w, b].map((x) => x.p.waitForSelector('.coming')))
    await w.tap('text=Go home'); await w.tap('text=Yes, leave them to it'); await w.p.waitForSelector('text=Call a raid'); await move(b, 'Strike'); await round(b, 2); s = await b.save()
    check('when one goes home, their hero plays on and nobody waits', s.raid.now.rounds.length === 1 && s.raid.now.rounds[0][0] === null, s.raid.now.rounds)
    await db.run(`delete from public.rd_rooms where id = ${+s.raid.now.room}`); await b.p.waitForSelector('text=Their heroes stay with you', { timeout: 15000 }); await b.p.waitForSelector('.coming'); await move(b, 'Strike'); await round(b, 3)
    s = await b.save(); check('and if the room goes, the fight goes on', !s.raid.now.room && s.raid.now.rounds.length === 2, s.raid.now)
    // before the database has this part
    const x = await phone('Moss', 'mage'); await x.p.route(/rpc\/find_raids/, (r) => r.fulfill({ status: 404, headers: { 'access-control-allow-origin': '*' }, body: '{}' })); await x.p.reload(); await x.p.waitForSelector('.bigcard'); await x.p.waitForTimeout(700)
    check('until the database has raids, there is no such tab, and no button that does nothing', await x.p.locator('.tabs >> text=With friends').count() === 0)
  },
}
const only = process.env.ONLY?.split(','), run = Object.entries(parts).filter(([k]) => !only || only.includes(k))
await Promise.all(run.map(([k, f]) => f().catch((e) => check(`${k}: ${e.message.split('\n').slice(0, 3).join(' ')}`, false))))
await browser.close(); await api.stop(); await db.stop(); web.httpServer.close()
console.log(failed ? `${failed} failed` : 'All good')
process.exit(failed ? 1 : 0)
