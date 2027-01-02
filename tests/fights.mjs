/** Watches fights being acted out in a real browser, as they happen: something is drawn and it moves, blows are counted, and it gives way to still
 *  pictures when it should.   node tests/fights.mjs   (after npx vite build; needs Playwright's Chromium)    SHOTS=<folder> keeps pictures, WIDE=1 on a tablet. */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { preview } from 'vite'
import { tsImport } from 'tsx/esm/api'
const { chromium } = createRequire(import.meta.url)('playwright')
const dir = mkdtempSync(join(tmpdir(), 'starmend-')); execFileSync('npx', ['tsx', 'tools/saves.ts', dir])
const ts = (f) => tsImport(f, import.meta.url)
const [{ pack, unpack }, { Game }, web, browser] = await Promise.all([ts('../src/engine/save.ts'), ts('../src/engine/game.ts'), preview({ preview: { port: 0, host: '127.0.0.1' }, logLevel: 'silent' }), chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })])
const url = web.resolvedUrls.local[0], view = process.env.WIDE ? { width: 820, height: 1180 } : { width: 390, height: 844 }
let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` (${JSON.stringify(got)?.slice(0, 400)})`}`); if (!ok) failed++ }
const save = (foe, change = () => {}) => {
  const s = unpack(readFileSync(join(dir, 'late.txt'), 'utf8')); s.task = null; s.fight = null; s.queue = []; for (const k in s.regions) s.regions[k] ||= Date.now(); change(s)
  const g = new Game(s); g.refreshDay(); g.start({ kind: 'fight', id: foe }); for (let i = 0; i < 80 && !s.fight?.foe; i++) g.advance(100); s.last = Date.now(); return pack(s)
}
const open = async (t, more = {}) => {
  const c = await browser.newContext({ serviceWorkers: 'block', viewport: view, ...more }), bad = []
  await c.addInitScript((t) => { if (!localStorage.getItem('starmend.save')) localStorage.setItem('starmend.save', t); globalThis.starmendScores = { url: '', key: '' } }, t)
  const p = await c.newPage(); p.on('pageerror', (e) => bad.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') bad.push(m.text()) }); await p.goto(`${url}#combat`); await p.waitForSelector('.arena'); return { p, c, bad }
}
/** how much of the stage is different from one picture to the next, and how many colours there are in it */
const look = (p) => p.evaluate(async () => {
  const cv = document.querySelector('canvas.acting'), grab = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(async () => { const o = new OffscreenCanvas(96, 96), x = o.getContext('2d'); x.drawImage(cv, 0, 0, 96, 96); done(x.getImageData(0, 0, 96, 96).data) })))
  let moved = 0, colours = 0, was = null; for (let i = 0; i < 12; i++) { const d = await grab(); if (i === 0) colours = new Set(Array.from({ length: 96 * 96 }, (_, k) => `${d[k * 4] >> 4},${d[k * 4 + 1] >> 4},${d[k * 4 + 2] >> 4}`)).size; if (was) { let n = 0; for (let k = 0; k < d.length; k += 4) if (Math.abs(d[k] - was[k]) + Math.abs(d[k + 1] - was[k + 1]) + Math.abs(d[k + 2] - was[k + 2]) > 24) n++; moved = Math.max(moved, n) } was = d; await new Promise((r) => setTimeout(r, 120)) }
  return { moved, colours }
})
const shot = (p, n) => process.env.SHOTS && p.screenshot({ path: join(process.env.SHOTS, `${n}.png`) })
const numbers = (p) => p.evaluate(() => { globalThis.seen = new Set(); new MutationObserver((l) => { for (const m of l) for (const n of m.addedNodes) if (n.classList?.contains('dmg')) globalThis.seen.add(n.className) }).observe(document.querySelector('.nums'), { childList: true }) })

{ // a fight, watched
  const { p, c, bad } = await open(save('stone_troll')); await p.waitForSelector('.play canvas'); await numbers(p); await p.waitForTimeout(1200)
  const a = await look(p); check('there is a picture, and it moves', a.colours > 20 && a.moved > 40, a); await shot(p, 'fight')
  await p.waitForFunction(() => [...globalThis.seen].some((x) => /onfoe/.test(x)), null, { timeout: 30000 }); check('blows are counted over whoever was hit', true)
  const said = await p.locator('.arena').innerText(); check('the names and the health are there to be read', /stone troll/i.test(said) && /\d+ ?\/ ?\d+/.test(said), said)
  const n = await p.locator('.dmg').count(); check('numbers are cleared away', n <= 11, n)
  await p.evaluate(() => { location.hash = 'bank' }); await p.waitForTimeout(700); check('leaving puts the stage away', await p.locator('canvas.acting').count() === 0)
  await p.evaluate(() => { location.hash = 'combat' }); await p.waitForSelector('.play canvas'); await p.waitForTimeout(900); const b = await look(p); check('and coming back sets it up again', b.colours > 20 && b.moved > 40, b)
  await p.setViewportSize({ width: view.height, height: view.width }); await p.waitForTimeout(900); const t = await look(p), box = await p.evaluate(() => { const r = document.querySelector('canvas.acting').getBoundingClientRect(), a = document.querySelector('.arena').getBoundingClientRect(); return [Math.round(r.width), Math.round(a.width)] })
  check('turning the phone round draws it to fit', t.colours > 20 && Math.abs(box[0] - box[1]) < 4, { t, box }); await p.setViewportSize(view)
  await p.evaluate(() => document.querySelector('canvas.acting').getContext('webgl').getExtension('WEBGL_lose_context').loseContext()); await p.waitForTimeout(1600)
  const r = await look(p); check('a phone that takes the drawing away gets it back', r.colours > 20 && r.moved > 40, r)
  for (let i = 0; i < 3; i++) { await p.evaluate(() => document.querySelector('canvas.acting')?.getContext('webgl').getExtension('WEBGL_lose_context').loseContext()); await p.waitForTimeout(1100) }
  check('and one that keeps taking it gets still pictures', await p.locator('canvas.acting').count() === 0 && await p.locator('.stills .mob').count() > 0)
  check('nothing went wrong', !bad.length, bad); await c.close()
}
{ // somebody who has asked for less movement
  const { p, c, bad } = await open(save('hill_giant'), { reducedMotion: 'reduce' }); await p.waitForTimeout(800)
  check('asking the phone for less movement gives still pictures', await p.locator('canvas.acting').count() === 0 && await p.locator('.stills .mob').count() > 0); check('with nothing wrong', !bad.length, bad); await c.close()
  const q = await open(save('hill_giant', (s) => { s.settings.motion = false })); await q.p.waitForTimeout(600); check('and so does asking the game', await q.p.locator('canvas.acting').count() === 0 && await q.p.locator('.stills .mob').count() > 0); await q.c.close()
}
{ // every way of fighting, and a boss, one after another
  for (const [w, foe] of [['celestial_sword', 'ignarok'], ['magic_longbow', 'emerald_drake'], ['last_straw', 'hill_giant'], ['foregone_conclusion', 'hill_giant']]) {
    const { p, c, bad } = await open(save(foe, (s) => { s.equip.weapon = w; delete s.equip.shield; s.xp.berserking = s.xp.assassination = 2e9 })); await p.waitForSelector('.play canvas'); await numbers(p); await p.waitForTimeout(5000)
    const a = await look(p), seen = await p.evaluate(() => globalThis.seen.size); check(`${w.replaceAll('_', ' ')} against ${foe.replaceAll('_', ' ')}`, a.colours > 20 && a.moved > 40 && seen > 0 && !bad.length, { a, seen, bad }); await shot(p, w); await c.close()
  }
}
console.log(failed ? `${failed} failed` : 'fights: all good'); await browser.close(); await web.httpServer.close(); process.exit(failed ? 1 : 0)
