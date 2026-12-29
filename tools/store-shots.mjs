/** The App Store's pictures: real screens of the phone version, each under a short line.
 *  npx vite build --mode phone-try && npx tsx tools/trailer/saves.ts <saves> && node tools/store-shots.mjs <saves> <out> [one picture's name]
 */
import { mkdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { preview } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const [, , saves, out, only] = process.argv
const web = await preview({ build: { outDir: 'dist-try' }, preview: { port: 4611, strictPort: false }, logLevel: 'silent' }), url = web.resolvedUrls.local[0], b = await chromium.launch()
const press = (s, text) => (p) => p.locator(s, text ? { hasText: text } : {}).first().evaluate((e) => e.click())
const SHOTS = [
  ['1-skills', 'Your hero never stops', 'Set them to work, put the phone down, come back richer', 'regions/hearthmere', 'mid', 'skill-mining', [press('.act .hit', 'Mithril'), 5200]],
  ['2-bosses', '21 bosses to bring down', 'Your weapons, your spells, your supper', 'regions/cinderforge', 'late', 'combat-bosses', [press('.foe', 'Smoulderhorn'), 300, press('.sheet .btn.gold'), 9000]],
  ['3-world', 'A kingdom broken into nine', 'Every place has its own work, foes and secrets', 'regions/highlands', 'late', 'world', []],
  ['4-raise', 'Raise what was ruined', 'Nine kingdoms, one great work at a time', 'regions/sunscar', 'film', 'kingdoms-winnow', [press('.btn.gold', 'Raise it'), 1800]],
  ['5-away', 'It keeps going without you', 'Hours of work waiting when you come back', 'regions/coast', 'away', 'home', [], true],
  ['6-harbour', 'Take the helm', 'Your own ship, and a horizon to argue with', 'regions/sunkenreach', 'late', 'harbour', []],
  ['7-sky', 'Mend the sky', 'Somebody has to put the stars back', 'regions/skyreach', 'late', 'sky', [press('.btn', 'Put one back'), 2600]],
  ['8-fair', 'Eight games at the fair', 'Beware of the goose', 'regions/verdant', 'late', 'fair', []],
]
// the largest iPhone and the largest iPad: Apple makes every smaller size from these
const SIZES = [['iphone', 440, 956, 3, 62, 34], ['ipad', 1032, 1376, 2, 24, 20]]
const type = await (async () => { const p = await b.newPage(); await p.goto(url); const css = await p.evaluate(() => [...document.styleSheets].flatMap((s) => [...s.cssRules]).filter((r) => r.constructor.name === 'CSSFontFaceRule').map((r) => r.cssText.replace(/url\("(?!data)([^"]+)"\)/g, (_, u) => `url("${new URL(u, location.href + 'assets/')}")`)).join('')); await p.close(); return css })()
async function shoot([name, title, sub, back, save, at, steps, keep], [kind, w, h, k, top, bot]) {
  const head = Math.round(h * (kind === 'ipad' ? .15 : .17)), inner = Math.round(w * (kind === 'ipad' ? .84 : .88)), tall = Math.round((h - head) / inner * w)
  const c = await b.newContext({ viewport: { width: w, height: tall + 60 }, deviceScaleFactor: k, isMobile: true, hasTouch: true })
  await c.addInitScript((t) => { window.CapacitorCustomPlatform = { name: 'ios', plugins: {} }; if (!localStorage.getItem('CapacitorStorage.starmend.save')) localStorage.setItem('CapacitorStorage.starmend.save', t) }, readFileSync(`${saves}/${save}.txt`, 'utf8'))
  const p = await c.newPage(); p.on('pageerror', (e) => { console.error(name, e.message); process.exitCode = 1 })
  await p.goto(`${url}#${at}`); await p.waitForSelector('#main'); await p.addStyleTag({ content: `:root{--top:${kind === 'ipad' ? 10 : 26}px!important;--bot:${bot}px!important}` }); await p.waitForTimeout(1500)
  if (!keep) await p.evaluate(() => document.querySelector('.away .btn')?.click())
  for (const s of steps) await (typeof s === 'number' ? p.waitForTimeout(s) : s(p))
  await p.waitForLoadState('networkidle'); await p.waitForTimeout(900)
  await p.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().endTime < 1e5).map((a) => a.finished.catch(() => {}))))
  await p.evaluate(() => { for (const t of document.querySelectorAll('.toasts')) t.style.display = 'none' })
  const screen = (await p.screenshot({ type: 'png' })).toString('base64'); await c.close()
  const f = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: k }), q = await f.newPage()
  await q.goto(url + 'privacy.html')  // any small page of the same site, so that pictures and lettering load
  await q.setContent(`<base href="${url}"><style>${type}*{box-sizing:border-box}body{margin:0;width:${w}px;height:${h}px;overflow:hidden;position:relative;background:#0f0d0b;color:#f3e6c8;font-family:Alegreya Sans,sans-serif;text-align:center}
.back{position:absolute;inset:-20px;background:url(art/${back}.webp) 50% 0/auto 62% no-repeat;filter:blur(5px) saturate(1.1)}.dark{position:absolute;inset:0;background:linear-gradient(#0f0d0bb0,#0f0d0b99 22%,#0f0d0b 70%)}
header{position:absolute;inset:0 0 auto;height:${head}px;display:grid;align-content:center;gap:${h * .006}px;padding:${h * .012}px ${w * .05}px 0}h1{margin:0;text-wrap:balance;font:700 ${kind === "ipad" ? 54 : 32}px/1.08 Cinzel,serif;color:#ffe2a0;text-shadow:0 2px 0 #3b2509,0 6px 24px #000}p{margin:0;font-size:${kind === 'ipad' ? 29 : 17.5}px;line-height:1.25;text-shadow:0 1px 6px #000}
img{position:absolute;left:${(w - inner) / 2}px;top:${head}px;width:${inner}px;border-radius:${kind === 'ipad' ? 26 : 40}px;outline:${kind === 'ipad' ? 9 : 6}px solid #1b1815;box-shadow:0 0 0 ${kind === 'ipad' ? 11 : 7.5}px #a97c35,0 24px 70px #000}</style>
<div class="back"></div><div class="dark"></div><header><h1>${title}</h1><p>${sub}</p></header><img src="data:image/png;base64,${screen}">`)
  await q.evaluate(() => document.fonts.ready); await q.waitForTimeout(500)
  mkdirSync(`${out}/${kind}`, { recursive: true }); await q.screenshot({ path: `${out}/${kind}/${name}.jpg`, type: 'jpeg', quality: 90 }); await f.close(); console.log(kind, name)
}
const list = SIZES.flatMap((s) => SHOTS.filter(([n]) => !only || n === only).map((x) => [x, s]))
await Promise.all([0, 1, 2].map(async (i) => { for (let j = i; j < list.length; j += 3) await shoot(...list[j]) }))
await b.close(); await web.close()
