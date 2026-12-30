/** Clans, races and the week's event, tried out on a real database whose clock can be moved: sharing the work, chests, the boss, the hall, cheats, leaders and leaving.
 *  npm run test:clans   (needs Postgres installed; nothing leaves this machine)
 */
import { postgres } from './pg.mjs'

const db = await postgres({ clock: true })
let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` (${JSON.stringify(got)?.slice(0, 1200)})`}`); if (!ok) failed++ }
const key = (n) => `${n}-`.padEnd(32, 'k')
const one = async (sql) => db.run(sql)
/** what each hero has done in all, as their game would count it */
const done = {}, xp = {}
const send = (who, more = {}, learned = {}) => {
  done[who] ??= Object.fromEntries(ALL.map((k) => [k, 0])); xp[who] ??= { mining: 0, fishing: 0 }
  for (const [k, n] of Object.entries(more)) done[who][k] = (done[who][k] ?? 0) + n
  for (const [k, n] of Object.entries(learned)) xp[who][k] = (xp[who][k] ?? 0) + n
  return db.rpc('together', { key: key(who), sent: { xp: xp[who], more: { bosses: 50 }, did: done[who] } })
}
const at = async (when) => { const now = (await one("select extract(epoch from public.cl_now())")) * 1; await db.pass(`${Math.ceil(when - now) + 1} seconds`) }
const midnight = async (days = 1) => at(+(await one(`select extract(epoch from ((public.cl_today() + ${days})::timestamp at time zone 'utc'))`)))
const monday = async () => at(+(await one("select extract(epoch from ((public.cl_monday(public.cl_today()) + 7)::timestamp at time zone 'utc'))")))
let ALL = []
try {
  ALL = JSON.parse(await one("select json_agg(stat) from public.cl_pool()")).concat('blows')
  // the clan's list of work is work the game really counts
  const skills = await import('tsx/esm/api').then((x) => x.tsImport('../src/data/skills.ts', import.meta.url))
  const stats = [...ALL, ...JSON.parse(await one('select json_agg(s) from public.ev_kinds() k, unnest(k.stats) s'))]
  check('everything a clan or the world can be asked for is a skill in the game', stats.every((s) => !s.startsWith('did:') || skills.SKILL_IDS.includes(s.slice(4))), stats.filter((s) => s.startsWith('did:') && !skills.SKILL_IDS.includes(s.slice(4))))
  check('and has a least time it can take', +(await one("select count(*) from (select stat from public.cl_pool() union all select unnest(stats) from public.ev_kinds() union all select 'blows') x where public.cl_seconds(x.stat) is null")) === 0)
  const game = await import('tsx/esm/api').then((x) => x.tsImport('../src/data/clans.ts', import.meta.url))
  check('the game has words for all of it', stats.every((s) => s in game.COUNTED && game.taskOf(s).icon !== 'items/scroll'), stats.filter((s) => !(s in game.COUNTED) || game.taskOf(s).icon === 'items/scroll'))
  const kinds = JSON.parse(await one('select json_agg(k.stats) from public.ev_kinds() k'))
  check('the world events are the same ones, in the same order', kinds.length === game.EVENTS.length && kinds.every((k, i) => (game.EVENTS[i].skills.length ? game.EVENTS[i].skills.map((x) => `did:${x}`) : ['kills']).sort().join() === [...k].sort().join()), kinds)
  check('so are the rooms of the hall, and what they cost', JSON.parse(await one('select to_json(public.cl_rooms())')).join() === game.HALL.map((r) => r.id).join() && (await one("select string_agg(public.cl_cost(l)::text, ',' order by l) from generate_series(0, 4) l")) === game.HALL_COST.join())
  check('nothing else is counted', (await one("select public.cl_seconds('gold') is null and public.cl_seconds('did:attack') is null")) === 't')

  await monday()
  for (const n of ['wren', 'pip', 'bram', 'moss', 'late']) await db.rpc('join_hiscores', { key: key(n), name: n[0].toUpperCase() + n.slice(1) })
  let r = await db.rpc('make_clan', { key: key('stranger'), name: 'Nobody' })
  check('a clan needs a name on the Hi Scores first', !r.ok && /name first/.test(r.why), r)
  r = await db.rpc('make_clan', { key: key('wren'), name: ' The   Lanterns ', badge: 99, colour: -4 })
  check('somebody starts a clan and leads it', r.ok && r.clan.name === 'The Lanterns' && r.clan.leader && r.clan.badge === 23 && r.clan.colour === 0 && r.clan.members.length === 1, r)
  const code = r.clan.code
  check('it has a code of six plain letters and figures', /^[BCDFGHJKMNPQRTVWXYZ2346789]{6}$/.test(code), code)
  for (const [n, why] of [['the lantern5', /already/], ['Admin', /kept back/], ['<b>', /./]]) { r = await db.rpc('make_clan', { key: key('moss'), name: n }); check(`no clan can be called ${n}`, !r.ok && why.test(r.why), r) }
  r = await db.rpc('make_clan', { key: key('wren'), name: 'Another' }); check('nobody leads two', !r.ok, r)
  r = await db.rpc('join_clan', { key: key('pip'), code: 'ZZZZZZ' }); check('a wrong code opens nothing', !r.ok && /No clan/.test(r.why), r)
  r = await db.rpc('join_clan', { key: key('pip'), name: 'The Lanterns' }); check('nor does the name, while it is closed', !r.ok && /code/.test(r.why), r)
  r = await db.rpc('join_clan', { key: key('pip'), code: ` ${code.slice(0, 3).toLowerCase()}-${code.slice(3)} ` })
  check('a friend joins with the code, however they type it', r.ok && r.clan.members.length === 2 && !r.clan.leader, r)
  await db.rpc('join_clan', { key: key('bram'), code })
  for (let i = 0; i < 12; i++) await db.rpc('join_clan', { key: key('moss'), code: 'BBBBBB' })
  r = await db.rpc('join_clan', { key: key('moss'), code }); check('guessing codes is stopped', !r.ok && /guesses/.test(r.why), r)

  // the day's tasks
  let s = await send('wren'); await send('pip'); await send('bram')
  const T = s.clan.tasks
  check('three tasks, of three kinds', T.length === 3 && new Set(T.map((t) => t.stat)).size === 3 && T.every((t) => t.goal > 0 && t.need > 0 && t.need * 3 < t.goal && !t.done), T)
  check('nothing done before joining in counts', s.event.mine === 0 && s.event.done === 0, s.event)
  const pool = Object.fromEntries((await one("select string_agg(stat || '=' || each, ',') from public.cl_pool()")).split(',').map((x) => x.split('=')).map(([a, b]) => [a, +b]))
  check('the first day is set for whoever was there when it was dealt', T.every((t) => Math.abs(t.goal - pool[t.stat]) <= pool[t.stat] * 0.05), T)
  await db.pass('4 hours')
  s = await send('wren', { [T[0].stat]: T[0].need })
  check('work done goes towards it', s.clan.tasks[0].done === T[0].need && s.clan.tasks[0].mine === T[0].need && !s.clan.tasks[0].finished, s.clan.tasks)
  s = await db.rpc('together', { key: key('pip') })
  check('and everybody sees it', s.clan.tasks[0].done === T[0].need && s.clan.tasks[0].mine === 0 && s.clan.members.find((m) => m.name === 'Wren').today.join() === '1', s.clan)
  s = await db.rpc('together', { key: key('wren'), sent: { xp: {}, did: { ...done.wren, [T[0].stat]: 1e9 } } })
  check('twice in a few seconds is not counted twice', s.clan.tasks[0].done === T[0].need, s.clan.tasks)
  await db.pass('4 hours')
  await send('pip', { [T[0].stat]: 1 })
  s = await send('bram', { [T[0].stat]: T[0].goal })
  check('together they finish it', s.clan.tasks[0].finished && s.clan.points === 10 && s.clan.rank === 1, s.clan)
  check('whoever did their part has a chest', s.chests.length === 1 && /^t:\d+:[\d-]+:1$/.test(s.chests[0].id) && s.chests[0].tier === 1, s.chests)
  check('whoever only looked in does not, yet', (await db.rpc('together', { key: key('pip') })).chests.length === 0)
  await db.pass('1 hour')
  s = await send('pip', { [T[0].stat]: T[0].need })
  check('and can still earn it before midnight', s.chests.length === 1, s.chests)
  for (const t of T.slice(1)) { await db.pass('2 hours'); s = await send('wren', { [t.stat]: t.goal }) }
  check('all three is a whole day, worth more', s.clan.points === 40 && s.clan.days === 1 && s.clan.week[0] === 3, s.clan)

  // cheats
  await midnight()
  s = await send('wren'); const T2 = s.clan.tasks
  check('a new day brings three new tasks', T2.every((t) => !t.done) && !T2.some((t) => T.some((x) => x.stat === t.stat)), T2)
  check('goals now count everybody who is about', T2.every((t) => Math.abs(t.goal - 3 * pool[t.stat]) <= 3 * pool[t.stat] * 0.05), T2.map((t) => [t.stat, t.goal]))
  await db.pass('10 minutes')
  s = await send('wren', { [T2[0].stat]: 1e7, [T2[1].stat]: 1e7 })
  const most = +(await one(`select 660 / public.cl_seconds('${T2[0].stat}')`))
  check('ten minutes is worth ten minutes, whatever is claimed', s.clan.tasks[0].done > 0 && s.clan.tasks[0].done <= most / 2 + 1, [s.clan.tasks[0], most])
  const was = s.clan.tasks[0].done
  await db.pass('5 hours')
  s = await db.rpc('together', { key: key('wren'), sent: { xp: {}, did: { [T2[0].stat]: 5 } } })
  s = await (await db.pass('1 hour'), send('wren'))
  check('an old save cannot be played over again', s.clan.tasks[0].done === was, s.clan.tasks[0])
  for (const [n, did] of [['words', { kills: 'lots' }], ['less than nothing', { kills: -5 }], ['a list', [1, 2]], ['nothing', null], ['things nobody counts', { gold: 1e9, 'did:attack': 99 }]]) { await db.pass('1 minute'); r = await db.rpc('together', { key: key('pip'), sent: { xp: {}, did } }); check(`${n} counts for nothing`, r.ok && r.clan.tasks.every((t) => !t.mine), r) }

  // the boss
  await midnight()
  await send('wren'); await send('pip'); s = await send('bram')
  check('a boss waits all week', s.clan.boss.star === 1 && s.clan.boss.goal > 0 && s.clan.boss.done === 0, s.clan.boss)
  await db.pass('3 hours')
  const B = s.clan.boss
  s = await send('pip', { blows: B.goal + 3 })
  check('it falls, and gets up stronger, with the blows left over landing on it', s.clan.boss.star === 2 && s.clan.boss.goal > B.goal && s.clan.boss.done === 3, s.clan.boss)
  check('whoever struck has its chest', s.chests.some((c) => c.id.startsWith('b:') && c.id.endsWith(':1')), s.chests)
  s = await db.rpc('together', { key: key('wren') })
  check('whoever did not has not', !s.chests.some((c) => c.id.startsWith('b:')), s.chests)
  await db.pass('20 hours')
  s = await send('bram', { blows: 2000 })
  check('five stars is the top', s.clan.boss.star === 5 && s.clan.boss.beaten, s.clan.boss)
  check('and each star is worth points', s.clan.points >= 40 + 5 * 40, s.clan.points)

  // the hall
  r = await db.rpc('send_loads', { key: key('wren'), room: 'hearth', n: 1000 })
  check('a hero can send so many loads a day', r.ok && r.took === 25 && r.clan.hall.hearth[1] === 25 && r.clan.sent.join() === '25,25', r)
  r = await db.rpc('send_loads', { key: key('wren'), room: 'hearth', n: 1 }); check('and no more', !r.ok && /tomorrow/.test(r.why), r)
  await db.rpc('send_loads', { key: key('pip'), room: 'hearth', n: 25 })
  r = await db.rpc('send_loads', { key: key('bram'), room: 'hearth', n: 25 })
  check('a room takes only what it needs, and rises', r.took === 10 && r.rose && r.clan.hall.hearth.join() === '1,0', r)
  for (const room of ['attic', '', "x'; drop"]) { r = await db.rpc('send_loads', { key: key('bram'), room, n: 1 }); check(`there is no room called ${JSON.stringify(room)}`, !r.ok, r) }
  await db.run("update public.cl_hall set level = 5 where room = 'hearth'")
  r = await db.rpc('send_loads', { key: key('bram'), room: 'hearth', n: 1 }); check('a finished room is finished', !r.ok && /finished/.test(r.why), r)

  // chests get better through the week, and a missed day costs nothing already earned
  await monday()
  await send('wren'); await send('pip'); await send('bram')
  const tiers = []
  for (let day = 0; day < 7; day++) {
    s = await send('wren')
    if (day !== 3) for (const t of s.clan.tasks) { await db.pass('3 hours'); s = await send('wren', { [t.stat]: t.goal }) }
    tiers.push(day === 3 ? 0 : s.chests.find((c) => c.id.endsWith(`${s.day}:1`))?.tier)
    if (day < 6) await midnight()
  }
  check('chests get better with every other whole day', tiers.join() === '1,2,2,0,3,3,4', tiers)
  check('the days are shown', s.clan.week.join() === '3,3,3,0,3,3,3', s.clan.week)
  const points = s.clan.points
  await monday(); s = await send('wren')
  check('Monday starts everybody level', s.clan.points === 0 && s.clan.tier === 1 && s.clan.last.points === points && s.clan.last.rank === 1, s.clan)
  check('last week is on the board', (await db.rpc('read_clans', { board: 'lastweek', key: key('wren') })).rows[0]?.score === points)
  check('chests wait for a slow signal, for days', s.chests.length >= 18, s.chests.length)

  // the world's event
  const e = s.event
  check('there is an event, and it is a new one', e.goal > 0 && e.done === 0 && e.need > 0, e)
  const [stat] = JSON.parse(await one(`select to_json(stats) from public.ev_kinds() where kind = ${e.kind}`))
  await db.pass('5 hours'); s = await send('wren', { [stat]: e.need })
  check('what heroes do anywhere adds to it', s.event.done === e.need && s.event.mine === e.need && s.event.helpers === 1 && s.event.top[0].you, s.event)
  await db.run('update public.ev_events set done = goal * 0.3 where week = public.cl_monday(public.cl_today())')
  s = await db.rpc('together', { key: key('wren') }); check('a quarter of the way there is a chest for whoever helped', s.chests.filter((c) => c.id.startsWith('e:')).length === 1, s.chests)
  check('and not for whoever did not', !(await db.rpc('together', { key: key('moss') })).chests.some((c) => c.id.startsWith('e:')))
  await db.run('update public.ev_events set done = goal - 1 where week = public.cl_monday(public.cl_today())')
  await db.pass('1 hour'); s = await send('pip', { [stat]: e.need })
  check('finished, it is a boon to everybody', s.event.boon > s.now && s.chests.filter((c) => c.id.startsWith('e:')).length === 4, s.event)
  check('somebody in no clan counts too', (await (await db.pass('1 hour'), await send('moss'), await db.pass('1 hour'), send('moss', { [stat]: 50 }))).event.mine === 50)

  // races
  const race = (x, id) => x.races.find((y) => y.id === id)
  await send('moss')
  r = await db.rpc('ask_race', { key: key('wren'), name: 'Wren', skill: 'mining' }); check('nobody races themselves', !r.ok, r)
  r = await db.rpc('ask_race', { key: key('wren'), name: 'moss', skill: 'juggling' }); check('nor at something that is not a skill', !r.ok, r)
  r = await db.rpc('ask_race', { key: key('wren'), name: 'moss', skill: 'mining' })
  check('somebody is asked to race', r.ok && r.races.length === 1 && !r.races[0].asked && r.races[0].with === 'Moss' && !r.races[0].ends, r.races)
  const id = r.races[0].id
  r = await db.rpc('ask_race', { key: key('moss'), name: 'wren', skill: 'fishing' }); check('one race at a time between two people', !r.ok && /already/.test(r.why), r)
  r = await db.rpc('answer_race', { key: key('wren'), id, yes: true }); check('nobody says yes for somebody else', !r.ok, r)
  r = await db.rpc('answer_race', { key: key('pip'), id, yes: true }); check('nor a stranger', !r.ok, r)
  await db.pass('2 hours'); await send('wren', {}, { mining: 1000 })
  await db.pass('1 hour')
  r = await db.rpc('answer_race', { key: key('moss'), id, yes: true })
  check('yes starts it, for a day', race(r, id).ends - r.now > 23.9 * 3600e3 && race(r, id).mine === 0, r.races)
  await db.pass('1 hour'); s = await send('wren', {}, { mining: 1000 })
  check('what was learned before the start is left out', Math.abs(race(s, id).mine - 500) < 5, race(s, id))
  await db.pass('10 hours'); await send('moss', {}, { mining: 4000 })
  s = await db.rpc('together', { key: key('moss') })
  check('each sees how the other is doing', race(s, id).mine > 3000 && race(s, id).theirs > 490 && !race(s, id).over, race(s, id))
  await db.pass('10 hours'); await send('wren', {}, { mining: 2000 })
  await db.pass('6 hours'); s = await send('moss', {}, { mining: 60000 })
  check('and so is what was learned after the end', !race(s, id).over && race(s, id).mine < 60000, race(s, id))
  s = await send('wren'); await db.pass('1 minute'); s = await send('wren')
  check('it is settled once both have been heard from', race(s, id).over && race(s, id).mine < race(s, id).theirs, race(s, id))
  check('both have a chest, and the winner a better one', s.chests.find((c) => c.id === `r:${id}`)?.tier === 1 && (await db.rpc('together', { key: key('moss') })).chests.find((c) => c.id === `r:${id}`)?.tier === 2, s.chests)
  r = await db.rpc('ask_race', { key: key('wren'), name: 'moss', skill: 'fishing' })
  r = await db.rpc('answer_race', { key: key('moss'), id: r.races[0].id, yes: false }); check('no is an answer', r.ok && !r.races.some((x) => !x.ends), r.races)
  r = await db.rpc('ask_race', { key: key('wren'), name: 'moss', skill: 'fishing' }); check('and is not asked again the same day', !r.ok && /not today/.test(r.why), r)
  for (let i = 0; i < 6; i++) { await db.rpc('join_hiscores', { key: key(`x${i}`), name: `Racer ${'ABCDEF'[i]}` }); r = await db.rpc('ask_race', { key: key('wren'), name: `Racer ${'ABCDEF'[i]}`, skill: 'fishing' }) }
  check('five races can be asked for at once', !r.ok && /as many/.test(r.why), r)
  await db.rpc('answer_race', { key: key('wren'), id: (await db.rpc('together', { key: key('wren') })).races[0].id, yes: false })
  r = await db.rpc('ask_race', { key: key('wren'), name: 'Racer F', skill: 'fishing' }); check('and one can be taken back', r.ok, r)
  await db.pass('49 hours'); check('a question nobody answers goes away', !(await db.rpc('together', { key: key('wren') })).races.some((x) => !x.ends))

  // the leader's drawer
  r = await db.rpc('change_clan', { key: key('pip'), change: { open: true } }); check('only the leader changes the clan', !r.ok, r)
  r = await db.rpc('change_clan', { key: key('wren'), change: { open: true, badge: 5, colour: 7, name: 'The New Lanterns', code: true } })
  check('the leader can change it all', r.ok && r.clan.open && r.clan.badge === 5 && r.clan.name === 'The New Lanterns' && r.clan.code !== code, r)
  r = await db.rpc('change_clan', { key: key('wren'), change: { name: 'Again' } }); check('but the name once a week', !r.ok && /once a week/.test(r.why), r)
  check('an open clan is listed', (await db.rpc('open_clans')).some((c) => c.name === 'The New Lanterns' && c.members === 3))
  check('and anybody can walk in', (await db.rpc('join_clan', { key: key('moss'), name: 'the new lanterns' })).ok)
  r = await db.rpc('change_clan', { key: key('wren'), change: { out: 'moss' } }); check('the leader can put somebody out', r.ok && r.clan.members.length === 3, r)
  r = await db.rpc('join_clan', { key: key('moss'), name: 'the new lanterns' }); check('who cannot walk back in', !r.ok && /not to come back/.test(r.why), r)
  r = await db.rpc('change_clan', { key: key('wren'), change: { leader: 'Bram' } }); check('and hand the clan on', r.ok && !r.clan.leader && r.clan.members[0].name === 'Bram', r)
  await db.rpc('change_clan', { key: key('bram'), change: { leader: 'wren' } })
  const look = await db.rpc('read_clan', { name: 'The New Lanterns' })
  check('a clan can be looked at, without its code or any key', look.members.length === 3 && look.hall.hearth[0] === 5 && !/code|secret/.test(JSON.stringify(look)), look)

  // leaving, with a day's work done
  s = await send('wren'); await db.pass('2 hours'); await send('wren', { [s.clan.tasks[0].stat]: 40 })
  s = await db.rpc('leave_clan', { key: key('wren') }); check('leaving is one press, and what was earned stays earned', s.ok && !s.clan && s.chests.length > 0, s)
  check('the longest there leads next', (await db.rpc('together', { key: key('pip') })).clan.leader)
  s = await db.rpc('make_clan', { key: key('wren'), name: 'Second Wind' }); check('work for a new clan counts from tomorrow', s.clan.waits, s)
  await db.pass('1 minute'); s = await send('wren', { [s.clan.tasks[0].stat]: 20 }); check('so nobody works for two in a day', s.clan.tasks[0].done === 0, s.clan.tasks)
  await midnight(); await send('wren'); await db.pass('1 hour'); s = await db.rpc('together', { key: key('wren') }); s = await send('wren', { [s.clan.tasks[0].stat]: 20 }); check('and then it does', s.clan.tasks[0].done === 20 && !s.clan.waits, s.clan)
  await db.rpc('leave_clan', { key: key('wren') }); check('an empty clan is gone', (await db.rpc('read_clan', { name: 'Second Wind' })) === null)
  await db.rpc('leave_hiscores', { key: key('pip') }); s = await db.rpc('together', { key: key('bram') })
  check('leaving the Hi Scores leaves the clan as well', s.clan.leader && s.clan.members.length === 1, s.clan)
  check('a clan can be full', await (async () => { await db.run("insert into public.hs_heroes (secret, name, plain) select sha256(convert_to('f' || i, 'UTF8')), 'Fill ' || i, 'fill' || i from generate_series(1, 19) i; insert into public.cl_members (hero, clan) select h.id, m.clan from public.hs_heroes h, public.cl_members m where h.plain like 'fill%' and m.hero = (select id from public.hs_heroes where name = 'Bram')"); r = await db.rpc('join_clan', { key: key('late'), name: 'the new lanterns' }); return !r.ok && /full/.test(r.why) })(), r)

  // reports, and reaching round the functions
  await db.pass('3 days')
  for (let i = 0; i < 6; i++) await db.rpc('together', { key: key(`x${i}`), sent: { xp: { mining: 5 }, did: {} } })
  for (let i = 0; i < 5; i++) await db.rpc('report_clan', { key: key(`x${i}`), name: 'The New Lanterns' })
  check('five real players can take a clan’s name off the boards', (await db.rpc('read_clan', { name: 'The New Lanterns' })) === null)
  check('and it carries on for those in it', (await db.rpc('together', { key: key('bram') })).clan.members.length === 20)
  const refused = async (what, sql) => { let no = false; try { await db.run(sql, 'anon') } catch (x) { no = /permission denied/.test(x.message) } check(what, no) }
  for (const t of (await one("select string_agg(tablename, ',') from pg_tables where schemaname = 'public' and tablename <> 'test_clock'")).split(',')) await refused(`nobody can read ${t}`, `select * from public.${t}`)
  await refused('nor write', "update public.cl_points set points = 9")
  for (const f of (await one("select string_agg(p.proname || '(' || (select string_agg('null::' || t::regtype, ',') from unnest(p.proargtypes) t) || ')', ';') from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname ~ '^(cl|ev|ra|hs)_' and p.prorettype <> 'trigger'::regtype and p.pronargs > 0")).split(';')) await refused(`inside part ${f.split('(')[0]} cannot be called`, `select public.${f}`)

  // a busy world
  await db.run(`insert into public.hs_heroes (secret, name, plain, posted) select sha256(convert_to('b' || i, 'UTF8')), 'Bot ' || i, 'bot' || i, public.test_now() from generate_series(1, 10000) i;
    insert into public.cl_clans (name, plain, code, open) select 'Club ' || i, 'club' || i, 'c' || i, true from generate_series(1, 1000) i;
    insert into public.cl_members (hero, clan) select h.id, c.id from public.hs_heroes h join public.cl_clans c on c.plain = 'club' || (h.id % 1000 + 1) where h.plain like 'bot%';
    insert into public.cl_points (clan, week, points) select id, public.cl_monday(public.cl_today()), id % 397 from public.cl_clans where plain like 'club%'; analyze;`)
  await db.run("update public.hs_heroes set secret = public.hs_print('" + key('bot') + "') where plain = 'bot5'")
  let t = Date.now(); s = await db.rpc('together', { key: key('bot'), sent: { xp: { mining: 5 }, did: { kills: 5 } } }); check(`ten thousand heroes in a thousand clans: ${Date.now() - t} ms`, s.ok && s.clan.members.length === 10 && Date.now() - t < 800, Date.now() - t)
  t = Date.now(); s = await db.rpc('read_clans', { board: 'week', key: key('bot'), start: 26 }); check(`and their board: ${Date.now() - t} ms`, s.rows.length === 25 && s.rows[0].rank === 26 && s.me > 0 && Date.now() - t < 800, s)
  await db.load(); check('the file can be run again and loses nothing', (await db.rpc('read_clans', { board: 'week' })).all > 900)
} finally { await db.stop() }
console.log(failed ? `${failed} failed` : 'clans, races and events work')
process.exit(failed ? 1 : 0)
