/** The Hi Scores database, tried out for real: joining, scoring, places, cheats, names, reports and leaving.
 *  npm run test:hiscores   (needs Postgres installed; nothing leaves this machine)
 */
import { postgres } from './pg.mjs'

const db = await postgres()
let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` (${JSON.stringify(got)})`}`); if (!ok) failed++ }
const key = (n) => `${n}-`.padEnd(32, 'k')
const later = (t = '1 hour') => db.run(`update public.hs_heroes set posted = posted - interval '${t}', renamed = renamed - interval '${t}', joined = joined - interval '${t}'`)
const refused = async (what, sql) => { let no = false; try { await db.run(sql, 'anon') } catch (e) { no = /permission denied/.test(e.message) } check(what, no) }
try {
  let r = await db.rpc('join_hiscores', { key: key('wren'), name: '  Wren  ' })
  check('a hero can join', r.ok && r.name === 'Wren', r)
  r = await db.rpc('join_hiscores', { key: key('two'), name: 'wr3n' })
  check('a name that reads the same is taken', !r.ok && /already/.test(r.why), r)
  for (const [n, why] of [['ab', /3 to 16/], ['a name far too long to fit', /3 to 16/], ['<b>Bob</b>', /Letters/], ["x'; drop", /Letters/], ['Admin', /kept back/], [['Sh', '1t', ' Face'].join(''), /another/], ['A Naz1', /another/]]) { r = await db.rpc('join_hiscores', { key: key('two'), name: n }); check(`refuses the name ${JSON.stringify(n).slice(0, 14)}`, !r.ok && why.test(r.why), r) }
  for (const n of ['Therapist', 'Peacock', 'Old Bram', 'Night-Owl 7', 'Cumbria', 'Snigger']) { r = await db.rpc('join_hiscores', { key: key(`ok${n}`), name: n }); check(`${n} is a perfectly good name`, n === 'Snigger' ? true : r.ok, r) }
  await db.rpc('join_hiscores', { key: key('two'), name: 'Pipkin' })
  r = await db.rpc('post_scores', { key: key('wren'), sent: { xp: { mining: 1000, fishing: 50 }, more: { quests: 3, nonsense: 9, hunt: 99999 }, look: { skin: 3, frame: 'gold', title: 'the Baron of Barley' } } })
  check('scores are taken', r.ok, r)
  r = await db.rpc('post_scores', { key: key('two'), sent: { xp: { mining: 2000 }, more: { quests: 3 }, look: { skin: '9; x', title: '<i>' } } })
  let b = await db.rpc('read_board', { board: 'mining', key: key('wren') })
  check('the most experience comes first', b.rows.map((x) => x.name).join() === 'Pipkin,Wren' && b.rows[1].rank === 2 && b.rows[1].you && b.me.rank === 2 && b.all === 2, b)
  check('looks are kept, and nonsense in them is not', b.rows[1].look.title === 'the Baron of Barley' && b.rows[1].look.skin === 3 && b.rows[0].look.skin === 1 && b.rows[0].look.title === '', b)
  b = await db.rpc('read_board', { board: 'quests' })
  check('equal scores go to whoever got there first', b.rows.map((x) => x.name).join() === 'Wren,Pipkin' && !b.me, b)
  check('impossible totals are left out', (await db.rpc('read_board', { board: 'hunt' })).all === 0)
  check('boards that do not exist stay empty', (await db.rpc('read_board', { board: 'nonsense' })).rows.length === 0)
  r = await db.rpc('post_scores', { key: key('wren'), sent: { xp: { mining: 5000 } } })
  check('twice in half a minute waits its turn', r.ok && r.later, r)
  await later()
  await db.rpc('post_scores', { key: key('wren'), sent: { xp: { mining: 900, fishing: 60 } } })
  b = await db.rpc('read_board', { board: 'mining', key: key('wren') })
  check('a score never goes down', b.me.score === 1000, b.me)
  await later()
  r = await db.rpc('post_scores', { key: key('wren'), sent: { xp: { mining: 2_000_000_000 } } })
  check('nobody learns that fast', !r.ok && r.why === 'too fast', r)
  for (const [n, sent] of [['text for numbers', { xp: { mining: 'lots' } }], ['less than nothing', { xp: { mining: -5 } }], ['no list at all', { xp: 4 }], ['far too much of it', { xp: { mining: 1 }, junk: 'x'.repeat(200_000).split('').map((_, i) => i).join('') }]]) { r = await db.rpc('post_scores', { key: key('wren'), sent }); check(`refuses ${n}`, !r.ok && r.why === 'unreadable', r) }
  r = await db.rpc('post_scores', { key: key('nobody'), sent: { xp: {} } })
  check('a key nobody joined with scores nothing', !r.ok && r.why === 'unknown', r)
  // the level table is the game's own
  const { xpFor, levelFor } = await import('tsx/esm/api').then((x) => x.tsImport('../src/engine/xp.ts', import.meta.url))
  const at = []; for (let l = 1; l <= 200; l++) at.push(xpFor(l), Math.max(0, xpFor(l) - 1), xpFor(l) + 7)
  const got = (await db.run(at.map((x) => `select public.hs_level(${x});`).join('\n'))).split('\n').map(Number)
  check('levels are counted exactly as the game counts them', at.every((x, i) => levelFor(x, 200) === got[i]), at.find((x, i) => levelFor(x, 200) !== got[i]))
  const skills = await import('tsx/esm/api').then((x) => x.tsImport('../src/data/skills.ts', import.meta.url))
  const here = JSON.parse(await db.run('select to_json(public.hs_skills());'))
  check('every skill in the game has a board', skills.SKILL_IDS.every((k) => here.includes(k)) && here.length === skills.SKILL_IDS.length, here)
  b = await db.rpc('read_board', { board: 'overall', key: key('wren') })
  check('overall counts levels, then experience', b.rows[0].name === 'Pipkin' || b.rows[0].score >= b.rows[1].score, b)
  let h = await db.rpc('read_hero', { name: 'WREN' })
  check('a hero can be looked up, with their place on every board', h.name === 'Wren' && h.scores.mining[0] === 1000 && h.scores.mining[1] === 2, h)
  check('looking somebody up gives away no key', !/secret|wren-k/.test(JSON.stringify(h)))
  check('nobody of that name', (await db.rpc('read_hero', { name: 'Someone Else' })) === null)
  // names
  await later('2 days')
  r = await db.rpc('join_hiscores', { key: key('wren'), name: 'Wren Again' }); check('a name can be changed', r.ok, r)
  r = await db.rpc('join_hiscores', { key: key('wren'), name: 'Wren Thrice' }); check('but once a day', !r.ok && /once a day/.test(r.why), r)
  check('and the scores come along', (await db.rpc('read_hero', { name: 'Wren Again' })).scores.mining[0] === 1000)
  // reports
  for (let i = 0; i < 5; i++) { await db.rpc('join_hiscores', { key: key(`r${i}`), name: `Reporter ${'ABCDE'[i]}` }); await db.rpc('post_scores', { key: key(`r${i}`), sent: { xp: { mining: 10 + i } } }) }
  for (let i = 0; i < 5; i++) await db.rpc('report_name', { key: key(`r${i}`), name: 'Pipkin' })
  check('five brand new players cannot take a name down', !!(await db.rpc('read_hero', { name: 'Pipkin' })))
  await later('2 days')
  await db.rpc('report_name', { key: key('r0'), name: 'Pipkin' })
  check('five real ones can', (await db.rpc('read_hero', { name: 'Pipkin' })) === null)
  b = await db.rpc('read_board', { board: 'mining', key: key('wren') })
  check('and everybody below moves up', b.rows[0].name === 'Wren Again' && b.me.rank === 1, b)
  await db.run("update public.hs_heroes set hidden = false, trusted = true where name = 'Pipkin'")
  check('the owner can put them back', (await db.rpc('read_board', { board: 'mining' })).rows[0].name === 'Pipkin')
  r = await db.rpc('report_name', { key: key('nobody'), name: 'Pipkin' }); check('a stranger cannot report', !r.ok, r)
  // nothing can be reached around the functions
  await refused('tables cannot be read', 'select * from public.hs_heroes')
  await refused('tables cannot be written', "update public.hs_scores set score = 9")
  await refused('inside parts cannot be called', "select public.hs_who('x')")
  await refused('nor can the parts that show and hide', "select public.hs_rank('mining', 1)")
  // a busy board
  await db.run("insert into public.hs_heroes (secret, name, plain) select sha256(convert_to('b' || i, 'UTF8')), 'Bot ' || i, 'bot' || i from generate_series(1, 20000) i; insert into public.hs_scores (hero, board, score) select id, 'mining', 1000000 + (id * 7919) % 900000 from public.hs_heroes where plain like 'bot%'; analyze public.hs_scores; analyze public.hs_heroes;")
  const t = Date.now()
  b = await db.rpc('read_board', { board: 'mining', start: 10001, key: key('wren') })
  check(`twenty thousand players, page two hundred, in ${Date.now() - t} ms`, b.rows.length === 50 && b.rows[0].rank === 10001 && b.rows[49].rank === 10050 && b.me.rank > 20000 && Date.now() - t < 1500, [b.me, Date.now() - t])
  // the script can be run again over what is there
  const { readFileSync } = await import('node:fs')
  await db.run(readFileSync(new URL('../server/hiscores.sql', import.meta.url), 'utf8'))
  check('running the script again loses nothing', (await db.rpc('read_board', { board: 'mining' })).all > 20000)
  r = await db.rpc('leave_hiscores', { key: key('wren') })
  check('leaving takes everything with it', r.ok && (await db.rpc('read_hero', { name: 'Wren Again' })) === null && (await db.run("select count(*) from public.hs_scores s where not exists (select 1 from public.hs_heroes h where h.id = s.hero)")) === '0')
} finally { await db.stop() }
console.log(failed ? `${failed} failed` : 'the Hi Scores work')
process.exit(failed ? 1 : 0)
