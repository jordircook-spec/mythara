/**
 * Saving. The game talks to a SaveStore, so where a save lives can change without touching anything else.
 * LocalStore keeps the live save and three rolling backups in the browser. A server-backed store with accounts
 * would implement the same four methods (see docs/ARCHITECTURE.md); none exists yet and the game never claims one does.
 */
import { isOutfit, mendSkin } from './outfits'
import { mendPath } from './paths'
import { mendMuster } from './muster'
import { mendBuild } from './build'
import { ACTIVITY, PLOTS, CROP } from '../data/activities'
import { GAME } from '../data/fair'
import { GUILD } from '../data/guilds'
import { PART, VOYAGE } from '../data/harbour'
import { ALMANAC, DAWNS, FESTIVAL, KINGDOM } from '../data/road'
import { RANK_COST, SOCKET } from '../data/table'
import { holesOf, PATTERNS } from '../data/glims'
import { ITEMS } from '../data/items'
import '../data/capes'
import '../data/legends'
import { BADGES, COLOURS, HALL_COST, HALL_ROOM } from '../data/clans'
import { ACHIEVEMENT, PET, ROOM, TALENT } from '../data/meta'
import { LETTER } from '../data/letters'
import { POST } from '../data/post'
import { MONSTER } from '../data/monsters'
import { PRAYER, SPELL } from '../data/magic'
import { QUEST } from '../data/quests'
import { SKILL_IDS } from '../data/skills'
import { DUNGEON, EXPEDITION, REGION, UPGRADE } from '../data/world'
import { COLLAR, LENT_BY, RIVAL } from '../data/arena'
import { RULE } from '../data/rules'
import { HOMES, RIDDLES, SONG, SONG_MS, TALE, VISITOR, type VisitorId } from '../data/visitors'
import { newDoor, type Bargain, type Caller, type Door } from './door'
import { hash } from './rng'
import { newSave, OIL_MAX, SAVE_VERSION, type Save } from './state'
import { TOP_LEVEL, xpFor } from './xp'
import { readCode } from './code'

export interface SaveStore {
  read(slot: string): string | null
  write(slot: string, data: string): boolean
  remove(slot: string): void
  /** false when the browser refuses storage; the game then warns and offers export */
  works(): boolean
}
export class LocalStore implements SaveStore {
  private memory: Record<string, string> = {}
  private ok: boolean
  constructor(private prefix = 'starmend.') {
    try { localStorage.setItem(prefix + 'probe', '1'); localStorage.removeItem(prefix + 'probe'); this.ok = true; this.adopt(prefix) } catch { this.ok = false }
  }
  /** the game had other names before this one; bring those saves across once, the latest name first */
  private adopt(prefix: string) {
    for (const was of ['mythara.', 'eternia.']) {
      const old = Object.keys(localStorage).filter((k) => k.startsWith(was))
      if (!old.length || localStorage.getItem(prefix + 'save')) continue
      for (const k of old) { const to = prefix + k.slice(was.length), v = localStorage.getItem(k)!; localStorage.setItem(to, v); if (localStorage.getItem(to) === v) localStorage.removeItem(k) }
    }
  }
  read(slot: string) { try { return this.ok ? localStorage.getItem(this.prefix + slot) : this.memory[slot] ?? null } catch { return this.memory[slot] ?? null } }
  write(slot: string, data: string) { this.memory[slot] = data; if (!this.ok) return false; try { localStorage.setItem(this.prefix + slot, data); return true } catch { return false } }
  remove(slot: string) { delete this.memory[slot]; try { localStorage.removeItem(this.prefix + slot) } catch { /* nothing stored */ } }
  works() { return this.ok }
}

/** The apps keep saves in the device's own storage. Everything is read once on opening; after that, writes go through at once and in order. */
export class HeldStore implements SaveStore {
  private ok = true
  constructor(private have: Record<string, string>, private put: (slot: string, data: string | null) => unknown) {}
  private go(slot: string, data: string | null) { try { Promise.resolve(this.put(slot, data)).then((r) => { this.ok = r !== false }, () => { this.ok = false }) } catch { this.ok = false } }
  read(slot: string) { return this.have[slot] ?? null }
  write(slot: string, data: string) { this.have[slot] = data; this.go(slot, data); return this.ok }
  remove(slot: string) { delete this.have[slot]; this.go(slot, null) }
  works() { return this.ok }
}

/** a save as text, with a checksum so damage is noticed */
export const pack = (s: Save) => { const body = JSON.stringify(s); return `${hash(body).toString(36)}|${body}` }
export function unpack(text: string): Save | null {
  const i = text.indexOf('|')
  if (i < 1) return null
  const body = text.slice(i + 1)
  if (hash(body).toString(36) !== text.slice(0, i)) return null
  try { return repair(JSON.parse(body)) } catch { return null }
}

/** somebody waiting at the door is kept only if everything they came about still makes sense */
function caller(x: unknown): Caller | null {
  const c = obj(x), a = obj(c.ask), v = VISITOR[c.id as VisitorId], it = (k: unknown) => typeof k === 'string' && k in ITEMS
  if (!v || typeof c.left !== 'number') return null
  const lots = Array.isArray(a.bargains) ? (a.bargains as Bargain[]) : []
  const ok = { pedlar: lots.length > 0 && lots.every((b) => it(b?.item) && b.n > 0 && (b.gold! > 0 || (Array.isArray(b.swap) && it(b.swap[0]) && b.swap[1] > 0))), thief: Array.isArray(a.lanes) && (a.at as number) in a.lanes, child: typeof a.home === 'string' && a.home in HOMES && Array.isArray(a.among), bard: Array.isArray(a.songs), riddler: (a.riddle as number) in RIDDLES && Array.isArray(a.among), soldier: a.feeds === 3, hen: a.hen === 1, steward: it(a.item) && (a.n as number) > 0 && (a.gold as number) > 0, counter: typeof a.stars === 'number' && Array.isArray(a.among), ghost: typeof a.name === 'string' && typeof a.letters === 'string', collector: it(a.buys) && (a.most as number) > 0 && (a.each as number) > 0, stranger: (a.part as number) in TALE }[v.id]
  return ok ? { id: v.id, left: num(c.left, 0, 3_600_000, 0), line: Math.min(v.hello.length - 1, Math.floor(num(c.line, 0, 99, 0))), ask: a as unknown as Caller['ask'] } : null
}
/** older saves are walked forward one version at a time */
const MIGRATIONS: Record<number, (s: Record<string, unknown>) => void> = {}

const num = (x: unknown, lo: number, hi: number, or: number) => (typeof x === 'number' && Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : or)
const list = (x: unknown): unknown[] => (Array.isArray(x) ? x : [])
const obj = (x: unknown): Record<string, unknown> => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, unknown>) : {})
const counts = (x: unknown, ok: (id: string) => boolean, max = 1e15) => { const out: Record<string, number> = {}; for (const [k, v] of Object.entries(obj(x))) if (ok(k) && typeof v === 'number' && Number.isFinite(v) && v >= 0) out[k] = Math.min(max, v); return out }

/** Makes any save-shaped thing safe to play: fills gaps, drops what no longer exists, and refuses impossible numbers. */
export function repair(raw: unknown): Save {
  const r = obj(raw)
  if (typeof r.v !== 'number' || !r.xp) throw new Error('not a save')
  if (r.v > SAVE_VERSION) throw new Error('This save is from a newer version of the game')
  for (let v = r.v; v < SAVE_VERSION; v++) MIGRATIONS[v]?.(r)
  const base = newSave(typeof r.name === 'string' ? r.name.slice(0, 20) : 'Adventurer', num(r.created, 0, 1e14, Date.now()))
  const s = { ...base, ...r, v: SAVE_VERSION } as Save
  s.name = base.name || 'Adventurer'
  const item = (id: string) => id in ITEMS
  for (const k of SKILL_IDS) s.xp[k] = num(s.xp[k], k === 'hitpoints' ? xpFor(10) : 0, xpFor(TOP_LEVEL) * 20, base.xp[k])
  const skill = (id: string) => (SKILL_IDS as string[]).includes(id)
  s.past = counts(r.past, skill, xpFor(TOP_LEVEL) * 20) as Save['past']
  s.dawns = Object.fromEntries(Object.entries(counts(r.dawns, skill, DAWNS)).map(([k, n]) => [k, Math.floor(n)]).filter(([, n]) => n)) as Save['dawns']
  s.mastery = counts(r.mastery, (id) => id in ACTIVITY)
  s.pool = counts(r.pool, (id) => (SKILL_IDS as string[]).includes(id))
  s.bank = {}
  for (const [k, v] of Object.entries(counts(r.bank, item))) if (Math.floor(v) > 0) s.bank[k] = Math.floor(v)
  s.order = [...new Set([...(Array.isArray(r.order) ? (r.order as string[]) : []), ...Object.keys(s.bank)])].filter((id) => id in s.bank)
  s.oil = num(r.oil, 0, OIL_MAX, 0)
  s.gold = Math.floor(num(r.gold, 0, 1e15, 0))
  s.clock = num(r.clock, 0, 1e14, 0)
  s.last = num(r.last, 0, 1e14, Date.now())
  s.ammo = Math.floor(num(r.ammo, 0, 1e9, 0))
  for (const [slot, id] of Object.entries(s.equip)) if (!id || !ITEMS[id]?.equip || ITEMS[id].equip!.slot !== slot) delete s.equip[slot as 'weapon']
  s.path = mendPath(r.path, s.clock)
  s.outfits = counts(r.outfits, isOutfit, 2)
  s.look = { ...base.look, ...obj(r.look) } as Save['look']
  s.look.skin = mendSkin(s.outfits, s.look.skin)
  s.auto = { ...base.auto, ...obj(r.auto) } as Save['auto']
  s.settings = { ...base.settings, ...obj(r.settings) } as Save['settings']
  s.stance = { ...base.stance, ...obj(r.stance) } as Save['stance']
  s.season = { ...base.season, ...obj(r.season) } as Save['season']
  s.daily = { ...base.daily, ...obj(r.daily) } as Save['daily']
  s.hearth = { ...base.hearth, ...obj(r.hearth) } as Save['hearth']
  s.food = (Array.isArray(r.food) ? (r.food as Save['food']) : base.food).map((f) => (f && item(f.id) && f.n > 0 ? { id: f.id, n: Math.floor(f.n) } : null))
  while (s.food.length < 2) s.food.push(null)
  s.buffs = (Array.isArray(r.buffs) ? (r.buffs as Save['buffs']) : []).filter((b) => ITEMS[b?.id]?.buff && b.left > 0)
  s.upgrades = counts(r.upgrades, (id) => id in UPGRADE)
  for (const id in s.upgrades) s.upgrades[id] = Math.min(UPGRADE[id].costs.length, Math.floor(s.upgrades[id]))
  s.rooms = counts(r.rooms, (id) => id in ROOM)
  for (const id in s.rooms) s.rooms[id] = Math.min(ROOM[id].tiers.length, Math.floor(s.rooms[id]))
  s.talents = counts(r.talents, (id) => id in TALENT)
  for (const id in s.talents) s.talents[id] = Math.min(TALENT[id].max, Math.floor(s.talents[id]))
  Object.assign(s, mendBuild(r, obj))
  s.pets = counts(r.pets, (id) => id in PET)
  const sc = obj(r.scores)
  if (typeof sc.key === 'string' && typeof sc.name === 'string') s.scores = { key: sc.key.slice(0, 80), name: sc.name.slice(0, 16), friends: (Array.isArray(sc.friends) ? sc.friends : []).filter((x): x is string => typeof x === 'string').map((x) => x.slice(0, 16)).slice(0, 49), rank: num(sc.rank, 1, 1e9, 0) || undefined, all: num(sc.all, 1, 1e9, 0) || undefined }
  else delete s.scores
  const cl = obj(r.clan)
  s.clan = typeof cl.name === 'string' && typeof cl.id === 'number' ? {
    id: cl.id, name: cl.name.slice(0, 16), badge: Math.floor(num(cl.badge, 0, BADGES.length - 1, 0)), colour: Math.floor(num(cl.colour, 0, COLOURS.length - 1, 0)),
    hall: Object.fromEntries(Object.entries(counts(cl.hall, (id) => id in HALL_ROOM, HALL_COST.length)).map(([k, n]) => [k, Math.floor(n)])), ...(cl.crown === 1 && { crown: 1 as const }),
  } : null
  s.opened = (Array.isArray(r.opened) ? r.opened : []).filter((x): x is string => typeof x === 'string' && x.length < 60).slice(0, 400)
  s.boon = num(r.boon, 0, 1e14, 0)
  const dr = obj(r.door), so = obj(dr.song), or = obj(dr.order), who = (id: string) => id in VISITOR, fresh = newDoor()
  s.door = {
    t: num(dr.t, 0, 3_600_000, fresh.t), here: caller(dr.here), met: counts(dr.met, who) as Door['met'], seen: counts(dr.seen, who) as Door['seen'], last: typeof dr.last === 'string' && who(dr.last) ? dr.last as Door['last'] : '',
    order: typeof or.item === 'string' && item(or.item) && num(or.n, 0, 1e6, 0) >= 1 ? { item: or.item, n: Math.floor(num(or.n, 1, 1e6, 1)), gold: Math.floor(num(or.gold, 0, 1e9, 0)), until: num(or.until, 0, 1e14, 0) } : null,
    parcel: num(dr.parcel, 0, 1e14, 0), song: typeof so.id === 'string' && so.id in SONG && num(so.left, 0, SONG_MS, 0) > 0 ? { id: so.id, left: num(so.left, 0, SONG_MS, 0) } : null, tale: Math.floor(num(dr.tale, 0, 1e6, 0)),
  }
  s.raid = mendMuster(r.raid)
  const ar = obj(r.arena), mine = (id: unknown): id is string => typeof id === 'string' && id in s.pets
  s.arena = {
    team: [...new Set((Array.isArray(ar.team) ? ar.team : []).filter((id): id is string => mine(id) || (typeof id === 'string' && id in LENT_BY)))].slice(0, 3), beat: counts(ar.beat, (id) => id in RIVAL), ribbons: Math.floor(num(ar.ribbons, 0, 1e7, 0)),
    collars: Object.fromEntries(Object.entries(obj(ar.collars)).filter(([id]) => id in COLLAR).map(([id, p]) => [id, mine(p) ? p : ''])), yard: [...new Set((Array.isArray(ar.yard) ? ar.yard : []).filter(mine))].slice(0, 3),
    day: typeof ar.day === 'string' ? ar.day.slice(0, 12) : '', paid: Math.floor(num(ar.paid, 0, 100, 0)), run: Math.floor(num(ar.run, 0, 1e5, 0)), best: Math.floor(num(ar.best, 0, 400, 0)), won: Math.floor(num(ar.won, 0, 1e9, 0)), lost: Math.floor(num(ar.lost, 0, 1e9, 0)),
    over: (Array.isArray(ar.over) ? ar.over : []).filter((x): x is string => typeof x === 'string').map((x) => x.slice(0, 16)).slice(0, 100),
  }
  const va = obj(r.vault), code = typeof va.code === 'string' ? readCode(va.code) : null
  if (code) s.vault = { code, ver: Math.floor(num(va.ver, 0, 1e9, 0)), at: num(va.at, 0, 1e14, 0), by: String(va.by ?? '').slice(0, 20) }
  else delete s.vault
  // heroes from before there was a guide know the way, and have every page
  const gd = obj(r.guide)
  s.guide = r.guide === undefined ? { at: -1, all: 1, open: {}, fresh: [] } : { at: Math.floor(num(gd.at, -1, 99, -1)), ...(gd.all === 1 && { all: 1 as const }), open: Object.fromEntries(Object.keys(obj(gd.open)).filter((k) => k.length < 24).map((k) => [k, 1])) as Record<string, 1>, fresh: (Array.isArray(gd.fresh) ? gd.fresh : []).filter((x): x is string => typeof x === 'string').slice(0, 60) }
  s.rules = Object.fromEntries(Object.keys(RULE).filter((k) => obj(r.rules)[k] === 1).map((k) => [k, 1])) as Save['rules']
  const fe = obj(r.fell)
  if (typeof fe.by === 'string') s.fell = { by: fe.by.slice(0, 40), at: num(fe.at, 0, 1e14, 0), total: Math.floor(num(fe.total, 0, 1e5, 0)), xp: Math.floor(num(fe.xp, 0, 1e13, 0)), ...(fe.all === 1 && { all: 1 as const }) }
  else delete s.fell
  s.petOut = (Array.isArray(r.petOut) ? (r.petOut as string[]) : []).filter((id) => id in s.pets)
  s.prayers = (Array.isArray(r.prayers) ? (r.prayers as string[]) : []).filter((id) => id in PRAYER).slice(0, 3)
  if (!SPELL[s.spell]?.hit) s.spell = base.spell
  if (s.curse && !SPELL[s.curse]) delete s.curse
  if (s.ward && !SPELL[s.ward]) delete s.ward
  s.log = { ...base.log, ...counts(r.log, item) }
  s.kills = counts(r.kills, (id) => id in MONSTER)
  s.best = counts(r.best, (id) => id in MONSTER)
  s.stats = counts(r.stats, () => true)
  s.achieved = counts(r.achieved, (id) => id in ACHIEVEMENT)
  s.survey = counts(r.survey, (id) => id in REGION)
  s.questsDone = counts(r.questsDone, (id) => id in QUEST)
  for (const [id, q] of Object.entries(obj(r.quests))) if (!QUEST[id] || id in s.questsDone || !q || (q as { step: number }).step >= QUEST[id].steps.length) delete s.quests[id]
  for (const [id, p] of Object.entries(s.plots)) if (!PLOTS.some((x) => x.id === id) || (p.crop && !CROP[p.crop])) delete s.plots[id]
  s.expeditions = s.expeditions.filter((e) => EXPEDITION[e.id])
  s.trophies = s.trophies.filter((id) => item(id) && s.log[id])
  if (s.contract && !MONSTER[s.contract.monster]) s.contract = null
  const sky = obj(r.sky)
  s.sky = { t: num(sky.t, 0, 1e9, 0), found: Math.floor(num(sky.found, 0, 1e6, 0)), lit: Math.floor(num(sky.lit, 0, 1e6, 0)), fell: num(sky.fell, -1, 1e14, -1) }
  s.dry = counts(r.dry, item, 1e6)
  s.junk = counts(r.junk, item) as Save['junk']
  s.letters = counts(r.letters, (id) => id in LETTER)
  const po = obj(r.post), got = Object.fromEntries(Object.entries(obj(po.got)).filter(([id]) => id in POST).map(([id, t]) => [id, num(t, 0, 1e14, 0)]))
  s.post = { next: num(po.next, 0, 1e14, 0), got, read: Object.fromEntries(Object.keys(obj(po.read)).filter((id) => id in got).map((id) => [id, 1])) }
  s.page = typeof r.page === 'string' ? r.page.slice(0, 600) : ''
  const tb = obj(r.table), hb = obj(r.harbour), fr = obj(r.fair), gu = obj(r.guilds)
  const ranks = counts(tb.ranks, (id) => !!ITEMS[id]?.sigil, RANK_COST.length)
  s.table = { ranks, sockets: Object.fromEntries(Object.entries(obj(tb.sockets)).filter(([k, id]) => SOCKET[k] && ranks[id as string] && ITEMS[id as string].sigil!.socket === SOCKET[k].kind)) as Record<string, string> }
  const gl = obj(r.glims), sets = obj(gl.set)
  s.glims = { set: {}, met: [...new Set(list(gl.met))].filter((x): x is string => PATTERNS.some((p) => p.id === x)) }
  for (const piece in sets) {
    const kinds = new Set<string>(), l = list(sets[piece]).slice(0, holesOf(ITEMS[piece])).map((id) => { const k = ITEMS[id as string]?.glim?.kind; if (!k || kinds.has(k)) return null; kinds.add(k); return id as string })
    if (l.some(Boolean)) s.glims.set[piece] = l
  }
  const out = obj(hb.out), log = Array.isArray(hb.log) ? (hb.log as Save['harbour']['log']) : []
  s.harbour = {
    name: typeof hb.name === 'string' && hb.name.trim() ? hb.name.slice(0, 24) : base.harbour.name, ship: counts(hb.ship, (id) => id in PART, 5), been: counts(hb.been, (id) => id in VOYAGE), curios: counts(hb.curios, (id) => id in VOYAGE) as Record<string, 1>,
    out: typeof out.id === 'string' && VOYAGE[out.id] ? { id: out.id, at: num(out.at, 0, 1e14, s.clock), ms: num(out.ms, 0, 40 * 3_600_000, 0) } : null, log: log.filter((x) => VOYAGE[x?.id] && VOYAGE[x.id].log[x.line]).slice(0, 60),
  }
  s.fair = { goes: counts(fr.goes, (id) => id in GAME), best: counts(fr.best, (id) => id in GAME, 1e6), medals: counts(fr.medals, (id) => id in GAME, 3) }
  s.guilds = { rep: counts(gu.rep, (id) => id in GUILD), done: counts(gu.done, (id) => id in GUILD), jobs: Object.fromEntries(Object.entries(obj(gu.jobs)).filter(([id, l]) => id in GUILD && Array.isArray(l)).map(([id, l]) => [id, (l as Save['guilds']['jobs'][string]).filter((j) => j && typeof j.stat === 'string' && j.goal > 0)])) }
  const rd = obj(r.road), al = obj(r.almanac), hu = obj(r.hunt)
  const works = Object.fromEntries(Object.entries(counts(rd.works, (id) => id in KINGDOM)).map(([id, n]) => [id, Math.min(n, KINGDOM[id].works.length)]))
  s.road = {
    works, sent: Math.floor(num(rd.sent, 0, 1e6, 0)),
    given: Object.fromEntries(Object.entries(obj(rd.given)).filter(([id]) => id in KINGDOM && KINGDOM[id].works[works[id] ?? 0]).map(([id, pot]) => { const want = Object.fromEntries(KINGDOM[id].works[works[id] ?? 0].cost); return [id, Object.fromEntries(Object.entries(counts(pot, (i) => i in want)).map(([i, n]) => [i, Math.min(n, want[i])]))] })),
  }
  const lines = Array.isArray(al.tasks) ? (al.tasks as Save['almanac']['tasks']) : [], fest = ALMANAC[Number(String(al.key ?? '').split('-')[1]) - 1]
  s.almanac = {
    key: fest && lines.length === fest.tasks.length ? String(al.key) : '', tasks: fest && lines.length === fest.tasks.length ? lines.map((x) => ({ from: num(x?.from, 0, 1e15, 0), ...(x?.claimed && { claimed: 1 as const }) })) : [],
    stamps: Object.fromEntries(Object.entries(obj(al.stamps)).filter(([id, l]) => id in FESTIVAL && Array.isArray(l)).map(([id, l]) => [id, [...new Set((l as number[]).filter((y) => y >= 2024 && y < 2200))]])),
  }
  s.hunt = { best: Math.floor(num(hu.best, 0, 1e5, 0)), week: typeof hu.week === 'string' ? hu.week : '', top: Math.floor(num(hu.top, 0, 1e5, 0)), paid: Math.floor(num(hu.paid, 0, 1e5, 0)), from: Math.max(1, Math.floor(num(hu.from, 1, 1e5, 1))) }
  const tr = obj(r.trials), floor = (x: unknown) => Math.floor(num(x, 0, 100, 0)), best = floor(tr.best)
  s.trials = { best, week: typeof tr.week === 'string' ? tr.week : '', top: Math.min(best, floor(tr.top)), done: Array.isArray(tr.done) ? [...new Set((tr.done as unknown[]).map(floor))].filter((x) => x > 0 && x <= best) : [], from: Math.max(1, floor(tr.from)), prized: typeof tr.prized === 'string' ? tr.prized : '' }
  if (s.plan && (!ITEMS[s.plan.item] || !(s.plan.n > 0))) s.plan = null
  const real = (t: Save['task']) => !!t && (t.kind === 'skill' ? t.id in ACTIVITY : t.kind === 'dungeon' ? t.id in DUNGEON : t.id in MONSTER)
  s.queue = s.queue.filter(real)
  if (!real(s.task) || (s.task!.kind !== 'skill') !== !!s.fight || (s.fight?.foe && !MONSTER[s.fight.foe.id])) { s.task = null; s.fight = null }
  s.regions.hearthmere = 1
  return s
}

/** for moving a save between devices by hand */
export function exportSave(s: Save): string {
  const bytes = new TextEncoder().encode(pack(s))
  let bin = ''
  for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192))
  return `STARMEND1.${btoa(bin)}`
}
export function importSave(text: string): { save?: Save; error?: string } {
  const t = text.replace(/\s+/g, '')
  // the last two are from the names the game had before
  const mark = ['STARMEND1.', 'MYTHARA1.', 'ETERNIA1.'].find((m) => t.startsWith(m))
  if (!mark) return { error: 'That does not look like a Starmend save.' }
  try {
    const s = unpack(new TextDecoder().decode(Uint8Array.from(atob(t.slice(mark.length)), (c) => c.charCodeAt(0))))
    return s ? { save: s } : { error: 'The save is damaged or incomplete. Copy all of it and try again.' }
  } catch { return { error: 'The save is damaged or incomplete. Copy all of it and try again.' } }
}

export const BACKUPS = 3
const BACKUP_EVERY = 10 * 60_000
export class Saver {
  private lastBackup = 0
  failed = false
  constructor(public store: SaveStore, private copies = BACKUPS) {}
  /** the live save, or the newest backup that still opens */
  load(): { save: Save | null; recovered: boolean } {
    const main = this.store.read('save')
    if (main) { const s = unpack(main); if (s) return { save: s, recovered: false } }
    const list = this.backups()
    if (list.length) return { save: list[0].save, recovered: true }
    return { save: null, recovered: !!main }
  }
  save(s: Save, now = Date.now()) {
    s.last = now
    const text = pack(s)
    this.failed = !this.store.write('save', text)
    if (now - this.lastBackup > BACKUP_EVERY) {
      this.lastBackup = now
      const at = Number(this.store.read('backup.at') ?? 0) % this.copies
      this.store.write(`backup.${at}`, text)
      this.store.write('backup.at', String((at + 1) % this.copies))
    }
  }
  /** sets a save aside where the rolling backups will not replace it */
  keep(s: Save) { this.store.write(`backup.${this.copies}`, pack(s)) }
  backups(): { slot: number; save: Save }[] {
    const out: { slot: number; save: Save }[] = []
    for (let i = 0; i <= this.copies; i++) { const t = this.store.read(`backup.${i}`); const s = t && unpack(t); if (s) out.push({ slot: i, save: s }) }
    return out.sort((a, b) => b.save.last - a.save.last)
  }
  wipe() { for (const k of ['save', 'backup.at', ...Array.from({ length: this.copies + 1 }, (_, i) => `backup.${i}`)]) this.store.remove(k) }
}
