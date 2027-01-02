/** Every level 200 weapon side by side for the README: npx tsx tools/legends-banner.ts (needs Playwright's Chromium) */
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { LEGENDS } from '../src/data/legends'
const { chromium } = createRequire(import.meta.url)('playwright')
const art = JSON.parse(readFileSync('src/ui/art.json', 'utf8')), g = art.grid, per = g * g, rows = [14, 14, 13]
const pic = (id: string) => { const n = art.at[`items/${id}`], sheet = art.sheets[Math.floor(n / per)], k = n % per; if (n === undefined) throw new Error(`no picture of ${id}`); return `<i style="background:url(data:image/webp;base64,${readFileSync(join('public/art', sheet)).toString('base64')}) ${(k % g) / (g - 1) * 100}% ${Math.floor(k / g) / (g - 1) * 100}%/${g * 100}%"></i>` }
let at = 0; const html = rows.map((n) => `<p>${LEGENDS.slice(at, at += n).map(pic).join('')}</p>`).join('')
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 400 }, deviceScaleFactor: 1 })
await p.setContent(`<style>body{margin:0;background:#1a1511}p{margin:6px 0;display:flex;justify-content:center}i{width:113px;height:113px}</style>${html}`); await p.waitForTimeout(400)
await p.locator('body').screenshot({ path: 'docs/readme/legends.jpg', type: 'jpeg', quality: 88 }); await b.close(); console.log(LEGENDS.length, 'weapons')
