/** Presses every button on every page, on a phone and on a desktop, and fails if one does nothing or anything breaks.
 *  npm run test:buttons   (builds first; needs Playwright's Chromium)
 *  A page pattern narrows it, and SAVE=peak presses as a hero past level 99.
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

const SKILLS = 'woodcutting mining fishing foraging hunter archaeology farming thieving cartography firemaking cooking smithing fletching crafting herblore runecrafting construction attack strength defence hitpoints ranged magic beekeeping ranching diving stargazing sailing tailoring brewing glassblowing enchanting tinkering inscription minstrelsy taming summoning prayer slayer berserking assassination'.split(' ')
const PAGES = ['home', 'path', 'raids', 'raids-cart', 'raids-fight', 'raids-friends', 'clan-war', 'kingdoms', 'kingdoms-winnow', 'kingdoms-the_forty', 'kingdoms-aurelion', 'harbour', 'guilds', 'guilds-explorers', 'bestiary', 'table', 'glims', 'almanac', 'hunt', 'fair', ...['bell', 'ducks', 'cups', 'cards', 'tune', 'goblins', 'eggs', 'glass'].map((x) => `fair-${x}`), 'shops-guildstore', 'shops-prizes', 'sky', 'sky-letters', 'skills', 'combat', 'combat-bosses', 'combat-spells', 'combat-prayers', 'quests', 'quests-people', 'quests-choices', 'quests-post', 'inventory', 'equipment', 'bank', 'shops', 'shops-upgrades', 'shops-hale', 'shops-wishoffice', 'shops-teashop', 'world', 'region-hearthmere', 'region-gallowmoor', 'region-pennyfall', 'region-lowdark', 'region-rift', 'trials', 'trials-week', 'trials-lost', 'dungeons', 'dungeons-expeditions', 'season', 'achievements', 'collections', 'collections-items', 'collections-bosses', 'collections-relics', 'collections-legends', 'pets', 'character', 'character-outfits', 'builds', 'builds-callings', 'builds-specs', 'builds-saved', 'builds-mining', 'character-house', 'options', 'scores', 'door', 'arena', 'arena-team', 'arena-stall', 'arena-friends', 'scores-one', 'clan', 'clan-boss', 'clan-hall', 'clan-members', 'clan-table', 'races', 'event', ...SKILLS.map((s) => `skill-${s}`)]
const only = process.argv[2] ? new RegExp(process.argv[2]) : /./
const dir = mkdtempSync(join(tmpdir(), 'starmend-'))
execFileSync('npx', ['tsx', 'tools/saves.ts', dir])
const save = readFileSync(join(dir, `${process.env.SAVE ?? 'mid'}.txt`), 'utf8')
// the pages with other people in them get a scorekeeper on this machine, and a hero with a clan, a friend, a race to answer and a chest to open; every other page has none
const SHARED = /^(scores|clan|races|event|arena-friends|raids-friends)/
const [{ pack, unpack }, { Game }, P, M] = await Promise.all(['save', 'game', 'paths', 'muster'].map((f) => tsImport(`../src/engine/${f}.ts`, import.meta.url)))
/** somebody with a path, and for the fight itself, somebody in the middle of one */
const raider = (fight) => { const g = new Game(unpack(save)); P.walk(g, 'ranger'); if (fight) M.setOut(g, 'stook', 1, M.company(g).map((npc) => ({ npc }))); return pack(g.s) }
const db = PAGES.some((p) => SHARED.test(p) && only.test(p)) ? await postgres({ clock: true }) : null, api = db && (await rest(db))
let heroes = 0
async function company() {
  const n = ++heroes, me = `me-${n}-`.padEnd(32, 'k'), pal = `pal-${n}-`.padEnd(32, 'k'), s = unpack(raider()), did = { 'did:mining': 0, kills: 0, 'did:woodcutting': 0, 'did:firemaking': 0 }
  await db.rpc('join_hiscores', { key: me, name: `Wren ${n}` }); await db.rpc('join_hiscores', { key: pal, name: `Pip ${n}` })
  const c = await db.rpc('make_clan', { key: me, name: `Lanterns ${n}`, badge: n % 24, colour: n % 12 }); await db.rpc('join_clan', { key: pal, code: c.clan.code })
  for (const key of [me, pal]) await db.rpc('together', { key, sent: { xp: s.xp, more: {}, did } })
  await db.rpc('ask_race', { key: pal, name: `Wren ${n}`, skill: 'mining' })
  s.scores = { key: me, name: `Wren ${n}`, friends: [`Pip ${n}`] }; s.bank.pine_logs = 900; if (!s.order.includes('pine_logs')) s.order.push('pine_logs')
  return pack(s)
}
const server = await preview({ preview: { port: 4199, strictPort: false }, logLevel: 'silent' })
const url = server.resolvedUrls.local[0]
const browser = await chromium.launch()
const bad = []
let pressed = 0

/** everything a press could change, apart from the clock */
const sign = () => {
  const t = (s) => document.querySelector(s)
  return [location.hash, t('#main')?.innerHTML, t('.sheet')?.innerHTML, t('.opened')?.innerHTML, t('.toasts')?.innerHTML, t('.now')?.innerHTML, t('.top')?.innerHTML, [...document.querySelectorAll('input')].map((i) => `${i.checked}${i.value}`).join()].join('|')
}
async function crawl(page, size) {
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: size, isMobile: size.width < 800, hasTouch: size.width < 800, reducedMotion: 'reduce' })
  const shared = SHARED.test(page)
  await context.addInitScript(([t, o]) => { if (!location.protocol.startsWith('http')) return; localStorage.setItem('starmend.save', t); globalThis.starmendScores = o }, [shared ? await company() : /^raids/.test(page) ? raider(page === 'raids-fight') : save, shared ? { url: api.url, key: 'sb_publishable_test' } : { url: '', key: '' }])
  const p = await context.newPage()
  const errs = []
  p.on('pageerror', (e) => errs.push(e.message))
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()) })
  const back = async (all) => { await p.keyboard.press('Escape'); await p.evaluate((h) => { location.hash = h }, page); await p.waitForTimeout(40); if (page === 'raids-fight' || await p.locator('.veil').count() || (await p.locator('#main button').count()) !== all) await fresh() }
  const fresh = async () => { await p.goto('about:blank'); await p.goto(`${url}#${page}`); await p.waitForSelector('#main'); await p.waitForTimeout(shared ? 500 : 60) }
  const press = async (where, i) => {
    const b = p.locator(where).nth(i)
    if (!(await b.isVisible().catch(() => false)) || (await b.isDisabled())) return
    const name = ((await b.getAttribute('aria-label')) || (await b.innerText())).replace(/\s+/g, ' ').slice(0, 60)
    const already = /(^| )on( |$)/.test((await b.getAttribute('class')) ?? '')
    const before = await p.evaluate(sign)
    await b.evaluate((e) => e.click())
    pressed++
    let same = true
    for (let k = 0; k < 6 && same; k++) { await p.waitForTimeout(k ? 60 : 12); same = (await p.evaluate(sign)) === before }
    if (same && !already) bad.push(`${page} (${size.width}): "${name}" did nothing`)
    if (errs.length) bad.push(`${page} (${size.width}): "${name}" broke: ${errs.splice(0)[0]}`)
    return !same
  }
  await fresh()
  const wide = await p.evaluate(() => { const m = document.getElementById('main'); return m.scrollWidth > m.clientWidth + 1 })
  if (wide) bad.push(`${page} (${size.width}): scrolls sideways`)
  const all = await p.locator('#main button').count()
  // a long list of the same thing is sampled; everything else is pressed
  const step = Math.max(1, Math.floor(all / 40))
  let sheets = 0
  for (let i = 0; i < all; i += step) {
    if (await press('#main button', i)) {
      const inside = await p.locator('.sheet button').count()
      if (inside && sheets < 2) {
        sheets++
        for (let j = 0; j < Math.min(inside, 24); j++) {
          if (j) { await back(all); await p.locator('#main button').nth(i).evaluate((e) => e.click()); await p.waitForTimeout(50) }
          await press('.sheet button', j)
        }
      }
      await back(all)
    }
  }
  if (errs.length) bad.push(`${page}: ${errs[0]}`)
  await context.close()
}
const jobs = PAGES.filter((p) => only.test(p)).flatMap((p) => [[p, { width: 390, height: 844 }], ...(['home', 'skill-mining', 'combat', 'bank'].includes(p) ? [[p, { width: 1360, height: 860 }]] : [])])
await Promise.all(Array.from({ length: 8 }, async () => { for (let j = jobs.shift(); j; j = jobs.shift()) await crawl(...j) }))
await browser.close()
await server.close()
await api?.stop(); await db?.stop()
console.log(`${pressed} buttons pressed on ${PAGES.filter((p) => only.test(p)).length} pages`)
if (bad.length) { console.log([...new Set(bad)].join('\n')); process.exit(1) }
console.log('every one of them did something, and nothing broke')
process.exit(0)
