/** Raids with real friends, tried out on a real database whose clock can be moved: codes, seats, rounds, slow friends, leaving and cheats.
 *  npm run test:raidrooms   (needs Postgres installed; nothing leaves this machine)
 */
import { postgres } from './pg.mjs'

const db = await postgres({ clock: true })
let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` (${JSON.stringify(got)?.slice(0, 900)})`}`); if (!ok) failed++ }
const key = (n) => `${n}-`.padEnd(32, 'k')
const info = (path = 'knight', more = {}) => ({ path, level: 12, might: [100, 110, 120, 130], tough: [101, 102, 103, 104], art: 'people/hero_melee', ...more })
const call = (who, fn, args = {}) => db.rpc(fn, { key: key(who), ...args })
const open = (who, more = {}) => call(who, 'open_raid', { raid: 'stook', stars: 2, rules: 1, info: info(), ...more })
const join = (who, more) => call(who, 'join_raid', { rules: 1, info: info('ranger'), ...more })
try {
  for (const n of ['wren', 'pip', 'bram', 'moss', 'late', 'far']) await db.rpc('join_hiscores', { key: key(n), name: n[0].toUpperCase() + n.slice(1) })
  let r = await open('nobody')
  check('it takes a name on the Hi Scores', !r.ok && /name first/.test(r.why), r)
  r = await open('wren')
  const code = r.room?.code
  check('somebody calls a raid, and gets a code', r.ok && /^[BCDFGHJKLMNPQRSTVWXZ]{4}$/.test(code) && r.room.host && r.room.mine === 0 && r.room.seats.length === 1 && r.room.seats[0].name === 'Wren' && !r.room.seed, r)
  for (const [what, bad] of [['no path', { path: 'king' }], ['a picture from elsewhere', { art: 'https://x' }], ['words for numbers', { might: ['lots'] }], ['nothing', null]]) {
    const x = await open('moss', { info: bad && info('knight', bad) }); check(`a hero with ${what} is turned away`, !x.ok, x)
  }
  r = await open('moss', { info: info('mage', { might: [9999, 1], tough: [500], level: 1e6, extra: '<b>' }) })
  const s0 = r.room.seats[0].info
  check('and too strong a one is no stronger than the strongest', s0.might.join() === '175,70' && s0.tough.join() === '175' && s0.level === 50 && !('extra' in s0), s0)
  await call('moss', 'leave_raid')
  check('leaving an empty room takes it away', (await db.run(`select count(*) from public.rd_rooms`)) === '1')

  r = await join('pip', { code: 'QQQQ' }); check('a wrong code opens nothing', !r.ok && /that code/.test(r.why), r)
  r = await join('pip', { code: ` ${code.slice(0, 2).toLowerCase()} ${code.slice(2)}`, rules: 2 }); check('two different copies of the game do not mix', !r.ok && /older copy/.test(r.why), r)
  r = await join('pip', { code: ` ${code.slice(0, 2).toLowerCase()} ${code.slice(2)}` })
  check('a friend comes with the code, however they type it', r.ok && r.room.mine === 1 && !r.room.host && r.room.seats.map((s) => s.name).join() === 'Wren,Pip', r)
  await join('bram', { code })
  for (let i = 0; i < 25; i++) await join('late', { code: 'QQQQ' })
  r = await join('late', { code }); check('guessing is stopped', !r.ok && /wrong codes/.test(r.why), r)
  await db.pass('61 minutes'); for (const n of ['wren', 'pip', 'bram']) await call(n, 'see_raid')
  r = await join('far', { room: await db.run('select id from public.rd_rooms') }); check('nobody walks in without one', !r.ok, r)
  check('nor is it on the list', (await call('far', 'find_raids')).length === 0)
  r = await call('pip', 'start_raid', { fill: ['hale'] }); check('only whoever called it says when', !r.ok, r)
  r = await call('wren', 'start_raid', { fill: [] }); check('the empty places have to be filled', !r.ok, r)
  check('and nothing is half done when they are not', +(await db.run('select count(*) from public.rd_seats')) === 3)
  r = await call('wren', 'start_raid', { fill: ['oriel'] })
  const seed = r.room.seed
  check('off they go, with somebody from the village', r.ok && seed > 0 && r.room.seats.length === 4 && r.room.seats[3].npc === 'oriel' && r.room.left === 35000 && r.room.round === 0, r)
  r = await join('moss', { code }); check('nobody joins once they have gone', !r.ok && /without you/.test(r.why), r)

  // rounds
  r = await call('wren', 'raid_move', { n: 1, act: 'strike' }); check('one has chosen, and the others can see it', r.room.round === 0 && r.room.seats[0].act === 'strike' && !r.room.seats[1].act, r)
  await call('pip', 'raid_move', { n: 1, act: 'two' })
  r = await call('pip', 'raid_move', { n: 1, act: 'brace' }); check('minds can be changed until everybody has', r.room.round === 0 && r.room.seats[1].act === 'brace', r)
  r = await call('bram', 'raid_move', { n: 1, act: 'strike' })
  check('when all have chosen, the round is over', r.room.round === 1 && JSON.stringify(r.room.rounds) === '[["strike","brace","strike",null]]' && r.room.seats.every((s) => !s.act), r)
  r = await call('wren', 'raid_move', { n: 1, act: 'brace', have: 1 }); check('a late one for the last round is not counted for this', !r.room.seats[0].act && r.room.rounds.length === 0, r)
  r = await call('wren', 'raid_move', { n: 2, act: "x'); drop", have: 1 }); check('nor is something that is no move at all', r.room.round === 1 && !r.room.seats[0].act, r)
  await call('wren', 'raid_move', { n: 2, act: 'strike' }); await call('bram', 'raid_move', { n: 2, act: 'strike' })
  await db.pass('36 seconds'); r = await call('wren', 'see_raid', { have: 1 })
  check('nobody waits longer than half a minute or so', r.room.round === 2 && JSON.stringify(r.room.rounds) === '[["strike",null,"strike",null]]', r)
  await call('wren', 'raid_move', { n: 3, act: 'strike' }); await call('bram', 'raid_move', { n: 3, act: 'strike' }); await db.pass('36 seconds'); await call('bram', 'see_raid')
  await call('wren', 'raid_move', { n: 4, act: 'strike' }); r = await call('bram', 'raid_move', { n: 4, act: 'brace', have: 3 })
  check('and after two of those, nobody waits for them at all', r.room.round === 4, r)
  await call('pip', 'raid_move', { n: 5, act: 'two' }); await call('wren', 'raid_move', { n: 5, act: 'strike' }); r = await call('bram', 'see_raid', { have: 4 })
  check('until they are back', r.room.round === 4 && r.room.seats[1].act === 'two', r)
  await call('bram', 'raid_move', { n: 5, act: 'strike' })
  r = await call('pip', 'see_raid', { have: 0 }); check('a phone that lost its place gets everything again', r.room.rounds.length === 5 && r.room.seed === seed, r)
  await call('wren', 'leave_raid')
  r = await call('pip', 'see_raid', { have: 5 }); check('one who goes home leaves their hero, and somebody else can say what is what', r.room.seats.length === 4 && r.room.seats[0].name === 'Wren' && !r.room.seats[0].here && r.room.host, r)
  await call('pip', 'raid_move', { n: 6, act: 'two' }); r = await call('bram', 'raid_move', { n: 6, act: 'strike', have: 5 }); check('nobody waits for them either', r.room.round === 6 && JSON.stringify(r.room.rounds) === '[[null,"two","strike",null]]', r)
  await Promise.all(['pip', 'bram'].flatMap((n) => [7, 8, 9].flatMap((k) => [call(n, 'raid_move', { n: k, act: 'strike' }), call(n, 'see_raid', { have: k })])))
  check('phones that talk at once do not trip over each other', +(await db.run('select max(n) from public.rd_rounds')) >= 7)
  await call('pip', 'leave_raid'); await call('bram', 'leave_raid')
  check('when the last one goes, so does the room', (await db.run('select (select count(*) from public.rd_rooms) + (select count(*) from public.rd_seats) + (select count(*) from public.rd_rounds)')) === '0')

  // clans, and anybody
  const clan = await call('wren', 'make_clan', { name: 'The Lanterns' }); await call('pip', 'join_clan', { code: clan.clan.code })
  await open('wren', { who: 'clan' })
  let l = await call('pip', 'find_raids'); check('the clan can see one that is for the clan', l.length === 1 && l[0].clan && l[0].host === 'Wren' && l[0].n === 1, l)
  check('and nobody else can', (await call('far', 'find_raids')).length === 0)
  r = await join('far', { room: l[0].id }); check('or walk in', !r.ok, r)
  r = await join('pip', { room: l[0].id }); check('a clan mate walks straight in', r.ok && r.room.seats.length === 2, r)
  await open('moss', { who: 'all' })
  l = await call('far', 'find_raids'); check('anybody can see one that is for anybody', l.length === 1 && l[0].host === 'Moss' && !l[0].clan, l)
  r = await join('pip', { room: l[0].id }); check('one hero is only ever in one place', r.ok && +(await db.run(`select count(*) from public.rd_seats`)) === 3, r)
  await db.pass('40 seconds'); check('a room whose host has gone quiet is not offered', (await call('far', 'find_raids')).length === 0)
  await call('moss', 'see_raid'); await db.pass('46 seconds'); await call('moss', 'see_raid'); r = await call('moss', 'start_raid', { fill: ['hale', 'oriel', 'rook'] })
  check('somebody who dropped out of the waiting room is not taken along', r.ok && r.room.seats.map((s) => s.name).join() === 'Moss,hale,oriel,rook', r)
  await db.pass('3 hours'); await open('far'); check('old rooms are swept up', (await db.run('select count(*) from public.rd_rooms')) === '1')

  // friends who are asleep
  await call('pip', 'raiders', { info: info('bearer') })
  r = await call('wren', 'raiders', { info: info('keeper'), names: ['pip', ' MOSS ', 'nobody'] })
  check("friends' and clan mates' heroes can come along by themselves", r.ok && r.heroes[0].name === 'Pip' && r.heroes[0].clan && r.heroes[0].info.path === 'bearer' && !r.heroes.some((h) => h.name === 'Wren'), r)
  r = await call('far', 'raiders', { info: null, names: [] }); check('and nobody hears of strangers', r.ok && r.heroes.length === 0, r)
  for (const t of ['rd_heroes', 'rd_rooms', 'rd_seats', 'rd_rounds']) { const why = await db.run(`select * from public.${t}`, 'anon').then(() => '', (e) => e.message); check(`${t} cannot be read from outside`, /permission denied/.test(why), why) }
  for (const f of ['rd_tick(1)', 'rd_out(1)', 'rd_state(1, 0)', 'rd_sweep()']) { const why = await db.run(`select public.${f}`, 'anon').then(() => '', (e) => e.message); check(`${f} cannot be called from outside`, /permission denied/.test(why), why) }
  await db.load(); check('pasting it again changes nothing', (await db.run('select count(*) from public.rd_rooms')) === '1')
  await db.run("delete from public.hs_heroes where name = 'Far'"); check('a deleted name takes its room along', (await db.run('select count(*) from public.rd_seats where hero is not null')) === '0')
} catch (e) { check('nothing went wrong along the way', false, e.message) }
await db.stop()
console.log(failed ? `${failed} FAILED` : 'All good')
process.exit(failed ? 1 : 0)
