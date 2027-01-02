/** Characters at different points of the game, for screenshots, the trailer and the interface tests: npx tsx tools/saves.ts <folder> */
import { GAMES } from '../src/data/fair'
import { GUILDS, REP } from '../src/data/guilds'
import { PARTS, VOYAGES } from '../src/data/harbour'
import { ALMANAC, KINGDOMS } from '../src/data/road'
import { SOCKETS } from '../src/data/table'
import { glimId, GLIMS } from '../src/data/glims'
import { fillAll, setGlim } from '../src/engine/glims'
import { canSail } from '../src/engine/places'
import { kingdomsWhole } from '../src/engine/road'
import { LETTERS } from '../src/data/letters'
import { SKY_STARS } from '../src/data/sky'
import { mkdirSync, writeFileSync } from 'node:fs'
import { ACTIVITIES } from '../src/data/activities'
import { ITEMS } from '../src/data/items'
import { MONSTERS } from '../src/data/monsters'
import { QUESTS } from '../src/data/quests'
import { SKILL_IDS } from '../src/data/skills'
import { REGIONS } from '../src/data/world'
import { Game } from '../src/engine/game'
import { pack } from '../src/engine/save'
import { newSave, type Save } from '../src/engine/state'
import type { SkillId, Style } from '../src/engine/types'
import { masteryFor, xpFor } from '../src/engine/xp'

const NOW = Date.now()
/** a character of roughly this level in everything, with what they would own by then */
export function hero(name: string, level: number, seed: number, style: Style = 'melee', now = NOW): Save {
  const s = newSave(name, now, seed)
  const g = new Game(s)
  let r = seed
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647
  s.created = now - level * 26 * 3_600_000
  s.clock = level * 9 * 3_600_000
  for (const k of SKILL_IDS) { const l = Math.max(1, Math.min(99, Math.round(level * (0.72 + rnd() * 0.5)))); s.xp[k as SkillId] = Math.floor(xpFor(l) + (xpFor(l + 1) - xpFor(l)) * rnd()) }
  s.xp.hitpoints = Math.max(s.xp.hitpoints, xpFor(Math.max(10, level)))
  g.dirty(); g.checkUnlocks()
  // the main story in order, as anybody would have played it, then most of the rest
  for (const q of QUESTS) if (q.line === 'main' && g.meets(q.req) && level > 10) { s.questsDone[q.id] = s.clock * rnd(); g.dirty() }
  for (const q of QUESTS) if (g.meets(q.req) && q.minutes && rnd() < 0.7 && q.line !== 'hidden') { s.questsDone[q.id] = s.clock * rnd() }
  g.dirty(); g.checkUnlocks()
  s.upgrades.bank = level > 40 ? 24 : 6
  g.dirty()
  // dressed for the level before the bank fills with everything else
  const wear = Object.keys(ITEMS).filter((i) => { const e = ITEMS[i].equip; return e && e.slot !== 'cape' && !['mythic', 'divine'].includes(ITEMS[i].rarity) && Object.keys(e.req).length && (e.slot === 'weapon' ? e.style === style : !e.for || e.for === style) && g.canEquip(i).ok })
  for (const slot of ['weapon', 'shield', 'head', 'body', 'legs', 'gloves', 'boots', 'ammo', 'amulet', 'ring'])
    for (const id of wear.filter((i) => ITEMS[i].equip!.slot === slot).sort((a, b) => (ITEMS[b].tier ?? 0) - (ITEMS[a].tier ?? 0)).slice(0, 2)) g.give(id, slot === 'ammo' ? 40_000 : 1)
  g.equipBest(style)
  s.gold = Math.floor(level ** 3 * 9 + 400)
  for (const u of ['autoeat', 'autoeat', 'queue', 'foodbag']) if (level > 15) s.upgrades[u] = (s.upgrades[u] ?? 0) + 1
  for (const a of ACTIVITIES) if (g.level(a.skill) >= a.level && g.meets(a.req)) {
    s.mastery[a.id] = Math.floor(masteryFor(Math.max(1, Math.min(99, Math.round((level - a.level * 0.5) * (0.3 + rnd() * 0.8))))))
    s.pool[a.skill] = Math.floor(g.poolMax(a.skill) * (0.1 + (level / 100) * rnd()))
    for (const [id, n] of a.outputs ?? []) if (rnd() < 0.8) g.give(id, Math.ceil(n * (4 + rnd() * rnd() * 600)))
    for (const d of a.drops ?? []) if (rnd() < 0.3 && (ITEMS[d.item].rarity !== 'legendary' || rnd() < 0.2)) g.give(d.item, d.max)
  }
  for (const m of MONSTERS) if (m.level <= g.combatLevel() + 3 && s.regions[m.region] && g.meets(m.req)) { const n = Math.ceil(rnd() * rnd() * (m.boss ? 30 : 400)); s.kills[m.id] = n; if (m.boss) s.best[m.id] = 60_000 + rnd() * 90_000; for (const d of m.drops) if (rnd() < 1 - (1 - 1 / d.odds) ** n) g.give(d.item, d.max * Math.ceil(rnd() * 12)) }
  for (const r2 of REGIONS) if (s.regions[r2.id]) s.survey[r2.id] = Math.floor(rnd() * 400)
  for (const id of Object.keys(ITEMS)) if (ITEMS[id].tool && ITEMS[id].tool!.level <= g.level(ITEMS[id].tool!.skill)) g.give(id, 1)
  g.dirty(); g.checkUnlocks()
  g.equipBest(style)
  const best = s.order.filter((i) => ITEMS[i].heal).sort((a, b) => ITEMS[b].heal! - ITEMS[a].heal!)
  if (best[0]) g.setFood(0, best[0]); if (best[1] && s.food.length > 1) g.setFood(1, best[1])
  for (const p of ['twig', 'nipper', 'pebble', 'biscuit']) if (rnd() < 0.75) s.pets[p] = Math.floor(rnd() * 90_000)
  s.petOut = Object.keys(s.pets).slice(0, 1)
  // the harbour, the guilds, the fair, the table, the kingdoms, the almanac and the hunt, as far as they would have got
  for (const x of PARTS) s.harbour.ship[x.id] = x.tiers.filter((t) => t.level <= g.level('sailing') - 4).length
  for (const v of VOYAGES) if (canSail(g, v.id).ok) { const n = 1 + Math.floor(rnd() * 5); s.harbour.been[v.id] = n; if (rnd() < 0.3 + n * 0.12) s.harbour.curios[v.id] = 1; for (let i = 0; i < Math.min(n, 2); i++) s.harbour.log.push({ id: v.id, at: s.clock - (s.harbour.log.length * 7 + 2) * 3_600_000 * rnd(), line: i }) }
  s.harbour.log.sort((a, b) => b.at - a.at)
  s.stats.voyages = Object.values(s.harbour.been).reduce((a, b) => a + b, 0)
  GUILDS.forEach((x, i) => { s.guilds.rep[x.id] = Math.floor(REP[Math.min(9, Math.floor(level / 12) + (i % 2))] + rnd() * 60) })
  GAMES.forEach((x, i) => { if (level > 20 || i < 3) { const m = Math.min(3, Math.floor(level / 34 + rnd() * 1.3)); s.fair.medals[x.id] = m; s.fair.best[x.id] = m ? x.medals[m - 1] + Math.floor(rnd() * 6) : Math.floor(x.medals[0] * 0.7) } })
  g.give('fair_ticket', 12 + level); g.give('guild_seal', 8 + level)
  for (const d of Object.values(ITEMS)) if (d.sigil && rnd() < level / 90) { s.table.ranks[d.id] = 1 + Math.floor(rnd() * (level / 26)); g.give(d.id, 2 + Math.floor(rnd() * 9)) }
  for (const k of GLIMS) for (const r of [1, 2, 3, 4, 5]) if (rnd() < level / 60 - r * 0.25) g.give(glimId(k.id, r), 1 + Math.floor(rnd() * 7))
  for (const k of SOCKETS) if (g.level('enchanting') >= k.level) { const id = Object.keys(s.table.ranks).find((x) => ITEMS[x].sigil!.socket === k.kind && !Object.values(s.table.sockets).includes(x)); if (id) s.table.sockets[k.id] = id }
  KINGDOMS.forEach((k) => { const over = (g.total() - k.total) / 1000; if (over > 0) s.road.works[k.id] = Math.min(k.works.length, Math.ceil(over * 5)) })
  if (kingdomsWhole(g)) s.road.sent = Math.round(now / 86_400_000) - 2
  s.stats.works = Object.values(s.road.works).reduce((a, b) => a + b, 0)
  for (const f of ALMANAC.slice(6 - Math.floor(level / 16), 6)) s.almanac.stamps[f.id] = [2026]
  s.hunt.best = Math.max(0, Math.floor((g.combatLevel() - 12) / 2.6)); s.hunt.from = s.hunt.best + 1; s.stats.trophies = s.hunt.best * 3; s.stats.huntbest = s.hunt.best
  g.dirty()
  s.hp = g.maxHp(); s.faith = g.maxFaith()
  s.season.xp = Math.floor(level * 210); s.season.tokens = 40
  g.check(); g.sortBank('type')
  fillAll(g); setGlim(g, s.equip.weapon!, 0, g.has('glim_hearth_2') ? 'glim_hearth_2' : 'glim_hearth_1')
  s.last = now
  return s
}
if (process.argv[1]?.endsWith('saves.ts')) {
  const out = process.argv[2] ?? 'saves'
  mkdirSync(out, { recursive: true })
  /** part of the sky mended and a few letters found, to suit how far along they are */
  const starry = (s: Save, lit: number, found: number, letters: number) => { s.sky = { t: 21 * 60_000, found, lit, fell: -1 }; s.stats.stars = lit + found; LETTERS.slice(0, letters).forEach((l, i) => { s.letters[l.id] = s.clock; if (i < letters - 1) s.seen[l.id] = 1 }); return s }
  const put = (n: string, s: Save) => writeFileSync(`${out}/${n}.txt`, pack(s))
  put('early', starry(hero('Wren', 14, 77), 3, 1, 1))
  put('mid', starry(hero('Wren', 48, 1234), 40, 5, 4))
  put('late', starry(hero('Wren', 82, 991, 'ranged'), 84, 9, 7))
  // past 99 in everything, with a few skills at the summit
  const p = hero('Wren', 99, 2027), pg = new Game(p)
  for (const k of SKILL_IDS) p.xp[k as SkillId] = Math.max(p.xp[k as SkillId], xpFor(99))
  pg.dirty(); pg.checkUnlocks()
  const far: [SkillId, number][] = [['attack', 200], ['woodcutting', 200], ['mining', 200], ['thieving', 200], ['ranged', 200], ['fishing', 163], ['strength', 171], ['smithing', 138], ['cooking', 121], ['hitpoints', 156]]
  for (const [k, l] of far) pg.addXp(k, Math.max(0, xpFor(l) - p.xp[k] + (l < 200 ? 300_000 : 0)))
  for (const k of ['attack', 'mining', 'woodcutting', 'ranged', 'thieving'] as const) pg.give(`cape_${k}`, 1)
  pg.equip('cape_attack'); pg.equip('firstlight'); p.hp = pg.maxHp(); pg.check(); p.last = NOW
  put('peak', starry(p, SKY_STARS - 5, 6, 8))
  // left mining and then a queue of fights, eight hours ago
  const a = hero('Wren', 33, 4242, 'melee', NOW - 8 * 3_600_000), g = new Game(a)
  a.upgrades.queue = 2; g.dirty()
  g.start({ kind: 'skill', id: ACTIVITIES.find((x) => x.skill === 'mining' && x.level <= g.level('mining') && x.level > 10)!.id, goal: 1500 })
  g.enqueue({ kind: 'fight', id: 'meadow_rat', goal: 0 })
  put('away', a)
  // a full bank with nothing raw left in it, so that a plan has to start from the ground
  const raw = starry(hero('Wren', 82, 991, 'ranged'), 84, 9, 7)
  for (const id of Object.keys(raw.bank)) if (/_ore$|_bar$|^coal$|_logs$|_plank$|essence|leather$|pelt|string|flax|thread/.test(id)) delete raw.bank[id]
  put('plan', raw)
  console.log('saves written')
}
