import { createHash } from 'node:crypto'
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import preact from '@preact/preset-vite'
import { defineConfig, type Plugin } from 'vite'
import { HISCORES } from './src/data/online.ts'

/** the page that puts the online part into the database: the files from server/ joined together, with a button to copy them */
const setup = (): Plugin => { let dist = 'dist'; return {
  name: 'setup', apply: 'build', configResolved(c) { dist = c.build.outDir },
  closeBundle() {
    const sql = ['hiscores', 'clans', 'wars', 'raids', 'backups'].map((f) => readFileSync(`server/${f}.sql`, 'utf8')).join('\n').replace(/&/g, '&amp;').replace(/</g, '&lt;')
    mkdirSync(`${dist}/setup`, { recursive: true })
    writeFileSync(`${dist}/setup/index.html`, readFileSync('server/setup.html', 'utf8').replace('__SQL__', () => sql).replace('__URL__', HISCORES.url).replace('__KEY__', HISCORES.key).replace('__PROJECT__', new URL(HISCORES.url).hostname.split('.')[0]))
  },
} }
/** after a build, writes sw.js with the list of files to keep for playing without a signal, and a sum for each so that only what changed is fetched again */
const offline = (): Plugin => { let dist = 'dist'; return {
  name: 'offline', apply: 'build', configResolved(c) { dist = c.build.outDir },
  closeBundle() {
    const files = readdirSync(dist, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => `${f.parentPath}/${f.name}`.slice(dist.length + 1)).filter((f) => f !== 'sw.js' && f !== 'share.jpg' && !f.startsWith('.') && !f.startsWith('setup/')).sort()
    const sum = createHash('sha256'), own: Record<string, string> = {}
    for (const f of files) { const b = readFileSync(`${dist}/${f}`); sum.update(f).update(b); own[f] = createHash('sha256').update(b).digest('hex').slice(0, 10) }
    const first = (f: string) => /^(index\.html|assets\/.*\.(js|css)|assets\/.*latin-\d.*woff2|manifest)/.test(f)
    const core = files.filter(first).map((f) => (f === 'index.html' ? './' : `./${f}`)), rest = Object.fromEntries(files.filter((f) => !first(f)).map((f) => [f, own[f]]))
    writeFileSync(`${dist}/sw.js`, readFileSync('src/sw.js', 'utf8').replace('__VERSION__', sum.digest('hex').slice(0, 12)).replace('__CORE__', JSON.stringify(core)).replace('__SUMS__', JSON.stringify(rest)))
  },
} }

export default defineConfig(({ mode }) => ({
  base: './',
  // phone: the iPhone app. phone-try: the same, with a pretend App Store, for testing in a browser. desktop: the Steam version. Anything else has none of that code.
  define: { __DESK__: mode === 'desktop', __PHONE__: mode.startsWith('phone'), __TRY__: mode === 'phone-try' },
  plugins: [preact(), mode.startsWith('phone') || mode === 'desktop' ? null : [setup(), offline()]],
  build: { outDir: mode === 'desktop' ? 'dist-desktop' : mode === 'phone' ? 'dist-phone' : mode === 'phone-try' ? 'dist-try' : 'dist', target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 1200, modulePreload: false },
}))
