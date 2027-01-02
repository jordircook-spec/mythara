/** Joins the databases together: works out where every item comes from and what it is for, and checks that nothing points at something missing. */
import { glimId, GLIMS, PATTERNS } from './glims'
import { choiceTrouble } from '../engine/choices'
import { CHOICES } from './choices'
import { COIN, COMPANIONS, KINDS as TURN_KINDS, PIECES, RAIDS } from './raids'
import { ACTIVITIES, ACTIVITY, CROPS, PLOTS } from './activities'
import { CAPES } from './capes'
import { LEGEND } from './legends'
import { COLLARS, CUPS, FIGHTING, fightingOf, LENT, NATURES } from './arena'
import { BADGES, EVENTS, GIANTS, HALL } from './clans'
import { GALLERIES, HOUSE_RULES, KEEPERS, LOST } from './trials'
import { CALLINGS } from './calls'
import { SPECS } from './specs'
import { ITEMS } from './items'
import { PARTS, VOYAGES } from './harbour'
import { ALMANAC, HUNT_LIFE, KINGDOMS, PAGES } from './road'
import { GUILDS } from './guilds'
import { GAMES } from './fair'
import { OPENABLES } from './loot'
import { PRAYERS, SPELLS } from './magic'
import { RULES, STARLESS } from './rules'
import { HOMES, SONGS, VISITORS } from './visitors'
import { heroArt, OUTFITS, skinOf } from './outfits'
import { ACHIEVEMENTS, FRAMES, PETS, PET, ROOMS, TALENTS, TALENT, TRACK } from './meta'
import { MONSTER, MONSTERS } from './monsters'
import { QUEST, QUESTS } from './quests'
import { SKILL, SKILL_IDS } from './skills'
import { DUNGEON, DUNGEONS, EXPEDITIONS, NPC, REGION, REGIONS, SHOPS } from './world'
import type { Mods, Requirement, SkillId } from '../engine/types'

export interface Source { text: string; icon: string; go?: [page: string, id?: string]; odds?: number; rare?: boolean }
export const SOURCES: Record<string, Source[]> = {}
export const USES: Record<string, Source[]> = {}
const add = (m: Record<string, Source[]>, id: string, s: Source) => { const l = (m[id] ??= []); if (!l.some((x) => x.text === s.text)) l.push(s) }

for (const a of ACTIVITIES) {
  const go: [string, string] = ['skill', a.skill]
  for (const [i] of a.outputs ?? []) add(SOURCES, i, { text: `${SKILL[a.skill].name}: ${a.name}`, icon: a.icon, go })
  for (const d of a.drops ?? []) add(SOURCES, d.item, { text: `${SKILL[a.skill].name}: ${a.name}`, icon: a.icon, go, odds: d.odds, rare: d.rare })
  for (const [i] of a.inputs ?? []) add(USES, i, { text: `${SKILL[a.skill].name}: ${a.name}`, icon: a.icon, go })
}
for (const c of CROPS) {
  add(SOURCES, c.yield[0], { text: `Farming: ${c.name}`, icon: c.icon, go: ['skill', 'farming'] })
  for (const d of c.extra ?? []) add(SOURCES, d.item, { text: `Farming: ${c.name}`, icon: c.icon, go: ['skill', 'farming'], odds: d.odds, rare: d.rare })
  add(USES, c.seed, { text: `Plant: ${c.name}`, icon: c.icon, go: ['skill', 'farming'] })
}
for (const m of MONSTERS) for (const d of m.drops) add(SOURCES, d.item, { text: `${m.boss ? 'Boss' : 'Monster'}: ${m.name}`, icon: m.art, go: ['monster', m.id], odds: d.odds, rare: d.rare })
for (const d of DUNGEONS) {
  for (const x of d.chest) add(SOURCES, x.item, { text: `Dungeon chest: ${d.name}`, icon: `dungeons/${d.id}`, go: ['dungeons'], odds: x.odds, rare: x.rare })
  for (const [i] of d.first?.items ?? []) add(SOURCES, i, { text: `First clear: ${d.name}`, icon: `dungeons/${d.id}`, go: ['dungeons'] })
  if (d.key) add(USES, d.key, { text: `Opens ${d.name}`, icon: `dungeons/${d.id}`, go: ['dungeons'] })
}
for (const e of EXPEDITIONS) {
  for (const x of e.drops) add(SOURCES, x.item, { text: `Expedition: ${e.name}`, icon: `regions/${e.region}`, go: ['dungeons', 'expeditions'], odds: x.odds, rare: x.rare })
  for (const [i] of e.cost) add(USES, i, { text: `Expedition: ${e.name}`, icon: `regions/${e.region}`, go: ['dungeons', 'expeditions'] })
}
for (const s of SHOPS) {
  for (const x of s.stock) { add(SOURCES, x.item, { text: `Sold at ${s.name}`, icon: 'items/gold', go: ['shops', s.id] }); if (x.currency && x.currency !== 'gold') add(USES, x.currency, { text: `Spend at ${s.name}`, icon: ITEMS[x.currency]?.icon, go: ['shops', s.id] }) }
  for (const x of s.rotating?.pool ?? []) add(SOURCES, x.item, { text: `Sometimes at ${s.name}`, icon: 'items/gold', go: ['shops', s.id] })
}
for (const [id, o] of Object.entries(OPENABLES)) { const total = o.table.reduce((t, p) => t + p.w, 0); for (const p of o.table) add(SOURCES, p.item, { text: `Inside a ${ITEMS[id]?.name ?? id}`, icon: ITEMS[id]?.icon, go: ['item', id], odds: total / p.w / o.rolls, rare: p.rare }) }
for (const q of QUESTS) for (const [i] of q.reward.items ?? []) add(SOURCES, i, { text: `Quest: ${q.name}`, icon: `people/${q.giver}`, go: ['quests', q.id] })
for (const q of QUESTS) {
  for (const e of q.ends ?? []) for (const [i] of e.items ?? []) add(SOURCES, i, { text: `One way ${q.name} can end`, icon: `people/${q.giver}`, go: ['quests', q.id] })
  for (const o of q.steps) if (o.do === 'choice') for (const c of o.options) for (const [i] of c.gives ?? []) add(SOURCES, i, { text: `Quest: ${q.name}`, icon: `people/${q.giver}`, go: ['quests', q.id] })
}
for (const r of REGIONS) for (const x of r.secrets) for (const [i] of x.reward?.items ?? []) add(SOURCES, i, { text: `Hidden in ${r.name}`, icon: `regions/${r.id}`, go: ['region', r.id] })
for (const t of TRACK) for (const [i] of t.items ?? []) add(SOURCES, i, { text: `Season tier ${t.tier}`, icon: 'items/season_token', go: ['season'] })
for (const k in LEGEND) add(SOURCES, LEGEND[k as SkillId], { text: `Reach level 200 in ${SKILL[k as SkillId].name}`, icon: `skills/${k}`, go: ['skill', k] })
for (const id of CAPES) { const k = id.slice(5); add(SOURCES, id, { text: k === 'eternity' ? 'Reach level 99 in every skill' : `Reach level 99 in ${SKILL[k as SkillId].name}`, icon: k === 'eternity' ? ITEMS[id].icon : `skills/${k}`, go: k === 'eternity' ? ['skills'] : ['skill', k] }) }
for (const s of SPELLS) for (const [i] of s.runes) add(USES, i, { text: `Cast ${s.name}`, icon: s.icon, go: ['combat', 'spells'] })
for (const r of ROOMS) for (const t of r.tiers) for (const [i] of t.cost) add(USES, i, { text: `Build: ${r.name}`, icon: r.icon, go: ['character', 'house'] })
for (const k of ['travellers_cloak']) add(SOURCES, k, { text: 'You woke up wearing it', icon: ITEMS[k].icon })
add(SOURCES, 'meridian_shard', { text: 'It was in your hand when you woke', icon: ITEMS.meridian_shard.icon })
add(SOURCES, 'season_token', { text: 'The Season of Embers track', icon: 'items/season_token', go: ['season'] })
for (const r of RAIDS) { for (const id of r.loot) add(SOURCES, id, { text: `Raid: ${r.boss}`, icon: r.art, go: ['raids'] }) }
add(SOURCES, COIN, { text: 'Winning raids', icon: 'raids/horn', go: ['raids'] })
for (const p of PIECES) add(USES, COIN, { text: `The cart: ${p.name}`, icon: `items/${p.id}`, go: ['raids', 'cart'] })
add(SOURCES, 'fair_ticket', { text: 'Playing the games at the fair', icon: 'items/fair_ticket', go: ['fair'] })
add(SOURCES, 'guild_seal', { text: 'Finishing guild requests', icon: 'items/guild_seal', go: ['guilds'] })
for (const k of KINGDOMS) {
  for (const w of k.works) for (const [i] of w.cost) add(USES, i, { text: `${k.name}: ${w.name}`, icon: `kingdoms/${k.id}`, go: ['kingdoms', k.id] })
  for (const [i] of k.sends.items) add(SOURCES, i, { text: `Sent every day by ${k.name}`, icon: `kingdoms/${k.id}`, go: ['kingdoms', k.id] })
}
for (const v of VOYAGES) {
  for (const x of v.drops) add(SOURCES, x.item, { text: `Voyage: ${v.name}`, icon: `voyages/${v.id}`, go: ['harbour'], odds: x.odds, rare: x.rare })
  for (const [i] of v.cost) add(USES, i, { text: `Voyage: ${v.name}`, icon: `voyages/${v.id}`, go: ['harbour'] })
}
for (const p of PARTS) for (const t of p.tiers) for (const [i] of t.cost) add(USES, i, { text: `Ship: ${t.name}`, icon: p.icon, go: ['harbour'] })
for (const i of Object.values(ITEMS)) if (i.glim) { add(USES, i.id, { text: 'Set into something you wear', icon: 'nav/glims', go: ['glims'] }); if (i.glim.rank > 1) add(SOURCES, i.id, { text: `Melding three ${ITEMS[glimId(i.glim.kind, i.glim.rank - 1)].name}s`, icon: i.icon, go: ['glims'] }) }
for (const i of Object.values(ITEMS)) if (i.sigil) add(USES, i.id, { text: 'Press into the Enchanter’s Table', icon: i.icon, go: ['table'] })
for (const [i, x] of GALLERIES.entries()) add(SOURCES, x.prize, { text: `The Eternal Trials, floor ${(i + 1) * 10}: ${MONSTER[x.keeper].name}`, icon: MONSTER[x.keeper].art, go: ['trials'] })
add(SOURCES, 'brass_peg', { text: 'Climbing the Eternal Trials', icon: 'nav/trials', go: ['trials'] })
add(USES, 'brass_peg', { text: 'Lost Property, in the Eternal Trials', icon: 'nav/trials', go: ['trials', 'lost'] })
add(SOURCES, 'slayer_mark', { text: 'Finishing slayer contracts', icon: 'skills/slayer', go: ['skill', 'slayer'] })
for (const s of ['compost', 'rich_compost']) add(USES, s, { text: 'Spread on a plot', icon: ITEMS[s].icon, go: ['skill', 'farming'] })

export const MOD_KEYS = new Set(`xp.all xp.combat xp.gathering xp.artisan speed.all speed.gathering speed.artisan double.all save.all mastery.all acc.melee acc.ranged acc.magic acc.all acc.slayer dmg.melee dmg.ranged dmg.magic dmg.all dmg.slayer dmg.boss rage fury.time fury.dmg unseen finish def.all dr hp.pct crit lifesteal regen atkspeed evade thorns gold.all gold.monster gold.thieving gold.minstrelsy star.find voyage.speed drink.time scroll.time spirit.time spirit.power sigil.power fair.tickets guild.rep rare food.heal farm.yield slayer.marks prayer.cost faith.max rune.save ammo.save potion.time house.discount expedition.speed hearth nest gems seeds maps immune.poison immune.chill ward.ember bank.slots offline.hours queue.slots food.slots loadouts autoeat pet.xp pet.chance pet.slots trophy.slots second.wind`.split(' '))
for (const k of SKILL_IDS) for (const p of ['xp', 'speed', 'double', 'save', 'success', 'mastery']) MOD_KEYS.add(`${p}.${k}`)

/** every broken reference in the databases, in words; an empty list means the data is sound */
export function validate(): string[] {
  const bad: string[] = choiceTrouble()
  for (const c of CHOICES) for (const p of c.picks) for (const m in p.mods) if (!MOD_KEYS.has(m)) bad.push(`${p.flag}: no bonus called ${m}`)
  for (const v of VISITORS) { if (v.hello.length < 1 || !v.well || !v.badly || !v.away || !v.wrote) bad.push(`visitor ${v.id}: something left unsaid`); for (const m in v.gift.mods) if (!MOD_KEYS.has(m)) bad.push(`visitor ${v.id}: no bonus called ${m}`) }
  for (const s of SONGS) for (const m in s.mods) if (!MOD_KEYS.has(m)) bad.push(`song ${s.id}: no bonus called ${m}`)
  for (const h in HOMES) if (!REGION[h]) bad.push(`Posy cannot live in ${h}`)
  for (const p of PETS) if (!fightingOf(p.id)) bad.push(`pet ${p.id}: cannot fight`)
  for (const id in FIGHTING) if (!PET[id]) bad.push(`the ring knows a pet called ${id}, and nobody else does`)
  for (const c of CUPS) { for (const m in c.mods) if (!MOD_KEYS.has(m)) bad.push(`${c.id}: no bonus called ${m}`); for (const r of c.rivals) { if (r.team.length < 1 || r.team.length > 3) bad.push(`rival ${r.id}: a team of ${r.team.length}`); for (const [p, l, k] of r.team) if (!PET[p] || l < 1 || l > 50 || (k && !COLLARS.some((x) => x.id === k))) bad.push(`rival ${r.id}: ${p} ${l} ${k ?? ''}`) } }
  if (new Set(CUPS.flatMap((c) => c.rivals.map((r) => r.id))).size !== CUPS.flatMap((c) => c.rivals).length) bad.push('two rivals share a name')
  for (const r of [...RULES, STARLESS]) if (!FRAMES[r.frame]) bad.push(`rule ${r.id}: no frame`)
  for (const r of HALL) { if (!r.gold && !Object.keys(ITEMS).some((i) => r.takes(i))) bad.push(`${r.id}: nothing to build it with`); for (const m in r.mods) if (!MOD_KEYS.has(m)) bad.push(`${r.id}: no bonus called ${m}`) }
  for (const m of GIANTS) { if (!REGION[m.region]) bad.push(`${m.id}: no region ${m.region}`); for (const d of m.drops) if (!ITEMS[d.item]) bad.push(`${m.id}: drops nothing called ${d.item}`) }
  for (const x of GALLERIES) { if (!MONSTER[x.keeper] || !ITEMS[x.prize] || !HOUSE_RULES[x.rule]) bad.push(`gallery ${x.id}: something is missing`); for (const m of x.foes) if (!MONSTER[m]) bad.push(`gallery ${x.id}: no monster ${m}`) }
  for (const m of KEEPERS) { for (const d of m.drops) if (!ITEMS[d.item]) bad.push(`${m.id}: drops nothing called ${d.item}`); for (const a of m.abilities ?? []) if (!a.every && !a.below) bad.push(`${m.id}: ability ${a.id} is never used`) }
  for (const l of LOST) if (l.kind === 'frame' && !FRAMES[l.id]) bad.push(`lost property: no frame ${l.id}`)
  for (const k of GLIMS) for (const m of [...Object.keys(k.blade), ...Object.keys(k.ward)]) if (!MOD_KEYS.has(m)) bad.push(`glim ${k.id}: no bonus called ${m}`)
  for (const p of PATTERNS) { for (const m in p.mods) if (!MOD_KEYS.has(m)) bad.push(`pattern ${p.id}: no bonus called ${m}`); if (new Set(p.of).size !== 3 || p.of.some((k) => !GLIMS.some((x) => x.id === k))) bad.push(`pattern ${p.id}: made of the wrong things`) }
  if (new Set(PATTERNS.map((p) => [...p.of].sort().join())).size !== PATTERNS.length) bad.push('two patterns are the same')
  for (const e of EVENTS) if (!REGION[e.region]) bad.push(`${e.name}: no region ${e.region}`)
  const item = (id: string, at: string) => { if (!ITEMS[id]) bad.push(`${at}: no item "${id}"`) }
  const mods = (m: Mods | undefined, at: string) => { for (const k in m) { if (!MOD_KEYS.has(k)) bad.push(`${at}: unknown bonus "${k}"`); if (!Number.isFinite(m[k])) bad.push(`${at}: ${k} is not a number`) } }
  // silver at every game in the fair
  const flags = new Set<string>(['fair_after_dark'])
  for (const r of REGIONS) for (const x of r.secrets) if (x.reward?.flag) flags.add(x.reward.flag)
  for (const q of QUESTS) { if (q.reward.flag) flags.add(q.reward.flag); for (const s of q.steps) if (s.do === 'choice') for (const o of s.options) if (o.flag) flags.add(o.flag) }
  for (const i of Object.values(ITEMS)) if (i.type === 'tome') flags.add(i.id)
  const req = (r: Requirement | undefined, at: string) => {
    if (!r) return
    r.any?.forEach((x) => req(x, at))
    r.all?.forEach((x) => req(x, at))
    for (const k in r.skills) if (!SKILL[k as SkillId]) bad.push(`${at}: no skill "${k}"`)
    if (r.quest && !QUEST[r.quest]) bad.push(`${at}: no quest "${r.quest}"`)
    if (r.region && !REGION[r.region]) bad.push(`${at}: no region "${r.region}"`)
    if (r.survey && !REGION[r.survey[0]]) bad.push(`${at}: no region "${r.survey[0]}"`)
    if (r.item) item(r.item, at)
    if (r.boss && !MONSTER[r.boss]) bad.push(`${at}: no boss "${r.boss}"`)
    if (r.dungeon && !DUNGEON[r.dungeon]) bad.push(`${at}: no dungeon "${r.dungeon}"`)
    if (r.mastery && !ACTIVITY[r.mastery[0]]) bad.push(`${at}: no activity "${r.mastery[0]}"`)
    if (r.flag && !flags.has(r.flag)) bad.push(`${at}: nothing sets the flag "${r.flag}"`)
  }
  const unique = (list: { id: string }[], what: string) => { const seen = new Set<string>(); for (const x of list) { if (seen.has(x.id)) bad.push(`${what}: duplicate id "${x.id}"`); seen.add(x.id) } }
  unique(ACTIVITIES, 'activities'); unique(MONSTERS, 'monsters'); unique(QUESTS, 'quests'); unique(ACHIEVEMENTS, 'achievements'); unique(PETS, 'pets'); unique(SPELLS, 'spells'); unique(TALENTS, 'talents'); unique(ROOMS, 'rooms'); unique(REGIONS, 'regions'); unique(SHOPS, 'shops')
  for (const i of Object.values(ITEMS)) {
    mods(i.equip?.mods, i.id); mods(i.buff?.mods, i.id); mods(i.sigil?.mods, i.id)
    if (!SOURCES[i.id]?.length) bad.push(`${i.id}: no way to get it`)
    if (i.seed && !CROPS.some((c) => c.seed === i.id)) bad.push(`${i.id}: a seed that grows nothing`)
    if (i.opens && !OPENABLES[i.opens]) bad.push(`${i.id}: opens nothing`)
    if (!(i.value > 0) && !i.untradeable) bad.push(`${i.id}: no value`)
  }
  for (const a of ACTIVITIES) {
    for (const x of [...(a.inputs ?? []), ...(a.outputs ?? [])]) item(x[0], a.id)
    for (const d of a.drops ?? []) item(d.item, a.id)
    if (a.fail?.item) item(a.fail.item, a.id)
    if (a.region && !REGION[a.region]) bad.push(`${a.id}: no region "${a.region}"`)
    if (a.survey && !REGION[a.survey]) bad.push(`${a.id}: no region "${a.survey}"`)
    req(a.req, a.id)
  }
  for (const c of CROPS) { item(c.seed, c.id); item(c.yield[0], c.id); for (const d of c.extra ?? []) item(d.item, c.id); if (!PLOTS.some((p) => p.kind === c.kind)) bad.push(`${c.id}: no plot of that kind`) }
  for (const m of MONSTERS) { for (const d of m.drops) item(d.item, m.id); if (!REGION[m.region]) bad.push(`${m.id}: no region "${m.region}"`); req(m.req, m.id); for (const a of m.abilities ?? []) if (!a.every && !a.below) bad.push(`${m.id}: ability ${a.id} is never used`) }
  for (const r of REGIONS) { req(r.req, r.id); for (const s of r.shops) if (!SHOPS.some((x) => x.id === s)) bad.push(`${r.id}: no shop "${s}"`); for (const x of r.secrets) { mods(x.reward?.mods, x.id); for (const [i] of x.reward?.items ?? []) item(i, x.id) } }
  for (const s of SHOPS) { if (!NPC[s.keeper]) bad.push(`${s.id}: no keeper "${s.keeper}"`); for (const x of s.stock) { item(x.item, s.id); if (x.currency && x.currency !== 'gold') item(x.currency, s.id); req(x.req, `${s.id}/${x.item}`); if (!x.currency && ITEMS[x.item] && x.price < ITEMS[x.item].value * 0.5) bad.push(`${s.id}: ${x.item} sells back for more than it costs`) } for (const x of s.rotating?.pool ?? []) { item(x.item, s.id); if (ITEMS[x.item] && x.price < ITEMS[x.item].value * 0.5) bad.push(`${s.id}: ${x.item} sells back for more than it costs`) } }
  for (const d of DUNGEONS) { for (const w of d.waves) if (!MONSTER[w]) bad.push(`${d.id}: no monster "${w}"`); for (const x of d.chest) item(x.item, d.id); for (const [i] of d.first?.items ?? []) item(i, d.id); if (d.key) item(d.key, d.id); req(d.req, d.id) }
  for (const e of EXPEDITIONS) { for (const [i] of e.cost) item(i, e.id); for (const x of e.drops) item(x.item, e.id); req(e.req, e.id) }
  for (const [id, o] of Object.entries(OPENABLES)) for (const p of o.table) item(p.item, id)
  for (const q of QUESTS) {
    req(q.req, q.id); mods(q.reward.mods, q.id)
    if (!NPC[q.giver]) bad.push(`${q.id}: no giver "${q.giver}"`)
    if (q.reward.mods && !q.reward.modText) bad.push(`${q.id}: a bonus with no description`)
    if (q.reward.pet && !PET[q.reward.pet]) bad.push(`${q.id}: no pet "${q.reward.pet}"`)
    for (const [i] of q.reward.items ?? []) item(i, q.id)
    for (const e of q.ends ?? []) for (const [i] of e.items ?? []) item(i, q.id)
    for (const s of q.steps) {
      if ('npc' in s && s.npc && !NPC[s.npc]) bad.push(`${q.id}: no person "${s.npc}"`)
      if (s.do === 'bring') item(s.item, q.id)
      if (s.do === 'act' && s.activity && !ACTIVITY[s.activity]) bad.push(`${q.id}: no activity "${s.activity}"`)
      if (s.do === 'kill' && s.monster && !MONSTER[s.monster]) bad.push(`${q.id}: no monster "${s.monster}"`)
      if (s.do === 'kill' && s.family && !MONSTERS.some((m) => m.family === s.family)) bad.push(`${q.id}: no family "${s.family}"`)
      if (s.do === 'dungeon' && !DUNGEON[s.dungeon]) bad.push(`${q.id}: no dungeon "${s.dungeon}"`)
      if (s.do === 'survey' && !REGION[s.region]) bad.push(`${q.id}: no region "${s.region}"`)
      if (s.do === 'puzzle' && s.answer.some((x) => !s.options[x])) bad.push(`${q.id}: a puzzle answer that is not an option`)
    }
  }
  for (const s of SPELLS) { for (const [i] of s.runes) item(i, s.id); mods(s.mods, s.id); req(s.req, s.id) }
  for (const p of PRAYERS) mods(p.mods, p.id)
  for (const p of PETS) { mods(p.mods, p.id); if (p.from.monster && !MONSTER[p.from.monster]) bad.push(`${p.id}: no monster "${p.from.monster}"`); if (p.from.quest && !QUEST[p.from.quest]) bad.push(`${p.id}: no quest "${p.from.quest}"`) }
  for (const r of ROOMS) for (const t of r.tiers) { mods(t.mods, r.id); for (const [i] of t.cost) item(i, r.id) }
  for (const t of TALENTS) { mods(t.mods, t.id); if (t.needs && !TALENT[t.needs]) bad.push(`${t.id}: no talent "${t.needs}"`) }
  for (const s of Object.values(SKILL)) { mods(s.cape.mods, s.id); mods(s.mastery?.per, s.id); s.mastery?.steps.forEach((x) => mods(x.mods, s.id)); s.pool?.forEach((x) => mods(x.mods, s.id)) }
  for (const v of VOYAGES) { for (const [i] of v.cost) item(i, v.id); for (const x of v.drops) item(x.item, v.id); mods(v.curio.mods, v.id) }
  for (const p of PARTS) for (const t of p.tiers) for (const [i] of t.cost) item(i, p.id)
  unique(KINGDOMS, 'kingdoms'); unique(ALMANAC, 'almanac')
  for (const k of KINGDOMS) {
    mods(k.whole.mods, k.id); if (!NPC[k.steward]) bad.push(`${k.id}: no steward "${k.steward}"`); if (!REGION[k.region]) bad.push(`${k.id}: no region "${k.region}"`)
    for (const [i] of k.sends.items) item(i, k.id)
    for (const w of k.works) { mods(w.mods, w.name); if (w.mods && !w.text) bad.push(`${w.name}: a bonus with no description`); if (!SKILL[w.skill]) bad.push(`${w.name}: no skill "${w.skill}"`); for (const [i, n] of w.cost) { item(i, w.name); if (!(n > 0)) bad.push(`${w.name}: how many ${i}?`) } }
  }
  for (const f of ALMANAC) { mods(f.keep.mods, f.id); if (f.tasks.length !== 5) bad.push(`${f.id}: not five lines`); for (const t of f.tasks) if (t.stat.startsWith('did:') && !SKILL[t.stat.slice(4) as SkillId]) bad.push(`${f.id}: no skill in "${t.stat}"`) }
  if (ALMANAC.some((f, i) => f.month !== i + 1)) bad.push('almanac: the months are out of order')
  for (const x of [...PAGES, ...HUNT_LIFE]) mods(x.mods, x.text)
  for (const x of GUILDS) { if (!NPC[x.keeper]) bad.push(`${x.id}: no keeper`); for (const r of x.ranks) mods(r.mods, x.id) }
  return bad
}

/** every picture the game asks for, so the art build can prove none is missing */
export function artKeys(): string[] {
  const k = new Set<string>()
  for (const i of Object.values(ITEMS)) k.add(i.icon)
  for (const a of ACTIVITIES) k.add(a.icon)
  for (const c of CROPS) k.add(c.icon)
  for (const m of MONSTERS) k.add(m.art)
  for (const r of REGIONS) k.add(`regions/${r.id}`)
  for (const d of DUNGEONS) k.add(`dungeons/${d.id}`)
  k.add('world/below')
  for (const n of Object.values(NPC)) k.add(n.art)
  for (const s of SPELLS) k.add(s.icon)
  for (const p of PRAYERS) k.add(p.icon)
  for (const p of PETS) k.add(p.icon)
  for (const r of ROOMS) k.add(r.icon)
  for (const t of TALENTS) k.add(t.icon)
  for (const c of CALLINGS) k.add(c.icon)
  for (const x of SPECS) k.add(x.icon)
  k.add('nav/builds')
  for (const a of ACHIEVEMENTS) k.add(a.icon)
  for (const t of TRACK) k.add(t.icon)
  for (const s of SKILL_IDS) k.add(`skills/${s}`)
  for (const v of VOYAGES) { k.add(`voyages/${v.id}`); k.add(`curios/${v.id}`) }
  for (const m of ['mossback', 'toll', 'squall', 'gloam']) k.add(`monsters/${m}`)
  for (const r of HALL) k.add(r.icon)
  for (const v of VISITORS) { k.add(`people/v_${v.id}`); k.add(v.gift.icon) }
  for (const c of COLLARS) k.add(c.icon)
  for (const l of LENT) k.add(l.icon)
  for (const n in NATURES) k.add(`arena/${n}`)
  for (const c of CUPS) { k.add(c.icon); for (const r of c.rivals) k.add(r.art) }
  for (const r of [...RULES, STARLESS]) k.add(r.icon)
  for (const s of SONGS) k.add(s.icon)
  for (const x of ['arena/ribbon', 'arena/treat', 'halls/ring', 'halls/door']) k.add(x)
  for (const r of RAIDS) k.add(r.art)
  k.add('trials/tower')
  for (const x of GALLERIES) { k.add(`trials/${x.id}`); k.add(MONSTER[x.keeper].art) }
  for (const x of LOST) k.add(x.icon)
  for (const x of OUTFITS) k.add(heroArt(skinOf(x.id)))
  for (const x of Object.keys(TURN_KINDS)) k.add(`raids/${x}`)
  for (const x of ['raids/horn', 'raids/swat', 'raids/up', 'halls/raid', 'halls/war', 'wars/gather', 'wars/make', 'wars/fight', 'wars/cup_1', 'wars/cup_2', 'wars/spoon']) k.add(x)
  for (const c of COMPANIONS) k.add(c.art)
  for (const b of BADGES) k.add(b)
  k.add('halls/clan')
  for (const x of GAMES) k.add(`fair/${x.id}`)
  for (const x of KINGDOMS) k.add(`kingdoms/${x.id}`)
  for (const f of ALMANAC) k.add(`almanac/${f.id}`)
  for (let i = 0; i <= 5; i++) k.add(`ships/ship_${i}`)
  return [...k].sort()
}
