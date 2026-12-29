/** The Steam page's banner pictures, from stills of the trailer: node tools/steam-art.mjs <wide still> <tall still> <out>   (needs a build in dist/, for the lettering) */
import { mkdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { preview } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const [, , wide, tall, out] = process.argv, data = (f) => `data:image/png;base64,${readFileSync(f).toString('base64')}`, W = data(wide), T = data(tall)
const web = await preview({ preview: { port: 4633, strictPort: false }, logLevel: 'silent' }), url = web.resolvedUrls.local[0], b = await chromium.launch(), p = await b.newPage()
await p.goto(url); const type = await p.evaluate(() => [...document.styleSheets].flatMap((s) => [...s.cssRules]).filter((r) => r.constructor.name === 'CSSFontFaceRule').map((r) => r.cssText.replace(/url\("(?!data)([^"]+)"\)/g, (_, u) => `url("${new URL(u, location.href + 'assets/')}")`)).join(''))
/* name, width, height, picture, how it is placed, the title's size and place, whether the second line shows */
const ART = [
  ['header_capsule', 920, 430, W, '0% 45%/115%', 88, 'right:26px;bottom:44px;text-align:right', 1],
  ['small_capsule', 462, 174, W, '10% 38%/150%', 66, 'left:0;right:0;top:50%;transform:translateY(-50%);text-align:center', 0],
  ['main_capsule', 1232, 706, W, '0% 50%/106%', 122, 'right:44px;bottom:64px;text-align:right', 1],
  ['vertical_capsule', 748, 896, T, '50% 40%/cover', 110, 'left:0;right:0;bottom:54px;text-align:center', 1],
  ['library_capsule', 600, 900, T, '50% 40%/cover', 90, 'left:0;right:0;bottom:60px;text-align:center', 1],
  ['library_header', 920, 430, W, '0% 45%/115%', 88, 'right:26px;bottom:44px;text-align:right', 1],
  ['library_hero', 3840, 1240, W, '50% 42%/cover', 0, '', 0],
  ['library_logo', 1280, 720, '', '', 200, 'left:0;right:0;top:50%;transform:translateY(-50%);text-align:center', 1],
]
mkdirSync(resolve(out), { recursive: true })
for (const [name, w, h, pic, place, size, where, sub] of ART) {
  await p.setViewportSize({ width: w, height: h }); await p.goto(url + 'privacy.html').catch(() => {})
  await p.setContent(`<base href="${url}"><style>${type}*{box-sizing:border-box}html,body{margin:0;background:transparent}body{width:${w}px;height:${h}px;overflow:hidden;position:relative}
.pic{position:absolute;inset:0;background:url(${pic}) ${place} no-repeat #0a0614}.dark{position:absolute;inset:0;background:${/right:\d+px/.test(where) ? 'radial-gradient(90% 90% at 88% 88%,#05020ce6,transparent 70%)' : /bottom/.test(where) ? 'linear-gradient(transparent 52%,#05020ce6 84%)' : 'radial-gradient(closest-side,#05020cb0,#05020c30)'}}
.t{position:absolute;${where};line-height:1;filter:drop-shadow(0 ${size * .03}px ${size * .05}px #000)}h1{margin:0;font:700 ${size}px/1 'Cinzel Decorative',Cinzel,serif;background:linear-gradient(#fff0bd 12%,#ffd573 44%,#c07a1f 56%,#f7c65d 88%);-webkit-background-clip:text;background-clip:text;color:transparent;padding:.06em .04em}
span{display:block;font:600 ${size * .27}px/1 Cinzel,serif;color:#f6ead0;letter-spacing:.03em;margin-top:${size * .02}px;padding:0 .3em}</style>${pic ? '<div class="pic"></div>' : ''}${pic && size ? '<div class="dark"></div>' : ''}${size ? `<div class="t"><h1>Starmend</h1>${sub ? '<span>The Forgotten Kingdoms</span>' : ''}</div>` : ''}`)
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250); await p.screenshot({ path: join(out, `${name}.png`), omitBackground: !pic }); console.log(name, w, h)
}
await b.close(); await web.close()
