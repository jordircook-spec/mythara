/** Fourteen more trades: what they gather and make. Items here join items.ts; activities here join activities.ts. */
import type { Activity, Drop, Equip, ItemDef, ItemType, Mods, Qty, Rarity, SkillId, SkillReq } from '../engine/types'
import { CHAKRAM, CROSSBOW, WAND, guard, power } from './tiers'

type Make = [string, number, number?]
type Row = [string, string, ItemType, Rarity, number, string, Partial<ItemDef>?]
const R = Math.round
const C = 'common', UC = 'uncommon', RA = 'rare', E = 'epic', L = 'legendary'
export const TRADE_ITEMS: Row[] = [
  // ------------------------------------------------------------ hives
  ['clover_honey', 'Clover Honey', 'resource', C, 14, 'Tastes of a field with nothing wrong in it.'],
  ['beeswax', 'Beeswax', 'resource', C, 11, 'Candles, seals and boots that keep the water out.'],
  ['heather_honey', 'Heather Honey', 'resource', C, 42, 'Dark, slow and a bit opinionated.'],
  ['ember_honey', 'Ember Honey', 'resource', UC, 112, 'The bees that make it nest in warm rock and are in no mood.'],
  ['moon_honey', 'Moon Honey', 'resource', RA, 235, 'Gathered by night. It is silver, and so is your tongue afterwards.'],
  ['star_honey', 'Star Honey', 'resource', E, 480, 'Nobody has worked out which flowers.'],
  ['royal_jelly', 'Royal Jelly', 'resource', E, 850, 'Meant for a queen. She has been told.'],
  // ------------------------------------------------------------ herds
  ['hen_egg', 'Hen’s Egg', 'resource', C, 8, 'Still warm. The hen is still cross.'],
  ['milk', 'Fresh Milk', 'resource', C, 18, 'The goat gave it willingly, in the end.'],
  ['wool', 'Fleece', 'resource', C, 30, 'Smells of sheep, rain and sheep.'],
  ['truffle', 'Black Truffle', 'resource', UC, 96, 'The pig found it. The pig would like that known.'],
  ['moonwool', 'Moonwool', 'resource', RA, 205, 'From sheep that graze only by moonlight, on hills that are only there then.'],
  ['ember_egg', 'Ember Egg', 'resource', RA, 270, 'Hard-boiled when laid.'],
  ['griffin_feather', 'Griffin Feather', 'resource', E, 390, 'As long as your arm, which is what the griffin was after.'],
  ['starwool', 'Starwool', 'resource', L, 640, 'The ram was very calm about it. The ram has seen everything.'],
  // ------------------------------------------------------------ dives
  ['river_sand', 'River Sand', 'resource', C, 5, 'Glass that has not been told yet.'],
  ['kelp', 'Kelp', 'resource', C, 16, 'Long, brown and clingy.'],
  ['pearl', 'Pearl', 'gem', UC, 62, 'An oyster’s way of dealing with irritation. You could learn from it.'],
  ['coral', 'Red Coral', 'resource', UC, 74, 'It was a city, for something small.'],
  ['sea_glass', 'Sea Glass', 'resource', UC, 98, 'A broken bottle, forgiven.'],
  ['black_pearl', 'Black Pearl', 'gem', RA, 250, 'The oyster was really very irritated.'],
  ['trench_coral', 'Trench Coral', 'resource', E, 400, 'It grows towards the dark.'],
  ['drowned_star', 'Drowned Star', 'gem', L, 760, 'It fell in the sea four hundred years ago and has stayed lit out of politeness.'],
  // ------------------------------------------------------------ night watches
  ['moondust', 'Moondust', 'resource', C, 15, 'Hold a dish out and be patient.'],
  ['stardust', 'Stardust', 'resource', UC, 52, 'Gets everywhere. Glitters when you sneeze.'],
  ['comet_ice', 'Comet Ice', 'resource', RA, 148, 'It has been further than you and is tired.'],
  ['aurora_thread', 'Aurora Thread', 'resource', RA, 240, 'Wind it on a wooden bobbin. Metal ones start to sing.'],
  ['eclipse_shard', 'Eclipse Shard', 'resource', E, 430, 'The ring of light from round the edge, once the middle had been thrown away.'],
  // ------------------------------------------------------------ cargo
  ['driftwood', 'Driftwood', 'resource', C, 12, 'Salted, silvered and going nowhere in particular.'],
  ['tea_leaves', 'Tea Leaves', 'resource', C, 17, 'Worth crossing an ocean for. People have.'],
  ['sea_salt', 'Sea Salt', 'resource', C, 21, 'The sea, minus the difficult part.'],
  ['spice', 'Far Spice', 'resource', UC, 58, 'One pinch. ONE.'],
  ['ambergris', 'Ambergris', 'resource', RA, 330, 'Do not ask the perfumer what it is. Do not ask the whale.'],
  ['amber', 'Amber', 'gem', RA, 290, 'There is a midge in it. It looks surprised.'],
  ['stormglass', 'Stormglass', 'resource', L, 720, 'What lightning makes when it hits a beach at the edge of the map.'],
  // ------------------------------------------------------------ wild things
  ['soft_tuft', 'Soft Tuft', 'resource', C, 12, 'You did not pull it. It was a present.'],
  ['night_plume', 'Night Plume', 'resource', C, 44, 'It makes no noise at all, however you wave it.'],
  ['shed_antler', 'Shed Antler', 'resource', UC, 76, 'He was finished with it.'],
  ['otter_pebble', 'Otter’s Pebble', 'resource', UC, 104, 'Every otter has a favourite one. This one has been given to you, and it is a very serious matter.'],
  ['warm_scale', 'Warm Scale', 'resource', UC, 150, 'Good in a pocket in January.'],
  ['snow_whisker', 'Snow Whisker', 'resource', RA, 208, 'You never saw the rest of her.'],
  ['blunt_claw', 'Blunt Claw', 'resource', RA, 290, 'Worn round at the end with digging. He would like it known that it still works.'],
  ['storm_quill', 'Storm Quill', 'resource', E, 405, 'Hold it at the end with no lightning.'],
  ['star_mane', 'Star Mane', 'resource', L, 650, 'Plaited, with care, by somebody with hooves.'],
  ['calling_stone', 'Calling Stone', 'resource', C, 17, 'It has a hole worn through it. If you look through the hole at the right time of day, something looks back.'],
  ['singing_stone', 'Singing Stone', 'resource', RA, 175, 'It has stopped waiting to be asked.'],
  // ------------------------------------------------------------ made things
  ['wool_cloth', 'Woollen Cloth', 'resource', C, 74, 'Warm even when wet, which is lucky.'],
  ['sailcloth', 'Sailcloth', 'resource', UC, 100, 'Linen, waxed and stitched until it can argue with the wind.'],
  ['moonweave', 'Moonweave', 'resource', RA, 520, 'You can see it better if you look slightly to one side.'],
  ['bottle', 'Glass Bottle', 'resource', C, 7, 'Holds a drink. Later, holds a candle.'],
  ['glass_orb', 'Glass Orb', 'resource', C, 34, 'Perfectly round. The first forty were not.'],
  ['lens', 'Ground Lens', 'resource', UC, 58, 'Makes far things near. Do not point it at the sun, or at relatives.'],
  ['prism', 'Prism', 'resource', RA, 300, 'One light goes in, seven come out, and nobody has explained where the others were.'],
  ['star_glass', 'Star Glass', 'resource', E, 290, 'Blown at night with the windows open.'],
  ['gears', 'Brass Gears', 'resource', C, 9, 'They all fit something. Finding out what is the trade.'],
  ['springs', 'Springs', 'resource', C, 14, 'One is behind the sofa. It is always behind the sofa.'],
  ['clockwork', 'Clockwork Heart', 'resource', RA, 420, 'Wind it once and it will go until you forget about it.'],
  ['parchment', 'Parchment', 'resource', C, 8, 'Scraped thin and ruled by hand.'],
  ['ink', 'Ink', 'resource', C, 9, 'Berries, soot and a permanent change to your sleeves.'],
  ['vellum', 'Moon Vellum', 'resource', RA, 170, 'Words written on it can only be read by the person they are for. Mostly.'],
  ['star_ink', 'Star Ink', 'resource', RA, 160, 'It dries black, and then the lights come on.'],
  ['sea_chart', 'Sea Chart', 'treasure', UC, 60, 'Shows where the rocks are, by way of people who found them. Your ship needs one for each voyage.'],
  ['star_chart', 'Star Chart', 'treasure', RA, 520, 'For steering where there is no land to steer by. The longest voyages need one.'],
  ['candle', 'Beeswax Candle', 'bones', C, 30, 'Light one for somebody. It counts.', { bones: 16 }],
  ['moon_candle', 'Moon Candle', 'bones', RA, 330, 'It burns with a white flame and throws no shadow.', { bones: 96 }],
  ['works_key', 'Works Key', 'treasure', RA, 700, 'Opens the gate of the Night Shift. Clock in first.', { untradeable: true }],
  ['bell_key', 'Bell Key', 'treasure', E, 2400, 'Opens the tower under the water. It rings if you drop it.', { untradeable: true }],
  ['fair_ticket', 'Fair Ticket', 'token', UC, 0, 'Won at the fairground, spent at the prize stall. Cannot be bought, however nicely you ask.', { untradeable: true }],
  ['guild_seal', 'Guild Seal', 'token', RA, 0, 'Wax, ribbon and a favour owed. The guilds pay in these.', { untradeable: true }],
]

// ---------------------------------------------------------------- tools: owning one is enough
const TOOL_ROWS: [string, string, SkillId, number, number, Rarity, number, string][] = [
  ['bee_smoker', 'Tin Smoker', 'beekeeping', 8, 10, C, 180, 'A puff of smoke and an apology.'], ['brass_smoker', 'Brass Smoker', 'beekeeping', 40, 22, UC, 1500, 'The bees assume it is Tuesday and take a nap.'], ['dragon_smoker', 'Dragon Bellows', 'beekeeping', 72, 36, E, 9800, 'Contains one (1) small, helpful sigh from a dragon.'],
  ['iron_shears', 'Iron Shears', 'ranching', 12, 10, C, 210, 'Short back and sides.'], ['mithril_shears', 'Mithril Shears', 'ranching', 44, 22, UC, 2300, 'The sheep do not notice until it is windy.'], ['star_shears', 'Star Shears', 'ranching', 78, 36, E, 15000, 'They cut one hair at a time, all at once.'],
  ['frog_fins', 'Frog Fins', 'diving', 14, 10, C, 230, 'Made of leather, not of frogs. People ask.'], ['diving_bell', 'Diving Bell', 'diving', 46, 22, UC, 2600, 'A bucket, with ambitions.'], ['abyss_suit', 'Deep Suit', 'diving', 80, 36, E, 16000, 'It walks along the bottom. You are allowed to come.'],
  ['spyglass', 'Spyglass', 'stargazing', 9, 10, C, 190, 'Good for stars. Better for neighbours.'], ['long_telescope', 'Long Telescope', 'stargazing', 41, 22, UC, 2100, 'You can count the rings on the third planet, and the cracks.'], ['great_telescope', 'Great Telescope', 'stargazing', 75, 36, E, 14000, 'It looks so far away that it is mostly looking at a long time ago.'],
  ['patched_sail', 'Patched Sail', 'sailing', 11, 10, C, 240, 'More patch than sail. It still goes.'], ['storm_sail', 'Storm Sail', 'sailing', 43, 22, UC, 2400, 'Reefed three times and still pulling.'], ['star_sail', 'Aurora Sail', 'sailing', 77, 36, E, 15000, 'It fills at night, when there is no wind.'],
  ['wire_snare', 'Wire Snare', 'hunter', 10, 8, C, 160, 'Humane, provided it works.'], ['box_trap', 'Box Trap', 'hunter', 42, 18, UC, 1800, 'A box, a stick and an excellent carrot.'], ['clockwork_trap', 'Clockwork Trap', 'hunter', 74, 30, E, 11000, 'It resets itself and keeps score.'],
  ['maple_lute', 'Maple Lute', 'minstrelsy', 26, 12, UC, 900, 'It stays in tune if you are kind to it.'], ['silver_flute', 'Silver Flute', 'minstrelsy', 54, 24, RA, 4200, 'Rats follow it. Children follow the rats.'], ['star_harp', 'Star Harp', 'minstrelsy', 82, 38, E, 18000, 'Strung with aurora. It plays the room.'],
  ['reed_whistle', 'Reed Whistle', 'taming', 10, 10, C, 200, 'Five reeds and a good deal of patience.'], ['horn_whistle', 'Horn Whistle', 'taming', 42, 22, UC, 2200, 'It carries for nine miles. Things nine miles away look up.'], ['star_whistle', 'Star Whistle', 'taming', 76, 36, E, 15000, 'You cannot hear it. You are not who it is for.'],
]
for (const [id, name, skill, level, speed, rarity, value, desc] of TOOL_ROWS) TRADE_ITEMS.push([id, name, 'tool', rarity, value, desc, { tier: level, tool: { skill, level, speed } }])

// ---------------------------------------------------------------- weapons from the workbench
const g = (id: string, name: string, lv: number, rarity: Rarity, value: number, desc: string, equip: Omit<Equip, 'req' | 'tier'> & { req?: SkillReq }): void => { TRADE_ITEMS.push([id, name, equip.slot === 'weapon' ? 'weapon' : equip.slot === 'amulet' || equip.slot === 'ring' ? 'jewellery' : 'armour', rarity, value, desc, { tier: lv, equip: { req: {}, tier: lv, ...equip } as Equip }]) }
export const CROSSBOWS: [string, string, number, Rarity, number, string][] = [
  ['hand_crossbow', 'Handbow', 6, C, 120, 'Fits under a coat. Shoots through one, too.'], ['oak_crossbow', 'Oak Crossbow', 20, C, 420, 'Point, squeeze, apologise.'], ['steel_arbalest', 'Steel Arbalest', 34, UC, 1500, 'There is a crank. Do not hurry the crank.'], ['yew_repeater', 'Yew Repeater', 48, UC, 3900, 'The second bolt is for people who thought there was only one.'],
  ['runic_arbalest', 'Runic Arbalest', 62, RA, 9200, 'The runes along the stock say THIS WAY.'], ['dragon_arbalest', 'Dragonspine Arbalest', 76, E, 21000, 'Strung with something that used to be a wing.'], ['star_arbalest', 'Star-Iron Arbalest', 91, L, 66000, 'You do not aim it so much as introduce it.'],
]
for (const [id, name, lv, rarity, value, desc] of CROSSBOWS) g(id, name, lv, rarity, value, desc, { slot: 'weapon', req: { ranged: lv }, style: 'ranged', kind: 'crossbow', speed: CROSSBOW.speed, acc: R(power(lv) * CROSSBOW.acc), str: R(power(lv) * CROSSBOW.str), passive: CROSSBOW.passive, passiveText: CROSSBOW.text })
export const CHAKRAMS: [string, string, number, Rarity, number, string][] = [
  ['throwing_ring', 'Throwing Ring', 8, C, 130, 'Catch it by the inside. The INSIDE.'], ['iron_chakram', 'Iron Chakram', 22, C, 460, 'It leaves, it thinks about it, it returns.'], ['moon_chakram', 'Moon Chakram', 36, UC, 1600, 'Silver, thin and very fond of you.'], ['mithril_chakram', 'Mithril Chakram', 48, UC, 4000, 'So light that it has to be told when to stop.'],
  ['runic_chakram', 'Runic Chakram', 62, RA, 9400, 'It hums on the way out and sings on the way back.'], ['ancient_chakram', 'Ancient Chakram', 78, E, 23000, 'It was thrown four hundred years ago. You caught it.'], ['void_chakram', 'Void Chakram', 94, L, 72000, 'It does not travel through the space between. It has never seen the need.'],
]
for (const [id, name, lv, rarity, value, desc] of CHAKRAMS) g(id, name, lv, rarity, value, desc, { slot: 'weapon', req: { ranged: lv }, style: 'ranged', kind: 'chakram', speed: CHAKRAM.speed, noAmmo: true, acc: R(power(lv) * CHAKRAM.acc), str: R(power(lv) * CHAKRAM.str), passive: CHAKRAM.passive, passiveText: CHAKRAM.text })
export const WANDS: [string, string, number, Rarity, number, string][] = [
  ['hedge_wand', 'Hedge Wand', 4, C, 90, 'A stick with a glass bead on it. Everyone starts somewhere.'], ['pearl_wand', 'Pearl Wand', 20, C, 520, 'Best kept in a pocket with nothing else in it.'], ['coral_wand', 'Coral Wand', 34, UC, 1700, 'Point it at the sea and the sea looks up.'], ['comet_wand', 'Comet Wand', 50, RA, 5600, 'It has a tail. You get used to it.'],
  ['amber_wand', 'Amber Wand', 62, RA, 9600, 'The midge moves its wings when you cast.'], ['eclipse_wand', 'Eclipse Wand', 76, E, 24000, 'Everything goes quiet and the birds stop.'], ['starglass_wand', 'Starglass Wand', 93, L, 74000, 'It is hollow, and there is something in there looking out.'],
]
for (const [id, name, lv, rarity, value, desc] of WANDS) g(id, name, lv, rarity, value, desc, { slot: 'weapon', req: { magic: lv }, style: 'magic', kind: 'wand', speed: WAND.speed, acc: R(power(lv) * WAND.acc), str: R(lv * 0.27 + 1), passive: WAND.passive, passiveText: WAND.text })

// ---------------------------------------------------------------- clothes for the job
const wear = (id: string, name: string, slot: Equip['slot'], lv: number, rarity: Rarity, value: number, desc: string, text: string, mods: Mods, share = 0, req: SkillReq = {}) =>
  g(id, name, lv, rarity, value, desc, { slot, req, mods, passiveText: text, ...(share ? { def: [R(guard(lv) * share * 0.6), R(guard(lv) * share * 0.7), R(guard(lv) * share * 0.8)] as [number, number, number] } : {}) })
wear('beekeepers_veil', 'Beekeeper’s Veil', 'head', 8, C, 130, 'You can see out. Bees cannot see in.', 'Beekeeping is 8% faster and stings are 8% rarer', { 'speed.beekeeping': 8, 'success.beekeeping': 8 }, 0.1)
wear('felt_boots', 'Felt Boots', 'boots', 15, C, 190, 'Quiet, warm and a disgrace in puddles.', 'Gathering is 2% faster', { 'speed.gathering': 2 }, 0.06)
wear('woollen_cloak', 'Woollen Cloak', 'cape', 20, C, 420, 'It weighs as much as a small sheep, for obvious reasons.', '+4% gathering experience', { 'xp.gathering': 4 }, 0.06)
wear('oilskin_cloak', 'Oilskin Cloak', 'cape', 28, UC, 760, 'The rain gives up about halfway down.', 'Sailing and diving are 8% faster, fishing 5%', { 'speed.sailing': 8, 'speed.diving': 8, 'speed.fishing': 5 }, 0.07)
wear('brewers_apron', 'Brewer’s Apron', 'body', 32, UC, 700, 'Every stain has a story and a vintage.', 'Brewing and cooking are 8% faster', { 'speed.brewing': 8, 'speed.cooking': 8 }, 0.2)
wear('minstrels_hat', 'Minstrel’s Hat', 'head', 36, UC, 980, 'The feather does half the work.', '+12% earnings from performing, and performing is 6% faster', { 'gold.minstrelsy': 12, 'speed.minstrelsy': 6 }, 0.12)
wear('silk_gloves', 'Silk Gloves', 'gloves', 40, UC, 900, 'For surgeons, seamstresses and other people’s windows.', 'Making things is 3% faster, stealing is 4% safer', { 'speed.artisan': 3, 'success.thieving': 4 }, 0.06)
wear('stargazers_hood', 'Stargazer’s Hood', 'head', 52, RA, 2400, 'Cut so that you can lean all the way back.', 'Stargazing is 10% faster and fallen stars are found 15% more often', { 'speed.stargazing': 10, 'star.find': 15 }, 0.13)
wear('moonwool_cloak', 'Moonwool Cloak', 'cape', 64, RA, 5200, 'It is lit from a moon that is not up yet.', 'Making things is 5% faster, with +4% experience', { 'speed.artisan': 5, 'xp.artisan': 4 }, 0.12)
wear('griffin_cloak', 'Griffin Cloak', 'cape', 74, E, 11500, 'It wants to be somewhere higher.', '+4% attack speed, +4% dodge', { atkspeed: 4, evade: 4 }, 0.16, { defence: 70 })
wear('aurora_gloves', 'Aurora Gloves', 'gloves', 82, E, 13000, 'Your hands leave a little light behind.', 'Everything you do is 3% faster', { 'speed.all': 3 }, 0.08)
wear('aurora_cloak', 'Aurora Cloak', 'cape', 88, E, 22000, 'Green, then violet, then a colour you will have to describe to people.', 'Gathering is 7% faster, +3% double yields', { 'speed.gathering': 7, 'double.all': 3 }, 0.14)
wear('fleece_of_dawn', 'Fleece of Dawn', 'cape', 96, L, 64000, 'There was a ship, once, that went looking for this.', '+5% experience in everything, everything you do is 3% faster', { 'xp.all': 5, 'speed.all': 3 }, 0.18)
wear('divers_helm', 'Diver’s Helm', 'head', 30, UC, 860, 'It fogs up when you laugh.', 'Diving is 8% faster and your breath lasts 8% longer', { 'speed.diving': 8, 'success.diving': 8 }, 0.18)
wear('glass_rose', 'Glass Rose', 'amulet', 85, E, 18000, 'It opened when you put it on.', '+8% rare find, +6% gold', { rare: 8, 'gold.all': 6 })
wear('music_box', 'Tiny Music Box', 'amulet', 45, RA, 3600, 'It plays your tune. You did not know you had one.', 'Pets learn 25% faster, +3% experience in everything', { 'pet.xp': 25, 'xp.all': 3 })

wear('penny_string', 'A String of Pennies', 'amulet', 40, UC, 1500, 'Thirty old wishes, all of them granted. They clink when you laugh.', '+5% gold, +5% experience in everything you gather', { 'gold.all': 5, 'xp.gathering': 5 })
wear('tamers_gloves', 'Tamer’s Gloves', 'gloves', 30, UC, 720, 'Bitten in eleven places. All of them were misunderstandings.', 'Taming is 8% faster, with +6% trust', { 'speed.taming': 8, 'success.taming': 6 }, 0.07)
wear('callers_mantle', 'Caller’s Mantle', 'cape', 68, RA, 5600, 'If you stand still in it, things come and sit down beside you.', 'Spirits stay 25% longer and hit 25% harder, +3% magic damage', { 'spirit.time': 25, 'spirit.power': 25, 'dmg.magic': 3 }, 0.13)

// ---------------------------------------------------------------- drinks: one at a time, for a good long while
export const DRINKS: [string, string, number, Rarity, number, string, number, Mods, string, Qty[]][] = [
  ['small_beer', 'Small Beer', 1, C, 24, 'Safer than the well.', 60, { 'xp.gathering': 3 }, '+3% gathering experience', [['wheat', 3]]],
  ['hedge_cider', 'Hedge Cider', 10, C, 60, 'Mostly berries. Partly hedge.', 60, { 'speed.gathering': 2 }, 'Gathering is 2% faster', [['berries', 6], ['clover_honey', 1]]],
  ['harbour_tea', 'Harbour Tea', 18, C, 90, 'Strong enough to stand a rope up in.', 90, { 'xp.artisan': 4 }, '+4% making experience', [['tea_leaves', 3], ['milk', 1]]],
  ['clover_mead', 'Clover Mead', 26, UC, 120, 'Summer, saved for later.', 90, { 'hp.pct': 5, regen: 20 }, '+5% health, +20% regeneration', [['clover_honey', 4], ['hops', 1]]],
  ['miners_stout', 'Miner’s Stout', 35, UC, 200, 'Black as the seam and twice as filling.', 90, { 'speed.gathering': 4 }, 'Gathering is 4% faster', [['hops', 4], ['wheat', 4]]],
  ['bear_tea', 'Farthing’s Best', 40, UC, 260, 'Too much honey. He will not be told.', 90, { 'xp.all': 3, regen: 20 }, '+3% experience in everything, +20% regeneration', [['tea_leaves', 3], ['clover_honey', 4], ['well_cress', 1]]],
  ['spiced_wine', 'Spiced Wine', 44, UC, 330, 'Everyone is braver by the second cup.', 90, { 'acc.all': 5, dr: 2 }, '+5% accuracy, 2% damage reduction', [['grapes', 4], ['spice', 1]]],
  ['heather_ale', 'Heather Ale', 52, RA, 380, 'The recipe was lost for a hundred years and then found on the back of a door.', 90, { 'speed.artisan': 5 }, 'Making things is 5% faster', [['heather_honey', 2], ['hops', 4]]],
  ['ember_brandy', 'Ember Brandy', 61, RA, 640, 'Do not breathe out near curtains.', 90, { 'dmg.all': 5 }, '+5% damage', [['grapes', 5], ['ember_honey', 2]]],
  ['truffle_porter', 'Truffle Porter', 69, RA, 900, 'An acquired taste. The pig acquired it at once.', 120, { rare: 7, 'gold.all': 4 }, '+7% rare find, +4% gold', [['truffle', 2], ['hops', 6], ['ember_egg', 1]]],
  ['moon_mead', 'Moon Mead', 77, E, 1500, 'You remember the evening perfectly, from slightly above.', 120, { 'xp.all': 6 }, '+6% experience in everything', [['moon_honey', 3], ['moonpetal', 1]]],
  ['dragons_breath', 'Dragon’s Breath', 86, E, 2000, 'Served in a stone cup, for insurance reasons.', 120, { 'dmg.boss': 10, crit: 2 }, '+10% damage to bosses, +2% critical chance', [['grapes', 6], ['spice', 3], ['dragonmoss', 1]]],
  ['star_mead', 'Star Mead', 94, L, 4200, 'The toast is always the same: to whoever has it next.', 120, { 'xp.all': 8, 'mastery.all': 8, 'double.all': 4 }, '+8% experience and mastery, +4% double yields', [['star_honey', 3], ['starfruit', 1], ['stardust', 4]]],
]
for (const [id, name, , rarity, value, desc, minutes, mods, text] of DRINKS) TRADE_ITEMS.push([id, name, 'drink', rarity, value, desc, { buff: { mods, minutes, text } }])

// ---------------------------------------------------------------- scrolls: one at a time, short and strong
export const SCROLLS: [string, string, number, Rarity, number, string, number, Mods, string, Qty[]][] = [
  ['scroll_gathering', 'Scroll of the Long Row', 8, C, 60, 'Read it aloud to a field.', 25, { 'speed.gathering': 6 }, 'Gathering is 6% faster', [['parchment', 1], ['ink', 2]]],
  ['scroll_making', 'Scroll of Good Hands', 20, C, 110, 'Your thumbs know something you do not.', 25, { 'speed.artisan': 6 }, 'Making things is 6% faster', [['parchment', 2], ['ink', 2], ['moondust', 1]]],
  ['scroll_battle', 'Scroll of the First Blow', 32, UC, 190, 'It is one word long. You have to shout it.', 25, { 'dmg.all': 6, 'acc.all': 4 }, '+6% damage, +4% accuracy', [['parchment', 2], ['ink', 3], ['coral', 1]]],
  ['scroll_learning', 'Scroll of the Patient Teacher', 46, UC, 360, 'The footnotes are encouraging.', 30, { 'xp.all': 6 }, '+6% experience in everything', [['parchment', 3], ['ink', 3], ['stardust', 2]]],
  ['scroll_wishes', 'A Wish, Filled In Properly', 52, RA, 480, 'Block capitals, black ink, and no wishing for more wishes.', 30, { rare: 8, 'speed.gathering': 3 }, '+8% rare find, gathering is 3% faster', [['parchment', 2], ['ink', 3], ['unposted_wish', 2]]],
  ['scroll_fortune', 'Scroll of the Fat Purse', 58, RA, 520, 'It is technically a contract. Do not read the back.', 30, { 'gold.all': 10 }, '+10% gold', [['vellum', 1], ['ink', 4], ['gold_ore', 2]]],
  ['scroll_mastery', 'Scroll of Again, but Better', 70, RA, 900, 'It says the same thing every time. You hear it differently.', 30, { 'mastery.all': 12 }, '+12% mastery experience', [['vellum', 2], ['star_ink', 2]]],
  ['scroll_plenty', 'Scroll of Plenty', 82, E, 1500, 'There were two of these when you put it down.', 30, { 'double.all': 7 }, '+7% double yields', [['vellum', 3], ['star_ink', 3], ['royal_jelly', 1]]],
  ['scroll_ninth', 'Scroll of the Ninth Hour', 94, L, 3600, 'The hour between eight and ten, returned.', 40, { 'speed.all': 4, 'xp.all': 6, rare: 8 }, 'Everything is 4% faster, +6% experience, +8% rare find', [['vellum', 4], ['star_ink', 4], ['eclipse_shard', 2]]],
]
for (const [id, name, , rarity, value, desc, minutes, mods, text] of SCROLLS) TRADE_ITEMS.push([id, name, 'scroll', rarity, value, desc, { buff: { mods, minutes, text } }])

// ---------------------------------------------------------------- spirits: one at a time. It helps while you work, and in a fight it strikes as well
export const SPIRITS: [string, string, number, Rarity, number, string, number, Mods, string, [every: number, hit: number], Qty[]][] = [
  ['spirit_cat', 'Hearth Cat', 1, C, 42, 'She was somebody’s, once. She has decided to be yours until supper.', 60, { 'xp.all': 2 }, '+2% experience in everything', [9, 12], [['calling_stone', 1], ['soft_tuft', 2]]],
  ['spirit_badger', 'Old Badger', 10, C, 80, 'He dug the first hole. He has opinions about all the others.', 60, { 'speed.mining': 5, 'speed.archaeology': 5 }, 'Mining and digging are 5% faster', [9, 13], [['calling_stone', 1], ['soft_tuft', 4]]],
  ['spirit_owl', 'Night Owl', 19, C, 170, 'She was awake anyway.', 75, { 'speed.stargazing': 6, 'xp.magic': 5, rare: 2 }, 'Stargazing is 6% faster, +5% magic experience, +2% rare find', [9, 14], [['calling_stone', 2], ['night_plume', 2]]],
  ['spirit_fox', 'Red Fox', 28, UC, 200, 'If anything goes missing, it was not him. He will tell you who it was.', 75, { 'success.thieving': 5, 'success.taming': 5, 'gold.all': 3 }, 'Stealing is 5% safer, +5% trust, +3% gold', [8, 13], [['calling_stone', 2], ['night_plume', 1], ['soft_tuft', 5]]],
  ['spirit_stag', 'Green Stag', 37, UC, 300, 'Where he puts his feet, there is moss. Mind the carpet.', 90, { 'speed.woodcutting': 6, 'speed.foraging': 6 }, 'Woodcutting and foraging are 6% faster', [9, 16], [['calling_stone', 2], ['shed_antler', 2]]],
  ['spirit_otter', 'River Otter', 46, UC, 420, 'She does the fish. You do the paperwork.', 90, { 'speed.fishing': 7, 'speed.diving': 7 }, 'Fishing and diving are 7% faster', [8, 15], [['calling_stone', 3], ['otter_pebble', 2]]],
  ['spirit_salamander', 'Fire Salamander', 55, RA, 700, 'Lives in the oven. Do not dust him.', 90, { 'speed.smithing': 7, 'speed.cooking': 7, 'speed.glassblowing': 7 }, 'Smithing, cooking and glassblowing are 7% faster', [9, 18], [['singing_stone', 1], ['warm_scale', 2]]],
  ['spirit_leopard', 'Snow Leopard', 63, RA, 860, 'You will only ever see the place where she just was.', 90, { atkspeed: 3, evade: 3 }, '+3% attack speed, +3% dodge', [7, 15], [['singing_stone', 1], ['snow_whisker', 2]]],
  ['spirit_bear', 'Great Bear', 71, RA, 1150, 'He stands in front of you. It is not something you have to ask for.', 120, { 'hp.pct': 7, dr: 3 }, '+7% health, 3% damage reduction', [10, 23], [['singing_stone', 1], ['blunt_claw', 2]]],
  ['spirit_thunderbird', 'Thunderbird', 79, E, 1700, 'Hold on to your hat. Then let go of your hat.', 120, { 'speed.gathering': 5, crit: 2 }, 'Gathering is 5% faster, +2% critical chance', [9, 23], [['singing_stone', 2], ['storm_quill', 2]]],
  ['spirit_drake', 'Red Drake', 87, E, 2400, 'She burned down nine villages, some time ago. She is very sorry and would like to help.', 120, { 'dmg.all': 6, 'dmg.boss': 4 }, '+6% damage, and 4% more to bosses', [9, 25], [['singing_stone', 2], ['storm_quill', 2], ['warm_scale', 4]]],
  ['spirit_ninth', 'The Ninth Horse', 95, L, 4000, 'Eight riders went out, and nine horses. Nobody ever asked who the ninth was waiting for.', 120, { 'speed.all': 4, 'xp.all': 5, rare: 5 }, 'Everything is 4% faster, +5% experience, +5% rare find', [8, 25], [['singing_stone', 3], ['star_mane', 2]]],
]
for (const [id, name, , rarity, value, desc, minutes, mods, text, [every, hit]] of SPIRITS) TRADE_ITEMS.push([id, name, 'spirit', rarity, value, desc, { icon: `pets/${id}`, buff: { mods, minutes, text }, ally: { every, hit } }])

// ---------------------------------------------------------------- sigils: pressed into the Enchanter's Table
export const SIGILS: [string, string, number, Rarity, number, string, 'blade' | 'ward' | 'craft', Mods, string, Qty[]][] = [
  ['sigil_edge', 'Sigil of the Edge', 8, C, 90, 'A straight line, and no nonsense.', 'blade', { 'dmg.all': 1 }, '+1% damage', [['glass_orb', 1], ['moondust', 2], ['stone_rune', 20]]],
  ['sigil_root', 'Sigil of the Root', 14, C, 120, 'Turn it over and it is still growing.', 'craft', { 'speed.gathering': 1 }, 'Gathering is 1% faster', [['glass_orb', 1], ['moondust', 3], ['verdant_rune', 6]]],
  ['sigil_stone', 'Sigil of the Stone', 22, C, 170, 'It is heavier than it is.', 'ward', { 'def.all': 3 }, '+3% defence', [['glass_orb', 1], ['moondust', 4], ['stone_rune', 40]]],
  ['sigil_hand', 'Sigil of the Hand', 28, UC, 230, 'Six fingers. Nobody has complained.', 'craft', { 'speed.artisan': 1 }, 'Making things is 1% faster', [['glass_orb', 1], ['moondust', 5], ['wisp_rune', 30]]],
  ['sigil_aim', 'Sigil of the Eye', 36, UC, 330, 'It blinks if you do.', 'blade', { 'acc.all': 2 }, '+2% accuracy', [['lens', 1], ['stardust', 2], ['gale_rune', 60]]],
  ['sigil_blood', 'Sigil of the Heart', 42, UC, 420, 'Warm, on and off, about once a second.', 'ward', { 'hp.pct': 1.5 }, '+1.5% health', [['glass_orb', 2], ['coral', 2], ['strife_rune', 20]]],
  ['sigil_thorn', 'Sigil of the Thorn', 50, RA, 560, 'Handle by the edges. It has no edges.', 'ward', { thorns: 3, regen: 10 }, 'Reflects 3% of melee damage, +10% regeneration', [['glass_orb', 2], ['stardust', 3], ['grave_rune', 20]]],
  ['sigil_mind', 'Sigil of the Mind', 58, RA, 820, 'You understand it completely until you look away.', 'craft', { 'xp.all': 1 }, '+1% experience in everything', [['prism', 1], ['stardust', 4], ['wisp_rune', 90]]],
  ['sigil_wind', 'Sigil of the Wind', 65, RA, 980, 'Drawn in one go, without lifting the pen or your feet.', 'ward', { evade: 1 }, '+1% dodge', [['prism', 1], ['griffin_feather', 1], ['gale_rune', 160]]],
  ['sigil_luck', 'Sigil of the Magpie', 72, E, 1300, 'It was not there when you drew it.', 'craft', { rare: 2 }, '+2% rare find', [['prism', 1], ['amber', 1], ['spirit_rune', 12]]],
  ['sigil_haste', 'Sigil of the Hour', 80, E, 1900, 'The ink is still wet and always has been.', 'blade', { atkspeed: 1 }, '+1% attack speed', [['star_glass', 2], ['eclipse_shard', 1], ['crimson_rune', 20]]],
  ['sigil_ruin', 'Sigil of Ruin', 88, L, 3000, 'It took four attempts, and the first three are now holes.', 'blade', { crit: 1 }, '+1% critical chance', [['star_glass', 3], ['drowned_star', 1], ['void_rune', 8]]],
]
for (const [id, name, , rarity, value, desc, socket, mods, text] of SIGILS) TRADE_ITEMS.push([id, name, 'sigil', rarity, value, desc, { sigil: { socket, mods, text } }])

// ================================================================ activities
type More = Partial<Omit<Activity, 'id' | 'skill' | 'name' | 'level' | 'ms'>> & { rate?: number }
export const TRADE_ACTS: [SkillId, string, string, number, number, More][] = []
const act = (skill: SkillId, key: string, name: string, level: number, seconds: number, more: More) => { TRADE_ACTS.push([skill, key, name, level, seconds, more]) }
const d = (item: string, odds: number, min = 1, max = min, rare = odds >= 100): Drop => ({ item, min, max, odds, rare })

// ---------------------------------------------------------------- beekeeping
const HIVES: [string, string, number, number, string, string, Make[], Drop[]][] = [
  ['skep', 'Straw Skep', 1, 3.2, 'hearthmere', 'One basket, upside down, very busy.', [['clover_honey', 1]], [d('beeswax', 2)]],
  ['orchard', 'Orchard Hives', 11, 4, 'hearthmere', 'They belong to the mill. The mill has stopped arguing about it.', [['clover_honey', 1, 2], ['beeswax', 1]], [d('apple', 8, 1, 2)]],
  ['heather', 'Heather Hives', 22, 5, 'whisperwood', 'Carried up to the heather each summer on somebody’s back. Yours.', [['heather_honey', 1]], [d('beeswax', 2)]],
  ['wildoak', 'The Humming Oak', 34, 5.8, 'whisperwood', 'The whole tree is one hive. Knock first.', [['honeycomb', 2, 3], ['beeswax', 1, 2]], [d('royal_jelly', 420)]],
  ['cinder', 'Cinder Hives', 46, 7.4, 'copperfang', 'Bees that nest in warm rock and take everything personally.', [['ember_honey', 1]], [d('ember_core', 260), d('beeswax', 2)]],
  ['graveyard', 'Graveyard Hives', 56, 8, 'gallowmoor', 'You must tell the bees when someone dies. These ones already knew.', [['heather_honey', 2, 4], ['beeswax', 1, 2]], [d('royal_jelly', 240), d('ectoplasm', 12)]],
  ['moon', 'Night Hives', 67, 10, 'verdant', 'They sleep by day. Work quietly, for the usual reason.', [['moon_honey', 1]], [d('moonpetal', 14), d('beeswax', 2)]],
  ['palace', 'The Wax Palace', 78, 12, 'verdant', 'Nine storeys. You are shown to the tradesmen’s entrance.', [['royal_jelly', 1]], [d('moon_honey', 3, 1, 2), d('beeswax', 1, 2, 4, false)]],
  ['sky', 'Sky Hives', 88, 13.6, 'skyreach', 'They fly down to the flowers and up to bed.', [['star_honey', 1]], [d('starbloom', 14), d('stardust', 5, 1, 3)]],
  ['first', 'The First Hive', 97, 16, 'farfall', 'Every bee there is came from here. They have not forgotten.', [['star_honey', 1, 2]], [d('royal_jelly', 5), d('star_fragment', 60)]],
]
for (const [id, name, lv, s, region, desc, outputs, drops] of HIVES) act('beekeeping', id, name, lv, s, { region, desc, outputs, drops, success: [74, 0.7], fail: { stunMs: 1500, damage: 4 + lv * 0.7, text: 'Stung!' }, rate: 1.12 })

// ---------------------------------------------------------------- ranching
const HERDS: [string, string, number, number, string, string, Make[], Drop[]][] = [
  ['hens', 'Hens', 1, 3, 'hearthmere', 'Each has a name and answers to none of them.', [['hen_egg', 1]], [d('feather', 2, 1, 3)]],
  ['goats', 'Mill Goats', 9, 3.8, 'hearthmere', 'They have eaten the fence, the gate and the sign about the goats.', [['milk', 1]], []],
  ['sheep', 'Vale Sheep', 18, 4.6, 'hearthmere', 'One of them is in charge. It is never the one you think.', [['wool', 1]], [d('raw_meat', 12)]],
  ['geese', 'Sentry Geese', 28, 5.2, 'coast', 'The harbour watch retired. The geese applied.', [['feather', 8, 14], ['hen_egg', 1, 2]], [d('birds_nest', 70)]],
  ['pigs', 'Truffle Pigs', 38, 6.4, 'whisperwood', 'They do the finding. You do the bargaining.', [['truffle', 1]], [d('mushroom', 3, 1, 3)]],
  ['cattle', 'Shaggy Cattle', 49, 7.4, 'highlands', 'There is a cow under there somewhere.', [['milk', 3, 5]], [d('pelt_leather', 3, 1, 2), d('raw_meat', 6, 1, 3)]],
  ['moonsheep', 'Moon Sheep', 60, 9.2, 'verdant', 'Count them. Go on. You will wake up on the grass.', [['moonwool', 1]], [d('moondust', 4, 1, 3)]],
  ['firehens', 'Fire Hens', 71, 10.8, 'cinderforge', 'Use the long spoon.', [['ember_egg', 1]], [d('ember_core', 60), d('feather', 2, 4, 8)]],
  ['griffins', 'Griffins', 82, 12.8, 'skyreach', 'Brush the front half like a horse and the back half like your life depends on it. No, the other way round.', [['griffin_feather', 1]], [d('beast_fang', 5), d('storm_core', 60)]],
  ['starrams', 'Star Rams', 93, 15.4, 'farfall', 'They were the first flock. They are still a little smug.', [['starwool', 1]], [d('stardust', 3, 1, 4), d('star_fragment', 60)]],
]
for (const [id, name, lv, s, region, desc, outputs, drops] of HERDS) act('ranching', id, name, lv, s, { region, desc, outputs, drops, icon: `pets/herd_${id}` })

// ---------------------------------------------------------------- diving
const DIVES: [string, string, number, number, string, string, Make[], Drop[]][] = [
  ['millpond', 'The Mill Pond', 1, 3.2, 'hearthmere', 'Six feet deep. There is a boot.', [['river_sand', 2, 4]], [d('copper_ore', 14)]],
  ['kelpbeds', 'Kelp Beds', 11, 4, 'coast', 'It is only seaweed. It is only seaweed.', [['kelp', 1, 2]], [d('river_sand', 3, 1, 3), d('raw_shrimp', 4, 1, 3)]],
  ['oysters', 'Oyster Beds', 21, 5, 'coast', 'Open a thousand. Say sorry to most of them.', [['river_sand', 1, 3]], [d('pearl', 1.4, 1, 1, false)]],
  ['redreef', 'The Red Reef', 32, 6, 'coast', 'Look, do not lean.', [['coral', 1]], [d('pearl', 9)]],
  ['shallows', 'Glass Shallows', 43, 7, 'barrows', 'A chapel window came down here, once, all at the same time.', [['sea_glass', 1]], [d('coral', 6), d('relic_2', 700)]],
  ['wreck', 'Wreck of the Patience', 54, 8.6, 'coast', 'She waited for the tide. It came.', [['river_sand', 4, 8], ['sea_glass', 1, 2]], [d('casket_2', 420), d('gold_bar', 9), d('treasure_map_2', 260), d('works_key', 900)]],
  ['blackoysters', 'Black Oysters', 65, 10.4, 'gloomdeep', 'They close when you think about them.', [['black_pearl', 1]], [d('pearl', 3, 1, 3), d('glowcap', 6)]],
  ['drownedmarket', 'The Drowned Market', 76, 12, 'sunkenreach', 'The stalls are still laid out. The prices were very good.', [['coral', 3, 5], ['pearl', 1, 3]], [d('casket_3', 420), d('black_pearl', 5), d('bell_key', 420)]],
  ['bellgarden', 'The Bell Garden', 87, 13.8, 'sunkenreach', 'It rings when the current changes. So do the things that live in it.', [['trench_coral', 1]], [d('black_pearl', 5), d('relic_10', 900)]],
  ['trench', 'The Last Trench', 96, 17, 'sunkenreach', 'There is a light at the bottom. For once, it is what it looks like.', [['drowned_star', 1]], [d('trench_coral', 3, 1, 2), d('star_fragment', 50)]],
]
for (const [id, name, lv, s, region, desc, outputs, drops] of DIVES) act('diving', id, name, lv, s, { region, desc, outputs, drops, success: [70, 0.8], fail: { stunMs: 1200, damage: 5 + lv * 0.8, text: 'Out of breath!' }, rate: 1.18 })

// ---------------------------------------------------------------- stargazing
const WATCHES: [string, string, number, number, string, string, Make[], Drop[]][] = [
  ['counting', 'Counting', 1, 3.4, 'hearthmere', 'One, two, three, four, five, where did it go.', [['moondust', 1]], []],
  ['newmoon', 'The New Moon', 12, 4.4, 'hearthmere', 'You cannot see it. That is how you know it is there.', [['moondust', 1, 3]], []],
  ['meteors', 'Falling Stars', 24, 5.4, 'highlands', 'Make a wish. Make several. Be specific.', [['stardust', 1]], [d('star_fragment', 700)]],
  ['wanderer', 'The Wandering Planet', 36, 6.4, 'highlands', 'It goes backwards for a month each year and will not discuss it.', [['stardust', 1, 3]], [d('moondust', 2, 1, 3), d('star_fragment', 520)]],
  ['comet', 'The Long-Haired Star', 48, 8, 'frostveil', 'It comes back every seventy-six years. It is early.', [['comet_ice', 1]], [d('stardust', 3, 1, 2), d('frost_core', 90)]],
  ['aurora', 'The Northern Lights', 60, 9.4, 'frostveil', 'Hold the bobbin up and keep turning.', [['aurora_thread', 1]], [d('comet_ice', 9)]],
  ['eclipse', 'The Eclipse', 72, 11.6, 'sunscar', 'The priests know when. They will not say why.', [['eclipse_shard', 1]], [d('sun_key', 500), d('stardust', 3, 2, 4)]],
  ['gap', 'The Gap Where the Ninth Was', 84, 13, 'skyreach', 'There is a hole there. Something is slowly being put back in it, by you.', [['stardust', 5, 8]], [d('star_fragment', 14), d('eclipse_shard', 8)]],
  ['underside', 'The Other Side of the Sky', 95, 16, 'farfall', 'From here you can see the backs of them. They are held on with string.', [['eclipse_shard', 1, 2], ['aurora_thread', 1, 2]], [d('star_fragment', 12)]],
]
for (const [id, name, lv, s, region, desc, outputs, drops] of WATCHES) act('stargazing', id, name, lv, s, { region, desc, outputs, drops, rate: 1.04 })

// ---------------------------------------------------------------- sailing
const ROUTES: [string, string, number, number, string, string, Make[] | undefined, [number, number], Drop[]][] = [
  ['ferry', 'Mill Ferry', 1, 4, 'hearthmere', 'Eleven yards, there and back, all day long.', [['driftwood', 1]], [2, 6], []],
  ['tea', 'The Tea Run', 10, 6, 'coast', 'Out with timber, home with tea.', [['tea_leaves', 1, 3]], [4, 12], [d('driftwood', 3, 1, 2)]],
  ['salt', 'The Salt Pans', 20, 7, 'coast', 'Flat, white, and further than it looks.', [['sea_salt', 2, 4]], [8, 20], [d('raw_sardine', 5, 1, 3)]],
  ['spice', 'The Spice Road, but Wet', 31, 9, 'coast', 'You will smell it a day before you see it.', [['spice', 1, 3]], [16, 40], [d('tea_leaves', 3, 1, 3), d('treasure_map_2', 420)]],
  ['noquestions', 'No Questions Asked', 43, 9, 'coast', 'A crate. A lantern. A man who coughs twice.', undefined, [140, 320], [d('silk', 9, 1, 2), d('casket_1', 180), d('rough_ruby', 60)]],
  ['greybeach', 'The Grey Beach', 56, 12, 'highlands', 'It washes up. You pick it up. You wash.', [['ambergris', 1]], [30, 70], [d('driftwood', 2, 2, 5)]],
  ['ambercoast', 'The Amber Coast', 67, 13, 'frostveil', 'The forest here fell in the sea a long time ago and turned to treasure.', [['amber', 1]], [40, 110], [d('comet_ice', 12), d('treasure_map_3', 420)]],
  ['round', 'Round the World', 79, 16, 'sunkenreach', 'It is the same harbour. You are the one who is different.', [['spice', 4, 7], ['tea_leaves', 4, 8], ['sea_salt', 5, 9]], [120, 260], [d('casket_3', 380), d('amber', 9)]],
  ['edge', 'The Edge of the Map', 91, 19, 'farfall', 'HERE BE, it says, and then the ink stops.', [['stormglass', 1]], [200, 420], [d('treasure_map_4', 420), d('star_fragment', 50)]],
]
for (const [id, name, lv, s, region, desc, outputs, gold, drops] of ROUTES) act('sailing', id, name, lv, s, { region, desc, outputs, gold, drops, rate: 1.14, ...(!outputs && { icon: 'items/casket_1' }) })

// ---------------------------------------------------------------- taming
const WILD: [string, string, number, number, string, string, Make[], Drop[]][] = [
  ['cats', 'Barn Cats', 1, 3.2, 'hearthmere', 'You do not tame a cat. You are interviewed by one.', [['soft_tuft', 1]], [d('raw_shrimp', 8), d('feather', 4, 1, 3)]],
  ['badgers', 'Hedge Badgers', 10, 4, 'hearthmere', 'Come back at dusk and bring peanuts.', [['soft_tuft', 1, 3]], [d('mushroom', 5, 1, 2), d('rough_sapphire', 90)]],
  ['owls', 'Whisper Owls', 20, 5, 'whisperwood', 'They know who. They are being polite.', [['night_plume', 1]], [d('birds_nest', 60), d('soft_tuft', 5)]],
  ['stags', 'Moor Stags', 31, 6, 'gallowmoor', 'Look at the ground. No, HIS bit of ground.', [['shed_antler', 1]], [d('soft_tuft', 3, 1, 3)]],
  ['otters', 'Harbour Otters', 41, 6.8, 'coast', 'They hold hands so as not to drift apart. One of them has taken yours.', [['otter_pebble', 1]], [d('raw_salmon', 6, 1, 2), d('pearl', 14)]],
  ['salamanders', 'Forge Salamanders', 52, 8, 'cinderforge', 'They come out of the fire to see who is making all that noise.', [['warm_scale', 1, 2]], [d('ember_core', 40), d('coal', 3, 2, 5)]],
  ['leopards', 'Snow Leopards', 62, 9.4, 'frostveil', 'You have been here for three days. She has been here for four, behind you.', [['snow_whisker', 1]], [d('comet_ice', 14), d('frost_core', 90)]],
  ['bears', 'Honey Bears', 72, 10.8, 'verdant', 'The trick is the honey. The other trick is running.', [['blunt_claw', 1]], [d('moon_honey', 8), d('honeycomb', 3, 1, 3)]],
  ['thunderbirds', 'Thunderbirds', 82, 12.8, 'skyreach', 'Stand on the highest thing there is and hold up something shiny. Everybody has told you not to do this.', [['storm_quill', 1]], [d('storm_core', 60), d('griffin_feather', 12)]],
  ['horses', 'Star Horses', 92, 15.4, 'farfall', 'They have never been ridden. They would like to be asked how they are.', [['star_mane', 1]], [d('stardust', 3, 1, 4), d('star_fragment', 60)]],
]
for (const [id, name, lv, s, region, desc, outputs, drops] of WILD) act('taming', id, name, lv, s, { region, desc, outputs, drops, icon: `pets/wild_${id}`, success: [72, 0.7], fail: { stunMs: 1500, ...(lv > 25 && { damage: 4 + lv * 0.6 }), text: lv > 25 ? 'Scratched!' : 'It walked off.' }, rate: 1.12 })

// ---------------------------------------------------------------- summoning
act('summoning', 'calling_stone', 'Calling Stones', 1, 2.8, { group: 'Stones', inputs: [['rune_essence', 2], ['soft_tuft', 1]], outputs: [['calling_stone', 2]], desc: 'Hold it in both hands and think of an animal you miss.', rate: 1.6 })
act('summoning', 'singing_stone', 'Singing Stones', 48, 4.6, { group: 'Stones', inputs: [['calling_stone', 2], ['stardust', 1], ['pure_essence', 2]], outputs: [['singing_stone', 1]], rate: 1.9 })
for (const [id, name, lv, , , , , , , , inputs] of SPIRITS) act('summoning', id, name, lv, 3 + lv * 0.075, { group: lv < 50 ? 'Spirits' : 'Great spirits', inputs, outputs: [[id, 1]], rate: 2.2 })
const ERRANDS: [string, string, number, number, Qty[], [number, number], string][] = [
  ['lostcat', 'Find a Lost Cat', 5, 3.2, [['calling_stone', 1], ['soft_tuft', 1]], [46, 62], 'It was on top of the wardrobe. It is always on top of the wardrobe.'],
  ['owlpost', 'Post by Owl', 24, 4.8, [['calling_stone', 1], ['night_plume', 1]], [118, 152], 'Next day delivery, if it is dark.'],
  ['noisywell', 'Quiet a Noisy Well', 50, 6.6, [['calling_stone', 2], ['otter_pebble', 2]], [390, 510], 'Somebody only wanted to be let out.'],
  ['lastwalk', 'One More Walk', 67, 8.4, [['singing_stone', 1], ['snow_whisker', 1]], [640, 820], 'An old man, and a dog he had when he was six. They went twice round the pond.'],
  ['rain', 'Rain for a Dry Farm', 86, 12, [['singing_stone', 1], ['storm_quill', 2]], [1700, 2150], 'Say how much rain. SAY HOW MUCH RAIN.'],
]
for (const [id, name, lv, s, inputs, gold, desc] of ERRANDS) act('summoning', id, name, lv, s, { group: 'Errands', inputs, gold, desc, icon: `items/${inputs[1][0]}`, rate: 2.1 })

// ---------------------------------------------------------------- tailoring
act('tailoring', 'mending', 'Mend Shirts', 1, 2.6, { group: 'Commissions', inputs: [['flax', 1]], gold: [9, 15], icon: 'items/flax', desc: 'The mill hands go through a lot of elbows.', rate: 1.5 })
act('tailoring', 'linen', 'Fine Linen', 4, 2.8, { group: 'Cloth', inputs: [['flax', 3]], outputs: [['linen', 1]], rate: 1.6 })
act('tailoring', 'wool_cloth', 'Woollen Cloth', 17, 3.2, { group: 'Cloth', inputs: [['wool', 2]], outputs: [['wool_cloth', 1]], rate: 1.7 })
act('tailoring', 'sailcloth', 'Sailcloth', 23, 3.6, { group: 'Cloth', inputs: [['linen', 3], ['beeswax', 1]], outputs: [['sailcloth', 1]], rate: 1.8 })
act('tailoring', 'moonweave', 'Moonweave', 59, 5.4, { group: 'Cloth', inputs: [['moonwool', 2], ['moondust', 2]], outputs: [['moonweave', 1]], rate: 1.9 })
const SEWN: [string, number, number, string, Qty[]][] = [
  ['beekeepers_veil', 7, 3.4, 'Work clothes', [['linen', 3], ['beeswax', 2]]], ['patched_sail', 11, 4, 'Sails', [['linen', 6], ['bowstring', 2]]], ['felt_boots', 15, 3.8, 'Work clothes', [['wool', 4]]], ['woollen_cloak', 20, 4.4, 'Cloaks', [['wool_cloth', 4]]],
  ['oilskin_cloak', 28, 5, 'Cloaks', [['sailcloth', 4], ['beeswax', 4]]], ['brewers_apron', 32, 5, 'Work clothes', [['sailcloth', 3], ['wool_cloth', 2]]], ['minstrels_hat', 36, 5.4, 'Work clothes', [['wool_cloth', 3], ['feather', 20], ['silk', 1]]], ['silk_gloves', 40, 5.4, 'Work clothes', [['silk', 4]]],
  ['storm_sail', 43, 6, 'Sails', [['sailcloth', 12], ['silk', 2]]], ['stargazers_hood', 52, 6.4, 'Work clothes', [['silk', 5], ['stardust', 10]]], ['moonwool_cloak', 64, 7.6, 'Cloaks', [['moonweave', 6]]], ['griffin_cloak', 74, 9, 'Cloaks', [['griffin_feather', 14], ['moonweave', 3]]],
  ['star_sail', 77, 9.6, 'Sails', [['aurora_thread', 16], ['sailcloth', 20]]], ['aurora_gloves', 82, 9.4, 'Work clothes', [['aurora_thread', 14], ['moonweave', 4]]], ['aurora_cloak', 88, 11, 'Cloaks', [['aurora_thread', 24], ['starcloth', 4]]], ['fleece_of_dawn', 96, 15, 'Cloaks', [['starwool', 30], ['stardust', 60], ['aurora_thread', 20]]],
]
SEWN.push(['tamers_gloves', 30, 5, 'Work clothes', [['pelt_leather', 8], ['soft_tuft', 12]]], ['callers_mantle', 68, 8.2, 'Cloaks', [['night_plume', 24], ['snow_whisker', 4], ['moonweave', 2]]])
for (const [id, lv, s, group, inputs] of SEWN) act('tailoring', id, '', lv, s, { group, inputs, outputs: [[id, 1]], rate: 2.1 })
const SEWING: [string, string, number, number, Qty[], [number, number], string][] = [
  ['quilt', 'Feather Quilts', 47, 6.4, [['wool_cloth', 3], ['feather', 30]], [330, 440], 'Whoever gets one is not seen until spring.'], ['courtdress', 'Court Dresses', 68, 9, [['silk', 5], ['pearl', 6]], [1250, 1600], 'It takes three people to put on and one very brave one to say it looks tight.'], ['banners', 'War Banners', 85, 11, [['moonweave', 3], ['griffin_feather', 1]], [2600, 3300], 'Both sides ordered from you. You used the same blue.'],
]
for (const [id, name, lv, s, inputs, gold, desc] of SEWING) act('tailoring', id, name, lv, s, { group: 'Commissions', inputs, gold, desc, icon: `items/${inputs[0][0]}`, rate: 2.1 })

// ---------------------------------------------------------------- brewing
for (const [id, name, lv, , , , , , , inputs] of DRINKS) act('brewing', id, name, lv, 3 + lv * 0.075, { group: lv < 40 ? 'Alehouse' : 'Cellar', inputs: [['bottle', 1], ...inputs], outputs: [[id, 1]], rate: 2.2 })
act('brewing', 'pub_round', 'A Round for the Mill', 14, 4, { group: 'Commissions', inputs: [['small_beer', 3]], gold: [55, 75], icon: 'items/small_beer', desc: 'They drink it faster than you can make it, which is the idea.', rate: 1.9 })
act('brewing', 'wedding', 'Cater a Wedding', 57, 8, { group: 'Commissions', inputs: [['clover_mead', 3], ['spiced_wine', 1]], gold: [860, 1100], icon: 'items/clover_mead', desc: 'Both families will remember it. Neither will agree.', rate: 2.1 })

// ---------------------------------------------------------------- glassblowing
act('glassblowing', 'bottle', 'Bottles', 1, 2.6, { group: 'Glassware', inputs: [['river_sand', 2]], outputs: [['bottle', 2]], rate: 1.6 })
act('glassblowing', 'clear_vial', 'Clear Vials', 4, 2.6, { group: 'Glassware', inputs: [['river_sand', 2]], outputs: [['vial', 3]], rate: 1.6 })
act('glassblowing', 'glass_orb', 'Glass Orbs', 7, 3, { group: 'Glassware', inputs: [['river_sand', 4], ['ash', 1]], outputs: [['glass_orb', 1]], rate: 1.8 })
act('glassblowing', 'lens', 'Lenses', 22, 3.6, { group: 'Optics', inputs: [['river_sand', 4], ['moondust', 1]], outputs: [['lens', 1]], rate: 1.9 })
act('glassblowing', 'prism', 'Prisms', 46, 5, { group: 'Optics', inputs: [['sea_glass', 2], ['lens', 1]], outputs: [['prism', 1]], rate: 2 })
act('glassblowing', 'star_glass', 'Star Glass', 63, 6.4, { group: 'Optics', inputs: [['sea_glass', 3], ['stardust', 3]], outputs: [['star_glass', 2]], rate: 2 })
for (const [id, lv, s, group, inputs] of [
  ['spyglass', 11, 4, 'Optics', [['river_sand', 10], ['bronze_bar', 2]]], ['divers_helm', 30, 5.4, 'Fine work', [['lens', 3], ['iron_bar', 4]]], ['long_telescope', 41, 6, 'Optics', [['lens', 5], ['silver_bar', 2], ['gears', 6]]], ['great_telescope', 75, 10, 'Optics', [['star_glass', 8], ['prism', 4], ['clockwork', 1]]], ['glass_rose', 85, 12, 'Fine work', [['star_glass', 10], ['ruby', 1], ['eclipse_shard', 3]]],
] as [string, number, number, string, Qty[]][]) act('glassblowing', id, '', lv, s, { group, inputs, outputs: [[id, 1]], rate: 2.2 })
const PANES: [string, string, number, number, Qty[], [number, number], string][] = [
  ['windows', 'Cottage Windows', 16, 4, [['river_sand', 8]], [70, 95], 'Wavy, but so is the cottage.'], ['stained', 'Stained Glass', 52, 7, [['sea_glass', 4]], [360, 470], 'Saint somebody, looking put upon.'], ['hourglass', 'Hourglasses', 58, 7.4, [['glass_orb', 2], ['river_sand', 20], ['oak_plank', 1]], [420, 560], 'An hour exactly, unless you are enjoying yourself.'],
  ['chandelier', 'Chandeliers', 70, 10, [['prism', 2], ['candle', 6], ['gold_bar', 1]], [2100, 2700], 'It arrives in four hundred pieces and leaves you the same way.'], ['bottled_night', 'Bottled Night', 94, 15, [['star_glass', 3], ['eclipse_shard', 1], ['bottle', 1]], [3400, 4400], 'For people who cannot sleep in the light places.'],
]
for (const [id, name, lv, s, inputs, gold, desc] of PANES) act('glassblowing', id, name, lv, s, { group: 'Commissions', inputs, gold, desc, icon: `items/${inputs[0][0]}`, rate: 2.1 })

// ---------------------------------------------------------------- enchanting
act('enchanting', 'horseshoes', 'Lucky Horseshoes', 1, 3, { group: 'Commissions', inputs: [['bronze_bar', 1], ['moondust', 1]], gold: [44, 58], icon: 'items/bronze_bar', desc: 'The horse feels no different. The owner does.', rate: 1.8 })
act('enchanting', 'unpick', 'Unpick Runes', 10, 3, { group: 'Dust', inputs: [['wisp_rune', 12]], outputs: [['moondust', 4]], desc: 'Pull the end of the spell and it comes undone.', rate: 1.6 })
act('enchanting', 'unpick_stars', 'Unpick Astral Runes', 66, 5, { group: 'Dust', inputs: [['astral_rune', 3]], outputs: [['stardust', 6]], rate: 1.8 })
const WAND_COST: Qty[][] = [[['pine_logs', 2], ['glass_orb', 1]], [['oak_logs', 3], ['pearl', 2], ['moondust', 6]], [['maple_logs', 3], ['coral', 5], ['glass_orb', 2]], [['yew_logs', 4], ['comet_ice', 4], ['prism', 1]], [['yew_logs', 6], ['amber', 4], ['prism', 2]], [['ancientwood_logs', 5], ['eclipse_shard', 5], ['star_glass', 4]], [['world_logs', 5], ['drowned_star', 3], ['star_glass', 10]]]
WANDS.forEach(([id, name, lv], i) => act('enchanting', id, name, Math.min(99, lv), 3.6 + i * 1.3, { group: 'Wands', inputs: WAND_COST[i], outputs: [[id, 1]], rate: 2.2 }))
for (const [id, name, lv, , , , , , , inputs] of SIGILS) act('enchanting', id, name, lv, 3.4 + lv * 0.07, { group: 'Sigils', inputs, outputs: [[id, 1]], rate: 2.2 })
act('enchanting', 'nightlights', 'Night Lights', 18, 3.8, { group: 'Commissions', inputs: [['candle', 1], ['moondust', 2]], gold: [105, 135], icon: 'items/candle', desc: 'For children, and for one very large blacksmith.', rate: 1.9 })
act('enchanting', 'brooms', 'Self-Sweeping Brooms', 54, 6.6, { group: 'Commissions', inputs: [['oak_logs', 2], ['griffin_feather', 1], ['stardust', 2]], gold: [820, 1050], icon: 'items/oak_logs', desc: 'Do not leave two in the same cupboard.', rate: 2 })

// ---------------------------------------------------------------- tinkering
act('tinkering', 'gears', 'Brass Gears', 1, 2.6, { group: 'Parts', inputs: [['bronze_bar', 1]], outputs: [['gears', 4]], rate: 1.6 })
act('tinkering', 'springs', 'Springs', 10, 2.8, { group: 'Parts', inputs: [['iron_bar', 1]], outputs: [['springs', 3]], rate: 1.7 })
act('tinkering', 'clockwork', 'Clockwork Hearts', 44, 6, { group: 'Parts', inputs: [['gears', 8], ['springs', 4], ['silver_bar', 1], ['ruby', 1]], outputs: [['clockwork', 1]], rate: 2 })
act('tinkering', 'salvage', 'Strip an Ancient Cog', 58, 5, { group: 'Parts', inputs: [['ancient_cog', 1]], outputs: [['clockwork', 1], ['gears', 6, 12]], desc: 'It keeps turning while you take it apart. That is the hard bit.', rate: 1.9 })
const BOW_COST: Qty[][] = [[['pine_logs', 2], ['gears', 2], ['bowstring', 1]], [['oak_logs', 3], ['gears', 4], ['bowstring', 1]], [['steel_bar', 3], ['springs', 4], ['bowstring', 2]], [['yew_logs', 3], ['springs', 8], ['clockwork', 1]], [['runic_bar', 3], ['clockwork', 1], ['bowstring', 2]], [['dragon_bar', 3], ['dragon_scale', 2], ['clockwork', 2]], [['celestial_bar', 3], ['star_fragment', 2], ['clockwork', 3]]]
CROSSBOWS.forEach(([id, name, lv], i) => act('tinkering', id, name, lv, 3.6 + i * 1.4, { group: 'Crossbows', inputs: BOW_COST[i], outputs: [[id, 1]], rate: 2.1 }))
const RING_COST: Qty[][] = [[['bronze_bar', 2]], [['iron_bar', 3]], [['silver_bar', 4], ['moondust', 6]], [['mithril_bar', 3], ['springs', 4]], [['runic_bar', 3], ['prism', 1]], [['ancient_bar', 3], ['ancient_cog', 1]], [['abyssal_bar', 2], ['void_shard', 2]]]
CHAKRAMS.forEach(([id, name, lv], i) => act('tinkering', id, name, lv, 3.4 + i * 1.4, { group: 'Chakrams', inputs: RING_COST[i], outputs: [[id, 1]], rate: 2.1 }))
const GADGETS: [string, number, number, Qty[]][] = [
  ['bee_smoker', 9, 4, [['bronze_bar', 2], ['gears', 2]]], ['wire_snare', 12, 4, [['springs', 3]]], ['iron_shears', 13, 4, [['iron_bar', 2], ['springs', 1]]], ['frog_fins', 15, 4, [['pelt_leather', 4], ['springs', 2]]],
  ['brass_smoker', 40, 6, [['gears', 16], ['springs', 4], ['ember_core', 1]]], ['box_trap', 42, 6, [['oak_plank', 4], ['springs', 8]]], ['mithril_shears', 45, 6, [['mithril_bar', 2], ['springs', 6]]], ['diving_bell', 47, 7, [['iron_bar', 10], ['gears', 10], ['lens', 4]]],
  ['dragon_smoker', 72, 10, [['dragon_bar', 2], ['clockwork', 1], ['ember_core', 4]]], ['clockwork_trap', 74, 10, [['magic_plank', 4], ['clockwork', 3]]], ['star_shears', 78, 10, [['star_fragment', 3], ['celestial_bar', 1], ['clockwork', 1]]], ['abyss_suit', 80, 12, [['ancient_bar', 4], ['star_glass', 4], ['clockwork', 3]]],
]
for (const [id, lv, s, inputs] of GADGETS) act('tinkering', id, '', lv, s, { group: 'Gadgets', inputs, outputs: [[id, 1]], rate: 2.1 })
act('tinkering', 'music_box', 'Tiny Music Box', 52, 7, { group: 'Gadgets', inputs: [['clockwork', 1], ['silver_bar', 2], ['maple_plank', 1]], outputs: [['music_box', 1]], rate: 2.2 })
const TOYS: [string, string, number, number, Qty[], [number, number], string][] = [
  ['mice', 'Wind-Up Mice', 5, 3.2, [['gears', 4], ['pelt_leather', 1]], [44, 60], 'The cats of Winnowford have not known peace since.'], ['cuckoo', 'Cuckoo Clocks', 30, 5, [['oak_plank', 2], ['gears', 10], ['springs', 3]], [270, 350], 'It comes out on the hour and looks disappointed.'], ['butler', 'Clockwork Butlers', 68, 10, [['clockwork', 2], ['steel_bar', 6], ['gears', 20]], [1750, 2250], 'It does everything you say. That is the trouble with it.'], ['dragonfly', 'Clockwork Dragonflies', 90, 13, [['clockwork', 2], ['star_glass', 2], ['griffin_feather', 1]], [3200, 4100], 'They fly in formation. Nobody taught them that.'],
]
for (const [id, name, lv, s, inputs, gold, desc] of TOYS) act('tinkering', id, name, lv, s, { group: 'Commissions', inputs, gold, desc, icon: `items/${inputs[0][0]}`, rate: 2.1 })

// ---------------------------------------------------------------- inscription
act('inscription', 'parchment', 'Parchment', 1, 2.6, { group: 'Materials', inputs: [['pelt_leather', 1]], outputs: [['parchment', 3]], rate: 1.6 })
act('inscription', 'ink', 'Berry Ink', 2, 2.4, { group: 'Materials', inputs: [['berries', 2], ['ash', 1]], outputs: [['ink', 2]], rate: 1.6 })
act('inscription', 'kelp_paper', 'Kelp Paper', 16, 3, { group: 'Materials', inputs: [['kelp', 3]], outputs: [['parchment', 4]], desc: 'It goes soft in the rain and hums in the sun.', rate: 1.7 })
act('inscription', 'vellum', 'Moon Vellum', 50, 5, { group: 'Materials', inputs: [['moonwool', 1], ['parchment', 4]], outputs: [['vellum', 2]], rate: 1.9 })
act('inscription', 'star_ink', 'Star Ink', 60, 5.4, { group: 'Materials', inputs: [['black_pearl', 1], ['stardust', 2], ['bottle', 1]], outputs: [['star_ink', 3]], rate: 1.9 })
act('inscription', 'sea_chart', 'Sea Charts', 12, 3.6, { group: 'Charts', inputs: [['parchment', 2], ['ink', 2]], outputs: [['sea_chart', 1]], rate: 1.9 })
act('inscription', 'star_chart', 'Star Charts', 64, 7, { group: 'Charts', inputs: [['vellum', 1], ['star_ink', 1]], outputs: [['star_chart', 1]], rate: 2 })
act('inscription', 'restore_2', 'Piece Maps Together', 38, 7, { group: 'Charts', inputs: [['treasure_map_1', 4], ['ink', 4]], outputs: [['treasure_map_2', 1]], desc: 'Four scraps of the same coast make one good map.', rate: 2 })
act('inscription', 'restore_3', 'Piece Together Better Maps', 73, 11, { group: 'Charts', inputs: [['treasure_map_2', 4], ['star_ink', 2]], outputs: [['treasure_map_3', 1]], rate: 2.1 })
for (const [id, name, lv, , , , , , , inputs] of SCROLLS) act('inscription', id, name, lv, 3.2 + lv * 0.07, { group: 'Scrolls', inputs, outputs: [[id, 1]], rate: 2.2 })
const BOOKS: [string, string, number, number, Qty[], [number, number], string][] = [
  ['letters', 'Letters for People', 5, 3, [['parchment', 1], ['ink', 1]], [42, 56], 'Dear Mother, I am well. They are always well.'], ['almanac', 'Almanacs', 27, 5, [['parchment', 4], ['ink', 4]], [185, 240], 'Rain, it says. It is usually right.'], ['history', 'Illuminated Histories', 55, 8, [['parchment', 8], ['ink', 6], ['gold_bar', 1]], [900, 1150], 'With the embarrassing parts in Old High Serran.'], ['grimoire', 'Grimoires', 84, 12, [['vellum', 4], ['star_ink', 3]], [2500, 3200], 'It is chained up for its own good.'],
]
for (const [id, name, lv, s, inputs, gold, desc] of BOOKS) act('inscription', id, name, lv, s, { group: 'Commissions', inputs, gold, desc, icon: `items/${id === 'letters' ? 'parchment' : 'tome_of_wards'}`, rate: 2.1 })

// ---------------------------------------------------------------- minstrelsy
const GIG_ICON: Record<string, string> = { corner: 'bread', weirinn: 'small_beer', shanties: 'patched_sail', supper: 'miners_stout', wake: 'candle', jarl: 'spiced_wine', lamps: 'moon_candle', shift: 'clockwork', opera: 'minstrels_hat', ninth: 'star_harp' }
const GIGS: [string, string, number, number, string, string, [number, number], Drop[]][] = [
  ['corner', 'The Corner by the Mill', 1, 3, 'hearthmere', 'One dog, two children and a man who is waiting for somebody else.', [4, 11], [d('bread', 12), d('berries', 5, 1, 4)]],
  ['weirinn', 'The Weir Inn', 9, 3.6, 'hearthmere', 'They know three songs and want all of them at once.', [10, 24], [d('small_beer', 10), d('hen_egg', 8, 1, 3)]],
  ['shanties', 'Harbour Shanties', 19, 4.2, 'coast', 'Clap on the pull. No, the PULL.', [24, 52], [d('sardine', 6, 1, 3), d('sea_salt', 7, 1, 3)]],
  ['supper', 'The Miners’ Supper', 30, 5, 'copperfang', 'They cry at the sad ones and deny it.', [48, 96], [d('coal', 5, 2, 5), d('rough_sapphire', 50)]],
  ['wake', 'A Moorland Wake', 41, 6, 'gallowmoor', 'Nobody is quite sure whose. Somebody at the back is humming along who was not there before.', [86, 170], [d('candle', 6, 1, 3), d('ectoplasm', 14)]],
  ['jarl', 'The Jarl’s Hall', 52, 7, 'frostveil', 'Thump the table on the third beat, or they will thump you.', [150, 280], [d('salmon', 5, 2, 4), d('mithril_bar', 18)]],
  ['lamps', 'The Festival of Lamps', 63, 8, 'sunscar', 'A thousand lamps on the water, and your voice going out over them.', [240, 430], [d('gold_bar', 10), d('spice', 6, 1, 3)]],
  ['shift', 'Songs for the Night Shift', 72, 9, 'brasswork', 'They clap in perfect time. All of them. For exactly eight seconds.', [350, 600], [d('gears', 4, 4, 9), d('clockwork', 30)]],
  ['opera', 'The Ghost Opera', 83, 10.4, 'shattered', 'Sold out every night for four hundred years. The soprano is finally coming in on time.', [560, 940], [d('ectoplasm', 3, 1, 3), d('rough_diamond', 40), d('hour_key', 600)]],
  ['ninth', 'The Song of the Ninth', 94, 12.6, 'farfall', 'It has no words left. You will have to bring your own.', [900, 1500], [d('stardust', 3, 2, 5), d('star_fragment', 60)]],
]
for (const [id, name, lv, s, region, desc, gold, drops] of GIGS) act('minstrelsy', id, name, lv, s, { region, desc, gold, drops, icon: `items/${GIG_ICON[id]}`, rate: 1.3 })

// ---------------------------------------------------------------- and a few for the old trades
act('firemaking', 'candle', 'Dip Candles', 9, 3, { group: 'Candles', inputs: [['beeswax', 3], ['bowstring', 1]], outputs: [['candle', 2]], rate: 1.7 })
act('firemaking', 'moon_candle', 'Moon Candles', 66, 6, { group: 'Candles', inputs: [['beeswax', 6], ['moondust', 4], ['moon_honey', 1]], outputs: [['moon_candle', 2]], rate: 1.9 })
act('crafting', 'maple_lute', 'Maple Lute', 28, 6, { group: 'Instruments', inputs: [['maple_logs', 6], ['bowstring', 6]], outputs: [['maple_lute', 1]], rate: 2.1 })
act('crafting', 'silver_flute', 'Silver Flute', 56, 8, { group: 'Instruments', inputs: [['silver_bar', 8], ['pearl', 3]], outputs: [['silver_flute', 1]], rate: 2.2 })
act('crafting', 'star_harp', 'Star Harp', 84, 13, { group: 'Instruments', inputs: [['magic_plank', 6], ['aurora_thread', 12], ['drowned_star', 1]], outputs: [['star_harp', 1]], rate: 2.3 })
act('crafting', 'reed_whistle', 'Reed Whistle', 11, 4, { group: 'Instruments', inputs: [['pine_logs', 3], ['bowstring', 2]], outputs: [['reed_whistle', 1]], rate: 1.9 })
act('crafting', 'horn_whistle', 'Horn Whistle', 43, 7, { group: 'Instruments', inputs: [['shed_antler', 5], ['silver_bar', 2]], outputs: [['horn_whistle', 1]], rate: 2.1 })
act('crafting', 'star_whistle', 'Star Whistle', 77, 11, { group: 'Instruments', inputs: [['star_fragment', 2], ['gold_bar', 8], ['snow_whisker', 6]], outputs: [['star_whistle', 1]], rate: 2.3 })
