/** Clan wars, tried out on a real database whose clock can be moved: finding one, challenges, counting, small clans and large ones, house clans, trophies, chests and cheats.
 *  npm run test:wars   (needs Postgres installed; nothing leaves this machine)
 */
import { postgres } from './pg.mjs'

const db = await postgres({ clock: true })
let failed = 0
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` (${JSON.stringify(got)?.slice(0, 1100)})`}`); if (!ok) failed++ }
const key = (n) => `${n}-`.padEnd(32, 'k'), done = {}
const did = ['did:mining', 'did:cooking', 'kills', 'did:thieving', 'did:cartography', 'blows']
const send = (who, more = {}) => { done[who] ??= Object.fromEntries(did.map((k) => [k, 0])); for (const [k, n] of Object.entries(more)) done[who][k] += n; return db.rpc('together', { key: key(who), sent: { xp: { mining: 0 }, more: {}, did: done[who] } }) }
const call = (who, fn, args = {}) => db.rpc(fn, { key: key(who), ...args })
const clan = async (name, ...who) => { for (const n of who) await db.rpc('join_hiscores', { key: key(n), name: n[0].toUpperCase() + n.slice(1) }); const r = await call(who[0], 'make_clan', { name, badge: 1, colour: 2 }); for (const n of who.slice(1)) await call(n, 'join_clan', { code: r.clan.code }); for (const n of who) await send(n); return r.clan.id }
const war = async (who) => (await call(who, 'together')).clan.war
try {
  await clan('The Lanterns', 'wren', 'pip'); await clan('Big Lot', 'boss', 'b_one', 'b_two', 'b_three'); await clan('Third', 'moss')
  let r = await call('pip', 'find_war'); check('only a leader can start one', !r.ok && /leader/.test(r.why), r)
  let w = await war('wren'); check('to begin with there is no war, and nobody asking', !w.now && !w.last && !w.looking && w.asked.length === 0 && w.trophies.length === 0 && w.record.join() === '0,0,0', w)
  r = await call('wren', 'find_war'); check('a clan can look for one', r.clan.war.looking > 0 && !r.clan.war.now, r.clan.war)
  r = await call('wren', 'find_war', { stop: true }); check('and think better of it', !r.clan.war.looking, r.clan.war)
  await call('wren', 'find_war'); r = await call('boss', 'find_war'); w = r.clan.war.now
  check('two that are looking find each other', w && w.them[0] === 'The Lanterns' && w.us[0] === 'Big Lot' && !w.house && w.us[3] === 4 && w.them[3] === 2, r.clan.war)
  check('it lasts a week', Math.round((w.ends - w.begins) / 3_600_000) === 168, w)
  const mirror = (await war('pip')).now; check('and both see the same one, from their own side', mirror.id === w.id && mirror.them[0] === 'Big Lot' && mirror.fronts.flat().every((n) => n === 0), mirror)

  // counting
  await db.pass('5 hours'); await send('wren', { 'did:mining': 400, 'did:cooking': 250, kills: 120 }); w = await war('wren')
  check('half an hour of each is a hundred points of each, shared between two', w.now.mine.join() === '100,100,100' && w.now.fronts.map((f) => f.join()).join(' ') === '50,0 50,0 50,0', w.now)
  await db.pass('5 hours'); for (const n of ['boss', 'b_one', 'b_two', 'b_three']) await send(n, { 'did:mining': 400 }); w = (await war('wren')).now
  check('four who do as much each are worth the same as two who do', w.fronts[0].join() === '50,100', w.fronts)
  await db.pass('1 hour'); await send('pip', { 'did:thieving': 400, 'did:cartography': 180, blows: 50 }); w = (await war('pip')).now
  check('pockets are gathering, maps are making, and the giant is not in it', w.mine.join() === '100,100,0' && w.fronts[0][0] === 100, w)
  await db.pass('24 hours'); await send('wren', { 'did:mining': 8000 }); w = (await war('wren')).now
  check('a very long day is worth less and less', w.mine[0] === 100 + 1000 + 250, w.mine)
  await db.pass('20 seconds'); await send('wren', { kills: 100000 }); w = (await war('wren')).now
  check('nobody can do a week in a minute', w.mine[2] < 100 + 60, w.mine)
  r = await call('wren', 'find_war', { house: true }); check('one war at a time', r.clan.war.now.id === w.id)
  r = await call('moss', 'ask_war', { name: 'the lanterns' }); check('a clan that is busy cannot be asked', !r.ok && /middle of a war/.test(r.why), r)

  // changing sides
  await call('b_three', 'leave_clan'); await db.pass('25 hours'); const code = (await call('wren', 'together')).clan.code; await call('b_three', 'join_clan', { code }); await db.pass('2 hours'); await send('b_three', { kills: 120 })
  const after = (await war('wren')).now; check('nobody fights on both sides', after.fronts[2][0] === w.fronts[2][0] && !after.top.some((x) => x.name === 'B_three'), after)

  // the end
  await db.pass('5 days'); await send('b_one', { 'did:cooking': 2500 }); w = await war('boss')
  check('when the week is up, it is counted', !w.now && w.last && w.last.won === -1 && w.record.join() === '0,0,1' && w.trophies.length === 1, w)
  w = await war('wren'); check('the winners have a trophy, and it says who from', w.last.won === 1 && w.trophies[0].won === 1 && w.trophies[0].them[0] === 'Big Lot' && w.record.join() === '1,0,0', w)
  check('work done after the end is not in it', w.last.fronts[1][1] === 0, w.last.fronts)
  const chest = async (n) => (await call(n, 'together')).chests.filter((c) => c.id.startsWith('w:'))
  let c = await chest('wren'); check('there is a chest for the winner who helped, the best there is for all three fronts', c.length === 1 && c[0].won && c[0].tier === (w.last.fronts.every((f) => f[0] > f[1]) ? 5 : 4), [c, w.last.fronts])
  check('none for somebody who hardly did', (await chest('pip')).length === 0 && (await chest('b_two')).length === 0)
  const points = (await call('wren', 'together')).clan.points; await war('wren'); check('it counts towards the best clans of the week, once', points >= 60 && (await call('wren', 'together')).clan.points === points, points)

  // challenges
  r = await call('wren', 'ask_war', { name: 'nobody at all' }); check('somebody has to be there to be asked', !r.ok, r)
  r = await call('wren', 'ask_war', { name: 'THIRD' }); check('a clan can be asked by name', r.ok && r.clan.war.asking[0].name === 'Third', r)
  w = await war('moss'); check('and hears about it', w.asked[0].name === 'The Lanterns' && w.asked[0].members === 3, w)
  r = await call('wren', 'answer_war', { id: w.asked[0].id, yes: true }); check('nobody can say yes for them', !r.ok, r)
  await call('moss', 'answer_war', { id: w.asked[0].id, yes: false }); r = await call('wren', 'ask_war', { name: 'Third' }); check('no is no, for a couple of days', !r.ok && /not this week/.test(r.why), r)
  check('the one who asked is told', (await war('wren')).asking[0].no === true)
  await call('moss', 'ask_war', { name: 'The Lanterns' }); r = await call('wren', 'ask_war', { name: 'Third' }); check('two that ask each other are off', r.ok && r.clan.war.now?.them[0] === 'Third', r)
  await call('moss', 'leave_clan'); w = await war('wren'); check('a clan that breaks up in the middle leaves its name behind', w.now.them[0] === 'Third', w)
  await db.pass('8 days'); await send('wren'); w = await war('wren'); check('nobody doing anything is nobody winning', w.last.won === 0, w.last)

  // house clans
  r = await call('boss', 'find_war', { house: true }); w = r.clan.war.now; check('a house clan can be had at once, and says what it is', w.house && /^The /.test(w.them[0]), w)
  await db.pass('84 hours'); w = (await war('boss')).now; const half = w.fronts.map((f) => f[1]); await db.pass('80 hours'); w = (await war('boss')).now
  check('it does a little all week, and never goes back', half.every((n, i) => n > 200 && w.fronts[i][1] > n), [half, w.fronts]); await db.pass('10 hours')
  check('left alone, it wins', (await war('boss')).last.won === -1)
  await call('wren', 'find_war'); await db.pass('11 hours'); check('a clan that is looking waits half a day', !(await war('wren')).now); await db.pass('2 hours'); check('and then a house clan turns up', (await war('wren')).now?.house === true)
  const sums = JSON.parse(await db.run('select json_agg(house) from public.wa_wars where house is not null')).map((h) => h.reduce((a, b) => a + b)); check('an hour or so a day from everybody beats one', sums.every((n) => n > 1500 && n < 4500), sums)
  const met = []; for (let i = 0; i < 5; i++) { await db.pass('8 days'); r = await call('boss', 'find_war', { house: true }); met.push(r.clan.war.now.them[0]) } check('it is not the same one every time', new Set(met).size === 5, met)
  const strong = JSON.parse(await db.run("select json_agg(house order by id) from public.wa_wars where a_name = 'Big Lot' and house is not null")).map((h) => h.reduce((a, b) => a + b)); check('and they go easier on a clan that keeps losing', strong.at(-1) < strong[0], strong)

  for (const t of ['wa_wars', 'wa_help', 'wa_looking', 'wa_asks']) { const why = await db.run(`select * from public.${t}`, 'anon').then(() => '', (e) => e.message); check(`${t} cannot be read from outside`, /permission denied/.test(why), why) }
  for (const f of ['wa_begin(1, null)', 'wa_tick(1)', "wa_count(1, 1, '{}', 1, now())"]) { const why = await db.run(`select public.${f}`, 'anon').then(() => '', (e) => e.message); check(`${f} cannot be called from outside`, /permission denied/.test(why), why) }
  const n = await db.run('select count(*) from public.wa_wars'); await db.load(); check('pasting it again loses nothing', (await db.run('select count(*) from public.wa_wars')) === n && (await war('wren')).trophies.length >= 2)
} catch (e) { check('nothing went wrong along the way', false, e.message) }
await db.stop()
console.log(failed ? `${failed} FAILED` : 'All good')
process.exit(failed ? 1 : 0)
