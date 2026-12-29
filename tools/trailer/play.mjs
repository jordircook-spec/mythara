/** Films the real game for the trailer, one frame at a time, so it is smooth whatever the computer.
 *  node tools/trailer/play.mjs <phone|pc> <work folder> <clip>     writes <work>/play/<shape>/<clip>/000.jpg and so on
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
const [shape, out, name] = process.argv.slice(2)
const phone = shape === 'phone', FPS = 30, URL_ = process.env.URL_ ?? 'http://localhost:4173/'
const size = phone ? { width: 390, height: 694 } : { width: 1040, height: 585 }, D = phone ? 1080 / 390 : 1920 / 1040

const tap = (s, i = 0) => (p) => p.locator(s).nth(i).evaluate((e) => e.click())
const word = (t, i = 0) => (p) => p.getByText(t, { exact: true }).nth(i).evaluate((e) => (e.closest('button') ?? e).click())
const has = (s, t) => (p) => p.locator(s, { hasText: t }).first().evaluate((e) => e.click())
const glide = (px, ms) => (p) => p.evaluate(([px, n]) => { window.__glide = { px: px / n, n } }, [px, Math.round(ms / 1000 * FPS)])
const to = (y) => (p) => p.evaluate((y) => { document.getElementById('main').scrollTop = y }, y)
const all = (...f) => async (p) => { for (const x of f) await x(p) }
/** a page, already busy with the thing at the top of its list */
const busy = (page, i, y) => async (p) => { await p.evaluate((h) => { location.hash = h }, page); await p.clock.runFor(400); await p.waitForTimeout(250); await tap('.act .hit', Math.min(i, await p.locator('.act .hit').count() - 1))(p); await to(y)(p); await p.clock.runFor(1500); await p.waitForTimeout(120) }
export const CLIPS = {
  skills: { s: 3, save: 'late', at: 'skill-mining', before: [busy('skill-mining', 6, phone ? 250 : 120)], do: Object.fromEntries([['diving', 3], ['stargazing', 2], ['beekeeping', 3], ['glassblowing', 3], ['tinkering', 2]].map(([k, i], n) => [15 * (n + 1), busy(`skill-${k}`, i, phone ? 250 : 120)])) },
  quest: { s: 2.4, save: 'late', at: 'quests', do: { 2: glide(phone ? 760 : 560, 2300) } },
  talk: { s: 2.4, save: 'early', at: 'quests', before: [tap('.quest', 0)], do: { 20: tap('.sheet .btn.gold'), 46: tap('.sheet .btn.gold') } },
  kingdom: { s: 3, save: 'film', at: 'kingdoms-winnow', before: [to(phone ? 330 : 240)], do: { 14: has('.btn.gold', 'Raise it') } },
  sail: { s: 3, save: 'film', at: 'harbour', do: { 10: tap('.halls button', 3), 34: has('.sheet .btn.gold', 'Set'), 44: to(0) } },
  goblins: { s: 3, save: 'late', at: 'fair-goblins', before: [tap('.front .btn.gold')], skip: 19000, bot: 'goblins' },
  bell: { s: 2.6, save: 'late', at: 'fair-bell', before: [tap('.front .btn.gold')], skip: 700, bot: 'bell' },
  craft: { s: 2.6, save: 'late', at: 'skill-smithing', down: phone ? 330 : 250, do: { 1: tap('.act .hit', phone ? 2 : 3), 44: tap('.act .hit', phone ? 5 : 8) } },
  bank: { s: 2.4, save: 'peak', at: 'bank', do: { 3: glide(phone ? 900 : 620, 2300) } },
  fight: { s: 3.4, save: 'late', at: 'combat-bosses', boss: 'Ymirra', skip: 8500, brace: 1 },
  legends: { s: 2.4, save: 'peak', at: 'collections-legends', down: phone ? 170 : 0, do: { 6: glide(phone ? 330 : 0, 1200), 44: tap('.capes .cell:not(.dim)', 2) } },
  beasts: { s: 2.4, save: 'peak', at: 'bestiary', do: { 2: glide(phone ? 900 : 620, 2300) } },
  map: { s: 2.6, save: 'peak', at: 'world', do: { 8: glide(phone ? 420 : 420, 2300) } },
  away: { s: 3, save: 'away', at: 'home', do: { 24: glide(phone ? 420 : 300, 2000) } },
}
/** plays the fair as somebody quick would */
const BOT = (game) => { const q = (s) => [...document.querySelectorAll(s)], hit = (e) => { const r = e.getBoundingClientRect(); e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 })) }
  window.__n = (window.__n ?? 0) + 1
  if (game === 'goblins') { const up = q('.hole').filter((h) => /goblin/.test(h.ariaLabel)); if (up.length > 1 && window.__n % 11 === 0) hit(up[0]) }
  if (game === 'bell') { const m = q('.gauge i')[0]; if (m && parseFloat(m.style.bottom) > 88 && q('.bellgame strong')[0].textContent === 'Tap to swing') hit(q('.bellgame')[0]) } }
const sc = CLIPS[name]
const b = await chromium.launch(), c = await b.newContext({ serviceWorkers: 'block', viewport: size, deviceScaleFactor: D, isMobile: phone, hasTouch: phone })
const p = await c.newPage()
p.on('pageerror', (e) => { console.error('PAGE', e.message); process.exitCode = 1 })
await c.addInitScript((t) => { if (location.protocol.startsWith('http')) localStorage.setItem('starmend.save', t) }, readFileSync(`${out}/saves/${sc.save}.txt`, 'utf8'))
await p.clock.install({ time: Date.now() })
await p.goto(`${URL_}#${sc.at}`)
await p.waitForTimeout(700)
await p.clock.pauseAt(await p.evaluate(() => Date.now() + 400)) // from here time passes only when the film says so
await p.clock.runFor(6000)
if (name !== 'away') await p.evaluate(() => document.querySelector('.away .btn')?.click())
const step = async () => { await p.clock.runFor(33); await p.waitForTimeout(30) }
if (sc.boss) {
  await p.locator('.foe', { hasText: sc.boss }).first().evaluate((e) => e.click()); await step()
  await p.locator('.sheet .btn.gold').evaluate((e) => e.click()); await p.clock.runFor(sc.skip ?? 620)
}
for (const f of sc.before ?? []) { await f(p); await p.clock.runFor(200); await p.waitForTimeout(60) }
if (sc.down) await p.evaluate((y) => { document.getElementById('main').scrollTop = y }, sc.down)
if (sc.bot) for (let k = 0; k < sc.skip / 33; k++) { await p.evaluate(BOT, sc.bot); await p.clock.runFor(33); if (k % 8 === 0) await p.waitForTimeout(10) }
await p.waitForTimeout(700)
const dir = `${out}/play/${shape}/${name}`, n = Math.round(sc.s * FPS)
mkdirSync(dir, { recursive: true })
// a fight is filmed until the boss draws breath for its worst blow; the shield goes up, and the film ends just after it lands
let keep = [], end = Infinity, warned = 0, before = 0, braced = false
for (let i = 0; i < (sc.brace ? 1500 : n) && i < end; i++) {
  await sc.do?.[i]?.(p)
  if (sc.bot) await p.evaluate(BOT, sc.bot)
  if (sc.brace) {
    const now = await p.locator('.warning:not(.done)').count()
    if (!warned && now && !before && i > 45) { warned = i; end = i + 92 }
    if (warned && i === warned + 13 && now) { await p.locator('.warning').evaluate((e) => e.click()); braced = true }
    before = now
  }
  await p.clock.runFor(i % 3 ? 33 : 34)
  await p.evaluate((dt) => {
    for (const a of document.getAnimations()) { if (a.__t === undefined) { a.__t = 0; a.pause() } a.__t += dt; const end = a.effect?.getComputedTiming().endTime ?? Infinity; if (a.__t >= end) a.finish(); else a.currentTime = a.__t }
    const g = window.__glide, box = document.querySelector('.away .body') ?? document.getElementById('main')
    if (g && g.n > 0) { g.y = (g.y ?? box.scrollTop) + g.px; box.scrollTop = g.y; g.n-- }
  }, 33.33)
  keep.push(await p.screenshot({ type: 'jpeg', quality: 93, animations: 'allow' })); if (keep.length > n) keep.shift()
}
if (sc.brace && !braced) throw new Error('the shield never went up')
keep.forEach((f, i) => writeFileSync(`${dir}/${String(i).padStart(3, '0')}.jpg`, f))
await b.close()
console.log(`${shape} ${name}: ${n} frames`)
