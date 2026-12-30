import { describe, expect, it } from 'vitest'
import { ITEMS } from '../src/data/items'
import { PATHS, type PathId } from '../src/data/paths'
import { SKILLS } from '../src/data/skills'
import { COIN, COMPANIONS, PARTY, PIECES, RAID_MOVES, RAIDS, STARS } from '../src/data/raids'
import { Game } from '../src/engine/game'
import * as M from '../src/engine/muster'
import { pathNeed, walk } from '../src/engine/paths'
import * as F from '../src/engine/raid'
import { pack, unpack } from '../src/engine/save'
import { newSave } from '../src/engine/state'
import { xpFor } from '../src/engine/xp'

const FOUR: PathId[] = ['knight', 'bearer', 'ranger', 'magpie']
const setup = (raid: string, stars: number, seed: number, might = 100, paths = FOUR): F.Setup => ({ raid, stars, seed, seats: paths.map((path, i) => ({ name: `Hero ${i}`, path, level: 20, art: 'people/hero_1', might, tough: might })) })
const whole = (s: F.Setup, how: (f: F.Fight, i: number) => F.Act | null = () => null) => { const f = F.begin(s), rounds: (F.Act | null)[][] = []; while (!f.over && rounds.length < 200) { const a = f.heroes.map((_, i) => how(f, i)); rounds.push(a); F.play(f, a) } return { f, rounds } }
const hero = (level = 60, path: PathId | null = 'knight') => {
  const g = new Game(newSave('Wren', 7))
  for (const k of SKILLS.filter((x) => x.kind === 'combat').map((x) => x.id)) g.s.xp[k] = xpFor(level)
  if (path) { walk(g, path); g.s.path.xp[path] = pathNeed(20) }
  return g
}

describe('a raid', () => {
  it('goes the same way on every phone', () => {
    for (const r of RAIDS) for (let seed = 1; seed <= 12; seed++) {
      const s = setup(r.id, 1 + (seed % STARS), seed * 7919), a = whole(s, (f, i) => (i === 2 ? null : F.choose(f, i))), b = F.replay(JSON.parse(JSON.stringify(s)), JSON.parse(JSON.stringify(a.rounds)))
      expect([b.over, b.hp, b.round, b.coins, b.heroes]).toEqual([a.f.over, a.f.hp, a.f.round, a.f.coins, a.f.heroes])
    }
  })
  it('only ever uses whole numbers, and always ends', () => {
    for (const r of RAIDS) for (let seed = 1; seed <= 25; seed++) {
      const { f, rounds } = whole(setup(r.id, 1 + (seed % STARS), seed, 70 + seed * 4)); expect(f.over).toBeTruthy(); expect(rounds.length).toBeLessThan(60)
      for (const n of [f.hp, f.coins, ...f.heroes.flatMap((h) => [h.hp, h.done, h.mended, h.taken, h.knocks])]) { expect(Number.isInteger(n)).toBe(true); expect(n).toBeGreaterThanOrEqual(0) }
    }
  })
  it('can be won by four ordinary heroes who play their parts, and is lost by four who only swing', () => {
    for (const r of RAIDS) {
      let won = 0, swung = 0; const N = 60
      for (let seed = 1; seed <= N; seed++) { if (whole(setup(r.id, 1, seed * 104729)).f.over === 'win') won++; if (whole(setup(r.id, 1, seed * 104729), () => 'strike').f.over === 'win') swung++ }
      expect(won / N, r.boss).toBeGreaterThan(0.75); expect(swung / N, r.boss).toBeLessThan(won / N - 0.15)
    }
  })
  it('makes sense of nonsense', () => {
    const { f } = whole(setup('stook', 2, 5), (_, i) => ['', 'constructor', '__proto__', 'x'.repeat(50)][i]); expect(f.over).toBeTruthy()
    const g = F.begin(setup('stook', 1, 5)); F.play(g, []); expect(g.round).toBe(2)
  })
  it('gives every path moves of its own, and something for each kind of trouble', () => {
    for (const p of PATHS) { const f = F.begin(setup('stook', 1, 1, 100, [p.id, ...FOUR.slice(1)])); expect(F.movesOf(f, 0).length).toBe(3); for (const m of F.movesOf(f, 0)) { expect(RAID_MOVES[m.id].text.length).toBeGreaterThan(8); expect(m.short.length).toBeLessThan(36) } }
    for (const c of COMPANIONS) expect(F.companion(c.id, []).npc).toBe(c.id)
    for (const p of PATHS) { const team = F.suggest([p.id], 3); expect(new Set(team).size).toBe(3) }
  })
})
describe('going on one', () => {
  it('takes a path and a little experience', () => {
    expect(M.mayRaid(hero(60, null)).ok).toBe(false); expect(M.mayRaid(hero(5)).ok).toBe(false)
    const g = hero(60); expect(M.mayRaid(g).ok).toBe(true); expect(M.setOut(g, 'stook', 2, M.company(g).map((npc) => ({ npc }))).ok).toBe(false); expect(M.setOut(g, 'unfinished', 1, M.company(g).map((npc) => ({ npc }))).ok).toBe(false)
    expect(M.setOut(g, 'stook', 1, M.company(g).map((npc) => ({ npc }))).ok).toBe(true); expect(g.s.raid.now!.setup.seats).toHaveLength(PARTY)
  })
  it('survives being saved in the middle, and an older save that never heard of it', () => {
    const g = hero(60); M.setOut(g, 'stook', 1, M.company(g).map((npc) => ({ npc }))); g.s.raid.now!.rounds.push(['strike', null, null, null], ['brace', null, null, null])
    const back = unpack(pack(g.s))!; expect(M.standing(back.raid.now!)).toEqual(M.standing(g.s.raid.now!))
    const old = JSON.parse(JSON.stringify(g.s)); delete old.raid; expect(unpack(pack(old))!.raid).toEqual(M.newMuster())
    for (const bad of [null, 5, [], { now: { setup: { raid: 'nope', seats: [] } } }, { best: { stook: 99, x: 1 }, won: { stook: -4 }, chests: 'no', now: { setup: { raid: 'stook', seats: [1, 2, 3, 4] } } }]) { const m = M.mendMuster(bad); expect(m.now).toBeNull(); expect(m.best.stook ?? 0).toBeLessThanOrEqual(STARS) }
  })
  it('opens one chest a day, and the first win always has a piece in it', () => {
    const g = hero(60), win = () => { M.setOut(g, 'stook', 1, M.company(g).map((npc) => ({ npc }))); const f = M.standing(g.s.raid.now!); f.over = 'win'; return M.collect(g, f) }
    const a = win(); expect(a.piece && RAIDS[0].loot.includes(a.piece)).toBeTruthy(); expect(g.has(a.piece!, 1)).toBe(true); expect(a.opened).toBe(2)
    const coins = g.count(COIN), b = win(); expect(b.piece).toBeUndefined(); expect(b.chest).toBe(false); expect(g.count(COIN)).toBeGreaterThan(coins); expect(b.gold).toBeLessThan(a.gold)
    g.s.daily.day = '2099-01-01'; expect(M.chestWaits(g, 'stook')).toBe(true); expect(win().chest).toBe(true)
  })
  it('sells everything for coins in the end, once each, and never for money', () => {
    const g = hero(60), id = RAIDS[0].loot[0]; g.give(COIN, 1000); expect(M.buyPiece(g, id).ok).toBe(false); g.s.raid.won.stook = 1; expect(M.buyPiece(g, id).ok).toBe(true); expect(M.buyPiece(g, id).ok).toBe(false)
    for (const p of PIECES) expect(ITEMS[p.id].untradeable, p.id).toBe(true)
  })
  it('is the same four from everybody’s side of an online room', () => {
    const info = (path: PathId) => ({ path, level: 9, might: [100, 90, 80, 70], tough: [101, 91, 81, 71], art: 'people/hero_1' })
    const room = (mine: number) => ({ id: 12, raid: 'appetite', stars: 3, seed: 99, mine, seats: [{ name: 'Wren', info: info('mage') }, { name: 'hob', npc: 'hob' }, { name: 'Pip', info: info('keeper') }, { name: 'oriel', npc: 'oriel' }] })
    const a = M.gather(room(0))!, b = M.gather(room(2))!; expect(a.setup).toEqual(b.setup); expect([a.me, b.me, a.room]).toEqual([0, 2, '12']); expect(a.setup.seats[0].might).toBe(90)
    expect(M.gather({ ...room(0), raid: 'later' })).toBeNull(); expect(M.gather({ ...room(0), seed: null })).toBeNull()
  })
  it('tells other people only what they need to know', () => { const g = hero(70); expect(Object.keys(M.infoOf(g)).sort()).toEqual(['art', 'level', 'might', 'path', 'tough']); for (const n of [...M.infoOf(g).might, ...M.infoOf(g).tough]) { expect(n).toBeGreaterThanOrEqual(F.LEAST); expect(n).toBeLessThanOrEqual(F.MOST) } })
})
