/** The 41 playable skills: what they are for, what mastery gives, and what the cape does. */
import type { Mods, SkillDef, SkillId } from '../engine/types'

const gather = (id: SkillId, thing: string, step50: [Mods, string]): Pick<SkillDef, 'mastery' | 'pool'> => ({
  mastery: {
    per: { [`double.${id}`]: 0.25 }, perText: `+0.25% chance of double ${thing} per level`,
    steps: [
      { level: 20, mods: { [`speed.${id}`]: 3 }, text: '3% faster' },
      { level: 40, mods: step50[0], text: step50[1] },
      { level: 60, mods: { [`speed.${id}`]: 4 }, text: '4% faster' },
      { level: 80, mods: { rare: 10 }, text: '+10% rare find here' },
      { level: 99, mods: { [`double.${id}`]: 10, [`speed.${id}`]: 3 }, text: '+10% double chance, 3% faster and a gilded card' },
    ],
  },
  pool: [
    { pct: 10, mods: { [`mastery.${id}`]: 5 }, text: '+5% mastery experience' },
    { pct: 25, mods: { [`xp.${id}`]: 5 }, text: '+5% skill experience' },
    { pct: 50, mods: { [`speed.${id}`]: 5 }, text: 'Everything here is 5% faster' },
    { pct: 95, mods: { [`double.${id}`]: 8 }, text: '+8% chance of double yields' },
  ],
})
const make = (id: SkillId): Pick<SkillDef, 'mastery' | 'pool'> => ({
  mastery: {
    per: { [`save.${id}`]: 0.2 }, perText: '+0.2% chance to keep your materials per level',
    steps: [
      { level: 20, mods: { [`speed.${id}`]: 3 }, text: '3% faster' },
      { level: 40, mods: { [`double.${id}`]: 5 }, text: '+5% chance to make two' },
      { level: 60, mods: { [`speed.${id}`]: 4 }, text: '4% faster' },
      { level: 80, mods: { [`double.${id}`]: 5 }, text: '+5% chance to make two' },
      { level: 99, mods: { [`save.${id}`]: 8, [`speed.${id}`]: 5 }, text: '+8% to keep materials, 5% faster and a gilded card' },
    ],
  },
  pool: [
    { pct: 10, mods: { [`mastery.${id}`]: 5 }, text: '+5% mastery experience' },
    { pct: 25, mods: { [`xp.${id}`]: 5 }, text: '+5% skill experience' },
    { pct: 50, mods: { [`save.${id}`]: 6 }, text: '+6% chance to keep materials' },
    { pct: 95, mods: { [`double.${id}`]: 6 }, text: '+6% chance to make two' },
  ],
})

export const SKILLS: SkillDef[] = [
  { id: 'woodcutting', name: 'Woodcutting', kind: 'gathering', verb: 'Chopping', colour: '#6f9a4a', desc: 'Fell trees for logs. Everything from arrows to houses starts here.', ...gather('woodcutting', 'logs', [{ nest: 50 }, 'Birds’ nests are 50% more common']), cape: { mods: { 'double.woodcutting': 10, nest: 100 }, text: '+10% double logs and twice the birds’ nests' } },
  { id: 'mining', name: 'Mining', kind: 'gathering', verb: 'Mining', colour: '#8d8f9c', desc: 'Break rock for ore, coal and the occasional gem.', ...gather('mining', 'ore', [{ gems: 50 }, 'Gems are 50% more common']), cape: { mods: { 'double.mining': 10, gems: 100 }, text: '+10% double ore and twice the gems' } },
  { id: 'fishing', name: 'Fishing', kind: 'gathering', verb: 'Fishing', colour: '#4f8fb8', desc: 'Pull dinner, and now and then treasure, from the water.', ...gather('fishing', 'catches', [{ rare: 15 }, '+15% rare find here']), cape: { mods: { 'speed.fishing': 10 }, text: 'Fishing is 10% faster' } },
  { id: 'foraging', name: 'Foraging', kind: 'gathering', verb: 'Foraging', colour: '#9cae4c', desc: 'Berries, flax, honey, cocoons and flowers that should not exist.', ...gather('foraging', 'finds', [{ seeds: 50 }, 'Seeds are 50% more common']), cape: { mods: { 'double.foraging': 12 }, text: '+12% double finds' } },
  { id: 'hunter', name: 'Hunter', kind: 'gathering', verb: 'Tracking', colour: '#a5743f', desc: 'Track game for meat, hides and feathers.', ...gather('hunter', 'catches', [{ 'success.hunter': 5 }, '+5% catch rate']), cape: { mods: { 'success.hunter': 10, 'double.hunter': 6 }, text: '+10% catch rate and +6% double catches' } },
  { id: 'archaeology', name: 'Archaeology', kind: 'gathering', verb: 'Excavating', colour: '#b99a5c', desc: 'Dig up what the Sundering buried. Relics are rare, and every one is remembered.', ...gather('archaeology', 'finds', [{ rare: 15 }, '+15% rare find here']), cape: { mods: { rare: 8 }, text: '+8% rare find everywhere' } },
  { id: 'farming', name: 'Farming', kind: 'gathering', verb: 'Tending', colour: '#7fae3d', desc: 'Plant it, leave it, come back. Crops grow in real time, whatever else you do.', cape: { mods: { 'farm.yield': 20 }, text: '+20% harvests' } },
  { id: 'thieving', name: 'Thieving', kind: 'special', verb: 'Stealing', colour: '#7a6a96', desc: 'Gold, goods and the risk of being punched. Get caught and you lose time and health.', mastery: { per: { 'success.thieving': 0.2 }, perText: '+0.2% success per level', steps: [{ level: 20, mods: { 'gold.thieving': 10 }, text: '+10% stolen gold' }, { level: 40, mods: { 'speed.thieving': 4 }, text: '4% faster' }, { level: 60, mods: { 'gold.thieving': 15 }, text: '+15% stolen gold' }, { level: 80, mods: { rare: 15 }, text: '+15% rare find here' }, { level: 99, mods: { 'gold.thieving': 25, 'double.thieving': 10 }, text: '+25% stolen gold, +10% double loot and a gilded card' }] }, pool: [{ pct: 10, mods: { 'mastery.thieving': 5 }, text: '+5% mastery experience' }, { pct: 25, mods: { 'xp.thieving': 5 }, text: '+5% skill experience' }, { pct: 50, mods: { 'success.thieving': 4 }, text: '+4% success' }, { pct: 95, mods: { 'gold.thieving': 15 }, text: '+15% stolen gold' }], cape: { mods: { 'gold.thieving': 25 }, text: '+25% stolen gold' } },
  { id: 'cartography', name: 'Cartography', kind: 'special', verb: 'Surveying', colour: '#c2a25a', desc: 'Survey the realm to uncover hidden places, and follow treasure maps to whatever they mark.', ...gather('cartography', 'finds', [{ maps: 30 }, 'Treasure maps are 30% more common']), cape: { mods: { maps: 50, 'expedition.speed': 10 }, text: '+50% treasure maps and 10% faster expeditions' } },

  { id: 'beekeeping', name: 'Beekeeping', kind: 'gathering', verb: 'Tending hives', colour: '#e0a52c', desc: 'Honey, wax and the occasional sting. Every region’s bees make something different.', ...gather('beekeeping', 'honey', [{ 'success.beekeeping': 8 }, 'Stung 8% less often']), cape: { mods: { 'double.beekeeping': 12, 'success.beekeeping': 10 }, text: '+12% double honey, and the bees know you by now' } },
  { id: 'ranching', name: 'Ranching', kind: 'gathering', verb: 'Herding', colour: '#b98a5a', desc: 'Hens, goats, geese and stranger herds. They are fed, brushed and talked to, and they pay their way.', ...gather('ranching', 'produce', [{ 'pet.xp': 5 }, 'Pets learn 5% faster while you ranch']), cape: { mods: { 'double.ranching': 12, 'pet.xp': 15 }, text: '+12% double produce and pets learn 15% faster' } },
  { id: 'diving', name: 'Diving', kind: 'gathering', verb: 'Diving', colour: '#2f8f9c', desc: 'Hold your breath. Sand, kelp, pearls and the things ships were carrying when they stopped.', ...gather('diving', 'finds', [{ 'success.diving': 6 }, '+6% breath']), cape: { mods: { 'success.diving': 12, 'double.diving': 8 }, text: '+12% breath and +8% double finds' } },
  { id: 'stargazing', name: 'Stargazing', kind: 'gathering', verb: 'Watching the sky', colour: '#5a62b8', desc: 'Sit still, look up, and catch what comes off the sky. A patient eye also finds fallen stars.', ...gather('stargazing', 'dust', [{ 'star.find': 25 }, 'Fallen stars are found 25% more often']), cape: { mods: { 'double.stargazing': 10, 'star.find': 50 }, text: '+10% double dust and half as many fallen stars again' } },
  { id: 'sailing', name: 'Sailing', kind: 'special', verb: 'Under sail', colour: '#3f78a8', desc: 'Run cargo along the coast and past it. The better you sail, the further your own ship can be sent.', ...gather('sailing', 'cargo', [{ maps: 20 }, 'Treasure maps are 20% more common']), cape: { mods: { 'double.sailing': 10, 'voyage.speed': 15 }, text: '+10% double cargo and voyages are 15% quicker' } },

  { id: 'taming', name: 'Taming', kind: 'gathering', verb: 'Making friends', colour: '#5f8a4a', desc: 'Sit still, hold your hand out, and wait. Wild things come when they are ready, and leave you something when they go.', ...gather('taming', 'gifts', [{ 'success.taming': 6 }, '+6% trust']), cape: { mods: { 'pet.xp': 30, 'success.taming': 10 }, text: 'Pets learn 30% faster, and +10% trust from wild beasts' } },
  { id: 'firemaking', name: 'Firemaking', kind: 'artisan', verb: 'Burning', colour: '#d4702c', desc: 'Burn logs for ash and charcoal. Every fire keeps your Hearthfire going, which raises all experience.', ...make('firemaking'), cape: { mods: { hearth: 2 }, text: 'Hearthfire gives a further +2% experience' } },
  { id: 'cooking', name: 'Cooking', kind: 'artisan', verb: 'Cooking', colour: '#c98a3c', desc: 'Turn catches and crops into food that heals, and dishes that do rather more.', mastery: { per: { 'success.cooking': 0.3, 'save.cooking': 0.1 }, perText: '+0.3% success and +0.1% chance to keep ingredients per level', steps: [{ level: 20, mods: { 'speed.cooking': 4 }, text: '4% faster' }, { level: 40, mods: { 'double.cooking': 5 }, text: '+5% chance to make two' }, { level: 60, mods: { 'success.cooking': 10 }, text: '+10% success' }, { level: 80, mods: { 'double.cooking': 6 }, text: '+6% chance to make two' }, { level: 99, mods: { 'success.cooking': 100, 'double.cooking': 6 }, text: 'Never burns, +6% chance to make two and a gilded card' }] }, pool: make('cooking').pool, cape: { mods: { 'success.cooking': 100, 'food.heal': 10 }, text: 'You never burn food, and food heals 10% more' } },
  { id: 'smithing', name: 'Smithing', kind: 'artisan', verb: 'Forging', colour: '#a4552f', desc: 'Smelt ore into bars and hammer bars into nearly everything sharp.', ...make('smithing'), cape: { mods: { 'save.smithing': 10 }, text: '10% chance to keep your materials' } },
  { id: 'fletching', name: 'Fletching', kind: 'artisan', verb: 'Fletching', colour: '#6d8b52', desc: 'Bows, arrows, staves and rods.', ...make('fletching'), cape: { mods: { 'double.fletching': 15 }, text: '+15% chance to make two' } },
  { id: 'crafting', name: 'Crafting', kind: 'artisan', verb: 'Crafting', colour: '#a8794f', desc: 'Leather, cloth, glass, gems and jewellery.', ...make('crafting'), cape: { mods: { 'save.crafting': 10 }, text: '10% chance to keep your materials' } },
  { id: 'herblore', name: 'Herblore', kind: 'artisan', verb: 'Brewing', colour: '#4f9a72', desc: 'Brew herbs and stranger things into potions. Potions keep working while you are away.', ...make('herblore'), cape: { mods: { 'potion.time': 25 }, text: 'Potions last 25% longer' } },
  { id: 'runecrafting', name: 'Runecrafting', kind: 'artisan', verb: 'Binding', colour: '#6a78c4', desc: 'Bind blank essence into the runes that power every spell.', ...make('runecrafting'), cape: { mods: { 'rune.save': 10 }, text: '10% chance to keep the runes of a spell' } },
  { id: 'construction', name: 'Construction', kind: 'artisan', verb: 'Building', colour: '#96754a', desc: 'Saw planks, build furniture, and raise a house whose every room helps you.', ...make('construction'), cape: { mods: { 'house.discount': 15 }, text: 'Rooms cost 15% less' } },

  { id: 'tailoring', name: 'Tailoring', kind: 'artisan', verb: 'Sewing', colour: '#b05a78', desc: 'Cloth, cloaks, veils and bags. Half of adventuring is not being wet.', ...make('tailoring'), cape: { mods: { 'save.tailoring': 10, evade: 2 }, text: '10% chance to keep your cloth and +2% dodge' } },
  { id: 'brewing', name: 'Brewing', kind: 'artisan', verb: 'Brewing', colour: '#c07a2a', desc: 'Ales, meads and one very good cup of tea. One drink at a time, and each one lasts for hours.', ...make('brewing'), cape: { mods: { 'drink.time': 30 }, text: 'Drinks last 30% longer' } },
  { id: 'glassblowing', name: 'Glassblowing', kind: 'artisan', verb: 'Blowing glass', colour: '#58b0a8', desc: 'Sand, fire and breath. Lenses for stargazers, helmets for divers, windows for people with money.', ...make('glassblowing'), cape: { mods: { 'double.glassblowing': 12 }, text: '+12% chance to make two' } },
  { id: 'enchanting', name: 'Enchanting', kind: 'artisan', verb: 'Enchanting', colour: '#9a5ad0', desc: 'Wands, and sigils to press into the Enchanter’s Table, where they work for you ever after.', ...make('enchanting'), cape: { mods: { 'sigil.power': 10 }, text: 'Your sigils are 10% stronger' } },
  { id: 'tinkering', name: 'Tinkering', kind: 'artisan', verb: 'Tinkering', colour: '#a8683a', desc: 'Springs, gears, traps, crossbows, and things that were not supposed to do that.', ...make('tinkering'), cape: { mods: { 'save.tinkering': 10, crit: 2 }, text: '10% chance to keep your parts and +2% critical chance' } },
  { id: 'inscription', name: 'Inscription', kind: 'artisan', verb: 'Writing', colour: '#7a7466', desc: 'Parchment, ink, sea charts, and scrolls that make you better at whatever you read them before.', ...make('inscription'), cape: { mods: { 'scroll.time': 30 }, text: 'Scrolls last 30% longer' } },
  { id: 'minstrelsy', name: 'Minstrelsy', kind: 'special', verb: 'Performing', colour: '#c85a8c', desc: 'Play for coins, gifts and applause. Everyone within earshot feels a little better, your pets most of all.', mastery: { per: { 'gold.minstrelsy': 0.4 }, perText: '+0.4% earnings per level', steps: [{ level: 20, mods: { 'speed.minstrelsy': 4 }, text: '4% faster' }, { level: 40, mods: { 'gold.minstrelsy': 15 }, text: '+15% earnings' }, { level: 60, mods: { 'speed.minstrelsy': 5 }, text: '5% faster' }, { level: 80, mods: { rare: 15 }, text: '+15% rare gifts here' }, { level: 99, mods: { 'gold.minstrelsy': 30 }, text: '+30% earnings and a gilded card' }] }, pool: [{ pct: 10, mods: { 'mastery.minstrelsy': 5 }, text: '+5% mastery experience' }, { pct: 25, mods: { 'xp.minstrelsy': 5 }, text: '+5% skill experience' }, { pct: 50, mods: { 'gold.minstrelsy': 10 }, text: '+10% earnings' }, { pct: 95, mods: { 'gold.all': 3 }, text: '+3% gold from everything' }], cape: { mods: { 'gold.minstrelsy': 20, 'xp.all': 1 }, text: '+20% earnings and +1% experience in everything' } },
  { id: 'summoning', name: 'Summoning', kind: 'artisan', verb: 'Calling', colour: '#6a5ac8', desc: 'Every beast that ever trusted somebody can be called again. One spirit at a time walks beside you: it helps with your work, and in a fight it bites.', ...make('summoning'), cape: { mods: { 'spirit.time': 30, 'spirit.power': 20 }, text: 'Spirits stay 30% longer and hit 20% harder' } },

  { id: 'attack', name: 'Attack', kind: 'combat', verb: 'Fighting', colour: '#b0503c', desc: 'Accuracy with melee weapons, and the right to wield better ones.', cape: { mods: { 'acc.melee': 6 }, text: '+6% melee accuracy' } },
  { id: 'strength', name: 'Strength', kind: 'combat', verb: 'Fighting', colour: '#4f8a56', desc: 'How hard you hit with a melee weapon.', cape: { mods: { 'dmg.melee': 6 }, text: '+6% melee damage' } },
  { id: 'defence', name: 'Defence', kind: 'combat', verb: 'Fighting', colour: '#5f7fae', desc: 'How often blows miss you, and the armour you can wear.', cape: { mods: { dr: 3 }, text: '3% damage reduction' } },
  { id: 'hitpoints', name: 'Hitpoints', kind: 'combat', verb: 'Fighting', colour: '#c04848', desc: 'How much you can take. Grows with every point of damage you deal.', cape: { mods: { regen: 60 }, text: '+60% regeneration' } },
  { id: 'ranged', name: 'Ranged', kind: 'combat', verb: 'Fighting', colour: '#7a9c3c', desc: 'Accuracy and damage with bows.', cape: { mods: { 'dmg.ranged': 6, 'ammo.save': 20 }, text: '+6% ranged damage, 20% fewer arrows used' } },
  { id: 'magic', name: 'Magic', kind: 'combat', verb: 'Fighting', colour: '#5a68c8', desc: 'Four elements, curses, wards, and an older book nobody should have opened.', cape: { mods: { 'dmg.magic': 6 }, text: '+6% magic damage' } },
  { id: 'prayer', name: 'Prayer', kind: 'combat', verb: 'Praying', colour: '#d9c98a', desc: 'Lay bones to rest for faith, then spend it on blessings in battle.', mastery: undefined, cape: { mods: { 'prayer.cost': -15 }, text: 'Prayers cost 15% less faith' } },
  { id: 'slayer', name: 'Slayer', kind: 'combat', verb: 'Hunting', colour: '#8c3a5a', desc: 'Take contracts from the Lantern Order. Only contracts teach you to fight the worst things in the realm.', cape: { mods: { 'dmg.slayer': 8, 'slayer.marks': 15 }, text: '+8% damage on contracts and +15% Slayer Marks' } },
  { id: 'berserking', name: 'Berserking', kind: 'combat', verb: 'Seeing red', colour: '#c8401c', desc: 'Losing your temper, on purpose. Every blow makes you crosser, and when you are cross enough you stop being careful.', cape: { mods: { 'fury.dmg': 8, 'fury.time': 15 }, text: 'You hit 8% harder while you are berserk, and it lasts 15% longer' } },
  { id: 'assassination', name: 'Assassination', kind: 'combat', verb: 'Out of sight', colour: '#3c4a6a', desc: 'The first blow, from somewhere they were not looking, and the last one, before they can tell anybody.', cape: { mods: { unseen: 25, crit: 2 }, text: 'Your first blow does a further 25% damage, and +2% critical chance' } },
]
export const SKILL = Object.fromEntries(SKILLS.map((s) => [s.id, s])) as Record<SkillId, SkillDef>
export const SKILL_IDS = SKILLS.map((s) => s.id)
export const COMBAT_IDS: SkillId[] = ['attack', 'strength', 'defence', 'hitpoints', 'ranged', 'magic', 'prayer', 'berserking', 'assassination']
export const GATHERING: SkillId[] = ['woodcutting', 'mining', 'fishing', 'foraging', 'hunter', 'archaeology', 'farming', 'beekeeping', 'ranching', 'diving', 'stargazing', 'sailing', 'taming', 'thieving', 'cartography']
export const ARTISAN: SkillId[] = ['firemaking', 'cooking', 'smithing', 'fletching', 'crafting', 'herblore', 'runecrafting', 'construction', 'tailoring', 'brewing', 'glassblowing', 'enchanting', 'tinkering', 'inscription', 'minstrelsy', 'summoning']

/** Skills in the design that are not in this release. They are listed in DEVELOPMENT_STATUS.md, not shown in the game. */
export const PLANNED_SKILLS = ['Tactics', 'Necromancy', 'Pottery', 'Falconry']
