/** A Postgres of our own for a test: a new cluster in a temporary folder, set up the way Supabase has it, and thrown away afterwards. */
import { execFileSync, spawn } from 'node:child_process'
import { chownSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const HOME = '/usr/lib/postgresql'
const bin = process.env.PGBIN ?? (existsSync(HOME) ? join(HOME, readdirSync(HOME).sort().at(-1), 'bin') : '')
export async function postgres() {
  const dir = mkdtempSync(join(tmpdir(), 'starmend-pg-')), root = process.getuid() === 0
  // Postgres will not run as root
  const as = (cmd, args) => (root ? ['runuser', ['-u', 'postgres', '--', cmd, ...args]] : [cmd, args])
  if (root) { const id = (f) => +execFileSync('id', [f, 'postgres']); chownSync(dir, id('-u'), id('-g')) }
  const data = join(dir, 'data')
  execFileSync(...as(join(bin, 'initdb'), ['-D', data, '-U', 'postgres', '-A', 'trust', '--no-sync', '-E', 'UTF8', '--locale=C.UTF-8']), { stdio: 'ignore' })
  const server = spawn(...as(join(bin, 'postgres'), ['-D', data, '-k', dir, '-c', 'listen_addresses=', '-c', 'fsync=off']), { stdio: 'ignore' })
  const run = (sql, role) => new Promise((done, fail) => {
    const p = spawn('psql', ['-h', dir, '-U', 'postgres', '-qtAX', '-v', 'ON_ERROR_STOP=1'], { stdio: ['pipe', 'pipe', 'pipe'] })
    let out = '', err = ''
    p.stdout.on('data', (d) => { out += d }); p.stderr.on('data', (d) => { err += d })
    p.on('close', (c) => (c ? fail(new Error(err.trim())) : done(out.trim())))
    p.stdin.end(`${role ? `set role ${role};\n` : ''}${sql}`)
  })
  for (let i = 0; ; i++) { try { await run('select 1'); break } catch (e) { if (i > 60) throw e; await new Promise((r) => setTimeout(r, 100)) } }
  // the roles Supabase has, and what it lets them do with anything new
  await run('create role anon nologin; create role authenticated nologin; grant usage on schema public to anon, authenticated; alter default privileges in schema public grant all on tables to anon, authenticated; alter default privileges in schema public grant all on functions to anon, authenticated;')
  await run(readFileSync(new URL('../server/hiscores.sql', import.meta.url), 'utf8'))
  const quote = (v) => (v === null || v === undefined ? 'null' : `'${String(typeof v === 'object' ? JSON.stringify(v) : v).replace(/'/g, "''")}'`)
  const rpc = async (name, args = {}) => { const t = await run(`select public.${name.replace(/\W/g, '')}(${Object.entries(args).map(([k, v]) => `${k.replace(/\W/g, '')} => ${quote(v)}`).join(', ')});`, 'anon'); return t ? JSON.parse(t) : null }
  return { run, rpc, stop: async () => { const gone = new Promise((r) => server.once('close', r)); process.kill(+readFileSync(join(data, 'postmaster.pid'), 'utf8').split('\n')[0], 'SIGINT'); await gone; rmSync(dir, { recursive: true, force: true }) } }
}
/** answers as Supabase's own address does: POST /rest/v1/rpc/<function> */
export async function rest(db) {
  const s = createServer((q, r) => {
    const head = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'content-type': 'application/json' }
    if (q.method === 'OPTIONS') { r.writeHead(204, head); r.end(); return }
    let body = ''
    q.on('data', (d) => { body += d })
    q.on('end', async () => {
      if (!q.headers.apikey) { r.writeHead(401, head); r.end('{}'); return }
      try { const x = await db.rpc(q.url.split('/').at(-1), JSON.parse(body || '{}')); r.writeHead(200, head); r.end(JSON.stringify(x)) } catch (e) { r.writeHead(400, head); r.end(JSON.stringify({ message: e.message })) }
    })
  })
  await new Promise((r) => s.listen(0, '127.0.0.1', r))
  return { url: `http://127.0.0.1:${s.address().port}`, stop: () => new Promise((r) => { s.closeAllConnections(); s.close(r) }) }
}
