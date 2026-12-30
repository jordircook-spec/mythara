/** Raids: four things far too big for one hero. Who comes along, what each path can do for the others, what it is about to do, and what it leaves behind. How a fight goes is in src/engine/raid.ts. */
import type { PathId, Role } from './paths'
import type { ItemDef, Mods } from '../engine/types'

/** two phones playing the same raid have to agree about every number in here. Goes up by one whenever a number that a fight uses is changed. */
export const RAID_RULES = 1
export const PARTY = 4
export const STARS = 5
/** before anybody can go at all */
export const RAID_AT = 25

export type TurnKind = 'one' | 'all' | 'wind' | 'call' | 'shell' | 'rot' | 'tired' | 'swallow' | 'undo' | 'face' | 'dust'
export interface Turn {
  kind: TurnKind
  name: string
  /** said while there is still time to do something about it. {who} is whoever it is looking at */
  text: string
  /** percent of a hero's health, for the ones that hurt */
  n?: number
}
/** what each kind of thing is, and what a sensible person does about it */
export const KINDS: Record<TurnKind, { name: string; hint: string }> = {
  one: { name: 'One of you', hint: 'Whoever it is looking at should brace, or a Knight can hold the line' },
  all: { name: 'All of you', hint: 'Mend anybody who is low, and brace if you are' },
  wind: { name: 'Something enormous', hint: 'Stop it. Strikes knock it a little, and some moves knock it a lot' },
  call: { name: 'Calling for help', hint: 'Shoo them off, or they will nibble at everybody' },
  shell: { name: 'Shut tight', hint: 'Most hits bounce off. Mend, get your breath back, and save your best' },
  rot: { name: 'Something catching', hint: 'It will hurt for three rounds, unless somebody cures it' },
  tired: { name: 'Out of breath', hint: 'Now. Hit it with everything you have' },
  swallow: { name: 'Hungry', hint: 'Knock it hard enough and it cannot swallow. If it does, whoever is inside hits twice as hard' },
  undo: { name: 'Eating the last minute', hint: 'Knock it hard enough, or everything you did to it last round never happened' },
  face: { name: 'Choosing a face', hint: 'Whoever it is looking at should brace, so that it cannot see their face to copy it' },
  dust: { name: 'Sleepy dust', hint: 'Brace to hold your breath, or you will sleep through the next round' },
}

export interface Stage { name: string; /** what it does, or says, when it gets there */ line: string; hurt: number; turns: Turn[] }
export interface Raid {
  id: string
  name: string
  boss: string
  title: string
  art: string
  /** where it is, for the picture behind it */
  region: string
  /** how strong a hero it was built for */
  level: number
  line: string
  text: string
  /** what comes when it calls, and what they are called when there is one */
  helpers: [many: string, one: string]
  /** how you get rid of them */
  shoo: string
  stages: [Stage, Stage, Stage]
  loot: string[]
  won: string
  lost: string
  /** for beating it with all five stars */
  honour: string
}

export const RAIDS: Raid[] = [
  {
    id: 'stook', name: 'Harvest Night', boss: 'Father Stook', title: 'The Harvest, All of It', art: 'monsters/stook', region: 'hearthmere', level: 35, honour: 'the Gleaner',
    line: 'Every autumn Winnow builds a man out of straw. This year he got up.',
    text: 'It is a very old custom and nobody can remember what it is for. They build him, they dance round him, and in the morning they burn him. Father Stook has now heard about the last part.',
    helpers: ['crows', 'crow'], shoo: 'Shoo the crows',
    won: 'He goes down slowly, all along the lane, and there is straw as far as the river. Somebody starts to dance. It seems rude not to.',
    lost: 'He steps over you, quite carefully, and goes to look at the barley.',
    stages: [
      { name: 'Getting Up', line: 'The straw man takes one foot out of the ground, and then the other.', hurt: 0.95, turns: [
        { kind: 'one', name: 'Pitchfork', text: 'He points the pitchfork at {who}.', n: 38 }, { kind: 'call', name: 'Every Crow in the Vale', text: 'He whistles. The hedges get up and fly towards you.' },
        { kind: 'all', name: 'Bales', text: 'He is picking up bales of hay, one in each hand.', n: 20 }, { kind: 'tired', name: 'Coming Undone', text: 'He stops to tuck himself back in.' }] },
      { name: 'Threshing', line: '“I was built on Tuesday,” he says. “I have hardly started.”', hurt: 1.04, turns: [
        { kind: 'one', name: 'Pitchfork', text: 'He points the pitchfork at {who}.', n: 42 }, { kind: 'wind', name: 'The Big Stamp', text: 'He lifts one enormous foot, and looks for a good place to put it.', n: 62 },
        { kind: 'rot', name: 'Chaff', text: 'He shakes himself like a wet dog. The air is all itch.', n: 7 }, { kind: 'call', name: 'More Crows', text: 'He whistles again, and it is the good whistle this time.' }, { kind: 'all', name: 'Bales', text: 'He is picking up bales of hay, one in each hand.', n: 22 }] },
      { name: 'Alight', line: 'A lantern has gone over. He looks down at himself, and then at you, and he is not frightened of it at all.', hurt: 1.1, turns: [
        { kind: 'all', name: 'Sparks', text: 'He opens his arms, and the wind gets into him.', n: 26 }, { kind: 'wind', name: 'The Whole Harvest', text: 'He is going to fall on you. All of him.', n: 70 }, { kind: 'tired', name: 'Burning Low', text: 'He is down to embers, and leans on the fork.' }, { kind: 'one', name: 'Pitchfork, Red Hot', text: 'The pitchfork is glowing, and it is pointing at {who}.', n: 46 }] },
    ],
    loot: ['stook_hat', 'harvest_coat', 'harvest_breeches', 'last_resort', 'crowscarer', 'lantern_stick'],
  },
  {
    id: 'appetite', name: 'All Hands', boss: 'The Appetite', title: 'She Went Down Hungry', art: 'monsters/appetite', region: 'coast', level: 60, honour: 'the Indigestible',
    line: 'A ship that eats other ships. She used to be called something nicer.',
    text: 'The good ship Appetite went down with a hold full of cheese, a hundred years ago. It turns out that a ship can develop a taste. She has had four fishing boats and a pier, and she has started to come in at low tide.',
    helpers: ['drowned deckhands', 'drowned deckhand'], shoo: 'Push the crew off',
    won: 'She rolls over, sighs, and lets go of three boats, one pier and a very surprised cow. Then she sinks properly, for once, and looks almost comfortable.',
    lost: 'You wash up on the sand, chewed but whole. She does not care for leather.',
    stages: [
      { name: 'A Little Something', line: 'She comes round the headland with her mouth open.', hurt: 1, turns: [
        { kind: 'one', name: 'Port Anchor', text: 'The anchor comes up out of the water and swings at {who}.', n: 40 }, { kind: 'swallow', name: 'Just a Taste', text: 'She is leaning over {who} with her mouth open.', n: 10 },
        { kind: 'all', name: 'Broadside', text: 'All her gun ports open at once. She loads them with whatever she could not finish.', n: 21 }, { kind: 'tired', name: 'Hiccups', text: 'She has eaten something that disagreed with her.' }] },
      { name: 'The Main Course', line: '“MORE,” says the ship, and a good deal of the sea goes in with it.', hurt: 1.12, turns: [
        { kind: 'call', name: 'All Hands on Deck', text: 'The crew climb up out of the hold. They are not very well.' }, { kind: 'wind', name: 'Swallow the Bay', text: 'She breathes in. The tide goes with it, and so will you.', n: 64 },
        { kind: 'shell', name: 'Batten Down', text: 'Every hatch bangs shut.' }, { kind: 'one', name: 'Both Anchors', text: 'Both anchors come up, and they both like the look of {who}.', n: 46 }, { kind: 'swallow', name: 'A Proper Bite', text: 'She has chosen {who}, and tucked a sail in at the neck.', n: 11 }] },
      { name: 'Pudding', line: 'Her ribs crack open. Behind them is another set of teeth, which nobody had mentioned.', hurt: 1.22, turns: [
        { kind: 'all', name: 'Broadside, Everything', text: 'She fires the pier.', n: 27 }, { kind: 'rot', name: 'Hundred-Year-Old Cheese', text: 'She breathes out. It is the cheese.', n: 8 },
        { kind: 'wind', name: 'Eat the Harbour', text: 'Her mouth opens until there is no more ship behind it.', n: 74 }, { kind: 'tired', name: 'Hiccups, Bad Ones', text: 'She has to hold on to the rocks.' }, { kind: 'swallow', name: 'Afters', text: '{who} looks delicious.', n: 12 }] },
    ],
    loot: ['figurehead', 'barnacle_coat', 'sea_legs', 'kedge', 'used_harpoon', 'bottled_storm'],
  },
  {
    id: 'tuesday', name: 'The Missing Day', boss: 'The Moth That Ate Tuesday', title: 'Drawn to the Light of Other Days', art: 'monsters/tuesday', region: 'shattered', level: 85, honour: 'the On Time',
    line: 'It got into the calendar. There used to be eight days in a week.',
    text: 'It lives in the clocks of the Shattered Palace, and it eats time the way that other moths eat jumpers: a little hole here, a little hole there, and then one day you put on Tuesday and your arm goes straight through it.',
    helpers: ['caterpillars', 'caterpillar'], shoo: 'Sweep up the caterpillars',
    won: 'It folds its wings, and every clock in the palace strikes at once. A whole Tuesday falls out, slightly chewed. It rains for most of it, but it is yours.',
    lost: 'It was morning when you went in. It is still morning. You have a beard.',
    stages: [
      { name: 'Holes in the Morning', line: 'It lands on the big clock. The clock stops, out of politeness.', hurt: 1, turns: [
        { kind: 'dust', name: 'Dust', text: 'It shakes its wings over {who}. Your eyes are very heavy.' }, { kind: 'one', name: 'The Long Hand', text: 'It has pulled a hand off the clock, and holds it like a spear. It looks at {who}.', n: 40 },
        { kind: 'undo', name: 'Nibble', text: 'It is eating the last minute.' }, { kind: 'tired', name: 'At the Lamp', text: 'Somebody has lit a lamp. It cannot help itself.' }] },
      { name: 'Holes in the Afternoon', line: 'You are nearly sure that you have already done this part.', hurt: 1.14, turns: [
        { kind: 'all', name: 'Chimes', text: 'Every clock in the hall takes a breath.', n: 24 }, { kind: 'call', name: 'Eggs', text: 'Something small is hatching in the works.' }, { kind: 'undo', name: 'A Proper Bite', text: 'It is eating the last minute, and it has brought a spoon.' },
        { kind: 'dust', name: 'More Dust', text: 'It flies right over you. {who} can smell warm milk.' }, { kind: 'wind', name: 'Midnight', text: 'All the hands are moving to twelve.', n: 66 }] },
      { name: 'No More Tuesdays', line: 'It opens all four wings, and there is a different day behind each one.', hurt: 1.24, turns: [
        { kind: 'shell', name: 'Cocoon', text: 'It has wrapped itself up in an old Thursday.' }, { kind: 'wind', name: 'The End of the Week', text: 'It is winding up the whole palace, like a watch.', n: 76 }, { kind: 'all', name: 'Chimes', text: 'Every clock in the hall takes a breath.', n: 28 },
        { kind: 'undo', name: 'Seconds', text: 'It is eating the last minute, and would like another one.' }, { kind: 'tired', name: 'At the Lamp', text: 'That lamp again. Bless it.' }, { kind: 'one', name: 'Both Hands', text: 'It has both hands now, long and short, and it has seen {who}.', n: 50 }] },
    ],
    loot: ['dustveil', 'wednesday_best', 'motheaten', 'minute_hand', 'second_hand', 'hour_hand'],
  },
  {
    id: 'unfinished', name: 'The Quarry at the Edge', boss: 'The Unfinished King', title: 'Half of Him Is Perfect', art: 'monsters/unfinished', region: 'farfall', level: 110, honour: 'the Well Rounded',
    line: 'The sculptor went for lunch a thousand years ago. He is still waiting for the rest of his face.',
    text: 'Out where the maps give up there is a quarry, and in the quarry there is a king, as far as the waist. He is not a bad king. He would only like to be finished. He has been trying on other people’s faces, to see if one of them is his.',
    helpers: ['left-over hands', 'left-over hand'], shoo: 'Slap the hands away',
    won: 'You pick up the smallest chisel, and somebody holds the lamp. It takes all night. In the morning he has a kind, plain, rather ordinary face, and he looks at it in a puddle for a long time.',
    lost: '“No,” he says, holding your face up to the light. “Not that one either.” He gives it back. He is quite good about it.',
    stages: [
      { name: 'Rough Work', line: 'He turns his good side towards you. It is a very good side.', hurt: 1, turns: [
        { kind: 'one', name: 'The Finished Hand', text: 'The beautiful hand comes down towards {who}.', n: 42 }, { kind: 'face', name: 'Trying One On', text: 'He is looking at {who}’s face. He has stopped blinking.' },
        { kind: 'all', name: 'Chippings', text: 'He shrugs, and a good deal of the hillside comes off.', n: 23 }, { kind: 'tired', name: 'Admiring Himself', text: 'He has caught sight of himself in a puddle.' }] },
      { name: 'Detail', line: '“Hold still,” says the King. “I nearly had it.”', hurt: 1.15, turns: [
        { kind: 'call', name: 'Spare Parts', text: 'The sculptor made a lot of hands before he got one right. They were all kept.' }, { kind: 'wind', name: 'The Block', text: 'He is lifting the block that he is standing in.', n: 68 }, { kind: 'shell', name: 'Bare Stone', text: 'He turns his rough side to you. It is several feet thick.' },
        { kind: 'face', name: 'A Better One', text: 'He leans right down, and looks at {who} as if at a menu.' }, { kind: 'one', name: 'The Other Hand', text: 'The other hand is only a lump. It is a heavy lump, and it is over {who}.', n: 50 }] },
      { name: 'Polish', line: 'Gold runs in all his cracks. He has never been so nearly finished.', hurt: 1.26, turns: [
        { kind: 'all', name: 'Chippings', text: 'He shrugs, and the rest of the hillside comes off.', n: 29 }, { kind: 'wind', name: 'The Unveiling', text: 'He draws himself up. There is a great deal more of him than you thought.', n: 80 }, { kind: 'face', name: 'The One', text: 'He is sure of it this time. It is {who}. It was always {who}.' },
        { kind: 'rot', name: 'Marble Dust', text: 'You are breathing in a king. It is setting.', n: 9 }, { kind: 'tired', name: 'Admiring Himself', text: 'He has found another puddle.' }, { kind: 'one', name: 'Both Hands', text: 'Both hands. Poor {who}.', n: 54 }] },
    ],
    loot: ['half_crown', 'good_side', 'plinth_greaves', 'last_chisel', 'negative_space', 'other_face'],
  },
]
export const RAID = Object.fromEntries(RAIDS.map((r) => [r.id, r])) as Record<string, Raid>

// ---------------------------------------------------------------- what everybody can do
/** percent of a hero's strength, knocks, and so on. A move with none of these has its own rule, in the engine. */
export interface RaidMove {
  id: string
  /** rounds before it can be used again */
  wait: number
  text: string
  /** the same, for a small phone */
  short: string
  hit?: number
  knock?: number
  /** how many of its helpers go */
  shoo?: number
  /** harm each round, in percent of a hero's strength, for this many rounds */
  harm?: [n: number, rounds: number]
  /** percent of their health, for whoever is worst off, for everybody else, and for everybody each round */
  mend?: number
  mendAll?: number
  warm?: [n: number, rounds: number]
  cure?: true
  /** percent of everybody's health that has to be broken first */
  shield?: number
  /** its next blow lands this much softer */
  soften?: [pct: number, rounds: number]
  /** one of a kind */
  special?: 'hold' | 'focus' | 'hurry' | 'raise' | 'dodge' | 'purse' | 'true'
}
export const RAID_MOVES: Record<string, RaidMove> = Object.fromEntries((([
  { id: 'bash', short: 'A hit, 3 knocks', wait: 3, hit: 95, knock: 3, text: 'A good hit, and 3 knocks' },
  { id: 'hold', short: 'Takes the blows for the others', wait: 3, special: 'hold', text: 'Anything meant for one of the others hits you instead, and you only take half' },
  { id: 'nottoday', short: 'Shield and cure for all', wait: 6, shield: 24, cure: true, text: 'Everybody is cured, and the next blow has to get through a quarter of their health first' },
  { id: 'two', short: '150% hit, 2 knocks', wait: 2, hit: 150, knock: 2, shoo: 1, text: 'Half as much again as a strike, 2 knocks, and one of its helpers goes home' },
  { id: 'breath', short: 'Next two hits do 80% more', wait: 4, special: 'focus', hit: 60, knock: 1, text: 'A quick shot. Your next two hits do 80% more' },
  { id: 'everything', short: '270% hit, clears helpers', wait: 6, hit: 270, knock: 2, shoo: 9, harm: [20, 3], text: 'Everything in the quiver. 2 knocks, all of its helpers, and it bleeds' },
  { id: 'loose', short: '165% hit that never bounces', wait: 2, hit: 165, knock: 2, special: 'true', text: 'A big hit that nothing bounces off, and 2 knocks' },
  { id: 'slow', short: '35% softer for 2 rounds', wait: 4, hit: 60, knock: 1, soften: [35, 2], text: 'Everything that it does is 35% softer, this round and the next' },
  { id: 'fallingstar', short: '300% hit, 3 knocks', wait: 6, hit: 300, knock: 3, harm: [25, 3], text: 'Three times a strike, 3 knocks, and it burns' },
  { id: 'warm', short: 'Mends whoever is worst off', wait: 2, mend: 42, mendAll: 8, text: 'Whoever is worst off gets 42% of their health, and everybody else 8%' },
  { id: 'oil', short: 'Burns it, mends all', wait: 4, harm: [40, 3], warm: [7, 3], text: 'It burns for 3 rounds, and everybody mends 7% in each of them' },
  { id: 'dawn', short: 'Gets everybody up, mends all', wait: 6, mendAll: 32, cure: true, special: 'raise', text: 'Everybody who is down gets up, and everybody mends 32% and is cured' },
  { id: 'sand', short: 'Next blow is 45% softer', wait: 3, hit: 75, knock: 2, soften: [45, 1], text: 'Its next blow is 45% softer, and 2 knocks' },
  { id: 'fingers', short: '3 knocks, and a coin', wait: 4, hit: 80, knock: 3, special: 'purse', text: '3 knocks, and the first two times there is a Muster Coin in it for everybody' },
  { id: 'notthere', short: 'Even chance it misses', wait: 6, special: 'dodge', text: 'This round everybody has an even chance of being somewhere else' },
  { id: 'girls', short: 'Stings it, clears 2 helpers', wait: 3, harm: [55, 3], shoo: 2, knock: 1, text: 'They sting it for 3 rounds, and see off two of its helpers' },
  { id: 'honey', short: 'Mends, cures, 20% stronger', wait: 4, mendAll: 14, cure: true, special: 'hurry', text: 'Everybody mends 14%, is cured, and does 20% more for this round and the next' },
  { id: 'queen', short: '3 knocks, stings, softens', wait: 7, hit: 110, knock: 3, harm: [45, 4], soften: [25, 3], text: 'A hit, 3 knocks, four rounds of her, and it is 25% softer for three of them' },
]) as RaidMove[]).map((m) => [m.id, m]))
/** strikes, by what a hero is for */
export const ROLE_HIT: Record<Role, number> = { guard: 80, striker: 118, mender: 72, helper: 96 }
/** percent of all harm that a hero shrugs off, by what they are for */
export const ROLE_TOUGH: Record<Role, number> = { guard: 25, striker: 0, mender: 5, helper: 5 }
export const BASICS = {
  strike: { name: 'Strike', icon: 'items/steel_sword', text: 'A good honest hit, and 1 knock', short: 'A good hit, 1 knock' },
  brace: { name: 'Brace', icon: 'items/steel_shield', text: 'Takes less than half of whatever is coming, and gets some breath back', short: 'Take less than half' },
  swat: { name: 'Shoo', icon: 'raids/swat', text: 'Sends one or two of its helpers home', short: 'Send some home' },
  up: { name: 'Help them up', icon: 'raids/up', text: 'Gets somebody who is down back on their feet', short: 'Back on their feet' },
} as const

// ---------------------------------------------------------------- people who will come if they are asked
export interface Friend { id: string; name: string; art: string; path: PathId; hello: string }
export const COMPANIONS: Friend[] = [
  { id: 'captain_hale', name: 'Captain Hale', art: 'people/captain_hale', path: 'knight', hello: 'I have sixty years of standing in front of things.' },
  { id: 'jarl_sigrun', name: 'Jarl Sigrun', art: 'people/jarl_sigrun', path: 'knight', hello: 'I was going to go anyway. You may come.' },
  { id: 'cartographer', name: 'Isolde Farrow', art: 'people/cartographer', path: 'ranger', hello: 'I only want to see how tall it is. For the map.' },
  { id: 'marlowe', name: 'Captain Marlowe', art: 'people/marlowe', path: 'ranger', hello: 'I have shot at bigger. I missed, but I have shot at it.' },
  { id: 'nim', name: 'Nim Arrowood', art: 'people/nim', path: 'mage', hello: 'Stand behind me. No, further.' },
  { id: 'sister_oriel', name: 'Sister Oriel', art: 'people/sister_oriel', path: 'bearer', hello: 'I will bring the candles, and the bandages, and the biscuits.' },
  { id: 'thistle', name: 'Old Thistle', art: 'people/thistle', path: 'bearer', hello: 'If it is alive, there is a herb for it. If it is not, there is a different herb.' },
  { id: 'rook', name: 'Rook', art: 'people/rook', path: 'magpie', hello: 'I am not going to steal from it. I am going to look.' },
  { id: 'fennick', name: 'Fennick', art: 'people/fennick', path: 'magpie', hello: 'I shall want a receipt.' },
  { id: 'hob', name: 'Hob Merrin', art: 'people/hob', path: 'keeper', hello: 'The girls have been wanting a day out.' },
]
export const COMPANION = Object.fromEntries(COMPANIONS.map((c) => [c.id, c])) as Record<string, Friend>

// ---------------------------------------------------------------- what it is worth
/** each star makes it this much bigger and this much rougher, in percent */
export const STAR_HP = 18
export const STAR_HURT = 20
export const COIN = 'muster_coin'
/** coins in the first chest of the day, and for every win after that */
export const coinsFor = (level: number, stars: number, first: boolean) => { const n = Math.round((5 + level / 14) * (1 + 0.45 * (stars - 1))); return first ? n : Math.max(1, Math.round(n / 5)) }
/** the chance of a piece in the first chest of the day, in percent */
export const pieceChance = (stars: number) => 14 + 5 * stars
/** what any piece costs, for somebody who would rather not wait to be lucky */
export const piecePrice = (r: Raid) => 40 + Math.round(r.level * 0.55)

/** a whole set is worth a good deal more than its parts */
export interface RaidSet { id: string; raid: string; name: string; parts: string[]; mods: Mods; text: string }
export const RAID_SETS: RaidSet[] = [
  { id: 'harvest', raid: 'stook', name: 'Harvest Home', parts: ['stook_hat', 'harvest_coat', 'harvest_breeches'], mods: { 'hp.pct': 6, 'xp.all': 3 }, text: '+6% health, and everything teaches 3% more' },
  { id: 'hungry', raid: 'appetite', name: 'Ship’s Company', parts: ['figurehead', 'barnacle_coat', 'sea_legs'], mods: { 'food.heal': 12, 'dmg.all': 5 }, text: 'Food heals 12% more, and +5% damage' },
  { id: 'tuesday', raid: 'tuesday', name: 'Best for Wednesday', parts: ['dustveil', 'wednesday_best', 'motheaten'], mods: { atkspeed: 6, evade: 4, 'dmg.all': 4 }, text: '6% faster, 4% of attacks miss you, and +4% damage' },
  { id: 'marble', raid: 'unfinished', name: 'Half Finished', parts: ['half_crown', 'good_side', 'plinth_greaves'], mods: { 'dmg.all': 9, 'hp.pct': 9, dr: 4 }, text: '+9% damage, +9% health and 4% less damage taken' },
]
/** used by items.ts: name, slot, what it is good for, and what it does */
export interface Piece { id: string; name: string; raid: string; desc: string; kind: 'head' | 'body' | 'legs' | 'melee' | 'ranged' | 'magic'; weapon?: 'spear' | 'warhammer' | 'sword' | 'greatsword'; rarity: ItemDef['rarity']; lv: number; passive?: [string, number]; mods?: Mods; text: string }
export const PIECES: Piece[] = [
  { id: 'stook_hat', raid: 'stook', kind: 'head', name: 'Father Stook’s Second Best Hat', rarity: 'rare', lv: 36, mods: { 'hp.pct': 3 }, text: '+3% health', desc: 'The crow comes with it. It is not clear who is wearing whom.' },
  { id: 'harvest_coat', raid: 'stook', kind: 'body', name: 'Harvest Coat', rarity: 'rare', lv: 36, mods: { regen: 30 }, text: '+30% regeneration', desc: 'Warm, itchy, and full of field mice in the best possible way.' },
  { id: 'harvest_breeches', raid: 'stook', kind: 'legs', name: 'Harvest Breeches', rarity: 'rare', lv: 36, mods: { 'xp.combat': 4 }, text: '+4% combat experience', desc: 'Stuffed. You will look very strong from a long way off.' },
  { id: 'last_resort', raid: 'stook', kind: 'melee', weapon: 'spear', name: 'Pitchfork of Last Resort', rarity: 'rare', lv: 38, passive: ['first', 100], text: 'The first blow on each foe cannot miss and lands for double damage', desc: 'When the village runs out of ideas, this is the idea.' },
  { id: 'crowscarer', raid: 'stook', kind: 'ranged', name: 'The Crowscarer', rarity: 'rare', lv: 38, passive: ['twin', 12], text: '12% chance to loose a second arrow', desc: 'It does not work. There is a crow on it.' },
  { id: 'lantern_stick', raid: 'stook', kind: 'magic', name: 'Turnip on a Stick', rarity: 'rare', lv: 38, mods: { 'dmg.magic': 4 }, text: '+4% magic damage', desc: 'It was a turnip, in the old days. The name stayed and the vegetable got bigger.' },

  { id: 'figurehead', raid: 'appetite', kind: 'head', name: 'Figurehead Helm', rarity: 'epic', lv: 62, mods: { 'acc.all': 5 }, text: '+5% accuracy', desc: 'She always looks where you are going. She rarely approves.' },
  { id: 'barnacle_coat', raid: 'appetite', kind: 'body', name: 'Barnacle Coat', rarity: 'epic', lv: 62, mods: { thorns: 6 }, text: 'Attackers are hurt by 6% of what they do', desc: 'Brass buttons down the front, and small residents everywhere else.' },
  { id: 'sea_legs', raid: 'appetite', kind: 'legs', name: 'Sea Legs', rarity: 'epic', lv: 62, mods: { 'speed.sailing': 6, 'hp.pct': 3 }, text: '+3% health, and sailing is 6% faster', desc: 'You will need a day or two to get used to the land.' },
  { id: 'kedge', raid: 'appetite', kind: 'melee', weapon: 'warhammer', name: 'The Kedge', rarity: 'epic', lv: 64, passive: ['pierce', 28], text: 'Ignores 28% of armour', desc: 'A small anchor, for a ship. It is not a small anchor for you.' },
  { id: 'used_harpoon', raid: 'appetite', kind: 'ranged', name: 'Harpoon, Slightly Used', rarity: 'epic', lv: 64, passive: ['bounce', 25], text: 'It is on a rope, so it needs no arrows. 25% chance to strike again for half damage on the way back', desc: 'One careful owner. One careless whale.' },
  { id: 'bottled_storm', raid: 'appetite', kind: 'magic', name: 'Storm in a Bottle', rarity: 'epic', lv: 64, passive: ['spark', 18], text: '18% chance that a spell costs no runes. Leaves a hand free for a shield', desc: 'The ship inside it is having a terrible time.' },

  { id: 'dustveil', raid: 'tuesday', kind: 'head', name: 'Dustveil', rarity: 'epic', lv: 84, mods: { evade: 2, 'acc.all': 3 }, text: '2% of attacks miss you, and +3% accuracy', desc: 'The feelers know what time it is. They will not say how.' },
  { id: 'wednesday_best', raid: 'tuesday', kind: 'body', name: 'Wednesday Best', rarity: 'epic', lv: 84, mods: { 'speed.all': 2 }, text: 'Everything is 2% faster', desc: 'You would have saved it for Tuesday, but here we are.' },
  { id: 'motheaten', raid: 'tuesday', kind: 'legs', name: 'Moth-Eaten Finery', rarity: 'epic', lv: 84, mods: { crit: 3 }, text: '+3% critical chance', desc: 'There is a different afternoon behind each of the holes.' },
  { id: 'minute_hand', raid: 'tuesday', kind: 'melee', weapon: 'sword', name: 'The Minute Hand', rarity: 'epic', lv: 86, passive: ['parry', 10], text: '10% chance to parry a blow entirely', desc: 'It goes round once an hour, whatever you happen to be doing with it.' },
  { id: 'second_hand', raid: 'tuesday', kind: 'ranged', name: 'The Second Hand', rarity: 'epic', lv: 86, passive: ['twin', 14], text: '14% chance to loose a second arrow', desc: 'It was new when you got it. That is just what it is called.' },
  { id: 'hour_hand', raid: 'tuesday', kind: 'magic', name: 'The Hour Hand', rarity: 'epic', lv: 86, mods: { 'dmg.magic': 6 }, text: '+6% magic damage', desc: 'Slow, heavy and right twice a day, which is more than most wizards.' },

  { id: 'half_crown', raid: 'unfinished', kind: 'head', name: 'The Half Crown', rarity: 'legendary', lv: 97, mods: { 'gold.monster': 12, 'dmg.all': 3 }, text: '+3% damage, and 12% more gold from monsters', desc: 'Worth exactly two and six, in old money.' },
  { id: 'good_side', raid: 'unfinished', kind: 'body', name: 'His Good Side', rarity: 'legendary', lv: 97, mods: { 'hp.pct': 5, dr: 2 }, text: '+5% health and 2% less damage taken', desc: 'Always stand with this towards the enemy, and the painter.' },
  { id: 'plinth_greaves', raid: 'unfinished', kind: 'legs', name: 'Plinth Greaves', rarity: 'legendary', lv: 97, mods: { 'def.all': 6 }, text: '+6% defence', desc: 'Nobody has ever knocked over somebody who is part of the floor.' },
  { id: 'last_chisel', raid: 'unfinished', kind: 'melee', weapon: 'greatsword', name: 'The Last Chisel', rarity: 'legendary', lv: 99, passive: ['cleave', 24], text: '+24% damage to foes above half health', desc: 'You could finish anything with it. You could finish anybody.' },
  { id: 'negative_space', raid: 'unfinished', kind: 'ranged', name: 'What Was Left of the Bow', rarity: 'legendary', lv: 99, passive: ['pierce', 22], text: 'Ignores 22% of armour', desc: 'He carved away everything that was not a bow. Then he carved away the bow.' },
  { id: 'other_face', raid: 'unfinished', kind: 'magic', name: 'The Other Face', rarity: 'legendary', lv: 99, mods: { 'dmg.magic': 9 }, text: '+9% magic damage', desc: 'It is not yours, and it is not his. It is starting to look a little like both.' },
]
