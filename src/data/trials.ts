/** The Eternal Trials: a tower of a hundred floors, ten galleries of ten. Each gallery has a house rule and a Keeper at the top of it. */
import { glimDrops } from './glims'
import type { Ability, Dungeon, Monster, Style } from '../engine/types'
import { build, MONSTER } from './monsters'
import { DUNGEON } from './world'

export const FLOORS = 100
export type RuleId = 'none' | 'thin' | 'mirror' | 'hush' | 'glass' | 'steam' | 'waltz' | 'again' | 'lens' | 'roof'
export interface HouseRule { id: RuleId; name: string; text: string; icon: string }
const ICONS: Record<RuleId, string> = { none: 'nav/trials', thin: 'items/long_scarf', mirror: 'items/looking_glass', hush: 'items/library_card', glass: 'items/breakage', steam: 'items/tea_cosy', waltz: 'items/ballroom_fan', again: 'items/springheels', lens: 'items/long_view', roof: 'items/climbers_coat' }
const rule = (id: RuleId, name: string, text: string): HouseRule => ({ id, name, text, icon: ICONS[id] })
export const HOUSE_RULES: Record<RuleId, HouseRule> = Object.fromEntries([
  rule('none', 'No House Rules', 'The tower is being polite. It wears off.'),
  rule('thin', 'Draughty', 'Food heals half as much.'),
  rule('mirror', 'Seen It Before', 'Each floor shrugs off close to half of one way of fighting.'),
  rule('hush', 'Silence, Please', 'Prayers are not heard, and use no faith.'),
  rule('glass', 'Handle With Care', 'You hit 40% harder. So does everybody else.'),
  rule('steam', 'Steam', 'You are always burning a little.'),
  rule('waltz', 'Quickstep', 'They move a third faster, with a quarter less health.'),
  rule('again', 'Again! Again!', 'Everything gets up once more, with a third of its health.'),
  rule('lens', 'A Long Way Off', 'They start behind a shield worth a third of their health.'),
  rule('roof', 'Two at Once', 'Two of the rules from downstairs, and they change on every floor.'),
].map((r) => [r.id, r])) as Record<RuleId, HouseRule>

export interface Gallery { id: string; name: string; line: string; rule: RuleId; foes: string[]; keeper: string; prize: string; title?: string }
const gal = (id: string, name: string, line: string, r: RuleId, foes: string[], keeper: string, prize: string, title?: string): Gallery => ({ id, name, line, rule: r, foes, keeper, prize, title })
/** from the bottom up */
export const GALLERIES: Gallery[] = [
  gal('cloakroom', 'The Cloakroom', 'Leave your coat. Everybody else did, and it is still here.', 'none', ['mimic', 'moor_bandit', 'scarecrow', 'goblin_brute', 'bandit_marksman'], 'latchkey', 'spare_key', 'of the First Landing'),
  gal('stairs', 'The Draughty Stairs', 'There is a window open somewhere. Nobody has ever found it.', 'thin', ['mourning_wraith', 'cave_bat', 'grey_wolf', 'skeleton_archer', 'frost_wolf'], 'long_draught', 'long_scarf'),
  gal('mirrors', 'The Hall of Mirrors', 'One of them is a door. The rest of them are very good likenesses.', 'mirror', ['crystal_spider', 'nightblade', 'regal_shade', 'court_magister', 'bandit_marksman'], 'your_reflection', 'looking_glass', 'Who Took the Stairs'),
  gal('library', 'The Loud Library', 'The books are chained up. It is for the other books.', 'hush', ['unfiled_wish', 'lost_clerk', 'court_magister', 'woodland_spider', 'goblin_hexer'], 'shush', 'library_card'),
  gal('glasshouse', 'The Glasshouse', 'Forty thousand panes, and a sign about stones.', 'glass', ['thornling', 'jungle_panther', 'myconid', 'spore_lurker', 'rotwood_treant'], 'lady_pane', 'breakage', 'Halfway Up'),
  gal('boiler', 'The Boiler Room', 'It is halfway up a tower. That is not where you put a boiler room.', 'steam', ['boiler_golem', 'cinder_imp', 'magma_ooze', 'ember_elemental', 'hellhound'], 'old_kettle', 'tea_cosy'),
  gal('ballroom', 'The Ballroom', 'The band stopped four hundred years ago. Nobody has told the dancers.', 'waltz', ['hollow_guard', 'regal_shade', 'brass_knight', 'nightblade', 'court_magister'], 'last_waltz', 'ballroom_fan', 'Above the Weather'),
  gal('nursery', 'The Nursery', 'Everything has been put away neatly. You did not hear it move.', 'again', ['tin_soldier', 'clockwork_sentinel', 'gander', 'cog_spider', 'scarecrow'], 'pop', 'springheels'),
  gal('observatory', 'The Observatory', 'They built it to look at the stars, and then the stars went out. So it looks at you.', 'lens', ['star_stag', 'starbound_sentinel', 'seraph_husk', 'ash_comet', 'night_herald'], 'eyepiece', 'long_view', 'Who Can See the Sea'),
  gal('roof', 'The Roof', 'There are ten more floors. They are all outside.', 'roof', ['sky_wyvern', 'storm_elemental', 'void_drake', 'lost_warden', 'hush_dragon'], 'first_climber', 'climbers_coat', 'the Hundredth Step'),
]
export const GALLERY = Object.fromEntries(GALLERIES.map((x) => [x.id, x]))
export const galleryAt = (floor: number) => GALLERIES[Math.min(GALLERIES.length - 1, Math.floor((Math.max(1, floor) - 1) / 10))]

const every = (n: number, id: string, name: string, text: string, a: Partial<Ability>): Ability => ({ id, name, text, every: n, ...a })
const below = (pct: number, id: string, name: string, text: string, a: Partial<Ability>): Ability => ({ id, name, text, below: pct, ...a })
const loot = (item: string, odds: number, min = 1, max = min) => ({ item, min, max, odds, rare: odds >= 80 })
const DROPS = [loot('casket_2', 3), loot('casket_3', 9), loot('casket_4', 40), loot('star_fragment', 4, 1, 3)]
/** met nowhere else, and each as strong as the floor it keeps */
export const KEEPERS: Monster[] = [
  build('latchkey', 'Latchkey', 'golem', 60, 'highlands', 'He has the key to every door there is. He has forgotten which.', { speed: 3000, def: [1.3, 1.2, 0.8], weak: 'magic', ab: [every(4, 'turn', 'The Wrong Key', 'Tries one in you, and hits for 200%', { hit: 2, windup: 1900 }), below(50, 'bolt', 'Bolts Himself', 'Gains a shield worth a fifth of his health', { shield: 0.2, hit: 0 })] }, DROPS, { title: 'Keeper of the Cloakroom', respawn: 20, lore: 'He was the doorman. When people stopped coming he locked up, and then he could not get out either.', tips: ['Brace when he finds a key he likes.', 'Magic gets in through the keyhole.'] }),
  build('long_draught', 'The Long Draught', 'undead', 60, 'highlands', 'It has been trying to shut that door since before you were born.', { speed: 2400, style: 'magic', element: 'gale', def: [1, 1.2, 1.1], weak: 'melee', ab: [every(4, 'shiver', 'Goes Right Through You', 'You are slower for a while', { hit: 0.8, status: ['chill', 20, 7] }), every(6, 'slam', 'Slams a Door', 'Wait for it. Then 210%', { hit: 2.1, windup: 1700 })] }, DROPS, { title: 'Keeper of the Draughty Stairs', respawn: 20, lore: 'Somebody knitted it a scarf, to be kind. It only made it longer.', tips: ['Food does half the good in here, so bring the best you have.', 'You can hear the door before it shuts. Brace.'] }),
  build('your_reflection', 'Your Reflection', 'mimic', 60, 'highlands', 'It is you, only the other way round, and it has had a better night’s sleep.', { speed: 2400, hit: 0.95, ab: [every(4, 'copy', 'Whatever You Do', 'Does it back, for 170%', { hit: 1.7 }), below(50, 'luck', 'Seven Years', 'You take 20% more damage for a while', { hit: 0.6, status: ['curse', 20, 10] })] }, DROPS, { title: 'Keeper of the Hall of Mirrors', respawn: 20, lore: 'It fights the way you do, because it has never seen anybody else.', tips: ['It uses the same sort of weapon as you, so dress against yourself.', 'It gets worse below half. So do you.'] }),
  build('shush', 'Shush', 'cultist', 60, 'highlands', 'She has one rule. You broke it on the way in.', { speed: 2600, style: 'magic', def: [0.9, 1, 1.3], weak: 'ranged', ab: [every(5, 'shh', 'Shh', 'You stop for a moment', { hit: 0.5, status: ['stun', 1, 1.6], windup: 1500 }), every(4, 'fine', 'Overdue', 'A fine, for 150%, and it is going up', { hit: 1.5 }), below(40, 'bell', 'Closing Time', 'Strikes twice as you gather your things', { hit: 1.1, hits: 2 })] }, DROPS, { title: 'Keeper of the Loud Library', respawn: 20, lore: 'She has read all of them. She did the voices.', tips: ['No prayers here. Put on armour that does not need any.', 'Arrows are very quiet.'] }),
  build('lady_pane', 'Lady Pane', 'construct', 60, 'highlands', 'She was the window over the altar. She got tired of being looked through.', { speed: 2200, hit: 0.92, def: [1.1, 0.8, 1.2], weak: 'ranged', ab: [every(4, 'shards', 'Shards', 'Three cuts, and they bleed', { hit: 0.6, hits: 3, status: ['bleed', 4, 6] }), below(45, 'crack', 'A Crack Appears', 'She is furious, and hits 25% harder', { hit: 0.8, enrage: { 'dmg.all': 25 } })] }, DROPS, { title: 'Keeper of the Glasshouse', respawn: 20, lore: 'In the right light there is a saint in her. He looks as worried as you do.', tips: ['Everything hurts more in here. Finish it quickly.', 'Once she cracks, hit her where it is.'] }),
  build('old_kettle', 'The Old Kettle', 'golem', 60, 'highlands', 'It went on four hundred years ago. It is nearly ready.', { speed: 3200, hit: 1.1, element: 'ember', def: [1.3, 1.1, 0.8], weak: 'magic', ab: [every(4, 'pour', 'Pour', 'Boiling water, and it keeps on burning', { hit: 1, status: ['burn', 5, 6] }), every(6, 'whistle', 'Whistle', 'It gets louder and louder. Then 250%', { hit: 2.5, windup: 2400 })] }, DROPS, { title: 'Keeper of the Boiler Room', respawn: 20, lore: 'Whoever put it on went upstairs for a moment to look at the view.', tips: ['When it starts to whistle, brace.', 'Armour that laughs at fire laughs at tea.'] }),
  build('last_waltz', 'The Last Waltz', 'undead', 60, 'highlands', 'There is nobody in the dress. There is nobody in the suit. They have never missed a step.', { speed: 2100, hit: 0.95, def: [1, 1.1, 1.1], weak: 'magic', ab: [every(3, 'three', 'One, Two, Three', 'Three light blows, in time', { hit: 0.5, hits: 3 }), every(7, 'dip', 'The Dip', 'They lean right back. Then 220%', { hit: 2.2, windup: 1900 }), below(30, 'faster', 'The Band Speeds Up', 'They attack 30% faster', { hit: 0.6, enrage: { atkspeed: 30 } })] }, DROPS, { title: 'Keepers of the Ballroom', respawn: 20, lore: 'They asked for one more dance. They meant it.', tips: ['Count it out loud. The third one is always coming.', 'Do not cut in.'] }),
  build('pop', 'Pop', 'construct', 60, 'highlands', 'You know exactly what is going to happen. It will not help.', { speed: 2700, style: 'ranged', def: [1, 1.1, 1], weak: 'melee', ab: [every(5, 'goes', 'Goes the Weasel', 'The handle turns. It turns. Then 240%', { hit: 2.4, windup: 2600 }), every(3, 'grin', 'Grin', 'You miss more often for a while', { hit: 0.7, status: ['blind', 20, 6] })] }, DROPS, { title: 'Keeper of the Nursery', respawn: 20, lore: 'A present, for a child who moved away. It has been practising.', tips: ['He gets up again. Everything does, in here.', 'Brace when the music stops.'] }),
  build('eyepiece', 'The Eyepiece', 'gazer', 60, 'highlands', 'It has looked at nothing for four hundred years. You are the best thing it has ever seen.', { speed: 2500, style: 'magic', def: [1.2, 0.9, 1.3], weak: 'ranged', ab: [every(4, 'focus', 'Brings You Into Focus', 'It turns the wheel. Then 230%', { hit: 2.3, windup: 2000 }), below(60, 'cap', 'Lens Cap', 'Steel cannot touch it for a while', { hit: 0.7, ward: 'melee' }), below(30, 'glare', 'Glare', 'Burns, like an ant under a glass', { hit: 1.2, status: ['burn', 6, 8] })] }, DROPS, { title: 'Keeper of the Observatory', respawn: 20, lore: 'It wrote you down. “One. Small. Out of breath. Coming this way.”', tips: ['It can see you from a long way off, so you may as well use a bow.', 'Brace when the wheel turns.'] }),
  build('first_climber', 'The First Climber', 'undead', 60, 'highlands', 'She got here first, and there was nobody to tell.', { speed: 2400, hit: 1.05, def: [1.15, 1.15, 1.15], ab: [every(4, 'pick', 'The Ice Axe', 'For 190%. It is very good ice', { hit: 1.9, windup: 1600 }), every(6, 'rope', 'The Rope', 'Ties you up for a moment', { hit: 0.7, status: ['chill', 30, 7] }), below(60, 'lunch', 'Sits Down for a Moment', 'Eats a sandwich, and heals a tenth of her health', { hit: 0, heal: 0.1 }), below(30, 'nearly', 'Nearly There', 'She hits 30% harder and 15% faster', { hit: 1, enrage: { 'dmg.all': 30, atkspeed: 15 } })] }, DROPS, { title: 'She Who Got Here First', respawn: 20, lore: 'She has been waiting four hundred years for somebody to say “Look at that view” to. She has saved you half the sandwich.', tips: ['There are two house rules up here, and she knows both of them.', 'When you have won, sit down with her for a bit.'] }),
]
for (const m of KEEPERS) { m.drops.push(...glimDrops(m)); MONSTER[m.id] = m }
export const KEEPER_AT = Object.fromEntries(GALLERIES.map((x, i) => [x.keeper, (i + 1) * 10]))

/** the climb has its own page and is not in the list of dungeons */
export const TRIALS: Dungeon = { id: 'trials', name: 'The Eternal Trials', region: 'highlands', level: 45, desc: 'A hundred floors, and a Keeper on every tenth. Nobody has come down from the top, so either it is very nice up there or it is not.', req: { any: [{ combat: 45 }, { total: 700 }] }, waves: [], chest: [], xp: 0, endless: true, trials: true }
DUNGEON[TRIALS.id] = TRIALS

/** what the stairs are like this week. The same for everybody, one after another */
export interface Wind { id: string; name: string; text: string; style?: Style; dmg?: number; crit?: number; heal?: number; energy?: number }
export const WINDS: Wind[] = [
  { id: 'melee', name: 'Close Quarters', text: 'The stairs are narrow this week: melee does 20% more', style: 'melee', dmg: 20 },
  { id: 'heal', name: 'Somebody Is Baking', text: 'The whole tower smells of it: food heals 30% more', heal: 30 },
  { id: 'ranged', name: 'A Following Wind', text: 'It is blowing up the stairs: ranged does 20% more', style: 'ranged', dmg: 20 },
  { id: 'energy', name: 'Something in the Water', text: 'Special attacks are ready in half the time', energy: 100 },
  { id: 'magic', name: 'Static', text: 'The banisters are crackling: magic does 20% more', style: 'magic', dmg: 20 },
  { id: 'crit', name: 'Good Light', text: 'You can see exactly where to put it: 12% more critical hits', crit: 12 },
]

/** titles for how high you have ever been; the tenth floors give theirs with the gallery */
export const CLIMB_TITLES = GALLERIES.flatMap((x, i) => (x.title ? [{ n: (i + 1) * 10, title: x.title }] : []))
/** what the Lost Property office will let you have, for pegs. Looks only */
export interface Lost { id: string; kind: 'frame' | 'banner' | 'title'; name: string; text: string; icon: string; price: number }
export const LOST: Lost[] = [
  { id: 'peg', kind: 'frame', name: 'Brass Frame', text: 'Handed in on floor 8. Slightly bent.', icon: 'season/frame_peg', price: 60 },
  { id: 'a Bit Out of Breath', kind: 'title', name: 'Title: a Bit Out of Breath', text: 'You are not the first.', icon: 'season/title', price: 45 },
  { id: 'glasshouse', kind: 'banner', name: 'Glasshouse Banner', text: 'Do not lean on it.', icon: 'trials/glasshouse', price: 120 },
  { id: 'pane', kind: 'frame', name: 'Stained Glass Frame', text: 'It was a window. Now it is round you.', icon: 'season/frame_pane', price: 220 },
  { id: 'Lost Property', kind: 'title', name: 'Title: Lost Property', text: 'Nobody has come to collect you.', icon: 'season/title', price: 90 },
  { id: 'ballroom', kind: 'banner', name: 'Ballroom Banner', text: 'The music comes with it, very faintly.', icon: 'trials/ballroom', price: 260 },
  { id: 'the Understudy', kind: 'title', name: 'Title: the Understudy', text: 'You know all the steps.', icon: 'season/title', price: 150 },
  { id: 'summit', kind: 'banner', name: 'Rooftop Banner', text: 'The view, folded up small.', icon: 'trials/roof', price: 480 },
  { id: 'gilt', kind: 'frame', name: 'Gilt Mirror Frame', text: 'You look very well in it. It says so.', icon: 'season/frame_gilt', price: 600 },
]
/** pegs for a floor, the first time in a week */
export const pegsFor = (floor: number) => (floor % 10 === 0 ? 6 : 1) + (floor > 50 ? 1 : 0)
/** and for where you finished among everybody: only once a week is over, and nothing that makes anybody stronger */
export const PLACINGS: { to: number; pegs: number; title?: string; text: string }[] = [
  { to: 1, pegs: 120, title: 'Highest in the Land', text: 'First' }, { to: 3, pegs: 80, text: 'Second and third' }, { to: 10, pegs: 50, text: 'The first ten' }, { to: 100, pegs: 25, text: 'The first hundred' }, { to: Infinity, pegs: 10, text: 'Everybody else who climbed' },
]
export const SNAIL = { from: 20, odds: 140 }
