/** Stops an app going to Apple with something missing.  node apps/check.mjs "send it for testing" | "send it for the App Store" */
import { readFileSync } from 'node:fs'
const store = JSON.parse(readFileSync(new URL('./store.json', import.meta.url), 'utf8')), real = process.argv[2] === 'send it for the App Store', no = []
for (const [k, what] of [['KEY', 'APPLE_KEY'], ['KEY_ID', 'APPLE_KEY_ID'], ['ISSUER', 'APPLE_ISSUER_ID'], ['TEAM', 'APPLE_TEAM_ID']]) if (!process.env[k]) no.push(`the secret ${what} has not been added`)
if (real && Object.values(store.adverts).some((x) => x.startsWith('ca-app-pub-3940256099942544'))) no.push('the adverts are still Google’s practice ones, which earn nothing: put the real numbers in apps/store.json, or leave both empty for no adverts')
if (real) for (const link of Object.values(store.links)) { const r = await fetch(link).catch(() => null); if (!r?.ok) no.push(`${link} does not open`) }
for (const n of no) console.log(`✗ ${n}`)
if (no.length) process.exit(1)
console.log('ready to send')
