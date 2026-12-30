/** The rules for online copies in a real Postgres on this machine, tried with the game's own lock and key: two devices, wrong codes, floods, and anybody who is nosy.
 *  npm run test:backups   (needs Postgres; the page itself is tried by tests/vault.mjs)
 */
import { webcrypto } from 'node:crypto'
import { tsImport } from 'tsx/esm/api'
import { postgres, rest } from './pg.mjs'
globalThis.crypto ??= webcrypto
const db = await postgres({ clock: true }), api = await rest(db)
globalThis.starmendScores = { url: api.url, key: 'sb_publishable_test' }
const V = await tsImport('../src/engine/vault.ts', import.meta.url), { newSave } = await tsImport('../src/engine/state.ts', import.meta.url), { readCode, newCode } = V
let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` (${JSON.stringify(got)?.slice(0, 400)})`}`); if (!ok) failed++ }
const no = async (f) => { try { await f(); return false } catch { return true } }
try {
  const codes = Array.from({ length: 3000 }, newCode)
  check('no two codes are the same', new Set(codes).size === 3000)
  check('every code reads back as itself', codes.every((c) => readCode(c) === c), codes.find((c) => readCode(c) !== c))
  check('however it is typed', codes.every((c) => readCode(` ${c.toLowerCase().replaceAll(' ', '-')} `) === c && readCode(c.replaceAll(' ', '')) === c))
  check('with the letters people mix up', codes.every((c) => { const [w, ...r] = c.split(' '); return readCode(`${w} ${r.join(' ').replaceAll('D', '0').replaceAll('J', '1').replaceAll('3', 'B').replaceAll('7', 'Z')}`) === c }))
  check('and nothing else is a code', [' ', 'BADGER', 'BADGER 7K4M 92QX', 'STARMEND1abc', 'NOPE 7K4M 93QX TR3W', 'BADGER 7K4M 93QX TR3W9'].every((x) => readCode(x) === null))

  check('the database can do it', await V.hasVault())
  const s = newSave('Wren', 1.8e12), code = newCode(), v = { code, ver: 0, at: 0, by: 'one' }
  s.gold = 4321; s.vault = v
  check('nothing is under a new code', (await V.fetchCopy(code)) === null)
  let r = await V.keep(v, s); check('the first copy is number one', r.ok && r.ver === 1, r)
  let c = await V.fetchCopy(code); check('and comes back whole', c?.ver === 1 && c.save?.gold === 4321 && c.save.name === 'Wren' && c.save.vault?.code === code, c)
  check('somebody who has it already is only told so', (await V.fetchCopy(code, 1)).same === true)
  check('a code one letter out finds nobody', (await V.fetchCopy(code.slice(0, -1) + (code.endsWith('A') ? 'C' : 'A'))) === null)
  r = await V.keep({ ...v, ver: 1 }, s); check('a second one straight after has to wait', !r.ok && r.why === 'wait', r)
  await db.pass('1 minute')
  s.gold = 5000; r = await V.keep({ ...v, ver: 1 }, s); check('a minute later it is number two', r.ok && r.ver === 2, r)
  await db.pass('1 minute')
  // another device, still at number one
  const old = structuredClone(s); old.gold = 1
  r = await V.keep({ ...v, ver: 1 }, old); check('a device that is behind cannot write over it', !r.ok && r.why === 'newer' && r.ver === 2, r)
  r = await V.keep({ ...v, ver: 0 }, old); check('nor by saying it is new', !r.ok && r.why === 'newer', r)
  r = await V.keep({ ...v, ver: 9 }, old); check('nor by guessing ahead', !r.ok && r.why === 'newer', r)
  c = await V.fetchCopy(code, 1); check('it is given the newer one', c.ver === 2 && c.save.gold === 5000, c)
  { const [a, b] = await Promise.all([V.keep({ ...v, ver: 2 }, s), V.keep({ ...v, ver: 2 }, old)]); check('of two at once, one wins', [a, b].filter((x) => x.ok).length === 1, [a, b]) }

  const rows = await db.run('select id::text, data from public.hs_backups')
  check('what is kept says nothing about whose it is', !/Wren|STARMEND|gold/i.test(rows) && !rows.includes(code) && rows.split('\n').length === 1, rows.slice(0, 200))
  check('the hero is squeezed small', rows.length < 12_000, rows.length)
  check('nobody can look through the copies', await no(() => db.run('select * from public.hs_backups', 'anon')) && await no(() => db.run("insert into public.hs_backups (id, data) values ('\\x00', '2a')", 'anon')) && await no(() => db.run('delete from public.hs_backups', 'authenticated')))
  check('nor use the inside parts', await no(() => db.rpc('hs_vault', { find: 'a'.repeat(64) })))
  const find = 'a'.repeat(64)
  for (const [name, args] of Object.entries({ 'no number': { find, seen: null, sent: '2abcd' }, 'an empty copy': { find, seen: 0, sent: '' }, 'nothing at all': { find, seen: 0, sent: null }, 'a web page': { find, seen: 0, sent: '<script>alert(1)</script>' }, 'a short address': { find: 'abc', seen: 0, sent: '2abcd' }, 'a stored address': { find: 'A'.repeat(64), seen: 0, sent: '2abcd' } })) { r = await db.rpc('keep_backup', args); check(`${name} is turned down`, !r.ok && r.why === 'unreadable', r) }
  r = await db.rpc('keep_backup', { find, seen: 0, sent: '2' + 'a'.repeat(160_000) }); check('so is something enormous', !r.ok && r.why === 'too big', r)
  r = await db.rpc('keep_backup', { find, seen: 4, sent: '2abcd' }); check('a copy that was taken away does not come back by itself', !r.ok && r.why === 'gone', r)
  await db.rpc('keep_backup', { find, seen: 0, sent: '2abcd' })
  check('reading needs the whole address', (await db.rpc('read_backup', { find: 'a%' })) === null && (await db.rpc('read_backup', { find: '' })) === null && (await db.rpc('read_backup', { find: null })) === null)
  check('a damaged copy is not handed over as a hero', (await V.unlock(code, '2abcd')) === null && (await V.unlock(code, rows.split('|')[1].slice(0, -8) + 'AAAAAAA=')) === null)
  check('and the wrong code does not open it', (await V.unlock(newCode(), rows.split('|')[1])) === null)

  await db.run("insert into public.hs_backups (id, data) select sha256(convert_to(i::text, 'UTF8')), '2a' from generate_series(1, 300) i")
  r = await db.rpc('keep_backup', { find: 'b'.repeat(64), seen: 0, sent: '2abcd' }); check('a flood of new ones is stopped', !r.ok && r.why === 'full', r)
  await db.pass('2 minutes'); c = await V.fetchCopy(code); r = await V.keep({ ...v, ver: c.ver }, s); check('while everybody else carries on', r.ok, r)
  await db.pass('2 hours'); r = await db.rpc('keep_backup', { find: 'b'.repeat(64), seen: 0, sent: '2abcd' }); check('and new ones are let in again later', r.ok, r)

  await V.dropCopy(code); check('taken away is gone', (await V.fetchCopy(code)) === null)
  await V.dropCopy(code); check('twice does no harm', true)
  await db.load(); check('pasting the files again loses nothing', (await db.rpc('read_backup', { find }))?.ver === 1)
} finally { await api.stop(); await db.stop() }
console.log(failed ? `${failed} failed` : 'All good')
process.exit(failed ? 1 : 0)
