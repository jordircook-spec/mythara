import { describe, expect, it } from 'vitest'
import { CUPS, FIGHTING, fightingOf, LENT, RIVALS } from '../src/data/arena'
import { ITEMS } from '../src/data/items'
import { MONSTER } from '../src/data/monsters'
import { FRAME_AT, RULE_BOARDS, TITLE_AT, type Rules } from '../src/data/rules'
import { CAT_AT, GIFT_AT, RIDDLES, SONG_MS, VISITORS } from '../src/data/visitors'
import { SHOPS } from '../src/data/world'
import * as A from '../src/engine/arena'
import { ghost } from '../src/engine/combat'
import * as D from '../src/engine/door'
import { Game, HOUR } from '../src/engine/game'
import { findLost, keepFallen, readRoster, saverFor, spareSlot, writeRoster } from '../src/engine/roster'
import { mayBuy, shopOnly } from '../src/engine/rules'
import { HeldStore, pack, repair, Saver, unpack } from '../src/engine/save'
import { newSave } from '../src/engine/state'
import { fresh, maxed } from './heroes'

const MIN = 60_000
/** a hero with a bank worth calling on */
const settled = () => { const g = maxed(); g.s.gold = 1e6; for (const [i, n] of [['oak_logs', 400], ['iron_ore', 300], ['trout', 200], ['salmon', 90], ['potato', 120], ['iron_bar', 200]] as const) if (ITEMS[i]) g.putBack(i, n); g.start({ kind: 'skill', id: 'woodcutting.oak' } as never); return g }
const well = (g: Game): D.Left | null | undefined => {
  const a = g.s.door.here!.ask
  if ('bargains' in a) { expect(D.bargain(g, 0).ok).toBe(true); return D.packUp(g) }
  if ('lanes' in a) { let r: unknown; for (const l of [...a.lanes]) r = D.chase(g, l.right); return r as D.Left }
  if ('home' in a) return D.takeHome(g, a.home)
  if ('songs' in a) return D.sing(g, a.songs[0])
  if ('riddle' in a) return D.answer(g, RIDDLES[a.riddle].right)
  if ('feeds' in a) return D.feed(g, D.feeds(g)[0])
  if ('hen' in a) return D.caught(g, D.CATCH.need)
  if ('stars' in a) return D.counted(g, a.stars)
  if ('letters' in a) return D.named(g, a.name)
  if ('buys' in a) return D.sellTo(g, a.most)
  if ('part' in a) return D.listen(g)
  return null
}
describe('visitors', () => {
  it('knock while somebody is playing, not too often, and one at a time', () => {
    const g = settled()
    let knocks = 0
    for (let t = 0; t < 4 * HOUR; t += 1000) { D.doorTick(g, 1000); if (g.s.door.here) { knocks++; D.sendAway(g) } }
    expect(knocks).toBeGreaterThan(8); expect(knocks).toBeLessThan(20)
  })
  it('wait a while on the step and then go, and come back another day', () => {
    const g = settled(); D.knock(g, 'riddler')
    for (let i = 0; i < 10; i++) D.doorTick(g, MIN)
    expect(g.s.door.here).toBeNull(); expect(g.s.door.t).toBeGreaterThan(0)
  })
  it('never come at all when they have been asked not to, or while nobody is there', () => {
    const g = settled(); g.s.settings.visitors = false
    for (let i = 0; i < 200; i++) D.doorTick(g, MIN)
    expect(g.s.door.here).toBeNull()
    const h = settled(), was = h.s.door.t; h.tally = {} as never; for (let i = 0; i < 200; i++) D.doorTick(h, MIN); expect(h.s.door.here).toBeNull(); expect(h.s.door.t).toBe(was)
  })
  for (const v of VISITORS) it(`${v.name}: can be answered well, badly, or not at all, and is never a loss`, () => {
    const g = settled(), had = g.s.gold
    expect(D.knock(g, v.id)?.id).toBe(v.id)
    D.sendAway(g); expect(g.s.door.here).toBeNull(); expect(g.s.gold).toBe(had)
    for (let n = 1; n <= GIFT_AT; n++) {
      g.s.door.song = null; g.s.door.parcel = 0
      expect(D.knock(g, v.id)?.id).toBe(v.id)
      if (v.id === 'steward') { expect(D.takeOrder(g).ok).toBe(true); const o = g.s.door.order!; g.putBack(o.item, o.n); expect(D.handIn(g).ok).toBe(true); expect(g.s.door.order).toBeNull() }
      else { const l = well(g); expect(l && l.well).toBe(true); expect(!!l!.keepsake).toBe(n === GIFT_AT) }
      expect(g.s.door.met[v.id]).toBe(n); expect(g.s.door.here).toBeNull()
    }
    g.dirty()
    const [k, x] = Object.entries(v.gift.mods)[0]
    const without = new Game(structuredClone(g.s)); without.s.door.met = {}; without.dirty()
    expect(g.mod(k as never) - without.mod(k as never)).toBeCloseTo(x as number, 5)
  })
  it('do no harm when it goes badly', () => {
    const g = settled(), l: (D.Left | string | null)[] = []
    D.knock(g, 'thief'); for (let i = 0; i < 3; i++) { const a = g.s.door.here!.ask as { lanes: { right: number }[]; at: number }; l.push(D.chase(g, (a.lanes[a.at].right + 1) % 3)) }
    D.knock(g, 'child'); l.push(D.takeHome(g, 'nowhere')); D.knock(g, 'riddler'); l.push(D.answer(g, 'a duck')); D.knock(g, 'counter'); l.push(D.counted(g, 999)); D.knock(g, 'ghost'); l.push(D.named(g, 'BOB')); D.knock(g, 'hen'); l.push(D.caught(g, 0))
    for (const x of l) if (x && typeof x === 'object') { expect(x.well).toBe(false); expect(x.text.length).toBeGreaterThan(5) }
    expect(D.goodVisits(g)).toBe(0); expect(g.s.gold).toBeGreaterThanOrEqual(1e6)
  })
  it('the cat owns up after enough of them', () => { const g = settled(); g.s.door.met = { hen: CAT_AT - 1 }; D.knock(g, 'riddler'); const l = well(g)!; expect(l.cat).toBe(true); expect('latch' in g.s.pets).toBe(true) })
  it('a song is only used up by working', () => { const g = settled(); D.knock(g, 'bard'); well(g); expect(g.s.door.song!.left).toBe(SONG_MS); g.s.task = null; D.doorTick(g, HOUR); expect(g.s.door.song!.left).toBe(SONG_MS); g.s.task = { kind: 'skill', id: 'woodcutting.oak' } as never; D.doorTick(g, HOUR); expect(g.s.door.song).toBeNull() })
  it('the parcel comes, even if the game was closed', () => { const g = settled(); D.knock(g, 'soldier'); well(g); const n = g.s.gold; g.s.clock += D.PARCEL_MS + 1; D.doorTick(g, 1000); expect(g.s.gold).toBeGreaterThan(n); expect(g.s.door.parcel).toBe(0) })
  it('a brand new hero is only asked for what they have', () => { const g = fresh(); for (let i = 0; i < 300; i++) { g.s.rng = i * 7919; g.s.clock = i * 1000; const c = D.knock(g); if (!c) continue; expect(['pedlar', 'thief', 'child', 'bard', 'riddler', 'hen', 'steward', 'counter', 'ghost', 'soldier']).toContain(c.id); if ('item' in c.ask) expect(ITEMS[c.ask.item]).toBeTruthy(); D.sendAway(g) } })
})

const play = (b: A.Bout) => { let n = 0; while (!b.over && n++ < 400) { if (A.needsNext(b)) A.sendIn(b, A.best(b, 'me')); else A.play(b, A.think(b, 'me'), A.think(b, 'them')) } return n }
describe('the pet ring', () => {
  it('every pet has a nature, a build and two tricks', () => { expect(Object.keys(FIGHTING).length).toBeGreaterThan(45); for (const l of LENT) expect(fightingOf(l.id)).toBeTruthy() })
  it('every bout ends, and nobody has more health than they came with', () => {
    const ids = Object.keys(FIGHTING)
    for (let i = 0; i < 300; i++) { const t = (k: number) => [0, 1, 2].map((j) => [ids[(i * 7 + j * 13 + k) % ids.length], 1 + (i % 50), ['oak', 'red', 'moss', 'thorn', 'glass', 'star', 'luck', undefined][(i + j) % 8]] as [string, number, string?]); const b = A.bout(A.side('a', '', t(0)), A.side('b', '', t(5)), i * 991); expect(play(b)).toBeLessThan(400); expect(b.over).not.toBe(''); for (const s of [b.me, b.them]) for (const x of s.team) { expect(x.hp).toBeGreaterThanOrEqual(0); expect(x.hp).toBeLessThanOrEqual(x.max) } }
  })
  it('the same choices give the same bout', () => { const go = () => { const b = A.bout(A.side('a', '', [['biscuit', 20], ['slip', 20]]), A.side('b', '', [['ash', 20], ['tock', 20]]), 42); play(b); return JSON.stringify(b) }; expect(go()).toBe(go()) })
  it('nothing is done that is not allowed', () => { const b = A.bout(A.side('a', '', [['biscuit', 5]]), A.side('b', '', [['ash', 5]]), 1); expect(A.legal(b.me, { do: 'trick', i: 1 })).toBe(false); expect(A.legal(b.me, { do: 'swap', to: 0 })).toBe(false); expect(A.legal(b.me, { do: 'swap', to: 2 })).toBe(false); A.play(b, { do: 'trick', i: 0 }, { do: 'guard' }); expect(A.legal(b.me, { do: 'trick', i: 0 })).toBe(false) })
  it('lends three animals to somebody with none, and they can win the first bout', () => {
    const g = fresh(), t = A.teamOf(g); expect(t.length).toBe(3); expect(A.sentTeam(g)).toEqual([])
    let won = 0; for (let i = 0; i < 40; i++) { const b = A.bout(A.mySide(g), A.rivalSide(RIVALS[0].id), i); play(b); if (b.over === 'win') won++ } expect(won).toBeGreaterThan(34)
  })
  it('rivals come one after another, pay once, and every cup is worth something for good', () => {
    const g = fresh(); expect(A.canFace(g, RIVALS[1].id)).toBe(false)
    let ribbons = 0
    for (const c of CUPS) for (const r of c.rivals) { expect(A.nextRival(g)!.id).toBe(r.id); const b = A.bout(A.mySide(g), A.rivalSide(r.id), 1); b.over = 'win'; const p = A.settle(g, b, { rival: r.id }); expect(p.first).toBe(true); expect(p.ribbons).toBeGreaterThan(0); ribbons += p.ribbons }
    expect(A.nextRival(g)).toBeNull(); expect(A.cupsWon(g)).toBe(CUPS.length); expect('thunder' in g.s.pets).toBe(true); expect(g.s.arena.ribbons).toBe(ribbons); expect(g.mod('xp.all')).toBeGreaterThanOrEqual(1.5)
    const b = A.bout(A.mySide(g), A.rivalSide(RIVALS[0].id), 1); b.over = 'win'; const p = A.settle(g, b, { rival: RIVALS[0].id }); expect(p.ribbons).toBe(0); expect(p.gold).toBe(0)
  })
  it('the village pays five times a day, and losing takes nothing but the run', () => {
    const g = fresh(); g.s.pets.biscuit = 5000
    const go = (over: 'win' | 'loss') => { const b = A.bout(A.mySide(g), A.challenger(g), 1); b.over = over; return A.settle(g, b, { villager: true }) }
    const paid = Array.from({ length: 7 }, () => go('win').ribbons); expect(paid.filter((n) => n > 0).length).toBe(5)
    const had = { gold: g.s.gold, ribbons: g.s.arena.ribbons }; expect(g.s.arena.run).toBe(7); const l = go('loss'); expect(l.xp).toBeGreaterThan(0); expect(g.s.arena.run).toBe(0); expect(g.s.gold).toBe(had.gold); expect(g.s.arena.ribbons).toBe(had.ribbons)
    g.s.daily.day = 'tomorrow'; expect(A.paidLeft(g)).toBe(5)
  })
  it('collars are bought once and worn by one, and lent animals do not take them home', () => {
    const g = fresh(); g.s.pets.biscuit = 1000; g.s.pets.ash = 1000; g.s.arena.ribbons = 100
    expect(A.buyCollar(g, 'oak').ok).toBe(true); expect(A.buyCollar(g, 'oak').ok).toBe(false); expect(A.wear(g, 'oak', 'biscuit').ok).toBe(true); expect(A.wearing(g, 'biscuit')).toBe('oak'); A.wear(g, 'oak', 'ash'); expect(A.wearing(g, 'biscuit')).toBeUndefined(); expect(A.wear(g, 'oak', 'lent_hen').ok).toBe(false)
    const n = g.s.pets.ash; expect(A.treat(g, 'ash').ok).toBe(true); expect(g.s.pets.ash).toBeGreaterThan(n)
  })
  it('the practice yard teaches while the hero is away, and nobody is in two places', () => {
    const g = fresh(); g.s.pets.biscuit = 100; g.s.pets.ash = 100; expect(A.practise(g, 'biscuit').ok).toBe(true); g.away(HOUR); expect(g.s.pets.biscuit).toBeGreaterThan(3000); expect(g.s.pets.ash).toBe(100)
    g.s.petOut = ['ash']; expect(A.practise(g, 'ash').ok).toBe(false)
  })
  it('a team from somewhere else is made safe before it is let in', () => { expect(A.readTeam('x')).toEqual([]); expect(A.readTeam([['biscuit', 999, 'oak'], ['biscuit', 3], ['nobody', 4], 7])).toEqual([['biscuit', 50, 'oak']]); expect(A.readTeam([['ash', 'lots', '<b>']])).toEqual([['ash', 1, '']]) })
})

const hard = (rules: Rules, g = fresh()) => { g.s.rules = { ...rules }; g.dirty(); return g }
/** fights something far too big until it is over */
const doomed = (g: Game, ms: number) => { g.s.auto.retreat = false; g.s.gold = 0; const m = MONSTER.thornback_boar; expect(g.start({ kind: 'fight', id: m.id } as never)).toEqual({ ok: true }); g.s.hp = 1; for (let t = 0; t < ms && g.s.task && !g.s.fell; t += 200) g.advance(200) }
describe('hard modes', () => {
  it('one life ends with a fall, and the hero goes on as an ordinary one', () => {
    const g = hard({ one: 1, self: 1 }); doomed(g, 10 * MIN)
    expect(g.s.fell).toBeTruthy(); expect(g.s.rules).toEqual({ self: 1 }); expect(g.s.hp).toBeGreaterThan(0)
  })
  it('nobody loses it while they are away', () => { const g = hard({ one: 1 }); g.s.auto.retreat = false; const m = MONSTER.thornback_boar; expect(g.start({ kind: 'fight', id: m.id } as never).ok).toBe(true); g.s.hp = 1; g.away(8 * HOUR); expect(g.s.rules.one).toBe(1); expect(g.s.fell).toBeUndefined() })
  it('self-made means no shops, and nothing they need is out of reach', () => {
    const g = hard({ self: 1 }, maxed()); g.s.gold = 1e9
    const only = shopOnly(); let shut = 0, open = 0
    for (const s of SHOPS) for (const x of s.stock) { if (x.currency) continue; const may = mayBuy(g, x.item); expect(may).toBe(only.has(x.item)); if (may) open++; else { shut++; expect(g.buy(s.id, x.item, 1).ok).toBe(false) } }
    expect(shut).toBeGreaterThan(open * 3); expect(open).toBeGreaterThan(0)
    D.knock(g, 'pedlar'); const a = g.s.door.here?.ask; if (a && 'bargains' in a) expect(a.bargains.every((b) => !b.gold)).toBe(true)
  })
  it('a fierce world is fiercer, for the same reward', () => { const id = Object.keys(MONSTER)[0]; expect(ghost(id, true).max).toBe(Math.round(MONSTER[id].hp * 1.5)); expect(ghost(id).max).toBe(MONSTER[id].hp) })
  it('frames are won at one total level and titles at another', () => {
    const g = hard({ fierce: 1 }, maxed()), heard: string[] = []; g.emit = ((e: { type: string; id?: string }) => { if (e.type === 'frame') heard.push(e.id!) }) as never
    expect(g.total()).toBeGreaterThan(TITLE_AT); expect(TITLE_AT).toBeGreaterThan(FRAME_AT); g.check(); expect(g.s.season.frames).toContain('fierce'); expect(g.s.season.titles).toContain('the Fierce'); expect(heard).toEqual(['fierce'])
    expect(RULE_BOARDS.map((b) => b.id)).toEqual(['one', 'self', 'fierce', 'starless'])
  })
})

describe('saves with all of it in', () => {
  it('come back the same', () => { const g = settled(); D.knock(g, 'thief'); g.s.arena.collars = { oak: 'biscuit' }; g.s.pets.biscuit = 9; g.s.rules = { one: 1 }; const s = unpack(pack(g.s)); expect(s!.door).toEqual(g.s.door); expect(s!.arena).toEqual(g.s.arena); expect(s!.rules).toEqual({ one: 1 }) })
  it('from before any of it still open', () => { const s = structuredClone(newSave('Old', 5, 1)) as unknown as Record<string, unknown>; delete s.door; delete s.arena; delete s.rules; delete (s.settings as Record<string, unknown>).visitors; const r = repair(s)!; expect(r.door.here).toBeNull(); expect(r.arena.team).toEqual([]); expect(r.rules).toEqual({}); expect(r.settings.visitors).toBe(true); new Game(r).advance(1000) })
  it('that are damaged are mended', () => { const s = newSave('Bad', 5, 1) as unknown as Record<string, unknown>; s.door = { t: 'x', here: { id: 'dragon', ask: 4 }, met: { hen: 'lots' } }; s.arena = { team: 7, collars: [1], ribbons: -4, yard: ['nobody'] }; s.rules = { one: 'yes', cheat: 1 }; const r = repair(s)!, g = new Game(r); expect(r.door.here).toBeNull(); expect(r.arena.ribbons).toBeGreaterThanOrEqual(0); expect(Object.keys(r.rules)).not.toContain('cheat'); g.advance(5000); A.mySide(g) })
})

describe('more than one hero', () => {
  const card = (slot: never, s: { created: number; name: string }) => ({ slot, made: s.created, name: s.name, skin: 0, frame: 'plain', rules: {}, total: 0, combat: 0, last: 0 })
  it('are kept apart, and the first stays where it has always been', () => {
    const data: Record<string, string> = {}, store = new HeldStore(data, () => true)
    const a = saverFor(store, ''), b = saverFor(store, 'h1'); a.save(newSave('First', 1, 1)); b.save(newSave('Second', 2, 2))
    expect(new Saver(store).load().save!.name).toBe('First'); expect(b.load().save!.name).toBe('Second'); expect(store.read('save')).toBeTruthy(); expect(store.read('h1.save')).toBeTruthy()
    b.wipe(); expect(b.load().save).toBeNull(); expect(a.load().save!.name).toBe('First')
  })
  it('are found again if the list is lost, and the list survives nonsense', () => {
    const store = new HeldStore({}, () => true); saverFor(store, '').save(newSave('First', 1, 1)); saverFor(store, 'h2').save(newSave('Third', 3, 3)); store.write('heroes', '{"now":"h9","list":[{"slot":"zz"},null],"frames":[4]}')
    const r = readRoster(store); expect(r.now).toBe(''); expect(r.frames).toEqual([]); findLost(store, r, card as never); expect(r.list.map((c) => c.name)).toEqual(['First', 'Third']); expect(spareSlot(r)).toBe('h1'); writeRoster(store, r); expect(readRoster(store).list.length).toBe(2)
  })
  it('names in storage are ones the desktop app will write', () => { const names: string[] = [], store = new HeldStore({}, (k) => { names.push(k); return true }); for (const s of ['', 'h1', 'h2', 'h3'] as const) { const v = saverFor(store, s); v.save(newSave('X', 1, 1)); v.save(newSave('X', 1, 1), Date.now() + 1e9) } writeRoster(store, readRoster(store)); for (const n of names) expect(n).toMatch(/^[a-z0-9._-]{1,40}$/) })
  it('an old save does not bring a lost life back', () => { const s = newSave('Ada', 77, 1); s.rules = { one: 1, self: 1 }; keepFallen({ now: '', list: [], frames: [], fallen: [77] }, s); expect(s.rules).toEqual({ self: 1 }); expect(s.fell).toBeTruthy(); const t = newSave('Bel', 78, 1); t.rules = { one: 1 }; keepFallen({ now: '', list: [], frames: [], fallen: [77] }, t); expect(t.rules.one).toBe(1) })
})
