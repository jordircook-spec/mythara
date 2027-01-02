/** The long road: nine kingdoms to put back, a year of festivals that comes round again, a great beast every week, and what lies past level 200. */
import type { Mods, SkillId } from '../engine/types'

// ---------------------------------------------------------------- the nine kingdoms
export interface Work { name: string; line: string; skill: SkillId; level: number; gold: number; cost: [string, number][]; mods?: Mods; text?: string }
export interface Kingdom {
  id: string
  name: string
  /** what it was, before */
  was: string
  region: string
  steward: string
  /** total level at which its steward will talk about it */
  total: number
  colour: string
  before: string
  after: string
  works: Work[]
  whole: { mods: Mods; text: string; title: string }
  /** what its people send every day once it stands again */
  sends: { gold: number; items: [string, number][] }
}
const cost = (s: string) => s.split(' ').map((x) => { const [i, n] = x.split(':'); return [i, Number(n)] as [string, number] })
type W = [name: string, line: string, skill: SkillId, level: number, gold: number, cost: string, mods?: Mods, text?: string]
const works = (l: W[]): Work[] => l.map(([name, line, skill, level, gold, c, mods, text]) => ({ name, line, skill, level, gold, cost: cost(c), mods, text }))

export const KINGDOMS: Kingdom[] = [
  {
    id: 'winnow', name: 'The Barley Kingdom', region: 'hearthmere', steward: 'elder_maren', total: 60, colour: '#d8b050',
    was: 'Winnow was a kingdom once. It had a king, a crown and one road. The king was also the baker.',
    before: 'We never fell, exactly. We just stopped putting things back where they went. It adds up, over four hundred years.',
    after: 'There. That is what it looked like in my grandmother’s stories. I always thought she was being kind.',
    works: works([
      ['The well', 'The bucket comes up with water in it. For nine years it has been coming up with a frog.', 'construction', 1, 400, 'pine_plank:60 nails:150 iron_bar:20'],
      ['Every roof in the lane', 'You can no longer see who is having what for supper by looking down.', 'farming', 5, 900, 'wheat:120 pine_logs:200 bowstring:60'],
      ['The bakery', 'The old king’s oven, relit. It took three days and all of Bram’s swearing.', 'cooking', 10, 1500, 'iron_bar:80 coal:300 bread:60 oak_logs:150', { 'food.heal': 3 }, 'Food heals 3% more'],
      ['The windmill', 'It goes round. People came out to watch it go round.', 'construction', 18, 3500, 'oak_plank:180 linen:80 steel_bar:60 nails:300'],
      ['Fences, all of them', 'The pig has been informed.', 'woodcutting', 20, 4000, 'willow_logs:500 nails:400 pelt_boarhide:60'],
      ['The village green', 'Somebody has to sit on it before it counts. There was a queue.', 'farming', 22, 6000, 'compost:80 oak_logs:300 wool:120 berries:600', { 'farm.yield': 5 }, 'Harvests are 5% larger'],
      ['The school', 'One room, nine desks, and a slate that already says something about the teacher.', 'inscription', 24, 9000, 'oak_plank:240 parchment:200 ink:120 river_sand:300'],
      ['The harvest hall', 'Long enough to seat everyone in Winnow, and the ones who said they were not coming.', 'construction', 30, 15000, 'maple_plank:260 steel_bar:200 candle:60 wool_cloth:60'],
      ['The crown', 'It was in the bread bin. It has been repaired, polished, and put back in the bread bin.', 'crafting', 35, 25000, 'gold_bar:120 sapphire:12 honeycomb:400 small_beer:60'],
    ]),
    whole: { mods: { 'xp.gathering': 5, 'farm.yield': 5 }, text: '+5% gathering experience, and harvests are 5% larger', title: 'the Baron of Barley' },
    sends: { gold: 600, items: [['bread', 20], ['berries', 40], ['compost', 6]] },
  },
  {
    id: 'copper_moot', name: 'The Copper Moot', region: 'copperfang', steward: 'bram', total: 180, colour: '#d07840',
    was: 'Before the goblins were a nuisance they were a parliament. They met under the mountain and voted on everything, including the voting.',
    before: 'I know, I know. Goblins. But I have seen what they built down there, and I have worked with worse people who were taller.',
    after: 'They have voted you an honorary goblin. It was close. It was one vote. It was yours, they let you have one.',
    works: works([
      ['The way in', 'Previously a hole. Now a hole with a door, which is a hall.', 'mining', 20, 12000, 'oak_plank:200 steel_bar:120 coal:600'],
      ['The hall of forks', 'Every goblin brings a fork. Nobody remembers why. It would be ruder to ask now.', 'smithing', 25, 18000, 'copper_ore:900 silver_bar:120 iron_bar:200'],
      ['The voting stones', 'Red for yes, black for no, and the big one for sitting on.', 'mining', 28, 22000, 'coal:900 rough_ruby:8 river_sand:800', { 'xp.mining': 4 }, '+4% mining experience'],
      ['The great pot', 'The recipe is “yes”.', 'cooking', 32, 30000, 'steel_bar:260 raw_meat:900 mushroom:900 hunters_pie:30'],
      ['A roof that keeps the weather out', 'They had been keeping the weather in. It was a misunderstanding.', 'construction', 36, 40000, 'copper_ore:2200 tin_ore:2200 maple_plank:220'],
      ['The nursery', 'It has been reinforced. Then it was reinforced again.', 'tailoring', 38, 50000, 'wool_cloth:160 pelt_boarhide:240 goblin_charm:120', { 'pet.chance': 6 }, 'Pets are found 6% more often'],
      ['The lamplit stair', 'Four hundred lamps, and only a third of them stolen from the same shop.', 'glassblowing', 42, 65000, 'candle:260 glass_orb:90 steel_bar:300'],
      ['The museum of things found on people', 'Your other glove is not here. They have a list of people to ask.', 'thieving', 45, 85000, 'glass_orb:120 maple_plank:300 relic_1:3'],
      ['The Speaker’s chair', 'Whoever sits in it has to stop talking. That is the genius of it.', 'crafting', 50, 120000, 'gold_bar:320 mithril_bar:220 ruby:14 silk:200'],
    ]),
    whole: { mods: { 'xp.smithing': 5, 'xp.mining': 5, 'gold.thieving': 10 }, text: '+5% smithing and mining experience, and 10% more gold from pockets', title: 'the Honorary Goblin' },
    sends: { gold: 1500, items: [['steel_bar', 20], ['coal', 80], ['goblin_charm', 6]] },
  },
  {
    id: 'low_bells', name: 'The Port of Low Bells', region: 'coast', steward: 'marlowe', total: 320, colour: '#4f9ac0',
    was: 'Forty towns traded through this harbour. You could hear its bells a day’s sail off, and you steered by which one was flat.',
    before: 'Look at it. A jetty, two gulls and a sign. I was promised a harbour when I took this post. I have it in writing. The writing is the sign.',
    after: 'Eleven ships came in this morning. I shouted at every one of them. It was the best day of my life.',
    works: works([
      ['The sea wall', 'The sea has been told. It said it would think about it.', 'mining', 35, 60000, 'coal:1600 river_sand:2400 steel_bar:240'],
      ['Nine good jetties', 'The tenth is for the gulls. It was cheaper than arguing.', 'construction', 40, 75000, 'driftwood:900 maple_plank:420 nails:1500'],
      ['The rope walk', 'A quarter of a mile long, and you walk it backwards. That is not a joke, that is how rope works.', 'crafting', 42, 90000, 'flax:3600 bowstring:900 beeswax:300', { 'voyage.speed': 4 }, 'Voyages are 4% shorter'],
      ['The chandlers’ row', 'It smells of tar, tea and people who have opinions about knots.', 'sailing', 46, 110000, 'sailcloth:90 candle:300 sea_salt:900 harbour_tea:80'],
      ['The fish market', 'Tilda has the first stall. Tilda has always had the first stall. The market was built around her.', 'fishing', 50, 130000, 'lobster:600 swordfish:360 sea_salt:1200 maple_plank:400'],
      ['The lighthouse', 'On, for the first time since the Marrowbone went down within sight of it.', 'glassblowing', 54, 170000, 'glass_orb:220 lens:160 prism:40 mithril_bar:200', { 'star.find': 3 }, '3% more fallen stars are found'],
      ['The customs house', 'All goods must be declared. Rook has declared it a disgrace.', 'inscription', 56, 200000, 'parchment:900 ink:700 sea_chart:90 yew_logs:700'],
      ['The flat bell', 'They found it on the bottom, still in one piece and still flat. Nobody would hear of tuning it.', 'diving', 60, 260000, 'pearl:600 coral:1200 silver_bar:700 gold_bar:500'],
      ['The Harbour Company', 'Forty towns have been written to. Thirty-one have written back. One sent a cheese.', 'sailing', 64, 350000, 'storm_sail:12 sea_chart:160 clockwork:90 yew_logs:1200'],
    ]),
    whole: { mods: { 'xp.sailing': 5, 'xp.fishing': 5, 'voyage.speed': 6 }, text: '+5% sailing and fishing experience, and voyages are 6% shorter', title: 'of Low Bells' },
    sends: { gold: 4000, items: [['lobster', 30], ['pearl', 12], ['sea_salt', 40]] },
  },
  {
    id: 'the_forty', name: 'The Forty-One Crowns', region: 'barrows', steward: 'sister_oriel', total: 460, colour: '#6ab090',
    was: 'Forty-one kings, one after another, and every one of them promised to do something about the drainage.',
    before: 'They are not wicked. They are damp. You would be restless too. I have asked them what they want, and it is very reasonable.',
    after: 'Listen. No, that is it. That is the sound. They are asleep. All of them, at once. I am going to have a little cry and then a bun.',
    works: works([
      ['The drain', 'It took forty-one reigns and one Tuesday.', 'mining', 48, 140000, 'coal:2400 mithril_bar:240 steel_bar:600'],
      ['The causeway', 'Dry feet, all the way across. A lantern came to look, and seemed a little hurt.', 'construction', 50, 170000, 'yew_logs:1400 river_sand:3600 nails:3000'],
      ['Forty-one good lids', 'Quarried, carried and lowered. Someone inside said thank you.', 'prayer', 52, 190000, 'coal:2600 big_bones:600 candle:400', { 'xp.prayer': 5 }, '+5% prayer experience'],
      ['The names', 'Recut, all of them, with the right number of Es. Brother Quire checked. Then he checked his checking.', 'inscription', 56, 230000, 'star_ink:180 vellum:160 adamantite_bar:220'],
      ['The statues', 'Kinder than they were in life. The noses were a matter of record.', 'mining', 60, 270000, 'silver_ore:2400 adamantite_ore:1600 gold_bar:500'],
      ['A garden for the living', 'White flowers down to the water. Somebody will have to weed it, and there is already a list.', 'farming', 62, 300000, 'rich_compost:160 moonpetal:500 glowcap:900 wool:900', { regen: 15 }, 'Health returns 15% faster'],
      ['The processional', 'Wide enough for four abreast, or for one king and his opinion of himself.', 'crafting', 65, 350000, 'silk:900 adamantite_bar:500 ruby:30 gold_bar:700'],
      ['The bell of the last hour', 'It is rung once a day, softly, so that nobody has to wonder.', 'smithing', 68, 420000, 'copper_ore:5200 tin_ore:5200 gold_bar:900 ember_core:120'],
      ['The forty-first crown', 'He was buried without one. The dates were awkward. It has been put right.', 'crafting', 72, 600000, 'gold_bar:1200 diamond:20 runite_ore:900 drowned_star:60'],
    ]),
    whole: { mods: { 'faith.max': 20, 'dmg.all': 2 }, text: '+20 faith, and all damage +2%', title: 'the Friend of Kings' },
    sends: { gold: 8000, items: [['ancient_bones', 15], ['candle', 20], ['moonpetal', 20]] },
  },
  {
    id: 'sun_kings', name: 'The Court of the Sun Kings', region: 'sunscar', steward: 'quill', total: 640, colour: '#e8b850',
    was: 'They built a clock the size of a town and buried their dead facing east so that nobody would be surprised.',
    before: 'Strictly speaking an archaeologist ought not to put things back. Strictly speaking I ought not to have fallen in it, either.',
    after: 'I have had to throw away my book. All nine hundred pages. It was all wrong! Every page! I have never been so happy.',
    works: works([
      ['The canal', 'Water, in the desert, going where it is told. The camels do not trust it.', 'mining', 60, 380000, 'river_sand:9000 coal:3600 adamantite_bar:360'],
      ['The palm court', 'Shade is a kind of furniture, if you do it properly.', 'farming', 62, 420000, 'rich_compost:240 yew_logs:1800 spice:900 tea_leaves:900'],
      ['The glass street', 'Every window a different colour. At noon you walk home through a stained-glass version of yourself.', 'glassblowing', 66, 520000, 'glass_orb:460 prism:140 stormglass:80 sea_glass:900', { 'xp.glassblowing': 5, 'xp.crafting': 3 }, '+5% glassblowing and +3% crafting experience'],
      ['The sun barge', 'It was meant to sail. It sails. It is not clear on what.', 'sailing', 68, 600000, 'magic_plank:400 storm_sail:16 gold_bar:1400'],
      ['The painted tombs', 'Every beetle repainted. There were a great many beetles.', 'archaeology', 70, 700000, 'relic_4:12 star_ink:320 vellum:260 amber:300'],
      ['The library of the east', 'One scroll was four hundred years overdue. The fine is a goat.', 'inscription', 72, 800000, 'vellum:600 star_ink:500 scroll_learning:60 yew_logs:2400', { 'xp.all': 1 }, '+1% to all experience'],
      ['The great clock', 'It has not been wrong since. It has been smug since.', 'tinkering', 75, 950000, 'clockwork:700 ancient_cog:400 gears:9000 springs:6000'],
      ['The dawn gate', 'Gold on the inside, where only the people leaving can see it.', 'smithing', 78, 1200000, 'gold_bar:3400 runic_bar:420 dragonstone:14'],
      ['The empty throne', 'They asked who should sit in it. The clock struck. They decided to leave it for the cat.', 'crafting', 80, 1600000, 'silk:2200 celestial_ore:900 diamond:40 eclipse_shard:500'],
    ]),
    whole: { mods: { 'speed.artisan': 3, 'gold.all': 5 }, text: 'Artisan skills are 3% faster, and 5% more gold from everything', title: 'the Keeper of Noon' },
    sends: { gold: 16000, items: [['gold_bar', 25], ['glass_orb', 15], ['spice', 30]] },
  },
  {
    id: 'hushwinter', name: 'The Halls of Hushwinter', region: 'frostveil', steward: 'jarl_sigrun', total: 860, colour: '#8cc4f0',
    was: 'Nine halls and one fire. Whoever let it go out had to go and apologise to the sun.',
    before: 'One hall. We had nine. I do not ask for help. I am telling you a fact, in your direction, loudly.',
    after: 'Nine halls. You have a seat in every one. You will use them, or I will take it personally, and I have an axe.',
    works: works([
      ['Firewood for the winter', 'And the next one, and the one after that. Sigrun counted it. Then she patted it.', 'woodcutting', 70, 900000, 'magic_logs:4200 yew_logs:4200 charcoal:1200'],
      ['The second hall', 'It smells of pine and wet dog. There are no dogs. It is a mystery, and nobody minds.', 'construction', 72, 1000000, 'magic_plank:900 pelt_wolfhide:700 runic_bar:240'],
      ['The bath house', 'The wolf from the hot spring came to inspect it. It has moved in.', 'firemaking', 74, 1100000, 'ember_core:600 magic_logs:3000 runite_ore:900', { 'hp.pct': 3 }, '+3% health'],
      ['Five halls more', 'All at once, for a bet. Nobody will say who won, but Bram is not looking at anybody.', 'construction', 78, 1400000, 'magic_plank:2200 runic_bar:500 wool_cloth:900 nails:20000'],
      ['The long table', 'It goes through three of the halls. The soup is announced.', 'cooking', 80, 1600000, 'ancientwood_logs:3000 raw_shark:2400 honey_cake:240 heather_ale:200'],
      ['The hall of coats', 'One for everybody. Then one more, on a hook by the door, in case.', 'tailoring', 82, 1900000, 'moonweave:500 pelt_direhide:1500 griffin_feather:900', { 'xp.combat': 3 }, '+3% combat experience'],
      ['The singing ice', 'They carved a horn out of the glacier. It only knows one tune. It is a good one.', 'minstrelsy', 84, 2200000, 'frost_core:700 comet_ice:1500 silver_bar:6000 star_harp:6'],
      ['The treaty, rewritten', 'The winter signed first. It has lovely handwriting.', 'enchanting', 86, 2600000, 'vellum:1200 star_ink:1500 aurora_thread:900 astral_rune:20000'],
      ['The ninth hall', 'And the fire in it, carried by hand from the first. Nobody dropped it. Everybody was asked.', 'firemaking', 88, 3200000, 'corrupted_logs:4200 celestial_bar:900 frost_core:900 dragon_scale:2400'],
    ]),
    whole: { mods: { 'hp.pct': 4, 'dmg.all': 3 }, text: '+4% health, and all damage +3%', title: 'of the Ninth Hall' },
    sends: { gold: 30000, items: [['raw_shark', 40], ['pelt_direhide', 15], ['frost_core', 4]] },
  },
  {
    id: 'undermarch', name: 'The Undermarch', region: 'cinderforge', steward: 'tamsin', total: 1100, colour: '#e0703a',
    was: 'The master smiths dug down for a better fire, and found one, and it had a name.',
    before: 'There is a city down there with the lights off. Everything still works! It is just waiting for somebody to say “go”. Can I say “go”?',
    after: 'I said it. GO. And nine hundred hammers came down at once. I have not stopped shaking. I do not think I want to.',
    works: works([
      ['The great door', 'It opens outward. It took a week to find that out, from the inside.', 'mining', 78, 2400000, 'runite_ore:3000 coal:12000 dragon_bar:300'],
      ['Nine hundred lamps', 'The lamps are lit. The person who lights them has been given the day off, and cannot think what to do with it.', 'glassblowing', 80, 2700000, 'glass_orb:1600 stormglass:300 ember_core:900'],
      ['The bellows', 'The mountain breathes in. The mountain breathes out. Everyone has agreed not to think about that.', 'tinkering', 82, 3000000, 'clockwork:1200 pelt_wyrmhide:1800 springs:16000', { 'speed.smithing': 4 }, 'Smithing is 4% faster'],
      ['The rivers of iron', 'Two of them. They run downhill now, in the daytime, like anybody else’s.', 'smithing', 84, 3600000, 'dragonstone_ore:4200 ancient_ore:2400 coal:18000'],
      ['The brewery', 'It was running the whole time. That explains the mountain.', 'brewing', 86, 4000000, 'hops:1600 ember_brandy:240 miners_stout:400 dragon_bar:500'],
      ['The hall of ends', 'Every sword that did its work and was put down. There is a great deal of wall left, and that is the point of it.', 'construction', 88, 4600000, 'ancientwood_logs:5200 ancient_bar:1500 stone_core:500', { 'dmg.boss': 4 }, '+4% damage to bosses'],
      ['The deep road', 'It comes up under Gloomdeep. The mushrooms have been told, and are thrilled.', 'mining', 90, 5400000, 'ancient_ore:5400 celestial_ore:3600 glowcap:9000'],
      ['The master’s anvil', 'Cast in one pour. Bram came. Bram held his hat in both hands and did not say anything at all.', 'smithing', 92, 6500000, 'celestial_bar:3000 dragon_bar:1400 ember_core:2400'],
      ['The gate of hammers', 'It lifts when nine hundred people hit something at the same time. Everybody has to want to go out.', 'smithing', 95, 8000000, 'abyssal_bar:3200 runic_bar:2600 demon_horn:900 dragonstone:60'],
    ]),
    whole: { mods: { 'double.all': 3, 'xp.artisan': 5 }, text: '+3% chance of double from everything, and +5% artisan experience', title: 'Who Said Go' },
    sends: { gold: 50000, items: [['runic_bar', 12], ['dragon_bar', 12], ['ember_core', 10]] },
  },
  {
    id: 'skyreach', name: 'The Kingdom Overhead', region: 'skyreach', steward: 'wenna', total: 1450, colour: '#a0b4f8',
    was: 'It was nobody’s kingdom. It was the bits that fell up. Then people moved in, and somebody made a flag.',
    before: 'You cannot put it back down. We did think about it. There are goats. So we shall have to make it a proper place where it is.',
    after: 'From underneath, at night, you can see all the windows. Somebody down there is going to take us for a constellation. I hope they give us a nice name.',
    works: works([
      ['Rope bridges', 'Then, after the first windy night, better rope bridges.', 'fletching', 82, 5000000, 'magic_plank:3600 spider_silk:9000 bowstring:9000'],
      ['The white towers', 'They are not leaning. The island is leaning. It will come back round.', 'construction', 84, 5600000, 'ancientwood_logs:5600 river_sand:40000 celestial_ore:3000'],
      ['The cloud farms', 'You plant it the right way up, and you pick it from below.', 'farming', 86, 6200000, 'rich_compost:900 starbloom:4200 griffin_feather:1500', { 'speed.gathering': 3 }, 'Gathering is 3% faster'],
      ['The stair', 'Nine flights, with a bench on each. Thistle got up it. Thistle would like that known.', 'mining', 88, 7000000, 'celestial_ore:6400 stone_core:900 ancient_bar:2600'],
      ['The observatory', 'You can see everything from it, including, on a clear night, yourself, looking up.', 'stargazing', 90, 8000000, 'great_telescope:12 lens:6000 stardust:30000 star_glass:1500'],
      ['The sky docks', 'Marlowe was asked to approve them. Marlowe had to sit down first.', 'sailing', 92, 9000000, 'star_sail:14 world_logs:3600 celestial_bar:2400', { 'offline.hours': 1 }, 'One more hour of progress while you are away'],
      ['The school of falling', 'One lesson. It is mostly about ropes.', 'tailoring', 94, 10000000, 'aurora_thread:4200 moonweave:1500 starwool:3600'],
      ['The bell with no tower', 'It hangs from nothing. It has been asked how, and it rang.', 'enchanting', 96, 12000000, 'celestial_bar:4200 astral_rune:90000 comet_ice:6000 storm_core:700'],
      ['The flag', 'Nine stars on blue. The ninth was sewn on last, by you, crooked. They voted to keep it crooked.', 'tailoring', 98, 15000000, 'starcloth:4200 aurora_thread:4200 moondust:40000 star_fragment:9000'],
    ]),
    whole: { mods: { 'speed.all': 2, 'star.find': 10 }, text: 'Everything is 2% faster, and 10% more fallen stars are found', title: 'the Mayor of Up' },
    sends: { gold: 80000, items: [['star_fragment', 20], ['starbloom', 25], ['griffin_feather', 15]] },
  },
  {
    id: 'aurelion', name: 'Aurelion', region: 'shattered', steward: 'magister_velis', total: 1900, colour: '#f0d890',
    was: 'The capital of the world, at one minute to noon. It has been one minute to noon for four hundred years.',
    before: 'I was late that day. It is the only reason I am here. I have been late for four hundred years, and I should very much like to arrive.',
    after: 'It is a quarter past twelve. I have been standing here watching it be a quarter past twelve. Would you care for lunch?',
    works: works([
      ['Bringing down the sky half', 'Slowly. Slowly! There. Mind the fountain.', 'enchanting', 90, 14000000, 'astral_rune:160000 void_shard:9000 world_logs:4200'],
      ['The streets', 'Swept, by nine kingdoms’ worth of brooms. It took a day. Everyone had been wanting to.', 'mining', 91, 15000000, 'celestial_ore:9000 river_sand:90000 ancient_ore:9000'],
      ['The bells, out of the middle of the note', 'They finished it. It was a lovely note. People stood in the road and heard the end.', 'minstrelsy', 92, 17000000, 'celestial_bar:6000 gold_bar:12000 star_harp:30', { 'xp.all': 2 }, '+2% to all experience'],
      ['The people at the windows', 'They have been let go of. Most of them asked what was for dinner. One asked how long, and somebody held her hand.', 'prayer', 93, 19000000, 'dragon_bones:9000 spirit_rune:90000 moon_candle:900 healing_draught:900'],
      ['The Long Gallery', 'Forty portraits of one empress. They have hung the forty-first. She is looking out of the window.', 'crafting', 94, 21000000, 'silk:9000 star_ink:9000 world_logs:4600 amber:3600'],
      ['The Mages’ Court', 'Office hours are posted on the door. They are generous.', 'inscription', 95, 24000000, 'vellum:6000 scroll_mastery:600 starcloth:4200', { 'mastery.all': 5 }, '+5% mastery'],
      ['The nine houses', 'One for each kingdom, round one square. The goblins’ has the best chimney. They voted on it.', 'construction', 96, 28000000, 'world_logs:9000 celestial_bar:6000 abyssal_bar:4200 nails:200000'],
      ['The Meridian Hall', 'Nobody will ever cut it again. It has been put where everybody can see it, and it is warm, and children lean on it.', 'archaeology', 97, 34000000, 'relic_16:16 star_fragment:24000 celestial_ore:12000 voidstone:14'],
      ['One minute', 'You climbed up, and put your hand on the big hand, and pushed.', 'tinkering', 99, 50000000, 'clockwork:9000 ancient_cog:6000 abyssal_bar:9000 void_crystal:9000 drowned_star:900'],
    ]),
    whole: { mods: { 'xp.all': 5, 'double.all': 3, rare: 10 }, text: '+5% to all experience, +3% chance of double, +10% rare find', title: 'Who Put It Back' },
    sends: { gold: 150000, items: [['celestial_bar', 20], ['void_crystal', 20], ['drowned_star', 8]] },
  },
]
export const KINGDOM = Object.fromEntries(KINGDOMS.map((k) => [k.id, k])) as Record<string, Kingdom>
export const WORKS_TOTAL = KINGDOMS.reduce((t, k) => t + k.works.length, 0)
/** crates wait this many days for you */
export const CRATE_DAYS = 14

// ---------------------------------------------------------------- the almanac
export interface Festival {
  id: string
  /** 1 to 12 */
  month: number
  name: string
  blurb: string
  keep: { name: string; desc: string; mods: Mods; text: string }
  tasks: { text: string; stat: string; goal: number }[]
}
const t = (text: string, stat: string, goal: number) => ({ text, stat, goal })
export const ALMANAC: Festival[] = [
  { id: 'firstfoot', month: 1, name: 'First Foot', blurb: 'The first person over your step in the new year brings the luck in with them. In Winnow they are expected to bring coal, cake and no opinions.',
    keep: { name: 'A Lump of Lucky Coal', desc: 'With a ribbon on. You are not to burn it. You are not to say it looks like coal.', mods: { hearth: 2 }, text: 'Bonfires give 2% more' },
    tasks: [t('Light 1,500 logs for the neighbours', 'did:firemaking', 1500), t('Mine 1,200 times, for the coal', 'did:mining', 1200), t('Cook 800 dishes to bring round', 'did:cooking', 800), t('Finish 40 daily or weekly tasks', 'dailies', 40), t('Finish 12 slayer contracts, to start as you mean to go on', 'contracts', 12)] },
  { id: 'letters', month: 2, name: 'The Feast of Letters', blurb: 'Everybody writes one letter and does not sign it. By noon everybody knows. By supper nobody will admit to anything.',
    keep: { name: 'An Unsigned Letter', desc: 'It says that you are doing better than you think. You know the handwriting. You are almost sure you do.', mods: { 'xp.inscription': 2, 'xp.minstrelsy': 2 }, text: '+2% inscription and minstrelsy experience' },
    tasks: [t('Write 900 pages', 'did:inscription', 900), t('Play 900 songs under windows', 'did:minstrelsy', 900), t('Gather flowers and berries 1,200 times', 'did:foraging', 1200), t('Make 700 things by hand', 'did:crafting', 700), t('Finish 25 guild requests for other people', 'jobs', 25)] },
  { id: 'lambing', month: 3, name: 'Lambing', blurb: 'Nobody sleeps, everybody has straw in their hair, and there is a small animal in the kitchen being told it is very brave.',
    keep: { name: 'The Lead Ewe’s Bell', desc: 'So that you can hear her coming. She has worked out that it goes both ways.', mods: { 'xp.ranching': 3, 'pet.xp': 5 }, text: '+3% ranching experience, and pets learn 5% faster' },
    tasks: [t('Tend the herds 1,200 times', 'did:ranching', 1200), t('Harvest 80 crops', 'harvests', 80), t('Sew 700 times: small coats, mostly', 'did:tailoring', 700), t('Defeat 600 monsters, to keep the wolves off', 'kills', 600), t('Cut 1,500 logs for hurdles', 'did:woodcutting', 1500)] },
  { id: 'fools_moon', month: 4, name: 'Fool’s Moon', blurb: 'On the first of the month the moon is officially not to be trusted. Neither is Rook. Neither, it turns out, is the Elder.',
    keep: { name: 'The Wooden Spoon', desc: 'Awarded each year to whoever fell for it. There is a face on it. It looks like yours.', mods: { 'fair.tickets': 5, 'xp.thieving': 2 }, text: '5% more fair tickets, and +2% thieving experience' },
    tasks: [t('Pick 1,200 pockets, and put half of it back', 'did:thieving', 1200), t('Have 60 goes at the fair', 'fairgoes', 60), t('Tinker 700 times with things that go bang', 'did:tinkering', 700), t('Brew 500 times. Do not label them', 'did:brewing', 500), t('Defeat 40 bosses, who will not see the funny side', 'bosskills', 40)] },
  { id: 'green_crown', month: 5, name: 'The Green Crown', blurb: 'Whoever is first up on the first of May wears leaves until sundown and has to be obeyed. This is how the hens got the vote.',
    keep: { name: 'A Crown of May', desc: 'It has not wilted. Thistle says it has not been told to.', mods: { 'xp.farming': 3, 'xp.foraging': 2 }, text: '+3% farming and +2% foraging experience' },
    tasks: [t('Forage 1,500 times', 'did:foraging', 1500), t('Harvest 100 crops', 'harvests', 100), t('Work with the bees 900 times', 'did:beekeeping', 900), t('Work on your maps 700 times, now that it is light', 'did:cartography', 700), t('Shape 800 bows and arrows for the contest', 'did:fletching', 800)] },
  { id: 'longest_day', month: 6, name: 'The Longest Day', blurb: 'The sun stays up to see what everyone is doing. It seems rude not to be doing something.',
    keep: { name: 'A Jar of Daylight', desc: 'Lid on. Do not open it in bed.', mods: { 'speed.gathering': 1 }, text: 'Gathering is 1% faster' },
    tasks: [t('Do anything at all 6,000 times', 'actions', 6000), t('Fish 1,500 times', 'did:fishing', 1500), t('Bring the ship home from 12 voyages', 'voyages', 12), t('Dig 900 times', 'did:archaeology', 900), t('Clear 25 dungeons, where it is at least cool', 'dungeons', 25)] },
  { id: 'honeytide', month: 7, name: 'Honeytide', blurb: 'The hives are full and so is everybody else. Hob Merrin makes a short speech to the bees and a shorter one to the people.',
    keep: { name: 'The Golden Thimble', desc: 'A bee lives in it. That is not the prize. The bee has the prize, and lets you carry it.', mods: { 'xp.beekeeping': 3, 'food.heal': 2 }, text: '+3% beekeeping experience, and food heals 2% more' },
    tasks: [t('Work with the bees 1,500 times', 'did:beekeeping', 1500), t('Cook 1,000 dishes', 'did:cooking', 1000), t('Brew 600 times', 'did:brewing', 600), t('Blow 600 jars and bottles', 'did:glassblowing', 600), t('Harvest 90 crops', 'harvests', 90)] },
  { id: 'falling_stars', month: 8, name: 'The Falling Nights', blurb: 'More of them come down in August than in the rest of the year. Keeper Anu does not sleep, and is unbearable, and is the happiest person you have ever met.',
    keep: { name: 'A Star in a Jar', desc: 'It was already hurt. It is getting better. There are holes in the lid.', mods: { 'star.find': 4 }, text: '4% more fallen stars are found' },
    tasks: [t('Find 60 fallen stars', 'stars', 60), t('Watch the sky 1,200 times', 'did:stargazing', 1200), t('Enchant 600 times', 'did:enchanting', 600), t('Work 1,000 runes', 'did:runecrafting', 1000), t('Defeat 50 bosses by starlight', 'bosskills', 50)] },
  { id: 'harvest_home', month: 9, name: 'Harvest Home', blurb: 'The last cart in gets a cheer, whatever is on it. Last year it was mostly Fennick.',
    keep: { name: 'The Last Sheaf', desc: 'You keep it all winter and plough it back in the spring. It is a promise, really, in the shape of some barley.', mods: { 'farm.yield': 4 }, text: 'Harvests are 4% larger' },
    tasks: [t('Harvest 140 crops', 'harvests', 140), t('Cook 1,200 dishes', 'did:cooking', 1200), t('Mix 700 brews and remedies', 'did:herblore', 700), t('Finish 30 guild requests', 'jobs', 30), t('Build 60 times: barns do not raise themselves', 'did:construction', 60)] },
  { id: 'lantern_night', month: 10, name: 'Lantern Night', blurb: 'You carve a face in a turnip and put a light in it, so that anybody lost can see there is somebody home. Some of the ones who turn up have been lost for quite some time. You give them a biscuit.',
    keep: { name: 'A Turnip Lantern', desc: 'It is still lit. It has been in a drawer since. It is still lit.', mods: { 'dmg.slayer': 2, 'xp.slayer': 2 }, text: '+2% damage and experience on slayer contracts' },
    tasks: [t('Defeat 1,500 monsters', 'kills', 1500), t('Finish 30 slayer contracts', 'contracts', 30), t('Lay bones to rest 900 times', 'did:prayer', 900), t('Clear 40 dungeons', 'dungeons', 40), t('Light 1,200 fires', 'did:firemaking', 1200)] },
  { id: 'the_quiet', month: 11, name: 'The Quiet', blurb: 'For one evening nobody in the kingdoms says anything. You light a candle for someone, and you sit by it until it is done. In the morning, there is soup.',
    keep: { name: 'A Candle End', desc: 'You know who it was for.', mods: { 'faith.max': 5, 'xp.prayer': 2 }, text: '+5 faith and +2% prayer experience' },
    tasks: [t('Lay bones to rest 1,200 times', 'did:prayer', 1200), t('Write 700 pages', 'did:inscription', 700), t('Watch the sky 900 times', 'did:stargazing', 900), t('Dive 800 times', 'did:diving', 800), t('Track game 900 times through the first snow', 'did:hunter', 900)] },
  { id: 'midwinter', month: 12, name: 'Midwinter', blurb: 'The night is as long as it is ever going to get, so everyone goes to the same house and makes a noise until it gives up.',
    keep: { name: 'The Other Sock', desc: 'Hand-knitted. There is only one, and it is enormous. In the toe there is an orange, and a note that says “for next year”.', mods: { 'xp.all': 1 }, text: '+1% to all experience' },
    tasks: [t('Do anything at all 5,000 times', 'actions', 5000), t('Cook 1,000 dishes', 'did:cooking', 1000), t('Sew 800 times. One of them is a sock', 'did:tailoring', 800), t('Play 800 songs, all of them the same song', 'did:minstrelsy', 800), t('Defeat 45 bosses, and wish them the best of the season', 'bosskills', 45)] },
]
export const FESTIVAL = Object.fromEntries(ALMANAC.map((f) => [f.id, f])) as Record<string, Festival>
/** full pages, over any number of years */
export const PAGES: { n: number; title?: string; mods?: Mods; text: string }[] = [
  { n: 1, title: 'the Good Neighbour', text: 'Title: the Good Neighbour' }, { n: 3, mods: { 'xp.all': 1 }, text: '+1% to all experience' }, { n: 6, mods: { 'offline.hours': 1 }, text: 'One more hour of progress while you are away' },
  { n: 12, title: 'All Year Round', mods: { 'xp.all': 2, rare: 3 }, text: 'Title: All Year Round. +2% to all experience and +3% rare find' }, { n: 18, mods: { 'gold.all': 5 }, text: '5% more gold from everything' },
  { n: 24, title: 'the Old Friend', mods: { 'offline.hours': 2 }, text: 'Title: the Old Friend. Two more hours of progress while you are away' }, { n: 36, title: 'Part of the Furniture', mods: { 'xp.all': 3 }, text: 'Title: Part of the Furniture. +3% to all experience' },
  { n: 60, title: 'Older Than the Oak', mods: { 'speed.all': 2 }, text: 'Title: Older Than the Oak. Everything is 2% faster' },
]

// ---------------------------------------------------------------- the great hunt
export interface Omen { id: string; name: string; line: string; hp: number; hit: number; speed: number; def: number }
/** what is different about this week’s beast */
export const OMENS: Omen[] = [
  { id: 'vast', name: 'Vast', line: 'Far more health, and slower for it.', hp: 1.5, hit: 1, speed: 1.2, def: 1 },
  { id: 'furious', name: 'Furious', line: 'Attacks a quarter faster.', hp: 0.95, hit: 1, speed: 0.78, def: 1 },
  { id: 'ironbound', name: 'Ironbound', line: 'Much harder to hit cleanly.', hp: 0.9, hit: 1, speed: 1, def: 1.5 },
  { id: 'starstruck', name: 'Starstruck', line: 'Hits a quarter harder, and has less health.', hp: 0.8, hit: 1.25, speed: 1, def: 1 },
  { id: 'patient', name: 'Patient', line: 'Slow. Then very heavy.', hp: 1, hit: 1.45, speed: 1.4, def: 1 },
  { id: 'old', name: 'Very Old', line: 'A little more of everything.', hp: 1.15, hit: 1.08, speed: 0.95, def: 1.1 },
]
/** each week’s first kills at these ranks pay out once; ranks have no end */
export const HUNT_MARKS = [1, 3, 5, 8, 12, 16, 20, 25, 30, 40, 50, 65, 80, 100]
export const HUNT_TITLES: { n: number; title: string }[] = [{ n: 5, title: 'the Beater' }, { n: 12, title: 'the Trophy Hunter' }, { n: 25, title: 'Master of the Hunt' }, { n: 50, title: 'Whom They Fear' }, { n: 100, title: 'The Hundredth Beast' }]
/** trophies over a lifetime, and what they leave you with */
export const HUNT_LIFE: { n: number; mods: Mods; text: string }[] = [
  { n: 10, mods: { 'dmg.boss': 1 }, text: '+1% damage to bosses' }, { n: 40, mods: { 'hp.pct': 1 }, text: '+1% health' }, { n: 100, mods: { 'dmg.boss': 2 }, text: '+2% damage to bosses' }, { n: 250, mods: { 'acc.all': 2 }, text: '+2% accuracy' },
  { n: 500, mods: { 'dmg.boss': 3 }, text: '+3% damage to bosses' }, { n: 1000, mods: { 'hp.pct': 3 }, text: '+3% health' }, { n: 2500, mods: { 'dmg.all': 3 }, text: '+3% to all damage' }, { n: 5000, mods: { rare: 10 }, text: '+10% rare find' },
]

// ---------------------------------------------------------------- past level 200
/** Starting again. A skill at 99 can go back to level 1 up to this many times. */
export const DAWNS = 5
/** what each dawn is worth, for good: a lot in its own skill, and a little in everything */
export const dawnMods = (k: SkillId): Mods => ({ [`xp.${k}`]: 8, ...(!['attack', 'strength', 'defence', 'hitpoints', 'ranged', 'magic', 'prayer', 'slayer', 'farming', 'berserking', 'assassination'].includes(k) && { [`speed.${k}`]: 2 }), 'xp.all': 0.3 })
/** the chest given each time, one more of them for every dawn */
export const DAWN_GIFT = 'casket_4'
/** experience past level 200 for each laurel */
export const LAUREL_XP = 20_000_000
/** what each laurel is worth, in its own skill and everywhere */
export const laurelMods = (k: SkillId): Mods => ({ [`xp.${k}`]: 1, 'gold.all': 0.1 })
