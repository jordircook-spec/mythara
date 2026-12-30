/** The picture that shows when somebody shares the link: node tools/share-card.mjs   (needs a build in dist/, for the lettering) */
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { preview } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const pic = `data:image/jpeg;base64,${readFileSync('tools/trailer/pc.jpg').toString('base64')}`
const web = await preview({ preview: { port: 4634, strictPort: false }, logLevel: 'silent' }), url = web.resolvedUrls.local[0], b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } })
await p.goto(url)
const type = await p.evaluate(() => [...document.styleSheets].flatMap((s) => [...s.cssRules]).filter((r) => r.constructor.name === 'CSSFontFaceRule').map((r) => r.cssText.replace(/url\("(?!data)([^"]+)"\)/g, (_, u) => `url("${new URL(u, location.href + 'assets/')}")`)).join(''))
await p.goto(url + 'privacy.html')
await p.setContent(`<base href="${url}"><style>${type}body{margin:0;width:1200px;height:630px;overflow:hidden;position:relative;background:url(${pic}) 50% 30%/cover}
.dark{position:absolute;inset:0;background:linear-gradient(transparent 42%,#05020cf2 86%)}.t{position:absolute;left:0;right:0;bottom:34px;text-align:center;filter:drop-shadow(0 4px 8px #000)}
h1{margin:0;font:700 124px/1.05 'Cinzel Decorative',Cinzel,serif;background:linear-gradient(#fff0bd 12%,#ffd573 44%,#c07a1f 56%,#f7c65d 88%);-webkit-background-clip:text;background-clip:text;color:transparent}
span{display:block;font:600 34px/1.2 Cinzel,serif;color:#f6ead0;letter-spacing:.03em}b{display:inline-block;margin-top:14px;font:700 28px/1.2 'Alegreya Sans',sans-serif;color:#1c1206;background:linear-gradient(#f0cd7c,#b9852f);padding:9px 26px;border-radius:9px}</style><div class="dark"></div><div class="t"><h1>Starmend</h1><span>The Forgotten Kingdoms</span><b>Play free in your browser</b></div>`)
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300)
await p.screenshot({ path: 'public/share.jpg', type: 'jpeg', quality: 84 })
await b.close(); await web.close()
