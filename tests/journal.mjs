/** Down the Old Well, and the people who remember: quests with choices, the people page, letters, and the two new lands, in a real browser.
 *  npm run test:journal   (builds first; needs Playwright's Chromium)
 *  SHOTS=<folder> keeps pictures, WIDE=1 on a tablet, ONLY=quest|people|post|land|end for one part.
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
const [{ pack, unpack }, { Game }, C, { CHOICES, MARK }, { POST }, { QUEST }, { NPC, REGION }, web, browser] = await Promise.all([ts('../src/engine/save.ts'), ts('../src/engine/game.ts'), ts('../src/engine/choices.ts'), ts('../src/data/choices.ts'), ts('../src/data/post.ts'), ts('../src/data/quests.ts'), ts('../src/data/world.ts'), preview({ preview: { port: 4441, strictPort: false }, logLevel: 'silent' }), chromium.launch()])
const url = web.resolvedUrls.local[0], only = process.env.ONLY
let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` (${JSON.stringify(got)?.slice(0, 600)})`}`); if (!ok) failed++ }
/** somebody far enough along, who has finished these and chosen this */
function hero(done = [], flags = [], f = 'mid.txt') {
  const s = unpack(readFileSync(join(dir, f), 'utf8')), g = new Game(s)
  for (const k of Object.keys(MARK)) delete s.flags[k]
  for (const q of Object.keys(s.questsDone)) if (QUEST[q]?.line === 'well') delete s.questsDone[q]
  for (const q of Object.keys(s.quests)) if (QUEST[q]?.line === 'well') delete s.quests[q]
  for (const q of done) s.questsDone[q] = s.clock - 1e6
  for (const x of flags) s.flags[x] = 1
  s.post = { got: {}, read: {}, next: 0 }
  s.last = Date.now(); g.dirty(); g.checkUnlocks()
  return { s, g }
}
async function open(save, hash = 'home') {
  const c = await browser.newContext({ serviceWorkers: 'block', viewport: process.env.WIDE ? { width: 1180, height: 820 } : { width: 390, height: 844 }, deviceScaleFactor: process.env.SHOTS ? 2 : 1, hasTouch: true })
  c.setDefaultTimeout(9000)
  const p = await c.newPage()
  p.on('pageerror', (e) => check(`no errors: ${e.message}`, false))
  p.on('console', (m) => { if (m.type() === 'error' && !/404|ERR_|Failed to load/.test(m.text())) check(`nothing wrong in the console: ${m.text().slice(0, 200)}`, false) })
  p.on('response', (r) => { if (r.status() === 404 && r.url().includes('/art/')) check(`a picture is missing: ${r.url()}`, false) })
  await p.route(/supabase\.co/, (r) => r.abort())
  await p.goto(`${url}privacy.html`)
  await p.evaluate((t) => localStorage.setItem('starmend.save', t), pack(save))
  await p.goto(`${url}#${hash}`)
  await p.waitForSelector('#main'); await p.waitForTimeout(350)
  return p
}
const text = (p, s = '#main') => p.locator(s).first().innerText()
const shot = async (p, n) => { if (process.env.SHOTS) { await p.waitForTimeout(+(process.env.LINGER ?? 600)); await p.screenshot({ path: join(process.env.SHOTS, `${n}.png`) }) } }
const fits = (p, s = '#main') => p.evaluate((q) => { const m = document.querySelector(q); return m.scrollWidth <= m.clientWidth + 1 }, s)
const saved = async (p) => { await p.evaluate(() => dispatchEvent(new Event('pagehide'))); return unpack(await p.evaluate(() => localStorage.getItem('starmend.save'))) }

/** a quest asks what you think, and what you say stays said */
async function quest() {
  const { s, g } = hero()
  check('the well quests are open to somebody this far along', g.questState('well_1') === 'open', g.questState('well_1'))
  const at = QUEST.well_1.steps.findIndex((o) => o.do === 'choice')
  s.quests.well_1 = { step: at, n: 0, flags: [] }; s.tracked = 'well_1'
  const p = await open(s, 'quests')
  check('the Journal has its four parts, and fits', await p.locator('.areas button').count() === 4 && await fits(p)); await shot(p, 'journal')
  await p.click('.quest >> text=A Penny for It'); await p.waitForSelector('.choice')
  check('it says that the answer will be remembered', (await text(p, '.sheet')).includes('People will remember')); check('the question fits', await fits(p, '.sheet .body')); await shot(p, 'ask')
  await p.click('.choice >> nth=2'); await p.waitForTimeout(250)
  check('Old Winch has something to say about it', (await text(p, '.sheet')).includes('THANK you')); await shot(p, 'answer')
  check('and it is written down', (await saved(p)).flags.wish_sandwich > 0)
  await p.click('.sheet >> text=/^(Go on|Continue)$/'); await p.click('.sheet >> text=/^(Go on|Continue)$/'); await p.waitForTimeout(300)
  const after = await saved(p); check('the quest is over, and the way down is open', 'well_1' in after.questsDone && after.regions.pennyfall, after.quests)
  check('the finished quest says what you chose', (await text(p, '.sheet')).includes('What you chose'), await text(p, '.sheet')); await shot(p, 'done')
  await p.context().close()
  // one that costs something, for somebody who has not got it
  const dear = Object.values(QUEST).flatMap((q) => q.steps.map((o, i) => [q, o, i])).find(([, o]) => o.do === 'choice' && o.options.some((x) => x.gold))
  if (dear) { const [q, , i] = dear, h = hero().s; h.gold = 1; h.quests[q.id] = { step: i, n: 0, flags: [] }; delete h.questsDone[q.id]; const p2 = await open(h, 'quests'); await p2.click(`.quest >> text=${q.name}`); await p2.waitForSelector('.choice'); check('what cannot be paid for cannot be pressed, and says why', await p2.locator('.choice[disabled] small').count() > 0); await shot(p2, 'dear'); await p2.context().close() }
}
/** the people page, and what they say afterwards */
async function people() {
  const flags = CHOICES.slice(0, 12).map((c) => c.picks[0].flag), { s, g } = hero(['well_1', 'well_2', 'well_3'], flags), who = C.met(g).find((n) => C.recalls(s, n).length)
  const p = await open(s, 'quests-people')
  check('everybody who has been met is there, and it fits', await p.locator('.person').count() === C.met(g).length && await fits(p)); await shot(p, 'people')
  await p.click(`.person >> text="${NPC[who].name}"`); await p.waitForSelector('.talkscene'); const first = await text(p, '.say'); await shot(p, 'person')
  check(`${NPC[who].name} remembers`, (await text(p, '.sheet')).includes(`${NPC[who].name} remembers`))
  await p.click('.talkscene'); await p.waitForTimeout(150); check('and does not say the same thing twice running', (await text(p, '.say')) !== first, first)
  await p.click('.sheet .rowcard >> nth=0'); await p.waitForSelector('.recall'); check('what came of it is told', (await text(p, '.sheet >> nth=-1')).includes('for good')); await shot(p, 'recall'); await p.context().close()
  const q = await open(s, 'quests-choices'); check('every choice is kept', await q.locator('.chose').count() === flags.length && await fits(q), await q.locator('.chose').count()); await shot(q, 'choices'); await q.context().close()
  const n = await open(hero().s, 'quests-choices'); check('and with none, it says so', /Nothing decided yet/.test(await text(n))); await n.context().close()
}
/** a letter comes, is opened, and gives what was in it once */
async function post() {
  const { s } = hero(['well_1', 'well_2'], ['oldest_first', 'wish_sandwich']), all = Object.values(POST).filter((l) => C.holds(s, l.when))
  check('there is a letter to send', all.length > 0)
  s.post = { got: Object.fromEntries(all.slice(0, 2).map((l, i) => [l.id, s.clock - 1000 - i])), read: {}, next: s.clock + 9e9 }
  const p = await open(s, 'quests'), n = Math.min(2, all.length)
  check('the Journal says that there is post', (await text(p, '.areas')).includes(String(n))); await p.click('.areas >> text=Post')
  check('it is waiting to be opened, at a size that can be read', await p.locator('.envelope.unread').count() === n && (await p.locator('.envelope').first().boundingBox()).width > 120 && await fits(p)); await shot(p, 'post')
  const gold = (await saved(p)).gold; await p.click('.envelope.unread >> nth=0'); await p.waitForSelector('.paper'); check('it reads, and fits', (await text(p, '.paper')).length > 40 && await fits(p, '.sheet .body')); await shot(p, 'letter')
  await p.click('text=Take what was in it'); await p.waitForTimeout(250); const now = await saved(p), l = all.find((x) => now.post.read[x.id])
  check('what was in it is yours', l && (!l.gold || now.gold >= gold + l.gold) && (l.items ?? []).every(([i, k]) => (now.bank[i] ?? 0) >= k), l)
  check('and only the once', !(await p.locator('text=Take what was in it').count())); await p.context().close()
}
/** the way down, the two new lands, and what is in them */
async function land() {
  const { s } = hero(['well_1', 'well_2', 'well_3', 'well_4', 'well_5', 'well_6', 'well_7'], ['wish_home'], 'late.txt'), g = new Game(s)
  check('both lands are open', s.regions.pennyfall && s.regions.lowdark, s.regions)
  const p = await open(s, 'world'); await p.locator('.below').scrollIntoViewIfNeeded(); check('the well is on the map, with two places down it', await p.locator('.below button').count() === 2 && await fits(p)); await shot(p, 'below')
  await p.click('.below button >> nth=0'); await p.waitForTimeout(400); check('tapping one goes there', /Pennyfall/.test(await text(p))); await p.context().close()
  await Promise.all([['region-pennyfall', /ladder/], ['region-lowdark', /past the end of the rope/], ['shops-wishoffice', /Wish Office Counter/], ['shops-teashop', /tea/i], ['dungeons', /The Refused Drawer/], ['combat-small_print', /Small Print/], ['combat-the_want', /The Want/], ['combat-snap_purse', /Snap/i], ['skill-fishing', /oinfish/], ['skill-cooking', /ampfish/]].map(async ([h, want]) => { const q = await open(s, h); check(`${h} is there and fits`, want.test(await q.locator('body').innerText()) && await fits(q), (await q.locator('body').innerText()).slice(0, 300)); await shot(q, h); await q.context().close() }))
  void g, void REGION
}
/** the end of it, whichever end it is */
async function end() {
  const q = QUEST.well_9, upto = Array.from({ length: 8 }, (_, i) => `well_${i + 1}`)
  const i = q.steps.findIndex((o) => o.do === 'choice'), h = hero(upto, ['wish_all', 'print_fair'], 'late.txt').s
  h.quests.well_9 = { step: i, n: 0, flags: [] }; h.gold = 1e9
  const p = await open(h, 'quests'); await p.click(`.quest >> text=${q.name}`); await p.waitForSelector('.choice'); await shot(p, 'last-question')
  check('the last question fits', await fits(p, '.sheet .body')); await p.click('.choice:not([disabled]) >> nth=0'); await p.waitForTimeout(250)
  for (let k = 0; k < 20 && !(await p.locator('.endcard').count()); k++) { const b = p.locator('.sheet >> text=/^(Go on|Continue|Hand over)$/'); if (await b.count()) await b.first().click(); else break; await p.waitForTimeout(150) }
  const card = await p.locator('.endcard').count(); check('it ends in its own way', card === 1, await text(p, '.sheet')); await shot(p, 'ending'); await p.context().close()
}
const parts = { quest, people, post, land, end }
for (const k in parts) if (!only || only.split(',').includes(k)) await parts[k]()
await browser.close(); await web.close()
console.log(failed ? `${failed} thing${failed > 1 ? 's' : ''} wrong` : 'all well')
process.exit(failed ? 1 : 0)
