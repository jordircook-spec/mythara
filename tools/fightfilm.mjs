/** Films a fight frame by frame on a stopped clock, for looking closely at how it moves.
 *  node tools/fightfilm.mjs <folder> <monster> [weapon] [first ms] [frames] [ms between] [phone|ipad|desk|wide|small] [json of more to put in the save]     (after `npx vite build`) */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { preview } from 'vite'
import { tsImport } from 'tsx/esm/api'
const { chromium } = createRequire(import.meta.url)('playwright')
const [out, foe, weapon = '', first = '400', frames = '24', gap = '50', size = 'phone', more = '{}'] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const dir = process.env.SAVES ?? mkdtempSync(join(tmpdir(), 'starmend-'))
if (!existsSync(join(dir, 'late.txt'))) execFileSync('npx', ['tsx', 'tools/saves.ts', dir])
const [{ pack, unpack }, { Game }, { ghost }, { MONSTER }] = await Promise.all(['save', 'game', 'combat'].map((x) => tsImport(`../src/engine/${x}.ts`, import.meta.url)).concat(tsImport('../src/data/monsters.ts', import.meta.url)))
const web = await preview({ preview: { port: 4700 + Math.floor(Math.random() * 200), strictPort: false }, logLevel: 'silent' }), browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const s = unpack(readFileSync(join(dir, 'late.txt'), 'utf8')), view = { phone: [390, 844], ipad: [820, 1180], desk: [1366, 900], wide: [844, 390], small: [320, 568] }[size]
const put = (a, b) => { for (const k in b) if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k]) put(a[k], b[k]); else a[k] = b[k] }
s.task = null; s.fight = null; s.queue = []; for (const k in s.regions) s.regions[k] = s.regions[k] || Date.now()
if (weapon) { s.equip.weapon = weapon; delete s.equip.shield }
const { after = {}, ...now } = JSON.parse(more); put(s, now)
if (/"spell"/.test(more)) { s.xp.magic = 2e7; for (const t of ['elements', 'curses', 'wards', 'ancients', 'tempests', 'cataclysms']) s.flags[`tome_of_${t}`] = 1 }
if (/"spell"/.test(more)) for (const r of ['gale', 'tide', 'stone', 'ember', 'wisp', 'strife', 'verdant', 'grave', 'crimson', 'spirit', 'astral', 'void']) s.bank[`${r}_rune`] = 99999
const g = new Game(s); g.refreshDay()
// anybody can be filmed, wherever they live: somebody harmless is called, and then it is somebody else
const dungeon = process.env.DUNGEON; g.start(dungeon ? { kind: 'dungeon', id: dungeon } : { kind: 'fight', id: MONSTER[foe] && !MONSTER[foe].boss?.secret ? foe : 'hill_giant' }); if (!s.fight) g.start({ kind: 'fight', id: 'hill_giant' })
for (let i = 0; i < 99 && s.fight && !s.fight.foe; i++) g.advance(100)
if (!dungeon) s.fight.foe = ghost(foe)
put(s, after); s.last = Date.now()
const c = await browser.newContext({ serviceWorkers: 'block', viewport: { width: view[0], height: view[1] }, deviceScaleFactor: Number(process.env.DPR ?? 1) })
await c.addInitScript(([t]) => { if (!localStorage.getItem('starmend.save')) localStorage.setItem('starmend.save', t); globalThis.starmendScores = { url: '', key: '' } }, [pack(s)])
const p = await c.newPage()
p.on('pageerror', (e) => console.log('ERROR', e.stack?.slice(0, 500))); p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log(m.type(), m.text().slice(0, 300)) })
await p.clock.install({ time: s.last }); await p.clock.pauseAt(s.last + 1); await p.goto(`${web.resolvedUrls.local[0]}#combat`)
for (let i = 0; i < 6; i++) { await p.waitForTimeout(150); await p.clock.runFor(17) }
 await p.waitForSelector('.arena')
await p.addStyleTag({ content: '.toasts{display:none!important}' })
if (!(await p.locator('.play canvas').count())) console.log('NOT ACTED')
const step = async (ms) => { await p.evaluate((d) => { for (const a of document.getAnimations()) { a.pause(); const end = a.effect.getComputedTiming().endTime; if (a.currentTime + d >= end && Number.isFinite(end)) a.finish(); else a.currentTime += d } }, ms); await p.clock.runFor(ms) }
for (let t = 0; t < Number(first); t += 32) { await step(32); if (t < 200) await p.waitForTimeout(120) }
const box = await p.locator('.arena').boundingBox(), cut = { x: box.x, y: box.y, width: box.width, height: Math.min(view[1] - box.y, process.env.WHOLE ? 9999 : (await p.evaluate(() => { const r = document.querySelector('.room').getBoundingClientRect(); return r.bottom })) - box.y + 20) }
for (let i = 0; i < Number(frames); i++) { await p.screenshot({ path: join(out, `f${String(i).padStart(3, '0')}.png`), clip: cut }); for (let t = 0; t < Number(gap); t += 16.67) await step(Math.min(16.67, Number(gap) - t)) }
await browser.close(); await web.httpServer.close(); process.exit(0)
