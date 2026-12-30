/** The database as it stands, with players in it, then given the newer files: nobody loses anything, and the new game works with it before and after.
 *  node tests/upgrade.mjs <the old hiscores.sql, or both old files joined>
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
  const key = 'wren-'.padEnd(32, 'k'), sent = { xp: { mining: 5000, taming: 900, summoning: 10 }, more: { bosses: 4, dawns: 1, arena: 3 }, look: { skin: 2, frame: 'plain', title: '' }, rules: 'os', team: [['biscuit', 9, '']] }, teams = async () => (await db.rpc('read_teams', { names: ['Wren'] })).length
  await db.rpc('join_hiscores', { key, name: 'Wren' })
  let r = await db.rpc('post_scores', { key, sent }); check('the new game can talk to the database as it is now', r.ok, r)
  const a = await db.rpc('read_hero', { name: 'Wren' })
  for (const [fn, args] of [['read_teams', { names: ['Wren'] }], ['read_backup', { find: 'a'.repeat(64) }]]) if (!old.includes(`function public.${fn}(`)) { let e = ''; await db.rpc(fn, args).catch((x) => { e = x.message }); check(`which has no ${fn} yet`, /does not exist/.test(e), e) }
  const had = /open_clans/.test(old); if (had) await db.rpc('make_clan', { key, name: 'Early Birds' })
  const hard = await db.rpc('read_board', { board: 'one' }).catch((x) => x.message); console.log('     asked for a hard mode board, it says', JSON.stringify(hard))
  await db.load()
  const b = await db.rpc('read_hero', { name: 'Wren' }); check('the new files keep every name and score', JSON.stringify(b.scores.mining?.[0]) === JSON.stringify(a.scores.mining?.[0]) && b.scores.bosses[0] === 4, [a, b])
  r = await db.rpc('together', { key, sent: { ...sent, did: { 'did:mining': 10, kills: 0 } } }); check('and the same player can go straight into a clan', r.ok && (had ? r.clan?.name === 'Early Birds' : (await db.rpc('make_clan', { key, name: 'First' })).ok), r)
  await db.run("update public.hs_heroes set posted = now() - interval '1 hour'")
  r = await db.rpc('post_scores', { key, sent }); check('the pet team arrives with the next score', r.ok && (await teams()) === 1, await db.rpc('read_teams', { names: ['Wren'] }))
  r = await db.rpc('keep_backup', { find: 'a'.repeat(64), seen: 0, sent: '2abcd' }); check('and a hero can be kept online', r.ok, r)
} catch (e) { check(`finished: ${e.message}`, false) } finally { await db.stop() }
process.exit(failed ? 1 : 0)
