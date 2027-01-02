/** The Eternal Trials in a real browser, with the week's ranking against a real database on this machine.
 *  npm run test:trials   (builds first; needs Postgres and Playwright's Chromium)
 *  SHOTS=<folder> keeps pictures.  WIDE=1 does it all on a desktop.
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
const load = (f) => { const s = unpack(readFileSync(join(dir, f), 'utf8')); s.last = Date.now(); return s }
const [{ pack, unpack }, { Game }, db, web, browser] = await Promise.all([tsImport('../src/engine/save.ts', import.meta.url), tsImport('../src/engine/game.ts', import.meta.url), postgres(), preview({ preview: { port: 4461, strictPort: false }, logLevel: 'silent' }), chromium.launch()])
const api = await rest(db), url = web.resolvedUrls.local[0]
let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` (${JSON.stringify(got)?.slice(0, 400)})`}`); if (!ok) failed++ }
const monday = (back = 0) => { const d = new Date(); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) - back * 7); return d.toISOString().slice(0, 10) }
// sixty made-up climbers, in this test only
const words = ['Bramble', 'Otter', 'Quill', 'Thimble', 'Badger', 'Juniper', 'Pewter', 'Moss', 'Tansy', 'Rook']
await Promise.all([0, 1, 2, 3].map(async (w) => { for (let i = w; i < 60; i += 4) {
  const key = `climber-${i}-`.padEnd(40, 'x')
  await db.rpc('join_hiscores', { key, name: `${words[i % 10]} ${words[(i * 3 + 1 + Math.floor(i / 10)) % 10]}${i}`.slice(0, 16) })
  await db.rpc('post_scores', { key, sent: { xp: { attack: 14_000_000, mining: 1000 * i }, more: { trials: 99 - i }, climb: { week: monday(), floor: 99 - i }, look: { skin: i % 12, frame: 'plain', title: '' } } })
} }))
const phone = async (s, on = true) => {
  const c = await browser.newContext({ serviceWorkers: 'block', viewport: process.env.WIDE ? { width: 1366, height: 900 } : { width: 390, height: 844 }, deviceScaleFactor: process.env.SHOTS ? 2 : 1, reducedMotion: 'reduce' })
  await c.addInitScript(([t, o]) => { if (!location.protocol.startsWith('http')) return; if (!localStorage.getItem('starmend.save')) localStorage.setItem('starmend.save', t); if (o) globalThis.starmendScores = o }, [pack(s), on ? { url: api.url, key: 'sb_publishable_test' } : { url: '', key: '' }])
  const p = await c.newPage()
  p.on('pageerror', (e) => check(`no errors: ${e.message}`, false))
  return { c, p }
}
const text = (p, s = '#main') => p.locator(s).first().innerText()
const shot = async (p, n) => { if (process.env.SHOTS) { await p.waitForTimeout(500); await p.screenshot({ path: join(process.env.SHOTS, `${n}.png`) }) } }
const saved = async (p) => { await p.evaluate(() => dispatchEvent(new Event('pagehide'))); return unpack(await p.evaluate(() => localStorage.getItem('starmend.save'))) }
const hero = (f, n, more = {}) => { const s = load(f); s.task = null; s.fight = null; s.queue = []; s.stats['news:trials'] = 1; Object.assign(s.trials, { best: n, from: 1 }, more); return s }
try {
  { // somebody who has never been
    const { c, p } = await phone(hero('mid.txt', 0)); await p.goto(url); await p.waitForSelector('#main')
    check('home points at the tower', /The Eternal Trials/.test(await text(p))); await p.click('#main >> text=The Eternal Trials'); await p.waitForSelector('.towerhead')
    check('ten galleries, and nothing climbed yet', await p.locator('.landing').count() === 10 && await p.locator('.landing.done').count() === 0 && await p.locator('.landing .unmet').count() === 10); await shot(p, 'trials-new')
    check('nothing runs off the side', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await p.click('.landing >> nth=9'); await p.waitForSelector('.sheet .whoskeeping'); check('a Keeper you have not met has no name', /Nobody you have met/.test(await text(p, '.sheet')) && !/Latchkey/.test(await text(p, '.sheet'))); await shot(p, 'trials-gallery'); await p.keyboard.press('Escape')
    await p.waitForSelector('.sheet', { state: 'detached' }); await p.click('text=Climb from floor 1'); await p.waitForFunction(() => /floor 1\b/i.test(document.querySelector('#main').innerText)); await p.waitForTimeout(900); check('and up they go', /The Cloakroom/i.test(await text(p))); await shot(p, 'trials-climb')
    await c.close()
  }
  { // the Keeper of the tenth floor, a little way into the fight
    const g = new Game(hero('late.txt', 9)); g.refreshDay(); g.start({ kind: 'dungeon', id: 'trials' })
    for (let t = 0; t < 7_200_000 && !(g.s.fight?.floor === 10 && g.s.fight.foe?.id === 'latchkey' && g.s.fight.foe.hp < g.s.fight.foe.max * 0.8); t += 250) g.advance(250)
    g.s.last = Date.now(); const { c, p } = await phone(g.s); await p.goto(`${url}#combat`); await p.waitForSelector('.arena .mob'); await p.waitForTimeout(900)
    check('the Keeper comes down for a look at the tenth floor', /Latchkey/i.test(await text(p)) && /Floor 10\b/i.test(await text(p)), await text(p)); await shot(p, 'trials-fight'); await c.close()
  }
  { // somebody who has been a good way up, on the world ranking
    const s = hero('late.txt', 34, { from: 31 }); s.bank.brass_peg = 2000; for (const k of ['latchkey', 'long_draught', 'your_reflection']) s.kills[k] = 2
    const { c, p } = await phone(s); await p.goto(`${url}#trials`); await p.waitForSelector('.towerhead')
    check('the floors behind them are behind them', await p.locator('.landing.done').count() === 3 && await p.locator('.landing.here').count() === 1 && await p.locator('.floors button').count() === 4); await shot(p, 'trials-tower')
    await p.click('.floors >> text=Floor 11'); check('any gallery they have reached can be begun again', /Climb from floor 11/.test(await text(p))); await p.click('.floors >> text=Floor 31')
    await p.click('.landing >> nth=7'); await p.waitForSelector('.sheet .whoskeeping'); check('a Keeper they have met tells them things', /Your Reflection/.test(await text(p, '.sheet')) && await p.locator('.sheet .tips li').count() > 0); await shot(p, 'trials-keeper'); await p.keyboard.press('Escape')
    await p.click('text=Climb from floor 31'); await p.waitForFunction(() => /Loud Library/i.test(document.querySelector('#main').innerText)); await p.waitForTimeout(900); check('the house rule is on the wall', /Prayers are not heard/i.test(await text(p)) || await p.locator('.houserules').count() > 0, await text(p)); await shot(p, 'trials-library')
    await p.goto(`${url}#trials`); await p.waitForSelector('.towerhead'); check('the page knows that they are in there', /Back to floor 3/.test(await text(p)))
    await p.click('.tabs >> text=Lost Property'); await p.waitForSelector('.stock'); await p.click('.stock >> text=Stained Glass'); await p.waitForTimeout(200); await p.click('.stock >> text=Stained Glass'); await p.waitForTimeout(200)
    let t = await saved(p); check('a frame is paid for once, and then worn', t.season.frames.includes('pane') && t.look.frame === 'pane' && t.bank.brass_peg < 2000, [t.season.frames, t.look.frame, t.bank.brass_peg]); if (process.env.SHOTS) { await p.waitForSelector('.toast', { state: 'detached', timeout: 20000 }); await p.locator('.stock').first().evaluate((e) => e.scrollIntoView({ block: 'center' })) } await shot(p, 'trials-lost')
    await c.close()
  }
  { // the week
    const s = hero('late.txt', 61); delete s.scores
    const { c, p } = await phone(s); await p.goto(`${url}#trials-week`); await p.waitForSelector('.board')
    check('anybody can see who is highest', /Floor/i.test(await text(p, '.podium')) && /99/.test(await text(p, '.podium')), await text(p, '.podium')); check('fifty at a time', /Down 50/.test(await text(p)))
    await p.fill('#score-name', 'Wren of Winnow'); await p.click('text=Join the Hi Scores'); await p.waitForFunction(() => /soon as you have cleared a floor/.test(document.querySelector('#main').innerText)); check('joining does not put you on the stairs', true); await shot(p, 'trials-week')
    await c.close()
  }
  { // who came where
    const s = hero('late.txt', 61); s.scores = { key: 'the-climber'.padEnd(40, 'x'), name: 'Wren Up High' }
    await db.rpc('join_hiscores', { key: s.scores.key, name: s.scores.name }); await db.rpc('post_scores', { key: s.scores.key, sent: { xp: { attack: 14_000_000 }, climb: { week: monday(), floor: 98 } } })
    await db.run(`update public.hs_scores set board = 'climb:${monday(1)}' where board = 'climb:${monday()}'`)
    const { c, p } = await phone(s); await p.goto(`${url}#trials-week`); await p.waitForSelector('.due'); const due = await text(p, '.due'); check('last week’s place is waiting', /3rd of 61/.test(due) && /floor 98/i.test(due), due); await shot(p, 'trials-due')
    const had = (await saved(p)).bank.brass_peg ?? 0; await p.click('.due >> text=/Take \\d+ pegs/'); await p.waitForFunction(() => !document.querySelector('.due'))
    let t = await saved(p); check('and is paid, once', t.bank.brass_peg === had + 80 && !!t.trials.prized, [had, t.bank.brass_peg, t.trials.prized]); await p.reload(); await p.waitForSelector('#main'); await p.waitForTimeout(700); check('even after closing the game', !(await p.locator('.due').count()))
    await p.click('text=Last week'); await p.waitForSelector('.podium'); check('last week can still be looked at', /99/.test(await text(p, '.podium')))
    await c.close()
  }
  { // a database that has not been given the tower yet, and no database at all
    const { c, p } = await phone(hero('mid.txt', 4)); await p.route(/rpc\/read_climb/, (r) => r.fulfill({ status: 404, headers: { 'access-control-allow-origin': '*' }, body: '{"code":"PGRST202"}' })); await p.goto(`${url}#trials-week`); await p.waitForFunction(() => /opens soon/.test(document.querySelector('#main').innerText)); check('before the ranking is switched on it says so', true); await shot(p, 'trials-soon'); await c.close()
    const x = await phone(hero('mid.txt', 4), false); await x.p.goto(`${url}#trials-week`); await x.p.waitForSelector('.towerhead'); check('and without the Hi Scores the tower is still there', /Your floors still count/.test(await text(x.p))); await x.c.close()
  }
} catch (e) { check(`it got to the end: ${e.message.split('\n')[0]}`, false) } finally { await Promise.all([browser.close(), web.close(), api.stop().catch(() => {}), db.stop()]) }
console.log(failed ? `${failed} failed` : 'the Eternal Trials work')
process.exit(failed ? 1 : 0)
