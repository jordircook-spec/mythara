/** Specialisations. At level 50 every skill asks what sort of miner, cook or archer you would like to be, and there are three answers. */
import type { Mods, SkillId } from '../engine/types'

export const SPEC_AT = 50
/** twice as strong once the skill is this many levels further on */
export const SPEC_GROWS = 100
export interface Find { /** one in about this many minutes of work */ every: number; n?: number; /** what it is, from the level of the thing you are doing upwards */ of: [number, string][] }
export interface Spec { id: string; skill: SkillId; name: string; line: string; icon: string; mods: Mods; find?: Find; /** works everywhere, and not only while you are at it */ always?: boolean }

const S: Spec[] = []
const k = (skill: SkillId, ...three: [string, string, string, Mods, (Find | 'always')?][]) => { for (const [id, name, line, mods, x] of three) S.push({ id: `${skill}.${id}`, skill, name, line, icon: `specs/${skill}_${(S.filter((s) => s.skill === skill).length % 3) + 1}`, mods: Object.fromEntries(Object.entries(mods).map(([m, v]) => [m.endsWith('.') ? m + skill : m, v])), ...(x === 'always' ? { always: true } : x && { find: x }) }) }
const GEMS: [number, string][] = [[1, 'rough_sapphire'], [40, 'rough_emerald'], [55, 'rough_ruby'], [70, 'rough_diamond'], [85, 'rough_dragonstone'], [95, 'rough_voidstone']]
const HERBS: [number, string][] = [[1, 'dawnleaf'], [25, 'bitterroot'], [40, 'silverthyme'], [55, 'emberwort'], [68, 'frostsage'], [80, 'nightbloom'], [90, 'dragonmoss'], [97, 'soulvine']]
const SEEDS: [number, string][] = [[1, 'dawnleaf_seed'], [25, 'bitterroot_seed'], [40, 'silverthyme_seed'], [55, 'emberwort_seed'], [68, 'frostsage_seed'], [80, 'nightbloom_seed'], [90, 'dragonmoss_seed']]
const PEARLS: [number, string][] = [[1, 'pearl'], [60, 'black_pearl'], [85, 'drowned_star']]

// ---------------------------------------------------------------- out of doors
k('woodcutting', ['heartwood', 'Heartwood', 'You only take the best part of the tree. There turns out to be more of it.', { 'double.': 12 }],
  ['nests', 'Nest Watching', 'You look up before you swing. So far this has been good for everybody.', {}, { every: 12, of: [[1, 'birds_nest']] }],
  ['felling', 'Both Hands', 'Less talking to the tree. More chopping.', { 'speed.': 9, 'xp.': 4 }])
k('mining', ['deep', 'Deep Mining', 'Further down it is hot, and dark, and there is a great deal more of it.', { 'double.': 10, 'mastery.': 12 }],
  ['gems', 'Gem Prospecting', 'You have started tapping the walls and listening. Sometimes they sound expensive.', {}, { every: 5, of: GEMS }],
  ['crystal', 'Crystal Extraction', 'Slowly, with a small hammer. It hums if you are doing it right.', {}, { every: 8, of: [[1, 'pure_essence'], [45, 'stardust'], [60, 'frost_core'], [78, 'void_shard'], [92, 'void_crystal']] }])
k('fishing', ['rods', 'Two Rods', 'You had another hand.', { 'double.': 12 }],
  ['oysters', 'Opens the Oysters', 'Nobody else bothers. Nobody else has pearls.', {}, { every: 9, of: PEARLS }],
  ['patience', 'Patience', 'It was never about the fish.', { 'xp.': 8, 'mastery.': 15 }])
k('foraging', ['basket', 'A Bigger Basket', 'It was the basket all along.', { 'double.': 12 }],
  ['herbs', 'Nose for Herbs', 'You can smell which ones are worth having. You can also smell everything else.', {}, { every: 3, of: HERBS }],
  ['pockets', 'Seeds in Every Pocket', 'Your coat has begun to sprout.', {}, { every: 6, of: SEEDS }])
k('hunter', ['skinning', 'Clean Skinning', 'One cut. It takes years to learn, and a minute to do.', { 'double.': 12 }],
  ['tracker', 'Reads the Mud', 'Left foot, right foot, somebody in a hurry.', { 'speed.': 9, 'xp.': 4 }],
  ['trophies', 'Horn and Fang', 'You check the nest before you leave.', {}, { every: 8, of: [[1, 'beast_fang'], [55, 'demon_horn'], [80, 'dragon_scale']] }])
k('archaeology', ['brushes', 'Small Brushes', 'The good things are always under the last half an inch.', { rare: 20 }],
  ['maps', 'Reads the Walls', 'People used to draw on everything. Some of it was directions.', {}, { every: 30, of: [[1, 'treasure_map_1'], [45, 'treasure_map_2'], [75, 'treasure_map_3']] }],
  ['shovels', 'Large Shovels', 'The other archaeologists have asked to be moved.', { 'speed.': 12 }])
k('farming', ['beds', 'Raised Beds', 'Everything grows better with a little wall round it.', { 'farm.yield': 15 }, 'always'],
  ['saver', 'Seed Saver', 'You have a drawer. It has little labels.', { seeds: 30 }, 'always'],
  ['talks', 'Talks to Plants', 'They have been very good about it.', { 'xp.': 20 }, 'always'])
k('thieving', ['fingers', 'Light Fingers', 'You could take the button and leave the shirt.', { 'gold.thieving': 15 }, 'always'],
  ['shoes', 'Quiet Shoes', 'You have not heard yourself arrive in months.', { 'success.': 5, 'speed.': 4 }],
  ['eye', 'An Eye for It', 'You leave the purse. You take what is behind the purse.', { rare: 25 }])
k('cartography', ['stride', 'Long Strides', 'Each one is exactly a yard. You have checked.', { 'speed.': 12 }],
  ['charts', 'Draws the Edges', 'Everybody maps the land. You do the blue bits.', {}, { every: 10, of: [[1, 'sea_chart'], [60, 'star_chart']] }],
  ['margins', 'Notes in the Margins', 'The map is fine. The margins are a book.', { 'xp.': 9, 'mastery.': 12 }])
k('beekeeping', ['supers', 'Full Supers', 'A super is a box on top of a beehive. You have been waiting for somebody to ask.', { 'double.': 12 }],
  ['queen', 'The Queen’s Favour', 'She has met you, and she has decided.', {}, { every: 12, of: [[1, 'honeycomb'], [50, 'royal_jelly']] }],
  ['smoke', 'Smoke and Good Manners', 'You say excuse me. It works.', { 'speed.': 9, 'xp.': 4 }])
k('ranching', ['shears', 'Good Shears', 'They hardly notice, and they look marvellous.', { 'double.': 12 }],
  ['pig', 'A Clever Pig', 'Officially it is a working animal.', {}, { every: 10, of: [[1, 'truffle']] }],
  ['dog', 'One Good Dog', 'You have been promoted to assistant.', { 'speed.': 9, 'xp.': 4 }])
k('diving', ['lungs', 'Big Lungs', 'You could hold your breath through most conversations.', { 'speed.': 10 }],
  ['pearls', 'Pearl Diver', 'Every one of them started as something annoying.', {}, { every: 6, of: PEARLS }],
  ['salvage', 'Salvage', 'If nobody has come back for it in a hundred years, it is yours.', { 'double.': 12 }])
k('stargazing', ['lens', 'A Better Lens', 'The sky has not got any bigger. You have just stopped missing it.', { 'double.': 12 }],
  ['comets', 'Comet Chaser', 'You have a net. You do not explain the net.', {}, { every: 8, of: [[1, 'comet_ice'], [55, 'aurora_thread'], [75, 'eclipse_shard']] }],
  ['owl', 'Night Owl', 'Mornings are something that happens to other people.', { 'xp.': 8, 'mastery.': 15 }])
k('sailing', ['wind', 'Knows the Wind', 'By name. They are on good terms.', { 'speed.': 10 }],
  ['beach', 'Beachcomber', 'You are never the first one back aboard.', {}, { every: 8, of: [[1, 'sea_salt'], [45, 'ambergris'], [80, 'stormglass']] }],
  ['hold', 'A Deep Hold', 'You put a shelf in.', { 'double.': 12 }])
k('taming', ['voice', 'A Soft Voice', 'They come twice as often, and bring a friend.', { 'double.': 12 }],
  ['treats', 'Pockets Full of Treats', 'It is not cheating. It is manners.', { 'speed.': 10 }],
  ['gifts', 'They Bring You Things', 'You have learned to say thank you before you look.', {}, { every: 8, of: [[1, 'otter_pebble'], [55, 'warm_scale'], [75, 'storm_quill']] }])
// ---------------------------------------------------------------- indoors
k('firemaking', ['slow', 'A Slow Burn', 'One log, all evening.', { 'save.': 12 }],
  ['charcoal', 'Charcoal Burner', 'You live in a wood and are always slightly grey.', {}, { every: 1.5, n: 3, of: [[1, 'charcoal']] }],
  ['blaze', 'A Big One', 'Stand back. Further than that.', { 'speed.': 6, 'xp.': 6 }])
k('cooking', ['chef', 'Never Turns Your Back', 'Nothing has burned in this kitchen since the incident.', { 'success.': 10, 'xp.': 5 }],
  ['portions', 'Big Portions', 'Somebody always wants seconds. It is usually you.', { 'double.': 10 }],
  ['stock', 'Nothing Wasted', 'The rest of it goes in the pot. So does the rest of that.', { 'save.': 12 }])
k('smithing', ['furnace', 'Furnace Hand', 'You know what colour it should be. You know all eleven names for orange.', { 'save.': 10 }],
  ['hammer', 'A Heavy Hammer', 'Half as many blows, and twice as much noise.', { 'speed.': 9 }],
  ['mark', 'Two at a Time', 'If the fire is lit anyway.', { 'double.': 9 }])
k('fletching', ['knife', 'Quick Knife', 'You could do it in the dark. You do not, any more.', { 'speed.': 10 }],
  ['feathers', 'Even Feathers', 'Left, right, left. The geese have stopped coming round.', { 'double.': 12 }],
  ['grain', 'With the Grain', 'One tree, and everybody has a bow.', { 'save.': 12 }])
k('crafting', ['loupe', 'A Jeweller’s Eye', 'You sweep the floor yourself now. It is worth sweeping.', {}, { every: 11, of: GEMS }],
  ['stitches', 'Tight Stitches', 'Most of the hide used to end up on the floor.', { 'save.': 12 }],
  ['nimble', 'Nimble', 'Nobody has seen your hands stop.', { 'speed.': 9 }])
k('herblore', ['steep', 'Second Steeping', 'It works just as well, and nobody has died.', { 'double.': 10 }],
  ['pinch', 'A Pinch Will Do', 'The recipe says a handful. The recipe had bigger pockets.', { 'save.': 12 }],
  ['garden', 'Window Boxes', 'You only put them up for the colour.', {}, { every: 4, of: HERBS }])
k('runecrafting', ['twice', 'Twice Bound', 'The same word, said again before it has stopped.', { 'double.': 12 }],
  ['clean', 'Good Clean Stone', 'You wash it first. Why does nobody wash it first?', { 'save.': 14 }],
  ['circle', 'Something in the Circle', 'You tidy up after the ones who were here before you.', {}, { every: 6, n: 6, of: [[1, 'wisp_rune'], [45, 'crimson_rune'], [70, 'astral_rune'], [88, 'void_rune']] }])
k('construction', ['twice', 'Measures Twice', 'And then once more, when everybody has gone home.', { 'save.': 12 }],
  ['crew', 'A Crew of Your Own', 'Two of them work. The other one knows a song.', { 'speed.': 10 }],
  ['plans', 'Draws It First', 'It stood up on paper, so it will have to stand up here.', { 'xp.': 7, 'mastery.': 15 }])
k('tailoring', ['cutting', 'Clever Cutting', 'There is a pair of gloves in the corner of every coat.', { 'save.': 12 }],
  ['needle', 'A Fast Needle', 'Please do not talk to the tailor.', { 'speed.': 10 }],
  ['scraps', 'The Scrap Bag', 'One day it will be a quilt. Everybody is a bit afraid of the scrap bag.', {}, { every: 7, of: [[1, 'linen'], [35, 'wool_cloth'], [55, 'silk'], [80, 'moonweave']] }])
k('brewing', ['cellar', 'A Deep Cellar', 'There is another cellar under the cellar.', { 'double.': 12 }],
  ['froth', 'In a Hurry', 'It is ready when people are thirsty.', { 'speed.': 9 }],
  ['taste', 'Quality Control', 'Somebody has to taste every barrel. It is a serious job, and you are very serious about it.', { 'xp.': 8, 'mastery.': 15 }])
k('glassblowing', ['breath', 'A Long Breath', 'You were always going to be good at this. You talk a lot.', { 'speed.': 10 }],
  ['cullet', 'Back in the Pot', 'Broken glass is only glass that has not finished.', { 'save.': 13 }],
  ['colour', 'Coloured Glass', 'You keep the odd ones on the sill. The sun does the rest.', {}, { every: 7, of: [[1, 'sea_glass'], [45, 'lens'], [65, 'prism'], [82, 'star_glass']] }])
k('enchanting', ['echo', 'An Echo', 'It takes, and then it takes again.', { 'double.': 10 }],
  ['touch', 'A Light Touch', 'Most of a spell is stopping before it goes wrong.', { 'save.': 12 }],
  ['glitter', 'Glitter on Everything', 'You find it in your shoes. You have begun to save it.', {}, { every: 5, n: 2, of: [[1, 'moondust'], [45, 'stardust'], [85, 'eclipse_shard']] }])
k('tinkering', ['spare', 'Parts Left Over', 'It works. There are three pieces left. You do not look into it.', {}, { every: 5, n: 3, of: [[1, 'gears'], [40, 'springs'], [85, 'clockwork']] }],
  ['oil', 'Well Oiled', 'The workshop, mostly. And you, a bit.', { 'speed.': 10 }],
  ['bench', 'A Tidy Bench', 'A place for everything. You have drawn round the spanners.', { 'save.': 12 }])
k('inscription', ['copy', 'Makes a Copy', 'In case of fire, flood or goats.', { 'double.': 12 }],
  ['tiny', 'Tiny Writing', 'It is all there. You will need the lens.', { 'save.': 13 }],
  ['reads', 'Reads as They Write', 'It slows nobody down but the customer.', { 'xp.': 9, 'mastery.': 12 }])
k('minstrelsy', ['encore', 'Encore', 'You have never once waited to be asked.', { 'speed.': 10 }],
  ['hat', 'A Bigger Hat', 'For the coins. It does not fit anybody.', { 'gold.minstrelsy': 20 }, 'always'],
  ['verses', 'Knows All the Verses', 'Even the ones they took out.', { 'xp.': 9, 'mastery.': 12 }])
k('summoning', ['friends', 'Old Friends', 'They would have come anyway.', { 'spirit.power': 12 }, 'always'],
  ['called', 'Come When Called', 'Once is enough, if you say it properly.', { 'save.': 12 }],
  ['chorus', 'Many Voices', 'You call one. Two turn up. Nobody mentions it.', { 'double.': 10 }])
// ---------------------------------------------------------------- with a sword
k('attack', ['true', 'True Aim', 'You hit what you meant to. People underestimate how rare that is.', { 'acc.melee': 6 }, 'always'],
  ['first', 'First to Move', 'It is over quicker if you start it.', { atkspeed: 3 }, 'always'],
  ['gaps', 'Knows Where the Gaps Are', 'All armour has an armpit.', { crit: 4 }, 'always'])
k('strength', ['heavy', 'Heavy Hands', 'You have been asked to stop opening doors.', { 'dmg.melee': 6 }, 'always'],
  ['giants', 'The Bigger They Are', 'It is a saying. You have been testing it.', { 'dmg.boss': 8 }, 'always'],
  ['through', 'Follow Through', 'You feel better with every swing. You do not think about that too much.', { lifesteal: 1.5 }, 'always'])
k('defence', ['wall', 'Like a Wall', 'They hit it. It is still there.', { dr: 2.5 }, 'always'],
  ['hedgehog', 'Hedgehog', 'Go on, then.', { thorns: 6 }, 'always'],
  ['light', 'Light on Your Feet', 'The best armour is being over there.', { evade: 4 }, 'always'])
k('hitpoints', ['hale', 'Hale', 'You have never had a cold. You have met several.', { 'hp.pct': 6 }, 'always'],
  ['newt', 'Heals Like a Newt', 'You do not ask, and the doctor does not say.', { regen: 50 }, 'always'],
  ['eater', 'A Good Eater', 'Nothing goes to waste. It goes to waist.', { 'food.heal': 12 }, 'always'])
k('ranged', ['marksman', 'Marksman', 'You breathe out, and somebody a long way away falls over.', { 'dmg.ranged': 6 }, 'always'],
  ['collects', 'Collects the Arrows', 'You have had that one since the spring.', { 'ammo.save': 20, 'acc.ranged': 4 }, 'always'],
  ['eye', 'The Left Eye', 'You always aim for it. They have started squinting.', { crit: 4 }, 'always'])
k('magic', ['storm', 'Storm Caller', 'You say it loudly, with your arms out.', { 'dmg.magic': 6 }, 'always'],
  ['quiet', 'Says It Quietly', 'The runes can hear you perfectly well.', { 'rune.save': 20, 'acc.magic': 4 }, 'always'],
  ['drinks', 'Drinks It In', 'Some of it comes back. You keep that.', { lifesteal: 1.5 }, 'always'])
k('prayer', ['devout', 'Devout', 'You could go on all night, and have.', { 'faith.max': 40 }, 'always'],
  ['short', 'Short Prayers', 'They have a lot to get through up there. They appreciate it.', { 'prayer.cost': -10 }, 'always'],
  ['bones', 'Good With Bones', 'Everybody gets a nice spot, with a view.', { 'xp.': 15 }])
k('slayer', ['bounty', 'Reads the Small Print', 'There is always a bonus. They just do not mention it.', { 'slayer.marks': 20 }, 'always'],
  ['habits', 'Knows Their Habits', 'They all stop for a drink at four.', { 'dmg.slayer': 8 }, 'always'],
  ['pockets', 'Checks the Pockets', 'You would be amazed what a troll carries about.', { rare: 6 }, 'always'])
k('berserking', ['fuse', 'A Short Fuse', 'You used to count to ten. It was making you late.', { rage: 20 }, 'always'],
  ['cross', 'Stays Cross', 'You once finished an argument with a hill.', { 'fury.time': 25 }, 'always'],
  ['quiet', 'The Quiet Kind', 'You do not shout. It is much worse.', { 'fury.dmg': 9 }, 'always'])
k('assassination', ['coat', 'A Dark Coat', 'It has eleven pockets, and you have never once jingled.', { unseen: 30 }, 'always'],
  ['curtain', 'Behind the Curtain', 'You can stand there for two days. You have read all of the curtain.', { finish: 4 }, 'always'],
  ['drawers', 'Goes Through the Drawers', 'It would be rude to come all this way and not look.', { 'gold.monster': 15 }, 'always'])

export const SPECS = S
export const SPEC = Object.fromEntries(S.map((x) => [x.id, x])) as Record<string, Spec>
export const specsOf = (skill: SkillId) => S.filter((x) => x.skill === skill)
/** whose sword arm it is: these only count while you are fighting that way */
export const SPEC_STYLE: Partial<Record<SkillId, 'melee' | 'ranged' | 'magic'>> = { attack: 'melee', strength: 'melee', ranged: 'ranged', magic: 'magic' }
export const specCost = (level: number) => level * level * 4
