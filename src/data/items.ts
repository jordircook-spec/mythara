/** Every item in the game. Families are generated from the ladders in tiers.ts; the rest is written out by hand. */
import type { Equip, ItemDef, ItemType, Mods, Rarity, SkillReq } from '../engine/types'
import { ARMOUR, CHAKRAM, GEMS, HIDES, METALS, ROBES, WAND, WEAPONS, WOODS, guard, power } from './tiers'
import { PIECES, RAID_SETS } from './raids'
import { GLIM_ITEMS } from './glims'
import { TRADE_ITEMS } from './trades'

export const ITEMS: Record<string, ItemDef> = {}
const R = (n: number) => Math.round(n)

function add(id: string, name: string, type: ItemType, rarity: Rarity, value: number, desc: string, more: Partial<ItemDef> = {}) {
  if (ITEMS[id]) throw new Error(`item defined twice: ${id}`)
  ITEMS[id] = { id, name, desc, type, rarity, value: Math.max(0, R(value)), icon: `items/${id}`, ...more }
}

// ---------------------------------------------------------------- ores and bars
const ORES: [string, string, number, Rarity, number, string][] = [
  ['copper_ore', 'Copper Ore', 1, 'common', 4, 'Soft orange rock. Half of a bronze bar.'],
  ['tin_ore', 'Tin Ore', 1, 'common', 4, 'The other half of a bronze bar.'],
  ['iron_ore', 'Iron Ore', 10, 'common', 11, 'Smells of blood, as iron does.'],
  ['silver_ore', 'Silver Ore', 18, 'common', 24, 'Bright flecks in dark stone. Jewellers want it.'],
  ['coal', 'Coal', 20, 'common', 16, 'Hotter than wood and less romantic.'],
  ['gold_ore', 'Gold Ore', 35, 'uncommon', 52, 'Heavier than it looks, which is heavy.'],
  ['mithril_ore', 'Mithril Ore', 30, 'uncommon', 44, 'Blue-grey and oddly warm.'],
  ['adamantite_ore', 'Adamantite Ore', 42, 'uncommon', 86, 'Breaks two picks for every seam.'],
  ['runite_ore', 'Runite Ore', 55, 'rare', 190, 'The veins glow faintly when you say your own name.'],
  ['dragonstone_ore', 'Dragonstone Ore', 65, 'rare', 340, 'Forms where a dragon has slept for a century or so.'],
  ['ancient_ore', 'Ancient Ore', 75, 'epic', 560, 'There is a city pressed flat inside this rock.'],
  ['celestial_ore', 'Celestial Ore', 84, 'epic', 900, 'Fallen, not dug. It is lighter on clear nights.'],
  ['void_crystal', 'Void Crystal', 92, 'legendary', 1500, 'A hole in the shape of a crystal.'],
]
for (const [id, name, , rarity, value, desc] of ORES) add(id, name, 'resource', rarity, value, desc)

const BARS: [string, string, Rarity, number, string][] = [
  ['bronze_bar', 'Bronze Bar', 'common', 14, 'Your first alloy.'],
  ['iron_bar', 'Iron Bar', 'common', 30, 'Beaten until it behaves.'],
  ['silver_bar', 'Silver Bar', 'common', 60, 'For charms, rings and unwelcome moonlit visitors.'],
  ['steel_bar', 'Steel Bar', 'common', 74, 'Iron, coal and patience.'],
  ['gold_bar', 'Gold Bar', 'uncommon', 130, 'It does nothing useful and everybody wants it.'],
  ['mithril_bar', 'Mithril Bar', 'uncommon', 150, 'Weighs almost nothing.'],
  ['adamantite_bar', 'Adamantite Bar', 'uncommon', 290, 'Weighs almost everything.'],
  ['runic_bar', 'Runic Bar', 'rare', 620, 'The writing on it changes when you look away.'],
  ['dragon_bar', 'Dragon Bar', 'rare', 1080, 'Warm to the touch, always.'],
  ['ancient_bar', 'Ancient Bar', 'epic', 1800, 'The bell-founders of Aurelion never wrote the recipe down.'],
  ['celestial_bar', 'Celestial Bar', 'epic', 2900, 'It catches starlight and forgets to let go.'],
  ['abyssal_bar', 'Abyssal Bar', 'legendary', 4800, 'It has no reflection.'],
]
for (const [id, name, rarity, value, desc] of BARS) add(id, name, 'bar', rarity, value, desc)

// ---------------------------------------------------------------- wood
WOODS.forEach((w, i) => {
  add(`${w.id}_logs`, `${w.name} Logs`, 'resource', w.rarity, [5, 14, 27, 50, 95, 180, 320, 520, 860][i], w.lore)
})
for (const [w, name, rarity, value] of [['pine', 'Pine', 'common', 16], ['oak', 'Oak', 'common', 44], ['maple', 'Maple', 'uncommon', 150], ['magic', 'Magic', 'rare', 540]] as const)
  add(`${w}_plank`, `${name} Plank`, 'resource', rarity, value, 'Sawn, planed and ready to become part of a house.')

// ---------------------------------------------------------------- metal gear and tools
for (const m of METALS) {
  const lv = m.level
  const cost = ITEMS[m.bar].value
  for (const [k, w] of Object.entries(WEAPONS)) {
    const req: SkillReq = k === 'warhammer' || k === 'battleaxe' || k === 'halberd' ? { attack: lv, strength: lv } : { attack: lv }
    add(`${m.id}_${k}`, `${m.name} ${w.name}`, 'weapon', m.rarity, cost * w.bars * 1.25, `${w.lore} ${m.lore}`, {
      tier: lv,
      equip: { slot: 'weapon', req, style: 'melee', kind: w.kind, speed: w.speed, twoHand: w.twoHand, acc: R(power(lv) * w.acc), str: R(power(lv) * w.str), passive: w.passive, passiveText: w.text, tier: lv },
    })
  }
  for (const [k, a] of Object.entries(ARMOUR)) {
    const g = guard(lv) * a.share
    add(`${m.id}_${k}`, `${m.name} ${a.name}`, 'armour', m.rarity, cost * a.bars * 1.25, `${m.lore}`, {
      tier: lv,
      equip: { slot: a.slot, req: { defence: lv }, def: [R(g), R(g * 1.08), R(g * 0.5)], tier: lv, set: m.id, ...(k === 'gauntlets' || k === 'boots' ? { for: 'melee' as const, str: R(power(lv) * 0.05), acc: R(power(lv) * 0.05) } : {}) },
    })
  }
  add(`${m.id}_arrow`, `${m.name} Arrow`, 'ammo', m.rarity, cost / 11, 'Fletched, balanced and gone.', { tier: lv, equip: { slot: 'ammo', req: { ranged: lv }, for: 'ranged', str: R(power(lv) * 0.36), tier: lv } })
  const speed = [0, 6, 12, 18, 24, 30, 36, 42, 47, 52][METALS.indexOf(m)]
  add(`${m.id}_pickaxe`, `${m.name} Pickaxe`, 'tool', m.rarity, cost * 2.4, speed ? `Mining is ${speed}% faster.` : 'It breaks rocks. Eventually.', { tier: lv, tool: { skill: 'mining', level: lv, speed } })
  add(`${m.id}_axe`, `${m.name} Axe`, 'tool', m.rarity, cost * 2.4, speed ? `Woodcutting is ${speed}% faster.` : 'It bites wood. Slowly.', { tier: lv, tool: { skill: 'woodcutting', level: lv, speed } })
}
;([['pine_rod', 'Pine Rod', 1, 'common', 20, 0], ['willow_rod', 'Willow Rod', 25, 'common', 260, 12], ['yew_rod', 'Yew Rod', 50, 'uncommon', 1900, 25], ['ancientwood_rod', 'Ancientwood Rod', 72, 'epic', 9800, 38], ['world_rod', 'Worldwood Rod', 90, 'legendary', 42000, 50]] as const).forEach(([id, name, level, rarity, value, speed]) =>
  add(id, name, 'tool', rarity, value, speed ? `Fishing is ${speed}% faster.` : 'A stick, a string and a good deal of hope.', { tier: level, tool: { skill: 'fishing', level, speed } }))

// ---------------------------------------------------------------- bows, staves, hide and cloth
WOODS.forEach((w, i) => {
  const v = ITEMS[`${w.id}_logs`].value
  const lv = [1, 12, 25, 38, 50, 62, 74, 84, 95][i]
  add(`${w.id}_shortbow`, `${w.name} Shortbow`, 'weapon', w.rarity, v * 5, `Quick to draw. ${w.lore}`, { tier: lv, equip: { slot: 'weapon', req: { ranged: lv }, style: 'ranged', kind: 'bow', speed: 2200, twoHand: true, acc: R(power(lv) * 1.05), str: R(power(lv) * 0.72), passive: ['twin', 10], passiveText: '10% chance to loose a second arrow', tier: lv } })
  add(`${w.id}_longbow`, `${w.name} Longbow`, 'weapon', w.rarity, v * 7, `Slow, long and certain. ${w.lore}`, { tier: lv, equip: { slot: 'weapon', req: { ranged: lv }, style: 'ranged', kind: 'longbow', speed: 3000, twoHand: true, acc: R(power(lv) * 1.15), str: R(power(lv) * 1.15), passive: ['pierce', 15], passiveText: 'Ignores 15% of armour', tier: lv } })
})
const HIDE_PARTS: [string, string, Equip['slot'], number, number][] = [['cowl', 'Cowl', 'head', 0.17, 1], ['body', 'Jerkin', 'body', 0.36, 3], ['chaps', 'Chaps', 'legs', 0.27, 2], ['vambraces', 'Vambraces', 'gloves', 0.1, 1], ['boots', 'Boots', 'boots', 0.1, 1]]
HIDES.forEach((h, i) => {
  const lv = h.level
  const pelt = [8, 26, 70, 170, 420, 980, 2400][i]
  const pn = ['Tanned Leather', 'Boar Hide', 'Wolf Hide', 'Dire Hide', 'Wyrm Hide', 'Dragon Hide', 'Void Hide'][i]
  add(`pelt_${h.id}`, pn, 'resource', h.rarity, pelt, 'Leatherworkers turn it into armour that lets you move.')
  for (const [k, n, slot, share, cost] of HIDE_PARTS) {
    const g = guard(lv) * share * 0.82
    const p = power(lv)
    add(`${h.id}_${k}`, `${h.name} ${n}`, 'armour', h.rarity, pelt * cost * 1.4, `Light armour for archers. Full set: ${h.setText}.`, {
      tier: lv, equip: { slot, req: { ranged: lv, defence: Math.max(1, lv - 15) }, for: 'ranged', acc: R(p * share * 0.8), str: R(p * share * 0.35), def: [R(g * 0.8), R(g), R(g * 1.05)], tier: lv, set: h.id },
    })
  }
})
const ROBE_PARTS: [string, string, Equip['slot'], number, number][] = [['hood', 'Hood', 'head', 0.25, 1], ['robe', 'Robe', 'body', 0.45, 3], ['skirt', 'Skirts', 'legs', 0.3, 2]]
ROBES.forEach((r, i) => {
  const lv = r.level
  for (const [k, n, slot, share, cost] of ROBE_PARTS) {
    const g = guard(lv) * share * 0.72
    add(`${r.id}_${k}`, `${r.name} ${n}`, 'armour', r.rarity, [12, 60, 260, 900, 3200, 9800][i] * cost, `Woven for spellcasters. Full set: ${r.setText}.`, {
      tier: lv, equip: { slot, req: { magic: lv, defence: Math.max(1, lv - 25) }, for: 'magic', acc: R(power(lv) * share), str: R(lv * share * 0.32 * 10) / 10, def: [R(g * 0.55), R(g * 0.6), R(g * 1.3)], tier: lv, set: r.id },
    })
  }
})
const STAVES: [string, string, number, Rarity, number, string, Equip['element']?][] = [
  ['apprentice_staff', 'Apprentice Staff', 1, 'common', 30, 'Mostly a walking stick.'],
  ['gale_staff', 'Gale Staff', 10, 'uncommon', 240, 'Gale spells cost no gale runes and hit 10% harder.', 'gale'],
  ['tide_staff', 'Tide Staff', 14, 'uncommon', 300, 'Tide spells cost no tide runes and hit 10% harder.', 'tide'],
  ['stone_staff', 'Stone Staff', 18, 'uncommon', 360, 'Stone spells cost no stone runes and hit 10% harder.', 'stone'],
  ['ember_staff', 'Ember Staff', 22, 'uncommon', 420, 'Ember spells cost no ember runes and hit 10% harder.', 'ember'],
  ['mystic_staff', 'Mystic Staff', 35, 'uncommon', 1500, 'The orb follows you with something like attention.'],
  ['runeweave_staff', 'Runeweave Staff', 52, 'rare', 6200, 'Six runes bound into one length of yew.'],
  ['starweave_staff', 'Starweave Staff', 72, 'epic', 21000, 'It points at the same star, indoors or out.'],
  ['voidweave_staff', 'Voidweave Staff', 91, 'legendary', 78000, 'It is always slightly further away than it looks.'],
]
for (const [id, name, lv, rarity, value, desc, element] of STAVES)
  add(id, name, 'weapon', rarity, value, desc, { tier: lv, equip: { slot: 'weapon', req: { magic: lv }, style: 'magic', kind: 'staff', speed: 2800, twoHand: true, acc: R(power(lv) * 1.1), str: R(lv * 0.34 + 2), element, tier: lv, ...(element ? { passive: ['element', 10] as [string, number], passiveText: desc } : {}) } })

// ---------------------------------------------------------------- jewellery
const GEM_BONUS: Record<string, { ring: Mods; amulet: Mods; ringText: string; amuletText: string }> = {
  sapphire: { ring: { 'acc.magic': 4 }, amulet: { 'dmg.magic': 3, 'acc.magic': 3 }, ringText: '+4% magic accuracy', amuletText: '+3% magic damage and accuracy' },
  emerald: { ring: { 'acc.ranged': 4, evade: 2 }, amulet: { 'dmg.ranged': 4, 'acc.ranged': 4 }, ringText: '+4% ranged accuracy, +2% dodge', amuletText: '+4% ranged damage and accuracy' },
  ruby: { ring: { 'dmg.melee': 4 }, amulet: { 'dmg.melee': 5, 'acc.melee': 4 }, ringText: '+4% melee damage', amuletText: '+5% melee damage, +4% melee accuracy' },
  diamond: { ring: { dr: 3, 'hp.pct': 3 }, amulet: { 'hp.pct': 6, regen: 25 }, ringText: '3% damage reduction, +3% health', amuletText: '+6% health, +25% regeneration' },
  dragonstone: { ring: { crit: 5, 'gold.monster': 8 }, amulet: { 'dmg.all': 6, crit: 4 }, ringText: '+5% critical chance, +8% gold from monsters', amuletText: '+6% damage, +4% critical chance' },
  voidstone: { ring: { 'dmg.all': 6, rare: 6 }, amulet: { 'dmg.all': 9, 'acc.all': 7, lifesteal: 2 }, ringText: '+6% damage, +6% rare find', amuletText: '+9% damage, +7% accuracy, heals 2% of damage dealt' },
}
add('gold_ring', 'Gold Ring', 'jewellery', 'common', 160, 'Plain, and proud of it.', { tier: 5, equip: { slot: 'ring', req: {}, mods: { 'gold.monster': 3 }, tier: 1 } })
add('gold_amulet', 'Gold Amulet', 'jewellery', 'common', 190, 'Plain, and prouder.', { tier: 5, equip: { slot: 'amulet', req: {}, mods: { 'xp.combat': 2 }, tier: 1 } })
for (const g of GEMS) {
  add(`rough_${g.id}`, `Uncut ${g.name}`, 'gem', g.rarity, g.value * 0.5, 'A jeweller would know what to do with this.')
  add(g.id, g.name, 'gem', g.rarity, g.value, 'Cut, polished and pleased with itself.')
  const b = GEM_BONUS[g.id]
  add(`${g.id}_ring`, `${g.name} Ring`, 'jewellery', g.rarity, g.value * 2 + 200, b.ringText, { tier: g.level, equip: { slot: 'ring', req: { hitpoints: Math.max(1, g.level) }, mods: b.ring, tier: g.level } })
  add(`${g.id}_amulet`, `${g.name} Amulet`, 'jewellery', g.rarity, g.value * 2.4 + 240, b.amuletText, { tier: g.level, equip: { slot: 'amulet', req: { hitpoints: Math.max(1, g.level) }, mods: b.amulet, tier: g.level } })
}

// ---------------------------------------------------------------- fish and food
const FISH: [string, string, Rarity, number, number, string][] = [
  ['shrimp', 'Shrimp', 'common', 4, 30, 'Small, pink and gone in a bite.'],
  ['sardine', 'Sardine', 'common', 8, 48, 'Best eaten in numbers.'],
  ['trout', 'Trout', 'common', 18, 80, 'River fish, crisp at the edges.'],
  ['salmon', 'Salmon', 'common', 34, 115, 'It swam uphill for this.'],
  ['lobster', 'Lobster', 'uncommon', 68, 165, 'Bring something to crack it with.'],
  ['swordfish', 'Swordfish', 'uncommon', 120, 215, 'Disarmed, then dinner.'],
  ['coinfish', 'Coinfish', 'uncommon', 92, 190, 'Heads on one side, tails on the other.'],
  ['shark', 'Shark', 'rare', 230, 290, 'It would have eaten you.'],
  ['anglerfish', 'Anglerfish', 'rare', 390, 365, 'Leave the lantern on the side of the plate.'],
  ['elderfin', 'Elderfin', 'epic', 640, 450, 'Older than most kingdoms. Tastes of rain.'],
  ['abyssmaw', 'Abyssmaw', 'legendary', 1100, 560, 'Cook it with the lights on.'],
  ['lampfish', 'Lampfish', 'legendary', 1450, 640, 'It lights your way to the table.'],
]
for (const [id, name, rarity, value, heal, desc] of FISH) {
  add(`raw_${id}`, `Raw ${name}`, 'resource', rarity, value, 'It would be better cooked.')
  add(id, name, 'food', rarity, value * 1.8, desc, { heal })
}
add('raw_meat', 'Raw Meat', 'resource', 'common', 6, 'From something that ran, but not fast enough.')
const FOOD: [string, string, Rarity, number, number, string, ItemDef['buff']?][] = [
  ['roast_meat', 'Roast Meat', 'common', 14, 55, 'Charred outside, generous inside.'],
  ['bread', 'Hearth Bread', 'common', 16, 70, 'Still warm, somehow.'],
  ['berry_pie', 'Berry Pie', 'common', 60, 100, 'Your pockets will never be clean again.', { mods: { 'xp.gathering': 3 }, minutes: 20, text: '+3% gathering experience' }],
  ['mushroom_stew', 'Mushroom Stew', 'common', 95, 140, 'Thick enough to stand a spoon in.', { mods: { 'xp.artisan': 3 }, minutes: 20, text: '+3% artisan experience' }],
  ['vegetable_soup', 'Garden Soup', 'uncommon', 150, 190, 'A whole allotment in a bowl.', { mods: { regen: 30 }, minutes: 25, text: '+30% regeneration' }],
  ['hunters_pie', "Hunter's Pie", 'uncommon', 260, 240, 'Boar, stag and no questions.', { mods: { 'dmg.ranged': 4, 'dmg.melee': 4 }, minutes: 25, text: '+4% melee and ranged damage' }],
  ['cress_sandwich', 'Cress Sandwich', 'uncommon', 230, 225, 'The crusts are off. Somebody was thinking about you.', { mods: { 'xp.gathering': 4 }, minutes: 25, text: '+4% gathering experience' }],
  ['fish_stew', "Fisher's Stew", 'uncommon', 380, 290, "Tilda's recipe. She will know if you change it.", { mods: { 'speed.gathering': 3 }, minutes: 30, text: 'Gathering is 3% faster' }],
  ['honey_cake', 'Honey Cake', 'rare', 520, 330, 'Baked for the bees as much as for you.', { mods: { 'xp.all': 3 }, minutes: 30, text: '+3% experience in everything' }],
  ['sunfruit_tart', 'Sunfruit Tart', 'rare', 820, 390, 'It is brighter than the plate.', { mods: { 'acc.all': 6 }, minutes: 30, text: '+6% accuracy' }],
  ['dragonfire_curry', 'Dragonfire Curry', 'epic', 1300, 440, 'The chef signed a waiver on your behalf.', { mods: { 'dmg.all': 6 }, minutes: 30, text: '+6% damage' }],
  ['starfruit_cake', 'Starfruit Gateau', 'epic', 1900, 500, 'Seven layers, one for each lost star.', { mods: { 'xp.all': 5 }, minutes: 40, text: '+5% experience in everything' }],
  ['void_broth', 'Void Broth', 'epic', 2500, 580, 'The bowl looks empty until you drink it.', { mods: { dr: 5 }, minutes: 40, text: '5% damage reduction' }],
  ['heroes_feast', "Heroes' Feast", 'legendary', 4200, 680, 'The kind of meal songs skip straight to.', { mods: { 'dmg.all': 8, 'hp.pct': 8 }, minutes: 45, text: '+8% damage and health' }],
  ['eternal_feast', 'Eternal Feast', 'mythic', 9000, 820, 'It is never quite finished.', { mods: { 'xp.all': 8, 'dmg.all': 8, 'double.all': 4 }, minutes: 60, text: '+8% experience and damage, 4% double yields' }],
]
for (const [id, name, rarity, value, heal, desc, buff] of FOOD) add(id, name, 'food', rarity, value, desc, { heal, buff })

// ---------------------------------------------------------------- foraging, farming, hunting
const plain: [string, string, ItemType, Rarity, number, string][] = [
  ['berries', 'Hedge Berries', 'resource', 'common', 5, 'Probably not poisonous.'],
  ['flax', 'Flax', 'resource', 'common', 9, 'Spin it into bowstring or weave it into linen.'],
  ['mushroom', 'Field Mushroom', 'resource', 'common', 16, 'Checked twice by Old Thistle.'],
  ['honeycomb', 'Honeycomb', 'resource', 'common', 30, 'Taken with apologies.'],
  ['silk_cocoon', 'Silk Cocoon', 'resource', 'uncommon', 58, 'Unwinds into a single thread a mile long.'],
  ['glowcap', 'Glowcap', 'resource', 'uncommon', 105, 'A mushroom that saw a candle and thought it could do better.'],
  ['moonpetal', 'Moonpetal', 'herb', 'rare', 190, 'Opens only when nobody is waiting for it.'],
  ['starbloom', 'Starbloom', 'herb', 'epic', 340, 'Grows on the undersides of floating islands.'],
  ['voidlotus', 'Voidlotus', 'herb', 'legendary', 620, 'Rooted in nothing. Literally.'],
  ['dawnleaf', 'Dawnleaf', 'herb', 'common', 10, 'Still wet, whatever the hour.'],
  ['bitterroot', 'Bitterroot', 'herb', 'common', 22, 'Medicinal, which is to say disgusting.'],
  ['silverthyme', 'Silverthyme', 'herb', 'common', 40, 'Keeps moths, fevers and minor spirits away.'],
  ['emberwort', 'Emberwort', 'herb', 'uncommon', 72, 'Do not store near paper.'],
  ['frostsage', 'Frostsage', 'herb', 'uncommon', 120, 'Snaps like glass.'],
  ['nightbloom', 'Nightbloom', 'herb', 'rare', 210, 'Smells of someone you used to know.'],
  ['dragonmoss', 'Dragonmoss', 'herb', 'rare', 360, 'Scraped from warm rocks, quickly.'],
  ['soulvine', 'Soulvine', 'herb', 'epic', 600, 'It leans towards you.'],
  ['potato', 'Potato', 'resource', 'common', 5, 'Dependable.'],
  ['wheat', 'Wheat', 'resource', 'common', 7, 'Bread, eventually.'],
  ['carrot', 'Carrot', 'resource', 'common', 11, 'See in the dark, or so they say.'],
  ['cabbage', 'Cabbage', 'resource', 'common', 17, 'Nobody steals these.'],
  ['tomato', 'Tomato', 'resource', 'common', 27, 'Ripened against a south wall.'],
  ['pumpkin', 'Pumpkin', 'resource', 'uncommon', 48, 'Larger than strictly necessary.'],
  ['strawberry', 'Strawberry', 'resource', 'uncommon', 74, 'You ate one on the way back. Everyone does.'],
  ['melon', 'Melon', 'resource', 'rare', 130, 'Knock on it. It should answer.'],
  ['hops', 'Hops', 'resource', 'common', 14, 'Bitter, papery and the reason for most village fêtes.'],
  ['grapes', 'Frost Grapes', 'resource', 'uncommon', 58, 'Picked after the first frost, by people with no feeling in their fingers.'],
  ['golden_egg', 'Golden Egg', 'treasure', 'epic', 7500, 'She was sitting on it. Now you know why she was like that.'],
  ['apple', 'Vale Apple', 'resource', 'common', 34, 'Crisp enough to hear across a field.'],
  ['sunfruit', 'Sunfruit', 'resource', 'rare', 110, 'Glows gently until eaten, and for a while after.'],
  ['starfruit', 'Starfruit', 'resource', 'epic', 300, 'Falls upward if you let go.'],
  ['feather', 'Feather', 'resource', 'common', 2, 'Every arrow needs three.'],
  ['bowstring', 'Bowstring', 'resource', 'common', 14, 'Twisted flax. It hums when plucked.'],
  ['arrow_shaft', 'Arrow Shaft', 'resource', 'common', 1, 'A very straight stick.'],
  ['nails', 'Nails', 'resource', 'common', 4, 'You will drop one. You will find it with your foot.'],
  ['linen', 'Linen', 'resource', 'common', 24, 'Woven flax.'],
  ['silk', 'Silk', 'resource', 'uncommon', 130, 'Cool, light and stronger than it looks.'],
  ['starcloth', 'Starcloth', 'resource', 'epic', 760, 'Night, by the yard.'],
  ['voidcloth', 'Voidcloth', 'resource', 'legendary', 2100, 'The scissors came back shorter.'],
  ['vial', 'Glass Vial', 'resource', 'common', 5, 'Empty, for now.'],
  ['venom_vial', 'Venom Vial', 'resource', 'uncommon', 60, 'Keep upright.'],
  ['compost', 'Compost', 'resource', 'common', 12, 'Halves the chance of disease and makes the harvest larger.'],
  ['rich_compost', 'Rich Compost', 'resource', 'uncommon', 60, 'Prevents disease. The harvest is much larger.'],
  ['ash', 'Ash', 'resource', 'common', 3, 'What the fire left. Good for compost and glass.'],
  ['charcoal', 'Charcoal', 'resource', 'common', 14, 'Burns like coal if you are out of coal.'],
  ['spider_silk', 'Spider Silk', 'resource', 'uncommon', 70, 'Still sticky.'],
  ['slime_gel', 'Slime Gel', 'resource', 'common', 26, 'It is trying to leave the jar.'],
  ['ectoplasm', 'Ectoplasm', 'resource', 'uncommon', 95, 'Cold, wet and faintly sorry.'],
  ['beast_fang', 'Beast Fang', 'resource', 'common', 34, 'It had plenty of others.'],
  ['troll_heart', 'Troll Heart', 'resource', 'uncommon', 150, 'Still going.'],
  ['demon_horn', 'Demon Horn', 'resource', 'rare', 420, 'Hot at one end.'],
  ['dragon_scale', 'Dragon Scale', 'resource', 'rare', 640, 'Shed, or argued off.'],
  ['ember_core', 'Ember Core', 'resource', 'rare', 380, 'The part of a fire that decides to be one.'],
  ['frost_core', 'Frost Core', 'resource', 'rare', 380, 'Never melts. Never apologises.'],
  ['storm_core', 'Storm Core', 'resource', 'rare', 460, 'Count the seconds.'],
  ['stone_core', 'Stone Core', 'resource', 'rare', 380, 'A mountain, abbreviated.'],
  ['ancient_cog', 'Ancient Cog', 'resource', 'rare', 520, 'Still turning, very slowly, without you.'],
  ['void_shard', 'Void Shard', 'resource', 'epic', 900, 'A piece of nowhere.'],
  ['star_fragment', 'Star Fragment', 'resource', 'epic', 800, 'It fell for a long time and is still a little dizzy.'],
  ['old_penny', 'Old Penny', 'resource', 'common', 46, 'Somebody wanted something, and this is what they had.'],
  ['well_cress', 'Well Cress', 'resource', 'uncommon', 44, 'It grows where the light only comes round once a day.'],
  ['unposted_wish', 'Unposted Wish', 'resource', 'uncommon', 150, 'It never got as far as the water. You can feel it through the paper.'],
  ['cold_star', 'Cold Star', 'resource', 'legendary', 1700, 'It was hung up and never lit. It fits in one hand.'],
  ['glimmer', 'Glimmer', 'resource', 'epic', 880, 'Light, in small pieces. It tickles.'],
  ['goblin_charm', 'Goblin Charm', 'resource', 'common', 18, 'String, teeth and confidence.'],
  ['rune_essence', 'Rune Essence', 'resource', 'common', 4, 'Blank stone that wants to be a rune.'],
  ['pure_essence', 'Pure Essence', 'resource', 'uncommon', 18, 'Quarried from the city under the sand. It hums one clear note.'],
  ['meridian_shard', 'Meridian Shard', 'token', 'divine', 0, 'The shard you woke up holding. It is always a little warm.'],
  ['slayer_mark', 'Slayer Mark', 'token', 'rare', 0, 'Paid by the Lantern Order for finished contracts. Captain Hale trades for them.'],
  ['muster_coin', 'Muster Coin', 'token', 'epic', 0, 'Struck for everybody who turned up. The quartermaster by the fire swaps them for whatever the big ones left behind.'],
  ['wishpenny', 'Wish Penny', 'token', 'uncommon', 0, 'A penny with somebody’s wish on it, and you saw to the wish. The Wish Office will take these.'],
  ['season_token', 'Ember Token', 'token', 'epic', 0, 'Earned on the season track. Spend them on cosmetics.'],
  ['brass_peg', 'Brass Peg', 'token', 'rare', 0, 'One for every floor you climb. You hang your coat on it, and then you hang your name. The Lost Property office in the tower takes these.'],
  ['talent_star', 'Talent Star', 'token', 'mythic', 0, 'Grants one talent point when used.'],
]
for (const [id, name, type, rarity, value, desc] of plain) add(id, name, type, rarity, value, desc, type === 'token' ? { untradeable: true } : {})
add('birds_nest', "Bird's Nest", 'treasure', 'uncommon', 60, 'Abandoned, you tell yourself. Open it to find seeds or something shiny.', { opens: 'birds_nest' })

const SEEDS: [string, string, Rarity, number][] = [
  ['potato', 'Potato', 'common', 2], ['wheat', 'Wheat', 'common', 3], ['carrot', 'Carrot', 'common', 5], ['cabbage', 'Cabbage', 'common', 8], ['tomato', 'Tomato', 'common', 14], ['pumpkin', 'Pumpkin', 'uncommon', 26], ['strawberry', 'Strawberry', 'uncommon', 44], ['melon', 'Melon', 'rare', 90], ['hops', 'Hop', 'common', 6], ['grapes', 'Grape', 'uncommon', 30],
  ['dawnleaf', 'Dawnleaf', 'common', 14], ['bitterroot', 'Bitterroot', 'common', 32], ['silverthyme', 'Silverthyme', 'common', 60], ['emberwort', 'Emberwort', 'uncommon', 110], ['frostsage', 'Frostsage', 'uncommon', 190], ['nightbloom', 'Nightbloom', 'rare', 340], ['dragonmoss', 'Dragonmoss', 'rare', 580], ['soulvine', 'Soulvine', 'epic', 980],
]
for (const [id, name, rarity, value] of SEEDS) add(`${id}_seed`, `${name} Seed`, 'seed', rarity, value, 'Plant it at your farm. It grows while you are away.', { seed: id })
for (const [id, name, rarity, value] of [['oak', 'Oak', 'uncommon', 120], ['willow', 'Willow', 'uncommon', 320], ['maple', 'Maple', 'rare', 900], ['yew', 'Yew', 'rare', 2400], ['magic', 'Magic', 'epic', 6500], ['apple', 'Apple', 'uncommon', 260], ['sunfruit', 'Sunfruit', 'rare', 1500], ['starfruit', 'Starfruit', 'epic', 5200]] as const)
  add(`${id}_sapling`, `${name} Sapling`, 'seed', rarity, value, 'A tree in waiting. Trees give a great deal of Farming experience.', { seed: `${id}_tree` })

// ---------------------------------------------------------------- potions
const POTIONS: [string, string, Rarity, number, string, Partial<ItemDef>][] = [
  ['attack_potion', 'Potion of the Keen Edge', 'common', 60, '+8% melee accuracy', { buff: { mods: { 'acc.melee': 8 }, minutes: 30, text: '+8% melee accuracy' } }],
  ['healing_draught', 'Healing Draught', 'common', 70, 'Restores 250 health at once', { use: { heal: 250 } }],
  ['strength_potion', "Ox's Draught", 'common', 90, '+8% melee damage', { buff: { mods: { 'dmg.melee': 8 }, minutes: 30, text: '+8% melee damage' } }],
  ['antivenom', 'Antivenom', 'common', 80, 'Cures poison, and keeps it away for a while', { use: { cure: ['poison'] }, buff: { mods: { 'immune.poison': 1 }, minutes: 20, text: 'Immune to poison' } }],
  ['defence_potion', 'Stoneskin Tonic', 'common', 130, '+12% defence', { buff: { mods: { 'def.all': 12 }, minutes: 30, text: '+12% defence' } }],
  ['gatherers_tonic', "Gatherer's Tonic", 'uncommon', 190, 'Gathering is 6% faster', { buff: { mods: { 'speed.gathering': 6 }, minutes: 45, text: 'Gathering is 6% faster' } }],
  ['ranged_potion', "Hawk's Eye", 'uncommon', 230, '+8% ranged accuracy and damage', { buff: { mods: { 'acc.ranged': 8, 'dmg.ranged': 8 }, minutes: 30, text: '+8% ranged accuracy and damage' } }],
  ['magic_potion', "Magister's Focus", 'uncommon', 260, '+8% magic accuracy and damage', { buff: { mods: { 'acc.magic': 8, 'dmg.magic': 8 }, minutes: 30, text: '+8% magic accuracy and damage' } }],
  ['prayer_potion', 'Draught of Devotion', 'uncommon', 320, 'Restores 60 faith', { use: { faith: 60 } }],
  ['haste_potion', "Artisan's Haste", 'rare', 420, 'Crafting skills are 8% faster', { buff: { mods: { 'speed.artisan': 8 }, minutes: 45, text: 'Artisan skills are 8% faster' } }],
  ['emberward', 'Emberward', 'rare', 520, 'Take 60% less damage from burning and dragonfire', { buff: { mods: { 'ward.ember': 60 }, minutes: 30, text: '60% less damage from fire' } }],
  ['scholars_elixir', "Scholar's Elixir", 'rare', 720, '+8% experience in everything', { buff: { mods: { 'xp.all': 8 }, minutes: 60, text: '+8% experience in everything' } }],
  ['slayers_brew', "Slayer's Brew", 'rare', 860, '+12% damage and experience on contracts', { buff: { mods: { 'dmg.slayer': 12, 'xp.slayer': 12 }, minutes: 45, text: '+12% damage and Slayer experience on contracts' } }],
  ['luck_potion', 'Bottled Luck', 'epic', 1400, '+12% rare find', { buff: { mods: { rare: 12 }, minutes: 60, text: '+12% rare find' } }],
  ['warlords_elixir', "Warlord's Elixir", 'epic', 1800, '+12% melee damage and accuracy, +8% health', { buff: { mods: { 'dmg.melee': 12, 'acc.melee': 12, 'hp.pct': 8 }, minutes: 45, text: '+12% melee damage and accuracy, +8% health' } }],
  ['archons_elixir', "Archon's Elixir", 'epic', 2100, '+12% magic and ranged damage and accuracy', { buff: { mods: { 'dmg.magic': 12, 'acc.magic': 12, 'dmg.ranged': 12, 'acc.ranged': 12 }, minutes: 45, text: '+12% magic and ranged damage and accuracy' } }],
  ['bossbane', 'Bossbane', 'legendary', 3600, '+15% damage to bosses', { buff: { mods: { 'dmg.boss': 15 }, minutes: 45, text: '+15% damage to bosses' } }],
  ['bottled_dawn', 'Bottled Dawn', 'mythic', 8200, '+8% damage and health, 4% damage reduction', { buff: { mods: { 'dmg.all': 8, 'hp.pct': 8, dr: 4 }, minutes: 60, text: '+8% damage and health, 4% damage reduction' } }],
  ['elixir_of_eternity', 'Elixir of Eternity', 'mythic', 9000, '+12% experience, +8% double yields, +8% rare find', { buff: { mods: { 'xp.all': 12, 'double.all': 8, rare: 8 }, minutes: 90, text: '+12% experience, 8% double yields, +8% rare find' } }],
]
for (const [id, name, rarity, value, desc, more] of POTIONS) add(id, name, 'potion', rarity, value, desc + '.', more)

// ---------------------------------------------------------------- runes, bones, treasure
const RUNES: [string, string, Rarity, number, string][] = [
  ['gale', 'Gale Rune', 'common', 5, 'Spells of wind.'], ['tide', 'Tide Rune', 'common', 5, 'Spells of water.'], ['stone', 'Stone Rune', 'common', 6, 'Spells of earth.'], ['ember', 'Ember Rune', 'common', 7, 'Spells of fire.'],
  ['wisp', 'Wisp Rune', 'common', 8, 'The spark in every simple strike.'], ['strife', 'Strife Rune', 'uncommon', 18, 'For spells meant to hurt.'], ['verdant', 'Verdant Rune', 'uncommon', 26, 'Growing things, and mending things.'], ['grave', 'Grave Rune', 'uncommon', 40, 'For spells meant to end.'],
  ['crimson', 'Crimson Rune', 'rare', 70, 'Paid for in advance.'], ['spirit', 'Spirit Rune', 'rare', 95, 'It weighs twenty-one grams.'], ['astral', 'Astral Rune', 'epic', 150, 'Cut from the dark between stars.'], ['void', 'Void Rune', 'epic', 260, 'The symbol on it is a different one each time.'],
]
for (const [id, name, rarity, value, desc] of RUNES) add(`${id}_rune`, name, 'rune', rarity, value, desc)
for (const [id, name, rarity, value, xp, desc] of [
  ['bones', 'Bones', 'common', 4, 6, 'Lay them to rest for Prayer experience and faith.'], ['big_bones', 'Big Bones', 'common', 18, 20, 'It takes two hands to be respectful.'], ['ancient_bones', 'Ancient Bones', 'uncommon', 90, 55, 'They were a king, or near one.'],
  ['demon_ashes', 'Demon Ashes', 'rare', 150, 85, 'Scatter upwind.'], ['dragon_bones', 'Dragon Bones', 'rare', 320, 130, 'Hollow, like a bird. A very large bird.'],
] as const) add(id, name, 'bones', rarity, value, desc, { bones: xp })
;(['Common', 'Uncommon', 'Rare', 'Legendary'] as const).forEach((t, i) => {
  const rar = (['uncommon', 'rare', 'epic', 'legendary'] as Rarity[])[i]
  const names = ['Weathered', 'Gilded', 'Bloodstained', 'Impossible']
  add(`treasure_map_${i + 1}`, `${names[i]} Map`, 'treasure', rar, [80, 400, 1800, 8000][i], 'Someone buried something. Cartographers can follow it to a casket.')
  add(`casket_${i + 1}`, `${names[i]} Casket`, 'treasure', rar, [200, 1000, 4600, 20000][i], 'Locked, heavy and about to be yours.', { opens: `casket_${i + 1}` })
})
add('warren_key', 'Warren Key', 'treasure', 'uncommon', 100, 'Opens the deep door of the Goblin Warrens.', { untradeable: true })
add('crypt_key', 'Crypt Key', 'treasure', 'rare', 400, 'Opens the Flooded Crypt. It is always damp.', { untradeable: true })
add('drawer_key', 'Drawer Key', 'treasure', 'rare', 600, 'Opens the Refused Drawer. The label says NO.', { untradeable: true })
add('sun_key', 'Sun Key', 'treasure', 'epic', 1500, 'Opens the Tomb of the Sun Kings.', { untradeable: true })
add('hour_key', 'Hour Key', 'treasure', 'legendary', 5000, 'Opens the Palace of Hours, at any hour.', { untradeable: true })

export const RELICS: [string, string, string, string][] = [
  ['relic_1', 'Cracked Urn', 'barrow', 'Somebody mended it once, badly and with love.'], ['relic_2', 'Barrow Fetish', 'barrow', 'A little figure with its hands over its ears.'], ['relic_3', "Drowned King's Seal", 'barrow', 'The crest has been scratched out from the inside.'],
  ['relic_4', 'Bronze Compass Rose', 'coast', 'It points to where the harbour used to be.'], ['relic_5', 'Tide Clock', 'coast', 'Runs backwards at low water.'], ['relic_6', "Siren's Comb", 'coast', 'Strands of green hair, still wet.'],
  ['relic_7', 'Star Gear', 'desert', 'A tooth from a machine the size of a town.'], ['relic_8', 'Gilded Scarab', 'desert', 'Its wings open if you hum.'], ['relic_9', 'Sun Disc', 'desert', 'Warm at noon, even indoors.'],
  ['relic_10', 'Frozen Idol', 'frost', 'It was facing the other way yesterday.'], ['relic_11', "Jarl's Horn", 'frost', 'One note. The mountains answer.'], ['relic_12', 'Rime Tablet', 'frost', 'A treaty between people and the winter.'],
  ['relic_13', 'Wyrm Skull', 'city', 'A paperweight, once, on a very large desk.'], ['relic_14', 'Imperial Decree', 'city', 'Signed by Ysolde, the morning of the Sundering.'], ['relic_15', "The Court Mage's Diary", 'city', 'The last entry says only: she would not wait.'],
  ['relic_16', 'Starlit Lantern', 'sky', 'It shows the constellations as they were.'], ['relic_17', "First Echo's Mask", 'sky', 'It fits you exactly.'], ['relic_18', 'Meridian Key', 'sky', 'There is no lock left in the world for this.'],
]
RELICS.forEach(([id, name, , desc], i) => add(id, name, 'relic', i < 6 ? 'rare' : i < 12 ? 'epic' : 'legendary', [300, 300, 700, 500, 500, 1200, 1500, 1500, 3600, 2600, 2600, 6000, 5000, 5000, 12000, 9000, 9000, 24000][i], desc))
add('tome_of_storms', 'Tome of Storms', 'tome', 'rare', 4000, 'Teaches the Tempest spells.', { untradeable: true })
add('tome_of_curses', 'Tome of Curses', 'tome', 'epic', 9000, 'Teaches the deeper curses.', { untradeable: true })
add('tome_of_wards', 'Tome of Wards', 'tome', 'epic', 9000, 'Teaches the greater wards.', { untradeable: true })
add('tome_of_ancients', 'Tome of the Ancients', 'tome', 'legendary', 30000, 'Teaches the ancient spellbook.', { untradeable: true })

// ---------------------------------------------------------------- the twelve newer trades
for (const [id, name, type, rarity, value, desc, more] of [...TRADE_ITEMS, ...GLIM_ITEMS]) add(id, name, type, rarity, value, desc, more)

// ---------------------------------------------------------------- one-of-a-kind equipment
type U = { slot: Equip['slot']; lv: number; rarity: Rarity; desc: string; text?: string; eq: Partial<Equip>; value?: number; req?: SkillReq }
const U: Record<string, [string, U]> = {
  ratcatchers_fang: ["Ratcatcher's Fang", { slot: 'weapon', lv: 5, rarity: 'uncommon', desc: 'Whittled by a man who hated one rat in particular.', text: '22% chance to strike twice', eq: { style: 'melee', kind: 'dagger', speed: 1700, acc: 12, str: 9, passive: ['twin', 22] } }],
  scrapkings_cleaver: ["Scrap King's Cleaver", { slot: 'weapon', lv: 20, rarity: 'rare', desc: 'Snaggletine made it from a cart axle and a grudge.', text: '30% chance to open a bleeding wound', eq: { style: 'melee', kind: 'battleaxe', speed: 2800, acc: 24, str: 34, passive: ['bleed', 30] } }],
  crown_of_scrap: ['Crown of Scrap', { slot: 'head', lv: 18, rarity: 'rare', desc: 'Heavy is the head, and sharp is the rim.', text: '+15% gold from monsters', eq: { def: [14, 12, 8], mods: { 'gold.monster': 15 } } }],
  broodfang: ['Broodfang', { slot: 'weapon', lv: 28, rarity: 'rare', desc: 'A fang as long as your arm, with a handle as an afterthought.', text: '30% chance to poison', eq: { style: 'melee', kind: 'dagger', speed: 1800, acc: 36, str: 23, passive: ['poison', 30] } }],
  silkstep_boots: ['Silkstep Boots', { slot: 'boots', lv: 26, rarity: 'rare', desc: 'They make no sound, which is worse than some sound.', text: '+5% dodge, stealing is 5% safer', eq: { def: [6, 8, 8], mods: { evade: 5, 'success.thieving': 5 } } }],
  howling_cowl: ['Howling Cowl', { slot: 'head', lv: 32, rarity: 'rare', desc: 'Pull it up and the wolves stop following. Mostly.', text: '+6% ranged damage, +4% attack speed', eq: { for: 'ranged', acc: 8, str: 3, def: [10, 14, 12], mods: { 'dmg.ranged': 6, atkspeed: 4 } } }],
  tidecaller: ['Tidecaller', { slot: 'weapon', lv: 35, rarity: 'epic', desc: "Morrow's cutlass. The tide still comes when it is drawn.", text: 'Every fourth strike hits again for 60%', eq: { style: 'melee', kind: 'scimitar', speed: 2200, acc: 44, str: 40, passive: ['wave', 60] } }],
  drowned_compass: ['Drowned Compass', { slot: 'amulet', lv: 30, rarity: 'epic', desc: 'It points at whatever you lost most recently.', text: '+10% rare find', eq: { mods: { rare: 10 } } }],
  gravewarden: ['Gravewarden', { slot: 'shield', lv: 45, rarity: 'epic', desc: 'The door of a tomb, carried by someone who meant it.', text: '6% damage reduction, reflects 10% of melee damage', eq: { def: [44, 40, 30], mods: { dr: 6, thorns: 10 } } }],
  barrow_staff: ['Staff of the Barrow', { slot: 'weapon', lv: 44, rarity: 'epic', desc: 'The skull is not decorative. It has opinions.', text: 'Heals 8% of the damage it deals', eq: { style: 'magic', kind: 'staff', speed: 2800, twoHand: true, acc: 50, str: 21, passive: ['leech', 8] } }],
  lichs_signet: ["Lich's Signet", { slot: 'ring', lv: 45, rarity: 'epic', desc: 'Othric wore it for four hundred years after he died.', text: '+7% magic damage, 10% chance to keep runes', eq: { mods: { 'dmg.magic': 7, 'rune.save': 10 } } }],
  hangmans_axe: ["Hangman's Axe", { slot: 'weapon', lv: 50, rarity: 'epic', desc: 'One stroke was considered a courtesy.', text: 'Foes below 20% health take double damage', eq: { style: 'melee', kind: 'battleaxe', speed: 3000, acc: 56, str: 76, passive: ['execute', 20] } }],
  highwaymans_bow: ["Highwayman's Bow", { slot: 'weapon', lv: 46, rarity: 'epic', desc: 'Stand and deliver, from quite a long way off.', text: '18% chance to loose a second arrow', eq: { style: 'ranged', kind: 'bow', speed: 2200, twoHand: true, acc: 56, str: 38, passive: ['twin', 18] } }],
  gallowglass: ['Gallowglass', { slot: 'weapon', lv: 52, rarity: 'epic', desc: 'Moorland steel, blackened with peat and worse.', text: '+20% damage to foes above half health, heals 4% of damage dealt', eq: { style: 'melee', kind: 'greatsword', speed: 3600, twoHand: true, acc: 60, str: 116, passive: ['cleave', 20], mods: { lifesteal: 4 } } }],
  cragmaw_maul: ["Grindlejaw's Maul", { slot: 'weapon', lv: 56, rarity: 'epic', desc: 'A milestone, still legible: CAIRNBROW, 4 LEAGUES.', text: '12% chance to stun for 2 seconds', eq: { style: 'melee', kind: 'warhammer', speed: 3400, acc: 58, str: 98, passive: ['stun', 12] }, req: { attack: 56, strength: 60 } }],
  mountainheart: ['Mountainheart', { slot: 'amulet', lv: 56, rarity: 'epic', desc: 'It beats once an hour.', text: '+10% health, 4% damage reduction', eq: { mods: { 'hp.pct': 10, dr: 4 } } }],
  sun_eater: ['Sun-Eater', { slot: 'weapon', lv: 62, rarity: 'epic', desc: 'The blade is always at noon.', text: '25% chance to set the foe alight', eq: { style: 'melee', kind: 'scimitar', speed: 2200, acc: 76, str: 68, passive: ['burn', 25] } }],
  scarab_amulet: ['Scarab of Khepri', { slot: 'amulet', lv: 58, rarity: 'epic', desc: 'Roll the sun along. Somebody has to.', text: '+4% experience in everything, +4% double yields', eq: { mods: { 'xp.all': 4, 'double.all': 4 } } }],
  crown_of_sand: ['Crown of Sand', { slot: 'head', lv: 63, rarity: 'epic', desc: 'It pours, but never empties.', text: '+10% magic damage', eq: { for: 'magic', acc: 20, str: 6, def: [18, 18, 40], mods: { 'dmg.magic': 10 } }, req: { magic: 63 } }],
  winterfang: ['Winterfang', { slot: 'weapon', lv: 68, rarity: 'legendary', desc: 'Drawn from the ice with the ice still arguing.', text: '20% chance to chill, slowing attacks by 25%', eq: { style: 'melee', kind: 'sword', speed: 2400, acc: 86, str: 84, passive: ['chill', 20] } }],
  rimeguard: ['Rimeguard', { slot: 'shield', lv: 68, rarity: 'legendary', desc: 'Snowflakes land on it and stay to talk.', text: '5% damage reduction, immune to chill', eq: { def: [66, 62, 48], mods: { dr: 5, 'immune.chill': 1 } } }],
  hoarfrost_blade: ['Hoarfrost', { slot: 'weapon', lv: 70, rarity: 'legendary', desc: 'Cold enough to burn. Large enough to matter.', text: '30% chance to chill, +10% damage to chilled foes', eq: { style: 'melee', kind: 'greatsword', speed: 3600, twoHand: true, acc: 88, str: 172, passive: ['chill', 30] } }],
  rotbloom_staff: ['Rotbloom', { slot: 'weapon', lv: 74, rarity: 'legendary', desc: 'Prune weekly. Wear gloves.', text: '30% chance to poison, heals 5% of damage dealt', eq: { style: 'magic', kind: 'staff', speed: 2800, twoHand: true, acc: 92, str: 34, passive: ['poison', 30], mods: { lifesteal: 5 } } }],
  thornlash: ['Thornlash', { slot: 'weapon', lv: 74, rarity: 'legendary', desc: 'The string is a living vine. It would rather not miss.', text: '20% chance to loose a second arrow, +6% accuracy', eq: { style: 'ranged', kind: 'bow', speed: 2200, twoHand: true, acc: 98, str: 66, passive: ['twin', 20], mods: { 'acc.ranged': 6 } } }],
  canopy_cloak: ['Canopy Cloak', { slot: 'cape', lv: 66, rarity: 'epic', desc: 'Stand still and birds will nest in it.', text: '+6% dodge, foraging and hunting are 8% faster', eq: { def: [10, 14, 12], mods: { evade: 6, 'speed.foraging': 8, 'speed.hunter': 8 } } }],
  cinderbrand: ['Cinderbrand', { slot: 'weapon', lv: 80, rarity: 'legendary', desc: 'Struck from the heart of the Colossus before it cooled.', text: '35% chance to set the foe alight, +8% melee damage', eq: { style: 'melee', kind: 'sword', speed: 2400, acc: 106, str: 108, passive: ['burn', 35], mods: { 'dmg.melee': 8 } } }],
  heart_of_ignarok: ['Heart of Smoulderhorn', { slot: 'amulet', lv: 80, rarity: 'legendary', desc: 'Magma, politely contained.', text: '+10% damage, +5% critical chance', eq: { mods: { 'dmg.all': 10, crit: 5 } } }],
  molten_gauntlets: ['Molten Gauntlets', { slot: 'gloves', lv: 78, rarity: 'legendary', desc: 'Do not shake hands.', text: '+6% attack speed, smithing is 10% faster', eq: { def: [16, 16, 10], mods: { atkspeed: 6, 'speed.smithing': 10 } } }],
  ember_plate: ['Emberplate', { slot: 'body', lv: 80, rarity: 'legendary', desc: 'It has its own weather.', text: '60% less damage from fire, reflects 12% of melee damage', eq: { def: [86, 88, 50], mods: { 'ward.ember': 60, thorns: 12 } } }],
  crown_of_hours: ['Crown of Hours', { slot: 'head', lv: 86, rarity: 'legendary', desc: "Ysolde's own. It is always one minute before.", text: 'Everything you do is 5% faster', eq: { def: [40, 40, 44], mods: { 'speed.all': 5, atkspeed: 5 } } }],
  empress_edge: ["Empress's Edge", { slot: 'weapon', lv: 86, rarity: 'legendary', desc: 'It cut the Meridian. It can cut you.', text: 'Ignores 30% of armour, +10% critical chance', eq: { style: 'melee', kind: 'sword', speed: 2400, acc: 122, str: 120, passive: ['pierce', 30], mods: { crit: 10 } } }],
  hollow_regalia: ['Hollow Regalia', { slot: 'body', lv: 86, rarity: 'legendary', desc: 'Court dress for a court that is not coming back.', text: '+12% magic damage, 6% damage reduction', eq: { for: 'magic', acc: 56, str: 14, def: [48, 48, 96], mods: { 'dmg.magic': 12, dr: 6 } }, req: { magic: 86 } }],
  // what Dulcie Thrum has got on the hook by the door, and what Lull has got up one sleeve
  nuisance: ['Nuisance', { slot: 'weapon', lv: 15, rarity: 'uncommon', desc: 'The little one. She used to open letters with it.', text: 'Rage builds 10% faster', eq: { style: 'melee', kind: 'battleaxe', speed: 2800, acc: 19, str: 24, mods: { rage: 10 } }, req: { berserking: 15 } }],
  grievance: ['Grievance', { slot: 'weapon', lv: 40, rarity: 'rare', desc: 'It has been polished every night for forty years, by somebody thinking about something else.', text: 'Rage builds 15% faster, and +15% damage to foes above half health', eq: { style: 'melee', kind: 'battleaxe', speed: 2800, acc: 45, str: 58, passive: ['cleave', 15], mods: { rage: 15 } }, req: { berserking: 40 } }],
  grudge: ['Grudge', { slot: 'weapon', lv: 65, rarity: 'epic', desc: 'You do not put it down. That is how you can tell.', text: 'Rage builds 20% faster, and you hit 5% harder while you are berserk', eq: { style: 'melee', kind: 'battleaxe', speed: 2800, acc: 80, str: 106, mods: { rage: 20, 'fury.dmg': 5 } }, req: { berserking: 65 } }],
  vendetta: ['Vendetta', { slot: 'weapon', lv: 90, rarity: 'legendary', desc: 'One side is for them. The other side is also for them.', text: 'Foes below 20% health take double damage. Rage builds 25% faster, and you hit 10% harder while you are berserk', eq: { style: 'melee', kind: 'battleaxe', speed: 2800, acc: 124, str: 162, passive: ['execute', 20], mods: { rage: 25, 'fury.dmg': 10 } }, req: { berserking: 90 } }],
  hint: ['Hint', { slot: 'weapon', lv: 15, rarity: 'uncommon', desc: 'So small that most people do not take it.', text: 'Your first blow does 15% more damage', eq: { style: 'melee', kind: 'dagger', speed: 1700, acc: 21, str: 13, mods: { unseen: 15 } }, req: { assassination: 15 } }],
  rumour: ['Rumour', { slot: 'weapon', lv: 40, rarity: 'rare', desc: 'It gets round. Nobody can say where it started.', text: '20% chance to poison, and your first blow does 25% more damage', eq: { style: 'melee', kind: 'dagger', speed: 1700, acc: 52, str: 32, passive: ['poison', 20], mods: { unseen: 25 } }, req: { assassination: 40 } }],
  dark_secret: ['Dark Secret', { slot: 'weapon', lv: 65, rarity: 'epic', desc: 'Everybody has got one. This one has got you.', text: '18% chance to strike twice, and your first blow does 35% more damage', eq: { style: 'melee', kind: 'dagger', speed: 1700, acc: 90, str: 57, passive: ['twin', 18], mods: { unseen: 35 } }, req: { assassination: 65 } }],
  scandal: ['Scandal', { slot: 'weapon', lv: 90, rarity: 'legendary', desc: 'By the time that anybody hears about it, it is far too late to do anything.', text: '25% chance to strike twice. Your first blow does 50% more damage, and you finish foes off from further away', eq: { style: 'melee', kind: 'dagger', speed: 1700, acc: 140, str: 90, passive: ['twin', 25], mods: { unseen: 50, finish: 2 } }, req: { assassination: 90 } }],
  last_lantern: ['The Last Lantern', { slot: 'shield', lv: 72, rarity: 'legendary', desc: 'He kept it lit for someone. It might have been you.', text: '+15% rare find, +10% Slayer experience', eq: { def: [30, 30, 44], mods: { rare: 15, 'xp.slayer': 10 } } }],
  mycelial_wand: ['Mycelial Wand', { slot: 'weapon', lv: 66, rarity: 'epic', desc: 'It is a very small part of something very large.', text: 'Heals 6% of the damage it deals, 20% chance to poison', eq: { style: 'magic', kind: 'staff', speed: 2600, twoHand: true, acc: 80, str: 28, passive: ['poison', 20], mods: { lifesteal: 6 } } }],
  starfall: ['Starfall', { slot: 'weapon', lv: 93, rarity: 'mythic', desc: 'Each arrow arrives slightly before it is loosed.', text: 'Every fifth arrow falls as a star for triple damage', eq: { style: 'ranged', kind: 'longbow', speed: 2800, twoHand: true, acc: 150, str: 150, passive: ['starfall', 5] } }],
  halo_of_the_ninth: ['Halo of the Ninth', { slot: 'head', lv: 93, rarity: 'mythic', desc: 'The ninth star went out. This is where it went.', text: '+8% experience in everything, +10% health', eq: { def: [46, 48, 52], mods: { 'xp.all': 8, 'hp.pct': 10 } } }],
  aegis_of_dawn: ['Aegis of Dawn', { slot: 'shield', lv: 94, rarity: 'mythic', desc: 'The first light, kept.', text: '10% damage reduction, +50% regeneration', eq: { def: [104, 100, 84], mods: { dr: 10, regen: 50 } } }],
  worldender: ['Worldender', { slot: 'weapon', lv: 98, rarity: 'divine', desc: 'The other half of the blow that broke the world.', text: 'Every third strike ruptures the foe for double damage. +12% damage', eq: { style: 'melee', kind: 'greatsword', speed: 3400, twoHand: true, acc: 175, str: 270, passive: ['rupture', 3], mods: { 'dmg.all': 12 } } }],
  voidheart: ['Voidheart', { slot: 'amulet', lv: 97, rarity: 'divine', desc: 'Where the Unwoven kept what it took.', text: '+14% damage, heals 4% of damage dealt, +10% rare find', eq: { mods: { 'dmg.all': 14, lifesteal: 4, rare: 10 } } }],
  cloak_of_unmaking: ['Cloak of Unmaking', { slot: 'cape', lv: 96, rarity: 'mythic', desc: 'The hem is not there yet.', text: '+10% dodge, 6% damage reduction', eq: { def: [28, 28, 34], mods: { evade: 10, dr: 6 } } }],
  riftwalker_boots: ['Riftwalker Boots', { slot: 'boots', lv: 92, rarity: 'legendary', desc: 'Left foot here, right foot elsewhere.', text: '+7% attack speed, everything you do is 3% faster', eq: { def: [20, 20, 22], mods: { atkspeed: 7, 'speed.all': 3 } } }],
  slayers_visage: ["Slayer's Visage", { slot: 'head', lv: 60, rarity: 'epic', desc: 'The Lantern Order gives one to anyone who will wear it.', text: '+15% damage and accuracy on contracts', eq: { def: [30, 30, 28], mods: { 'dmg.slayer': 15, 'acc.slayer': 15 } }, req: { slayer: 55 } }],
  slayers_ring: ["Slayer's Ring", { slot: 'ring', lv: 40, rarity: 'rare', desc: 'It tightens when something worth killing is close.', text: '+8% Slayer experience, +10% Slayer Marks', eq: { mods: { 'xp.slayer': 8, 'slayer.marks': 10 } }, req: { slayer: 35 } }],
  ring_of_fortune: ['Ring of Fortune', { slot: 'ring', lv: 50, rarity: 'legendary', desc: 'Found at the bottom of a casket, where the best things hide.', text: '+15% rare find, +10% gold', eq: { mods: { rare: 15, 'gold.all': 10 } } }],
  ring_of_the_wanderer: ['Ring of the Wanderer', { slot: 'ring', lv: 20, rarity: 'epic', desc: 'Worn smooth by every road in the realm.', text: '+5% experience in everything, cartography is 15% faster', eq: { mods: { 'xp.all': 5, 'speed.cartography': 15 } } }],
  echo_blade: ['Echo Blade', { slot: 'weapon', lv: 95, rarity: 'mythic', desc: 'You have held this before. You will hold it again.', text: 'Every strike has a 25% chance to echo', eq: { style: 'melee', kind: 'sword', speed: 2400, acc: 152, str: 148, passive: ['twin', 25] } }],
  echo_mantle: ['Echo Mantle', { slot: 'cape', lv: 95, rarity: 'mythic', desc: 'It moves a moment after you do.', text: '+8% damage, +8% health', eq: { def: [30, 30, 30], mods: { 'dmg.all': 8, 'hp.pct': 8 } } }],
  wardens_plate: ["Warden's Plate", { slot: 'body', lv: 76, rarity: 'legendary', desc: "Issued to the Empress's guard, who are still on duty.", text: '+10% health, 5% damage reduction', eq: { def: [90, 92, 52], mods: { 'hp.pct': 10, dr: 5 } } }],
  moonsilk_mantle: ['Moonsilk Mantle', { slot: 'cape', lv: 48, rarity: 'epic', desc: 'Sewn by lamplight, for the dark.', text: '+6% magic damage, artisan skills are 4% faster', eq: { def: [8, 8, 16], mods: { 'dmg.magic': 6, 'speed.artisan': 4 } } }],
  hindhorn: ['Hindhorn', { slot: 'weapon', lv: 24, rarity: 'rare', desc: 'One tine of the Crooked Hind. It is still looking for the rest of her.', text: 'The first blow on each foe cannot miss and lands for 140% more', eq: { style: 'melee', kind: 'spear', speed: 2500, acc: 30, str: 30, passive: ['first', 140] } }],
  dapple_cloak: ['Dapple Cloak', { slot: 'cape', lv: 24, rarity: 'rare', desc: 'Stand among leaves and people start talking about you as if you had left.', text: '+4% dodge, hunting and ranching are 6% faster', eq: { def: [6, 8, 6], mods: { evade: 4, 'speed.hunter': 6, 'speed.ranching': 6 } } }],
  mimic_lid: ["Mimic's Lid", { slot: 'shield', lv: 36, rarity: 'rare', desc: 'It bites the hand that holds it, but only in a friendly way.', text: '+20% gold from monsters, reflects 6% of melee damage', eq: { def: [30, 26, 20], mods: { 'gold.monster': 20, thorns: 6 } } }],
  ringmasters_hat: ["Ringmaster's Hat", { slot: 'head', lv: 50, rarity: 'epic', desc: 'There is something alive in it. It takes requests.', text: '+8% gold, +25% earnings from performing', eq: { def: [20, 20, 24], mods: { 'gold.all': 8, 'gold.minstrelsy': 25 } } }],
  knife_wheel: ["Knife-Thrower's Wheel", { slot: 'weapon', lv: 50, rarity: 'epic', desc: 'The volunteer was very brave. The volunteer was a mannequin.', text: 'Always comes back. 40% chance to strike again for half damage', eq: { style: 'ranged', kind: 'chakram', speed: 2100, noAmmo: true, acc: 58, str: 46, passive: ['bounce', 40] } }],
  brass_knocker: ['Brass Knocker', { slot: 'weapon', lv: 56, rarity: 'epic', desc: 'It came off a very large door. Something will want it back.', text: '14% chance to stun for 2 seconds, +4% accuracy', eq: { style: 'melee', kind: 'mace', speed: 2800, acc: 66, str: 74, passive: ['stun', 14], mods: { 'acc.melee': 4 } } }],
  foremans_handshake: ["Foreman's Handshake", { slot: 'weapon', lv: 58, rarity: 'epic', desc: 'Firm.', text: '+6% damage for each hit in a row, up to +60%', eq: { style: 'melee', kind: 'claws', speed: 1600, twoHand: true, acc: 72, str: 44, passive: ['combo', 6] } }],
  punch_card: ['Punch Card', { slot: 'amulet', lv: 55, rarity: 'epic', desc: 'Two hundred and eleven years without a day off. It is one hole short of a free one.', text: 'Making things is 8% faster', eq: { mods: { 'speed.artisan': 8 } } }],
  choir_wand: ['Wand of the Drowned Choir', { slot: 'weapon', lv: 74, rarity: 'epic', desc: 'It hums the alto part.', text: '30% chance that a spell costs no runes, +4% magic damage', eq: { style: 'magic', kind: 'wand', speed: 2400, acc: 90, str: 25, passive: ['spark', 30], mods: { 'dmg.magic': 4 } } }],
  fathoms_tooth: ["Fathom's Tooth", { slot: 'weapon', lv: 80, rarity: 'legendary', desc: 'He had four hundred. He has asked for this one back twice.', text: 'The first blow on each foe cannot miss and lands for 180% more. +8% melee damage', eq: { style: 'melee', kind: 'spear', speed: 2500, acc: 110, str: 112, passive: ['first', 180], mods: { 'dmg.melee': 8 } } }],
  pearl_diadem: ['Pearl Diadem', { slot: 'head', lv: 80, rarity: 'legendary', desc: 'Worn by the last mayor of the Sunken Reach, who said the water would go down.', text: '+11% magic damage, +40% regeneration', eq: { for: 'magic', acc: 34, str: 8, def: [30, 30, 58], mods: { 'dmg.magic': 11, regen: 40 } }, req: { magic: 80 } }],
  deep_lure: ['Deep Lure', { slot: 'ring', lv: 76, rarity: 'legendary', desc: 'It has a little light on it. Things come to look.', text: 'Fishing and diving are 12% faster, +6% rare find', eq: { mods: { 'speed.fishing': 12, 'speed.diving': 12, rare: 6 } } }],
  ashfall: ['Ashfall', { slot: 'weapon', lv: 90, rarity: 'legendary', desc: 'Swing it and it snows, warmly.', text: '25% chance to drive the foe back a second, +8% melee damage', eq: { style: 'melee', kind: 'halberd', speed: 3700, twoHand: true, acc: 124, str: 236, passive: ['reach', 25], mods: { 'dmg.melee': 8 } }, req: { attack: 90, strength: 90 } }],
  dragonthroat: ['Dragonthroat', { slot: 'weapon', lv: 90, rarity: 'legendary', desc: 'Squeeze gently. It coughs.', text: '35% chance to set the foe alight, +6% ranged damage', eq: { style: 'ranged', kind: 'crossbow', speed: 3100, acc: 124, str: 128, passive: ['burn', 35], mods: { 'dmg.ranged': 6 } } }],
  ashmothers_scale: ["Ashmother's Scale", { slot: 'shield', lv: 88, rarity: 'legendary', desc: 'It is warm on the inside, where the eggs were.', text: '7% damage reduction, 45% less damage from fire', eq: { def: [92, 90, 70], mods: { dr: 7, 'ward.ember': 45 } } }],
  nought: ['Nought', { slot: 'weapon', lv: 99, rarity: 'divine', desc: 'Two hands’ worth of nothing at all, sharpened.', text: '+8% damage for each hit in a row, up to +80%. +12% damage', eq: { style: 'melee', kind: 'claws', speed: 1600, twoHand: true, acc: 190, str: 142, passive: ['combo', 8], mods: { 'dmg.all': 12 } } }],
  comet_wheel: ['Comet Wheel', { slot: 'weapon', lv: 99, rarity: 'divine', desc: 'It goes all the way round. You just have to wait.', text: 'Always comes back. 50% chance to strike again for half damage. +12% ranged damage', eq: { style: 'ranged', kind: 'chakram', speed: 2000, noAmmo: true, acc: 185, str: 184, passive: ['bounce', 50], mods: { 'dmg.ranged': 12 } } }],
  long_count: ['The Long Count', { slot: 'weapon', lv: 99, rarity: 'divine', desc: 'One notch for every star. You add the last one yourself.', text: '45% chance that a spell costs no runes. +15% magic damage', eq: { style: 'magic', kind: 'wand', speed: 2300, acc: 180, str: 44, passive: ['spark', 45], mods: { 'dmg.magic': 15 } } }],
  uncounted_shroud: ['Shroud of the Uncounted', { slot: 'cape', lv: 98, rarity: 'mythic', desc: 'There are names sewn into the lining, in a great many hands.', text: '+8% damage, +8% dodge, +4% experience in everything', eq: { def: [34, 34, 40], mods: { 'dmg.all': 8, evade: 8, 'xp.all': 4 } } }],
  // ------------------------------------------------------------ down the Old Well
  bucket_helm: ['Bucket Helm', { slot: 'head', lv: 44, rarity: 'rare', desc: 'It is a bucket. It has stopped four hundred pennies, and it only rings a little.', text: '+6% health, reflects 8% of melee damage', eq: { acc: 4, str: 4, def: [32, 30, 18], mods: { 'hp.pct': 6, thorns: 8 } } }],
  wishbone: ['Wishbone', { slot: 'ring', lv: 45, rarity: 'epic', desc: 'You got the bigger half. You never found out what the other person wanted.', text: '+12% rare find, +4% gold', eq: { mods: { rare: 12, 'gold.all': 4 } } }],
  folded_wings: ['Folded Wings', { slot: 'cape', lv: 46, rarity: 'epic', desc: 'Forty small wishes, sewn together by the corners. They still pull a bit when the window is open.', text: '+5% dodge, gathering is 4% faster', eq: { def: [8, 14, 12], mods: { evade: 5, 'speed.gathering': 4 } } }],
  red_tape: ['Red Tape', { slot: 'gloves', lv: 50, rarity: 'epic', desc: 'Wound twice round each hand. Nothing gets past it, and nothing gets done quickly, except by you.', text: '4% damage reduction, making things is 3% faster', eq: { def: [12, 12, 12], mods: { dr: 4, 'speed.artisan': 3 } } }],
  loophole: ['The Loophole', { slot: 'amulet', lv: 50, rarity: 'epic', desc: 'If you hold it up and look through it, there is a way round.', text: '+7% damage, +3% dodge', eq: { mods: { 'dmg.all': 7, evade: 3 } } }],
  letter_opener: ['The Letter Opener', { slot: 'weapon', lv: 52, rarity: 'epic', desc: 'For letters, mostly. The post has been getting worse.', text: '32% chance to strike twice', eq: { style: 'melee', kind: 'dagger', speed: 1800, acc: 68, str: 44, passive: ['twin', 32] } }],
  seal_of_refusal: ['Seal of Refusal', { slot: 'shield', lv: 52, rarity: 'epic', desc: 'A rubber stamp the size of a door. It says NO, backwards, until you use it.', text: '7% damage reduction, +5% damage to bosses', eq: { def: [54, 48, 38], mods: { dr: 7, 'dmg.boss': 5 } } }],
  quill_of_appeal: ['Quill of Appeal', { slot: 'weapon', lv: 52, rarity: 'epic', desc: 'Nobody had ever asked it to reconsider. It was very easily persuaded.', text: '28% chance that a spell costs no runes, +4% magic damage', eq: { style: 'magic', kind: 'wand', speed: 2400, acc: 64, str: 18, passive: ['spark', 28], mods: { 'dmg.magic': 4 } } }],
  mornings_edge: ['Morning’s Edge', { slot: 'weapon', lv: 99, rarity: 'divine', desc: 'There had never been a morning down there. This is the sharp end of the first one.', text: '+40% damage to foes above half health. +12% melee damage', eq: { style: 'melee', kind: 'sword', speed: 2400, acc: 186, str: 208, passive: ['cleave', 40], mods: { 'dmg.melee': 12 } } }],
  last_match: ['The Last Match', { slot: 'weapon', lv: 99, rarity: 'divine', desc: 'There was one left in the box.', text: 'Ignores 55% of armour, and leaves a hand free for a shield. +12% ranged damage', eq: { style: 'ranged', kind: 'crossbow', speed: 3000, acc: 184, str: 236, passive: ['pierce', 55], mods: { 'dmg.ranged': 12 } } }],
  the_wick: ['The Wick', { slot: 'weapon', lv: 99, rarity: 'divine', desc: 'Everything else about the lamp was finished. This was the bit that they went back for.', text: '45% chance to set the target alight. +15% magic damage', eq: { style: 'magic', kind: 'staff', speed: 2700, twoHand: true, acc: 194, str: 56, passive: ['burn', 45], mods: { 'dmg.magic': 15 } } }],
  want_not: ['Want-Not', { slot: 'shield', lv: 99, rarity: 'divine', desc: 'It is the lid of a very large, very empty box.', text: '8% damage reduction, +10% health, heals 2% of damage dealt', eq: { def: [118, 114, 100], mods: { dr: 8, 'hp.pct': 10, lifesteal: 2 } } }],
  ring_of_enough: ['The Ring of Enough', { slot: 'ring', lv: 99, rarity: 'divine', desc: 'You put it on, and for a moment there is nothing else that you want.', text: '+8% damage, +8% health, everything you do is 2% faster', eq: { mods: { 'dmg.all': 8, 'hp.pct': 8, 'speed.all': 2 } } }],
  landing_light: ['The Landing Light', { slot: 'amulet', lv: 98, rarity: 'mythic', desc: 'It is left on so that nobody has to ask.', text: '+7% experience in everything, +10% rare find, +40% regeneration', eq: { mods: { 'xp.all': 7, rare: 10, regen: 40 } } }],
  stair_slippers: ['Stair Slippers', { slot: 'boots', lv: 96, rarity: 'mythic', desc: 'One step ahead of whatever is behind you. They are tartan.', text: '+8% dodge, +5% attack speed, +4% damage', eq: { def: [24, 24, 26], mods: { evade: 8, atkspeed: 5, 'dmg.all': 4 } } }],
  // ------------------------------------------------------------ from the Keepers of the Eternal Trials, one each
  spare_key: ['The Spare Key', { slot: 'ring', lv: 60, rarity: 'epic', desc: 'Everybody tells you where they keep it. Nobody has ever needed to use it.', text: '+6% damage to bosses, +6% rare find', eq: { mods: { 'dmg.boss': 6, rare: 6 } } }],
  long_scarf: ['The Long Scarf', { slot: 'cape', lv: 68, rarity: 'legendary', desc: 'Knitted by somebody who was told to stop when it was long enough, and then never told.', text: 'Food heals 12% more, +6% health', eq: { def: [16, 18, 22], mods: { 'food.heal': 12, 'hp.pct': 6 } } }],
  looking_glass: ['The Looking Glass', { slot: 'shield', lv: 76, rarity: 'legendary', desc: 'Whatever is coming at you gets to see how it looks.', text: '6% damage reduction, reflects 18% of melee damage', eq: { def: [84, 80, 74], mods: { dr: 6, thorns: 18 } } }],
  library_card: ['The Library Card', { slot: 'amulet', lv: 84, rarity: 'legendary', desc: 'It lets you borrow anything. There are eleven thousand years of fines on it.', text: 'Prayers use 30% less faith, +9% damage', eq: { mods: { 'prayer.cost': -30, 'dmg.all': 9 } } }],
  breakage: ['Breakage', { slot: 'weapon', lv: 92, rarity: 'mythic', desc: 'You break it, you buy it. It has never said what happens if it breaks you.', text: '+20% critical chance, +10% melee damage', eq: { style: 'melee', kind: 'greatsword', speed: 3600, twoHand: true, acc: 136, str: 262, passive: ['crit', 20], mods: { 'dmg.melee': 10 } }, req: { attack: 92, strength: 92 } }],
  tea_cosy: ['The Tea Cosy', { slot: 'head', lv: 99, rarity: 'mythic', desc: 'It is a tea cosy. You have fought sixty floors for a tea cosy. It is a very good one.', text: '+10% health, +80% regeneration, 35% less damage from fire', eq: { acc: 20, str: 8, def: [58, 58, 58], mods: { 'hp.pct': 10, regen: 80, 'ward.ember': 35 } } }],
  ballroom_fan: ['The Ballroom Fan', { slot: 'weapon', lv: 105, rarity: 'divine', desc: 'There are forty things that a lady can say with a fan. This one only knows one of them.', text: 'Always comes back. 45% chance to strike twice. +12% ranged damage', eq: { style: 'ranged', kind: 'chakram', speed: 2000, noAmmo: true, acc: 198, str: 192, passive: ['twin', 45], mods: { 'dmg.ranged': 12 } } }],
  springheels: ['Springheels', { slot: 'boots', lv: 112, rarity: 'divine', desc: 'You do not so much walk as happen further along.', text: '+10% dodge, +8% attack speed, +5% damage', eq: { def: [34, 34, 36], mods: { evade: 10, atkspeed: 8, 'dmg.all': 5 } } }],
  long_view: ['The Long View', { slot: 'weapon', lv: 120, rarity: 'divine', desc: 'You can see your house from here. You can hit it, too.', text: 'The first spell on each foe cannot miss and lands for 220% more. +18% magic damage', eq: { style: 'magic', kind: 'staff', speed: 2700, twoHand: true, acc: 236, str: 70, passive: ['first', 220], mods: { 'dmg.magic': 18 } } }],
  climbers_coat: ['The First Climber’s Coat', { slot: 'body', lv: 130, rarity: 'divine', desc: 'She said that she would not be needing it. She was quite warm, where she was going, which was down.', text: '+12% damage, +12% health, 6% damage reduction, +4% experience in everything', eq: { acc: 46, str: 18, def: [184, 184, 178], mods: { 'dmg.all': 12, 'hp.pct': 12, dr: 6, 'xp.all': 4 } } }],
  travellers_cloak: ["Traveller's Cloak", { slot: 'cape', lv: 1, rarity: 'common', desc: 'It was around your shoulders when they found you.', text: '+2% experience in everything', eq: { def: [2, 2, 2], mods: { 'xp.all': 2 } } }],
}
// what the four big ones leave behind: a set of armour each, that suits every way of fighting, and one weapon for each of them
for (const p of PIECES) {
  const set = RAID_SETS.find((x) => x.parts.includes(p.id)), P = power(p.lv), W = p.weapon && WEAPONS[p.weapon], share = p.kind === 'head' ? 0.18 : p.kind === 'body' ? 0.33 : 0.25, G = guard(p.lv) * share
  const eq: Partial<Equip> =
    W ? { style: 'melee', kind: W.kind, speed: W.speed, twoHand: W.twoHand, acc: R(P * W.acc * 1.06), str: R(P * W.str * 1.06) }
    : p.id === 'used_harpoon' ? { style: 'ranged', kind: 'chakram', speed: CHAKRAM.speed, noAmmo: true, acc: R(P * CHAKRAM.acc * 1.05), str: R(P * CHAKRAM.str * 1.05) }
    : p.kind === 'ranged' ? { style: 'ranged', kind: 'longbow', speed: 2700, twoHand: true, acc: R(P * 1.15), str: R(P * 1.08) }
    : p.id === 'bottled_storm' ? { style: 'magic', kind: 'wand', speed: WAND.speed, acc: R(P * WAND.acc * 1.05), str: R(p.lv * 0.32 + 2) }
    : p.kind === 'magic' ? { style: 'magic', kind: 'staff', speed: 2700, twoHand: true, acc: R(P * 1.14), str: R(p.lv * 0.36 + 3) }
    : { acc: R(P * share * 0.42), str: R(P * share * 0.17), def: [R(G), R(G * 1.02), R(G * 0.92)], ...(set && { set: set.id }) }
  U[p.id] = [p.name, { slot: p.kind === 'head' || p.kind === 'body' || p.kind === 'legs' ? p.kind : 'weapon', lv: p.lv, rarity: p.rarity, desc: p.desc, text: p.text, eq: { ...eq, ...(p.passive && { passive: p.passive }), ...(p.mods && { mods: p.mods }) } }]
}
const RV: Record<Rarity, number> = { common: 1, uncommon: 3, rare: 9, epic: 24, legendary: 60, mythic: 150, divine: 400 }
for (const [id, [name, u]] of Object.entries(U)) {
  const w = u.slot === 'weapon'
  const req = u.req ?? (u.lv <= 1 ? {} : w ? (u.eq.style === 'ranged' ? { ranged: u.lv } : u.eq.style === 'magic' ? { magic: u.lv } : { attack: u.lv }) : u.slot === 'ring' || u.slot === 'amulet' ? { hitpoints: u.lv } : { defence: u.lv })
  add(id, name, w ? 'weapon' : u.slot === 'ring' || u.slot === 'amulet' ? 'jewellery' : 'armour', u.rarity, u.value ?? (40 + u.lv * u.lv * 2.4) * RV[u.rarity] * 0.5, u.desc, { tier: u.lv, equip: { slot: u.slot, req, passiveText: u.text, tier: u.lv, ...u.eq } as Equip, ...(PIECES.some((p) => p.id === id) && { untradeable: true }) })
}

export const UNIQUE_IDS = Object.keys(U)
export const isItem = (id: string) => id in ITEMS
