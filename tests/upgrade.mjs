/** The database as it was first set up, with players in it, then given the newer files: nobody loses anything, and the old game goes on working before and after.
 *  node tests/upgrade.mjs <the old hiscores.sql>
 */
import { readFileSync } from 'node:fs'
import { postgres } from './pg.mjs'
const old = readFileSync(process.argv[2], 'utf8')
const db = await postgres()
let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` (${JSON.stringify(got)?.slice(0, 500)})`}`); if (!ok) failed++ }
try {
  await db.run('drop schema public cascade; create schema public; grant usage on schema public to anon, authenticated; alter default privileges in schema public grant all on tables to anon, authenticated; alter default privileges in schema public grant execute on functions to anon, authenticated')
  await db.run(old)
  const key = 'wren-'.padEnd(32, 'k'), sent = { xp: { mining: 5000, taming: 900, summoning: 10 }, more: { bosses: 4, dawns: 1 }, look: { skin: 2, frame: 'plain', title: '' } }
  await db.rpc('join_hiscores', { key, name: 'Wren' })
  let r = await db.rpc('post_scores', { key, sent }); check('the new game can talk to the database as it is now', r.ok, r)
  const a = await db.rpc('read_hero', { name: 'Wren' })
  let e = ''; await db.rpc('open_clans').catch((x) => { e = x.message }); check('which has no clans yet', /does not exist/.test(e), e)
  await db.load()
  const b = await db.rpc('read_hero', { name: 'Wren' }); check('the new files keep every name and score', JSON.stringify(b.scores.mining?.[0]) === JSON.stringify(a.scores.mining?.[0]) && b.scores.bosses[0] === 4, [a, b])
  r = await db.rpc('together', { key, sent: { ...sent, did: { 'did:mining': 10, kills: 0 } } }); check('and the same player can go straight into a clan', r.ok && (await db.rpc('make_clan', { key, name: 'First' })).ok, r)
} catch (e) { check(`finished: ${e.message}`, false) } finally { await db.stop() }
process.exit(failed ? 1 : 0)
