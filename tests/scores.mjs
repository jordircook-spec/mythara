/** The Hi Scores page against a real database on this machine: joining, every board, friends, paging, names, leaving, and the scorekeeper being out.
 *  npm run test:scores   (builds first; needs Postgres and Playwright's Chromium)
 *  SHOTS=<folder> keeps pictures.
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
const save = readFileSync(join(dir, 'mid.txt'), 'utf8')
const [db, web, browser] = await Promise.all([postgres(), preview({ preview: { port: 4399, strictPort: false }, logLevel: 'silent' }), chromium.launch()])
const api = await rest(db), url = web.resolvedUrls.local[0]
let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` (${JSON.stringify(got)})`}`); if (!ok) failed++ }
// a hundred and twenty made-up players, in this test only
const words = ['Bramble', 'Otter', 'Quill', 'Thimble', 'Badger', 'Juniper', 'Pewter', 'Moss', 'Tansy', 'Rook', 'Fennel', 'Cobble']
await Promise.all(Array.from({ length: 4 }, async (_, w) => { for (let i = w; i < 120; i += 4) {
  const key = `player-${i}-`.padEnd(40, 'x'), f = (120 - i) / 120
  await db.rpc('join_hiscores', { key, name: `${words[i % 12]} ${words[(i * 5 + 3 + Math.floor(i / 12)) % 12]}${i > 40 ? i : ''}`.slice(0, 16) })
  await db.rpc('post_scores', { key, sent: { xp: { mining: Math.round(9e6 * f ** 2), fishing: Math.round(4e6 * f), attack: 1000 * i }, more: { quests: 120 - i, bosses: i * 3, hunt: 40 - Math.floor(i / 4) }, look: { skin: i % 8, frame: 'plain', title: i % 5 ? '' : 'the Baron of Barley' } } })
} }))
const phone = async (local, on = true) => {
  const c = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 844 }, deviceScaleFactor: process.env.SHOTS ? 2 : 1, reducedMotion: 'reduce' })
  await c.addInitScript(([t, o]) => { if (!location.protocol.startsWith('http')) return; if (!localStorage.getItem('starmend.save')) localStorage.setItem('starmend.save', t); if (o) globalThis.starmendScores = o }, [local, on ? { url: api.url, key: 'sb_publishable_test' } : { url: '', key: '' }])
  const p = await c.newPage()
  p.on('pageerror', (e) => check(`no errors: ${e.message}`, false))
  return { c, p }
}
const text = (p, s = '#main') => p.locator(s).innerText()
const shot = async (p, n) => { if (process.env.SHOTS) { await p.waitForTimeout(500); await p.screenshot({ path: join(process.env.SHOTS, `${n}.png`) }) } }
try {
  { const { c, p } = await phone(save, false); await p.goto(`${url}#scores`); await p.waitForSelector('#main'); check('with nowhere to keep them there is no Hi Scores page', !/Hi Scores/.test(await text(p))); await c.close() }
  const { c, p } = await phone(save)
  await p.goto(`${url}#scores`); await p.waitForSelector('.podium')
  check('anybody can look', (await p.locator('.board li').count()) === 47 && !(await p.locator('.mine').count()))
  await shot(p, 'scores-look')
  await p.fill('#score-name', 'Bramble Thimble'); await p.click('text=Join the Hi Scores'); await p.waitForSelector('.wrong')
  check('a taken name says so', /already has that name/.test(await text(p, '.wrong')), await text(p, '.wrong'))
  await p.fill('#score-name', 'Wren of Winnow'); await p.click('text=Join the Hi Scores'); await p.waitForSelector('.mine')
  const mine = await text(p, '.mine'); check('joining gives a place at once', /1st|2nd|3rd|\dth/.test(mine) && /You of 121/.test(mine), mine)
  await shot(p, 'scores-joined')
  const total = await p.evaluate(() => document.querySelector('.who small').textContent.match(/[\d,]+/)[0])
  check('the board and the hero agree on the total', (await text(p, '.mine .mark b')).replace(/,/g, '') === total.replace(/,/g, ''), [await text(p, '.mine .mark b'), total])
  for (const t of ['This week', 'Skills', 'Deeds', 'Friends']) { await p.click(`.tabs >> text=${t}`); await p.waitForTimeout(350); check(`${t} opens`, !(await p.locator('.searching').count()), await text(p)); check(`${t} does not scroll sideways`, await p.evaluate(() => { const m = document.getElementById('main'); return m.scrollWidth <= m.clientWidth + 1 })) }
  await p.click('.tabs >> text=Skills'); await p.click('.skillpick [title=Mining]'); await p.waitForTimeout(300); await shot(p, 'scores-mining')
  await p.click('text=Down 50'); await p.waitForFunction(() => document.querySelector('.board .rk')?.textContent === '51'); check('the next fifty follow on', true)
  await p.click('text=Top'); await p.waitForSelector('.podium')
  await p.click('.podium .p1'); await p.waitForSelector('.versus'); await shot(p, 'scores-rival')
  const rival = (await text(p, '.sheet h2')).split('\n')[0]
  await p.click('text=Follow as a friend'); await p.waitForSelector('text=Stop following')
  await p.keyboard.press('Escape'); await p.click('.tabs >> text=Friends'); await p.waitForFunction(() => document.querySelectorAll('.board li').length === 2)
  check('a friend is ranked against you', (await text(p, '.board')).includes(rival), rival); await shot(p, 'scores-friends')
  await p.fill('#hero-find', 'nobody at all'); await p.click('.findhero >> text=Look'); await p.waitForSelector('text=Nobody of that name'); check('looking for nobody says so', true); await p.keyboard.press('Escape')
  // kept in the save, and still there after a visit elsewhere
  await p.goto('about:blank'); await p.goto(`${url}#home`); await p.waitForSelector('#main'); await p.waitForTimeout(300)
  check('home knows your place', /on the Hi Scores/.test(await text(p)))
  await p.goto(`${url}#scores`); await p.waitForSelector('.mine')
  await p.click('[title="Your name and friends"]'); await p.waitForSelector('.sheet #score-name'); await shot(p, 'scores-mine'); await p.click('text=Leave the Hi Scores'); await p.click('text=Yes, take me off'); await p.waitForSelector('.joinup')
  check('leaving takes the name down', (await db.rpc('read_hero', { name: 'Wren of Winnow' })) === null)
  { // the game's own timer sends the score in the same breath as the page: the page has to wait for it, however slow it is
    const { c, p } = await phone(save); const posts = []
    // once the page knows that there are clans, the score goes with those instead
    await p.route(/rpc\/(post_scores|together)$/, async (r) => { posts.push(r.request().url().split('/').pop()); await new Promise((f) => setTimeout(f, 1500)); await r.continue() })
    await p.goto(`${url}#scores`); await p.waitForSelector('.podium'); await p.fill('#score-name', 'Slow Coach'); await p.click('text=Join the Hi Scores')
    await p.waitForSelector('.mine', { timeout: 8000 }).catch(() => {}); check('a slow scorekeeper still gives a place at once', (await p.locator('.mine').count()) === 1 && posts.length > 0 && new Set(posts).size === posts.length, [await p.locator('.mine').count(), posts]); if (process.env.SAY) console.log(posts); await c.close()
  }
  { // heroes who chose a harder way, and the pets of a friend
    const { pack, unpack } = await tsImport('../src/engine/save.ts', import.meta.url), key = 'brave-'.padEnd(40, 'x'), s = unpack(save)
    await db.rpc('join_hiscores', { key, name: 'Ada Quill' }); await db.rpc('post_scores', { key, sent: { xp: { mining: 90000, attack: 4000 }, more: { arena: 9 }, look: { skin: 3, frame: 'plain', title: '' }, rules: 'fierce,one,self', team: [['biscuit', 12, 'red'], ['slip', 9, '']] } })
    s.rules = { self: 1 }; const { c, p } = await phone(pack(s)); await p.goto(`${url}#scores-one`); await p.waitForSelector('.board'); check('the One Life board has its hero and nobody else', /Ada Quill/.test(await text(p, '.board')) && await p.locator('.board li').count() === 1, await text(p, '.board')); await shot(p, 'scores-hard')
    await p.fill('#score-name', 'Bel of Winnow'); await p.click('text=Join the Hi Scores'); await p.waitForSelector('#score-name', { state: 'detached' }); await p.click('.chips >> text=Self-Made'); await p.waitForSelector('.mine'); check('a hero with a rule is on the board for it', /You of 2/.test(await text(p, '.mine')), await text(p, '.mine'))
    await p.click('.board button >> text=Ada Quill'); await p.waitForSelector('.versus'); await shot(p, 'scores-hard-hero'); await p.click('text=Follow as a friend'); await p.waitForSelector('text=Stop following'); await p.click('text=Fight their pets'); await p.waitForSelector('text=Into the ring'); check('their pets can be met', /Level 12/.test(await text(p, '.sheet')), await text(p, '.sheet')); await shot(p, 'team-meet')
    await p.keyboard.press('Escape'); await p.evaluate(() => { location.hash = 'arena-friends' }); await p.click('.rowcard >> text=Ada Quill'); await p.click('text=Into the ring'); await p.click('text=Faster'); await p.click('text=Let them get on with it'); await p.waitForSelector('.afterbout', { timeout: 60000 }); check('and fought', true); await shot(p, 'team-after')
    await p.click('text=Back to the ring'); await c.close()
    const o = await phone(save); await o.p.route(/rpc\/read_teams/, (r) => r.fulfill({ status: 404, headers: { 'access-control-allow-origin': '*' }, body: '{"code":"PGRST202"}' })); await o.p.goto(`${url}#scores-one`); await o.p.waitForSelector('text=not switched on yet'); check('before the scoreboard has them, it says so', true); await o.c.close()
  }
  await api.stop(); await p.click('.tabs >> text=Deeds'); await p.waitForSelector('text=Try again'); check('when the scorekeeper is out, it says so', true); await shot(p, 'scores-out')
  await c.close()
} catch (e) { check(`finished: ${e.message.split('\n')[0]}`, false) } finally { await browser.close(); await web.close(); await api.stop().catch(() => {}); await db.stop() }
console.log(failed ? `${failed} failed` : 'the Hi Scores page works')
process.exit(failed ? 1 : 0)
