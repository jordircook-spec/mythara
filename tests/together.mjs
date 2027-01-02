/** Clans, friend races and the world event as two people on two phones see them, against a real database whose clock can be moved.
 *  npm run test:together   (builds first; needs Postgres and Playwright's Chromium)
 *  SHOTS=<folder> keeps pictures, WIDE=1 on a tablet, TALL=780 at another height.
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { preview } from 'vite'
import { tsImport } from 'tsx/esm/api'
import { FILES, postgres, rest } from './pg.mjs'
const { chromium } = createRequire(import.meta.url)('playwright')

const dir = mkdtempSync(join(tmpdir(), 'starmend-'))
execFileSync('npx', ['tsx', 'tools/saves.ts', dir])
const [{ pack, unpack }, db, web, browser] = await Promise.all([tsImport('../src/engine/save.ts', import.meta.url), postgres({ clock: true }), preview({ preview: { port: 4419, strictPort: false }, logLevel: 'silent' }), chromium.launch()])
const api = await rest(db), url = web.resolvedUrls.local[0]
let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` (${JSON.stringify(got)?.slice(0, 700)})`}`); if (!ok) failed++ }
const text = (p, s = '#main') => p.locator(s).first().innerText()
const shot = async (p, n) => { if (process.env.SHOTS) { await p.waitForTimeout(500); const hush = process.env.QUIET && await p.addStyleTag({ content: '.toasts{display:none!important}' }); await p.screenshot({ path: join(process.env.SHOTS, `${n}.png`) }); if (hush) await hush.evaluate((e) => e.remove()) } }
const fits = (p) => p.evaluate(() => { const m = document.getElementById('main'); return m.scrollWidth <= m.clientWidth + 1 })
/** one player on one phone; `without` answers as a database that has not been given the clans */
async function phone(file, without = false) {
  const c = await browser.newContext({ serviceWorkers: 'block', viewport: process.env.WIDE ? { width: 1180, height: 820 } : { width: 390, height: +(process.env.TALL ?? 844) }, deviceScaleFactor: process.env.SHOTS ? 2 : 1, reducedMotion: 'reduce', permissions: ['clipboard-read', 'clipboard-write'] })
  await c.addInitScript(([t, o]) => { if (!location.protocol.startsWith('http')) return; if (!localStorage.getItem('starmend.save')) localStorage.setItem('starmend.save', t); globalThis.starmendScores = o }, [readFileSync(join(dir, file), 'utf8'), { url: api.url, key: 'sb_publishable_test' }])
  const p = await c.newPage()
  p.on('pageerror', (e) => check(`no errors: ${e.message}`, false))
  c.setDefaultTimeout(9000)
  if (without) await p.route(/rpc\/(open_clans|together)/, (r) => r.fulfill({ status: 404, headers: { 'access-control-allow-origin': '*' }, body: '{"code":"PGRST202"}' }))
  const go = async (h) => { await p.keyboard.press('Escape'); await p.evaluate((x) => { location.hash = x }, h); await p.waitForTimeout(250) }
  return {
    c, p, go,
    open: async (h) => { await p.goto('about:blank'); await p.goto(`${url}#${h}`); await p.waitForSelector('#main'); await p.waitForTimeout(700) },
    /** closes the game, changes the save as if time had been spent playing, and opens it again */
    play: async (f, h) => {
      await p.goto('about:blank'); await p.goto(`${url}privacy.html`)
      const s = unpack(await p.evaluate(() => localStorage.getItem('starmend.save'))); f(s)
      await p.evaluate((t) => localStorage.setItem('starmend.save', t), pack(s))
      await p.goto(`${url}#${h}`); await p.waitForSelector('#main'); await p.waitForTimeout(900)
    },
    save: async () => { await p.evaluate(() => dispatchEvent(new Event('pagehide'))); return unpack(await p.evaluate(() => localStorage.getItem('starmend.save'))) },
  }
}
const joinScores = async (x, name) => { await x.p.fill('#score-name', name); await x.p.click('text=Join the Hi Scores'); await x.p.waitForSelector('#score-name', { state: 'detached' }) }
try {
  { const x = await phone('mid.txt', true); await x.open('clan'); check('before the database has clans there is no such page', !/twenty friends/.test(await text(x.p)) && !(await x.p.locator('text=World Event').count())); await x.go('scores'); check('and the Hi Scores still work', /Hi Scores/.test(await text(x.p))); await x.c.close() }

  { // the owner's page for putting the online part in
    const x = await phone('mid.txt'); await x.p.goto(`${url}setup/index.html`); await x.p.click('#copy'); await x.p.waitForSelector('text=Copied'); await shot(x.p, 'setup')
    const want = FILES.map((f) => readFileSync(new URL(`../server/${f}`, import.meta.url), 'utf8')).join('\n'), got = await x.p.evaluate(() => navigator.clipboard.readText())
    check('the set-up page copies both files, letter for letter', got === want, [got.length, want.length]); check('and opens the right project', /project\/pcogllsgqunzhyeafifl\/sql\/new$/.test(await x.p.getAttribute('a.go', 'href')))
    let status = 404; await x.p.route(/rpc\/(read_backup|find_raids|read_teams|open_clans)/, (r) => r.fulfill({ status, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: '[]' }))
    await x.p.click('#check'); await x.p.waitForSelector('text=Not yet'); status = 200; await x.p.click('#check'); await x.p.waitForSelector('text=Everything is on'); check('and can tell whether it worked', true); await x.c.close()
  }
  const a = await phone('mid.txt'), b = await phone('late.txt')
  await a.open('home'); check('home speaks of clans', /Three tasks a day/.test(await text(a.p)), await text(a.p))
  check('and says what is new, the newest first', /New: the Eternal Trials/i.test(await text(a.p)) && !/New: play together/i.test(await text(a.p)), await text(a.p)); for (let i = 0; i < 9 && !/New: play together/i.test(await text(a.p)); i++) { await a.p.click('text=Got it'); await a.p.waitForTimeout(150) } check('and then the things with other people in them', /New: play together/i.test(await text(a.p))); await shot(a.p, 'home-new'); await a.p.click('text=Got it'); check('one thing at a time', /Summoning/.test(await text(a.p))); await a.p.click('text=Got it'); await a.p.waitForTimeout(150); check('and only once', !(await a.p.locator('text=Got it').count()))
  await a.go('clan'); check('a clan needs a name first', /First, a name/i.test(await text(a.p))); await shot(a.p, 'clan-1-name')
  await joinScores(a, 'Wren'); await a.p.waitForSelector('text=Start a clan'); await shot(a.p, 'clan-2-start')
  await a.p.click('text=Start a clan'); await a.p.fill('#clan-name', 'The Lanterns!'); check('only letters and numbers go in a name', (await a.p.inputValue('#clan-name')) === 'The Lanterns')
  await a.p.click('.skillpick button >> nth=0'); await a.p.click('.cpick button >> nth=6'); await shot(a.p, 'clan-3-make')
  await a.p.click('text=Start the clan'); await a.p.waitForSelector('.thecode'); const code = (await text(a.p, '.thecode')).trim()
  check('the new clan has a code to give out', /^[A-Z0-9]{6}$/.test(code), code); await shot(a.p, 'clan-4-invite')
  await a.p.click('text=Copy a message'); await a.p.waitForTimeout(200)
  const said = await a.p.evaluate(() => navigator.clipboard.readText()); check('the message has the code and the way in', said.includes(code) && said.includes('http') && /The Lanterns/.test(said), said)
  await a.p.keyboard.press('Escape'); await a.p.waitForSelector('.task3'); check('three tasks are up', (await a.p.locator('.task3').count()) === 3, await text(a.p)); await shot(a.p, 'clan-5-today')

  await b.open('races'); await joinScores(b, 'Bramble'); await b.go('clan'); await b.p.waitForSelector('#clan-code')
  await b.p.fill('#clan-code', 'zzzzzz'); await b.p.click('.findhero >> text=Join'); await b.p.waitForSelector('text=No clan has that code'); check('a wrong code says so', true)
  await b.p.fill('#clan-code', code.toLowerCase()); await b.p.click('.findhero >> text=Join'); await b.p.waitForSelector('.task3'); check('a friend is in with the code', /2 of 20/.test(await text(b.p)), await text(b.p))

  // everything about today: work it, finish it, open the chest
  const now = () => db.rpc('together', { key: aKey }), aKey = (await a.save()).scores.key
  let st = await now(); const T = st.clan.tasks, stat = (t) => ({ bosses: 'bosskills' })[t.stat] ?? t.stat
  await db.pass('20 hours'); st = await now(); const T2 = st.clan.tasks.map((t) => t.stat).join() === T.map((t) => t.stat).join() ? T : st.clan.tasks
  await a.open('clan'); await b.open('clan'); await db.pass('3 hours')
  const work = (part) => (s) => { for (const t of T2) s.stats[stat(t)] = (s.stats[stat(t)] ?? 0) + Math.ceil(t.goal * part); s.stats['did:mining'] = (s.stats['did:mining'] ?? 0) + 1 }
  await a.play(work(0.6), 'clan'); await a.p.waitForTimeout(600)
  const half = await text(a.p); check('what was done while playing is on the board', /60% |of/.test(half) && !/You: 0 of/.test(half), half); await shot(a.p, 'clan-6-half')
  await b.play(work(0.6), 'clan'); await b.p.waitForSelector('.shares').catch(() => {})
  const chests = await b.p.locator('.shares .rowcard').count(); check('the two of them finish the day, and there are chests', chests >= 1, await text(b.p)); await shot(b.p, 'clan-7-chests')
  const g0 = (await b.save()).gold; await b.p.click('.shares >> text=Open'); await b.p.waitForTimeout(500); await shot(b.p, 'clan-8-opened')
  const s1 = await b.save(); check('a chest pays once and is remembered', s1.gold > g0 && s1.opened.length === 1, [g0, s1.gold, s1.opened])
  await b.open('clan'); check('and is not there again', (await b.p.locator('.shares .rowcard').count()) === chests - 1)
  check('today fits the phone', await fits(b.p))

  // the giant
  await a.go('clan-boss'); await a.p.waitForSelector('.giantq'); check('the giant is up', /Star 1 of 5/i.test(await text(a.p)) && /at your own strength/.test(await text(a.p)), await text(a.p)); await shot(a.p, 'clan-9-giant'); check('the giant fits the phone', await fits(a.p))
  await a.p.click('.btn.huge'); await a.p.waitForSelector('.arena'); await a.p.waitForTimeout(1500); check('it can be fought', /The Clan Giant/i.test(await text(a.p, '.arena'))); await shot(a.p, 'clan-10-fight')
  await db.pass('10 minutes'); await a.play((s) => { s.stats.blows = (s.stats.blows ?? 0) + 5 }, 'clan-boss'); await a.p.waitForTimeout(500); check('wins count for the clan', /5 of|You: 5|share of this star is safe/.test(await text(a.p)) && /5\s*wins/.test(await text(a.p, '.board')), await text(a.p))

  // the hall
  await b.play((s) => { s.bank.pine_logs = 900; if (!s.order.includes('pine_logs')) s.order.push('pine_logs'); s.gold = 1e6 }, 'clan-hall'); await b.p.waitForSelector('.hroom'); await shot(b.p, 'clan-11-hall'); check('the hall fits the phone', await fits(b.p))
  await b.p.click('.hroom >> nth=0 >> text=Send'); await b.p.waitForSelector('.sendlist'); await b.p.locator('.sendlist .rowcard', { hasText: 'Pine' }).first().click(); await shot(b.p, 'clan-12-send')
  await b.p.click('footer >> text=/Send \\d+ load/'); await b.p.waitForTimeout(700)
  const s2 = await b.save(); check('loads leave the bank and arrive at the hall', s2.bank.pine_logs === 900 - 25 * 20, s2.bank.pine_logs); check('and the most for one day is said', /sent all that you can today/.test(await text(b.p)), await text(b.p))
  await db.run("update public.cl_hall set level = 2, loads = 0 where room = 'hearth'")
  await a.open('clan-hall'); check('what is built is felt by everybody', (await a.save()).clan.hall.hearth === 2); await shot(a.p, 'clan-13-built')

  // the others
  await a.p.click('.tabs >> text=Members'); await a.p.waitForSelector('.member'); check('members, with what they did today', (await a.p.locator('.member').count()) === 2 && /Bramble/.test(await text(a.p))); await shot(a.p, 'clan-14-members'); check('members fit the phone', await fits(a.p))
  await a.p.click('.tabs >> text=Best clans'); await a.p.waitForSelector('.board.clans'); check('the clans are ranked', /The Lanterns/.test(await text(a.p, '.board.clans'))); await shot(a.p, 'clan-15-table')
  await a.p.click('.board.clans button'); await a.p.waitForSelector('.sheet .makerow'); await shot(a.p, 'clan-16-card'); await a.p.keyboard.press('Escape')
  await a.p.click('[title="Run the clan"]'); await a.p.waitForSelector('.cpick'); await a.p.click('.cpick button >> nth=3'); await a.p.click('text=Put up this badge'); await a.p.waitForSelector('text=New badge up'); await a.p.click('.sheet .chips >> text=Anybody'); await a.p.waitForTimeout(400)
  const mine = await now(); check('the leader can change the badge and open the doors', mine.clan.colour === 3 && mine.clan.open === true, mine.clan); await shot(a.p, 'clan-17-drawer'); await a.p.keyboard.press('Escape')

  // a race
  await a.go('races'); await a.p.click('text=Choose'); await a.p.click('.sheet .rowcard >> text=Bramble'); await a.p.waitForSelector('.racepick'); await a.p.click('.racepick [title=Fishing]'); await shot(a.p, 'race-1-ask'); await a.p.click('footer .btn'); await a.p.waitForSelector('text=waiting for them to say yes'); check('a friend can be asked to race', true)
  await b.open('races'); await b.p.waitForSelector('.ask'); await shot(b.p, 'race-2-asked'); check('they are asked, with a light on the menu', /Wren/.test(await text(b.p, '.ask')) && (await b.p.locator('.bottom .dot').count()) > 0)
  await b.p.click('.ask >> text=Race'); await b.p.waitForSelector('.racelane'); await db.pass('6 hours')
  await b.play((s) => { s.xp.fishing += 4000 }, 'races'); await a.play((s) => { s.xp.fishing += 2500 }, 'races'); await a.p.waitForSelector('.racelane')
  const lane = await text(a.p, '.racelane'); check('both see how it is going', /You: 2,(49\d|500)/.test(lane) && /Bramble: (3,99\d|4,000)/.test(lane) && /1,(49\d|500) ahead/.test(lane), lane); await shot(a.p, 'race-3-running'); check('races fit the phone', await fits(a.p))
  await db.pass('19 hours'); await b.open('races'); await a.open('races'); await db.pass('2 minutes'); await b.open('races'); await a.open('races')
  check('and who won', /Bramble won/.test(await text(a.p)) && /You beat Wren/.test(await text(b.p)), [await text(a.p), await text(b.p)]); check('there is something in it for both', (await a.p.locator('.shares .rowcard').count()) === 1 && (await b.p.locator('.shares .rowcard').count()) === 1); await shot(b.p, 'race-4-won')

  // the world
  await a.go('event'); await a.p.waitForSelector('.worldbar'); check('the world event is on', /World event/i.test(await text(a.p)) && /done your share|make up your share/.test(await text(a.p)), await text(a.p)); await shot(a.p, 'event-1'); check('it fits the phone', await fits(a.p))
  await db.run('update public.ev_events set done = goal, finished = public.cl_now(); update public.ev_help set n = 100000')
  await a.open('event'); const e = await text(a.p); check('a finished one gives every quarter’s chest and faster learning', (await a.p.locator('.shares .rowcard').count()) === 4 && /That is on right now/.test(e), e); await shot(a.p, 'event-2-done')
  await a.go('home'); await a.p.waitForTimeout(300); check('home tells you about all of it', /shared chests are waiting/.test(await text(a.p)) && /The Lanterns/.test(await text(a.p)), await text(a.p)); await shot(a.p, 'home-together')
  await a.go('character'); check('the badge is on your page', /Of The Lanterns/.test(await text(a.p))); await shot(a.p, 'character-badge')
  if (!process.env.WIDE) await a.p.click('.bottom >> text=More'); await shot(a.p, 'more-together'); await a.p.keyboard.press('Escape')

  // out of reach, and out of the clan
  await a.p.route(/rpc\//, (r) => r.abort()); await a.go('clan'); await a.p.waitForTimeout(300); await db.pass('1 minute')
  await a.open('clan'); await a.p.waitForTimeout(400); check('with no signal it says so, and the hall still helps', /Nobody is answering/.test(await text(a.p)) && (await a.save()).clan?.hall.hearth === 2, await text(a.p)); await shot(a.p, 'clan-18-offline'); await a.p.unroute(/rpc\//)
  await b.go('clan'); await b.p.click('[title="Clan choices"]'); await b.p.click('text=Leave the clan'); await b.p.click('text=/Yes, leave/'); await b.p.waitForSelector('#clan-code'); check('anybody can leave', (await b.save()).clan === null)
  await a.open('scores'); await a.p.click('[title="Your name and friends"]'); await a.p.click('text=Leave the Hi Scores'); await a.p.click('text=Yes, take me off'); await a.p.waitForSelector('.joinup'); check('coming off the Hi Scores leaves the clan too', (await a.save()).clan === null && (await db.run('select count(*) from public.cl_clans')) === '0')
} catch (e) { check(`finished: ${e.message.split('\n').slice(0, 4).join(' ')}`, false) } finally { await browser.close(); await web.close(); await api.stop().catch(() => {}); await db.stop() }
console.log(failed ? `${failed} failed` : 'clans, races and the world event work')
process.exit(failed ? 1 : 0)
