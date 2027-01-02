/** Hero paths. Six ways to be the one in the middle of the fight. Each has three moves, its own levels and its own part in a raid, and a hero may change path whenever they are not fighting: nothing learned on one is lost by trying another. */
import type { Mods, StatusId } from '../engine/types'

export type PathId = 'knight' | 'ranger' | 'mage' | 'bearer' | 'magpie' | 'keeper'
export type Role = 'guard' | 'striker' | 'mender' | 'helper'
export type Boost = 'guard' | 'focus' | 'nimble' | 'haste' | 'warmth' | 'full'

export interface Move {
  id: string
  name: string
  icon: string
  /** the path level it is learned at */
  level: number
  /** seconds between uses */
  every: number
  text: string
  /** how hard, against your biggest ordinary hit, and how many times. It cannot miss, but it does less to somebody who is hard to hit. */
  hit?: number
  hits?: number
  /** harm over time counts against your biggest hit too */
  harm?: [StatusId, number, number]
  status?: [StatusId, number, number]
  /** puts off the foe's next attack, in milliseconds. Half as much for bosses. */
  stagger?: number
  /** a share of your health, at once */
  heal?: number
  /** a share of your health that has to be broken before you are */
  barrier?: number
  /** for how many seconds */
  boost?: [Boost, number, number][]
  cleanse?: true
  /** this many times what the foe carries, once each */
  steal?: number
  /** what it is for, so that it is used at a sensible time when it is left to itself */
  when: 'strike' | 'hurt' | 'danger' | 'long' | 'purse'
}
export interface Path {
  id: PathId
  name: string
  colour: string
  icon: string
  role: Role
  /** in a line, and then at more length */
  line: string
  text: string
  /** for every level */
  each: Mods
  steps: { level: number; name: string; text: string; mods: Mods }[]
  moves: Move[]
  /** what they are called at the very top */
  title: string
}

export const ROLES: Record<Role, { name: string; icon: string; text: string }> = {
  guard: { name: 'Guard', icon: 'paths/guard', text: 'Takes the hits so that nobody else has to' },
  striker: { name: 'Fighter', icon: 'paths/striker', text: 'Hits hardest' },
  mender: { name: 'Healer', icon: 'paths/mender', text: 'Keeps everybody standing' },
  helper: { name: 'Helper', icon: 'paths/helper', text: 'Slows it down, wears it out and annoys it' },
}
export const PATH_TOP = 50
/** the level the finer outfit is earned at */
export const GRAND_AT = 40

export const PATHS: Path[] = [
  {
    id: 'knight', name: 'Knight', colour: '#6fa0e0', icon: 'paths/knight', role: 'guard', title: 'the Unmoved',
    line: 'Stands at the front, and stays there.',
    text: 'Somebody has to be hit first. You have decided that it will be you, and you have brought a very large shield.',
    each: { 'def.all': 0.35, dr: 0.06, 'dmg.melee': 0.06 },
    steps: [
      { level: 5, name: 'Broad Back', text: '3% more health', mods: { 'hp.pct': 3 } }, { level: 15, name: 'Heavy Boots', text: '2% less damage taken', mods: { dr: 2 } },
      { level: 30, name: 'Dented, Not Broken', text: 'Attackers are hurt by 4% of what they do', mods: { thorns: 4 } }, { level: 50, name: 'The Wall', text: '3% less damage taken and 5% more health', mods: { dr: 3, 'hp.pct': 5 } },
    ],
    moves: [
      { id: 'bash', name: 'Shield Bash', icon: 'paths/bash', level: 1, every: 25, when: 'strike', hit: 0.75, stagger: 1600, text: 'A good hard hit, and its next attack is knocked back' },
      { id: 'hold', name: 'Hold the Line', icon: 'paths/hold', level: 10, every: 45, when: 'danger', boost: [['guard', 35, 8]], text: 'You take 35% less damage for 8 seconds' },
      { id: 'nottoday', name: 'Not Today', icon: 'paths/nottoday', level: 25, every: 110, when: 'hurt', barrier: 35, cleanse: true, text: 'Shakes off anything wrong with you, and the next 35% of your health in damage does nothing' },
    ],
  },
  {
    id: 'ranger', name: 'Ranger', colour: '#8fc46a', icon: 'paths/ranger', role: 'striker', title: 'the Longshot',
    line: 'Quick, sharp and rarely where you left them.',
    text: 'You know which way the wind is going and which way the deer went. You would rather be up a tree than in a meeting.',
    each: { crit: 0.05, atkspeed: 0.04, 'dmg.ranged': 0.06 },
    steps: [
      { level: 5, name: 'Picked Up After', text: 'One arrow in ten costs nothing', mods: { 'ammo.save': 10 } }, { level: 15, name: 'Good Eyes', text: '2% more critical hits', mods: { crit: 2 } },
      { level: 30, name: 'Light Feet', text: '2% of attacks miss you altogether', mods: { evade: 2 } }, { level: 50, name: 'Never Still', text: '3% faster, with 2% more critical hits', mods: { atkspeed: 3, crit: 2 } },
    ],
    moves: [
      { id: 'two', name: 'Two at Once', icon: 'paths/two', level: 1, every: 28, when: 'strike', hit: 0.55, hits: 2, text: 'Hits twice, each for about half of your best' },
      { id: 'breath', name: 'Steady Breath', icon: 'paths/breath', level: 10, every: 45, when: 'long', boost: [['focus', 25, 8]], text: '25% more critical hits for 8 seconds' },
      { id: 'everything', name: 'Everything at Once', icon: 'paths/everything', level: 25, every: 110, when: 'strike', hit: 0.4, hits: 6, harm: ['bleed', 6, 6], text: 'Hits six times, one after another, and leaves it bleeding' },
    ],
  },
  {
    id: 'mage', name: 'Mage', colour: '#7f9cf0', icon: 'paths/mage', role: 'striker', title: 'the Loud',
    line: 'Keeps a small storm, and lets it out.',
    text: 'You read a book that you were told not to. It was very good. Now the weather does as you ask, more or less, mostly more.',
    each: { 'dmg.all': 0.07, 'dmg.magic': 0.06 },
    steps: [
      { level: 5, name: 'Waste Not', text: '8% of spells cost no runes', mods: { 'rune.save': 8 } }, { level: 15, name: 'Static', text: '2% more damage', mods: { 'dmg.all': 2 } },
      { level: 30, name: 'Read Ahead', text: 'Fighting teaches 3% more', mods: { 'xp.combat': 3 } }, { level: 50, name: 'The Big Book', text: '3% more damage and 6% more accuracy', mods: { 'dmg.all': 3, 'acc.all': 6 } },
    ],
    moves: [
      { id: 'loose', name: 'Loose Lightning', icon: 'paths/loose', level: 1, every: 28, when: 'strike', hit: 1.1, text: 'Hits as hard as you ever have, and cannot miss' },
      { id: 'slow', name: 'Slow Time', icon: 'paths/slow', level: 10, every: 50, when: 'long', status: ['chill', 30, 10], text: 'It attacks 30% slower for 10 seconds' },
      { id: 'fallingstar', name: 'Falling Star', icon: 'paths/fallingstar', level: 25, every: 110, when: 'strike', hit: 2.3, harm: ['burn', 6, 6], text: 'Hits for more than twice your best, and sets fire to what is left' },
    ],
  },
  {
    id: 'bearer', name: 'Candlebearer', colour: '#f0a860', icon: 'paths/candle', role: 'mender', title: 'the Last Light On',
    line: 'Mends what is broken, starting with you.',
    text: 'It started with one candle in one window. People kept coming to the door, so you lit another. That is all that you have ever done, really.',
    each: { regen: 1, 'food.heal': 0.2, 'prayer.cost': -0.2 },
    steps: [
      { level: 5, name: 'Warm Hands', text: 'Food heals 4% more', mods: { 'food.heal': 4 } }, { level: 15, name: 'Room by the Fire', text: '4% more health', mods: { 'hp.pct': 4 } },
      { level: 30, name: 'Quiet Word', text: 'Prayers cost 6% less', mods: { 'prayer.cost': -6 } }, { level: 50, name: 'Never Gone Out', text: '6% more health, and 1% of the damage you do heals you', mods: { 'hp.pct': 6, lifesteal: 1 } },
    ],
    moves: [
      { id: 'warm', name: 'Warm Light', icon: 'paths/warm', level: 1, every: 30, when: 'hurt', heal: 14, text: 'Heals 14% of your health' },
      { id: 'oil', name: 'Oil on the Flame', icon: 'paths/oil', level: 10, every: 45, when: 'long', harm: ['burn', 9, 8], boost: [['warmth', 1.2, 8]], text: 'It burns for 8 seconds, and you warm your hands on it' },
      { id: 'dawn', name: 'Dawn', icon: 'paths/dawn', level: 25, every: 110, when: 'hurt', heal: 45, cleanse: true, status: ['weaken', 20, 10], text: 'Heals 45% of your health, shakes off anything wrong with you, and it hits 20% softer for 10 seconds' },
    ],
  },
  {
    id: 'magpie', name: 'Magpie', colour: '#b9c2e4', icon: 'paths/magpie', role: 'helper', title: 'the Very Innocent',
    line: 'Did not steal it. Found it, in your pocket.',
    text: 'You like shiny things and you dislike being hit. You have built a whole way of life around the two, and it is going well.',
    each: { evade: 0.06, 'gold.monster': 0.5, 'success.thieving': 0.04 },
    steps: [
      { level: 5, name: 'Loose Change', text: '5% more gold from monsters', mods: { 'gold.monster': 5 } }, { level: 15, name: 'Something Shiny', text: 'Rare finds come 1.5% more often', mods: { rare: 1.5 } },
      { level: 30, name: 'Low Blow', text: '3% more critical hits', mods: { crit: 3 } }, { level: 50, name: 'Out of the Window', text: '3% of attacks miss you altogether, and rare finds come 2.5% more often', mods: { evade: 3, rare: 2.5 } },
    ],
    moves: [
      { id: 'sand', name: 'Sand in the Eyes', icon: 'paths/sand', level: 1, every: 28, when: 'strike', hit: 0.6, status: ['blind', 35, 6], text: 'A quick hit, and it cannot see properly for 6 seconds' },
      { id: 'fingers', name: 'Quick Fingers', icon: 'paths/fingers', level: 10, every: 45, when: 'purse', hit: 0.5, steal: 0.6, text: 'A quick hit, and a good part of its purse is yours. Once each' },
      { id: 'notthere', name: 'Not There', icon: 'paths/notthere', level: 25, every: 100, when: 'danger', boost: [['nimble', 50, 6], ['haste', 25, 6]], text: 'Half of all attacks miss you, and you are 25% faster, for 6 seconds' },
    ],
  },
  {
    id: 'keeper', name: 'Beekeeper', colour: '#f0c040', icon: 'paths/bees', role: 'helper', title: 'the Buzzing',
    line: 'Four thousand friends, all of them armed.',
    text: 'Other heroes have a sword. You have a box. When you open the box, people leave. Nobody has ever stayed long enough to ask for the second question.',
    each: { thorns: 0.12, lifesteal: 0.03, 'double.beekeeping': 0.2 },
    steps: [
      { level: 5, name: 'Honey in Everything', text: 'Food heals 4% more', mods: { 'food.heal': 4 } }, { level: 15, name: 'Used to It', text: 'Poison does nothing to you', mods: { 'immune.poison': 1 } },
      { level: 30, name: 'Guard Bees', text: 'Attackers are hurt by 5% of what they do', mods: { thorns: 5 } }, { level: 50, name: 'Hive Mind', text: '4% more damage, and 1% of the damage you do heals you', mods: { 'dmg.all': 4, lifesteal: 1 } },
    ],
    moves: [
      { id: 'girls', name: 'Go On, Girls', icon: 'paths/girls', level: 1, every: 28, when: 'strike', harm: ['poison', 12, 8], text: 'They chase it about and sting it for 8 seconds' },
      { id: 'honey', name: 'Spoonful of Honey', icon: 'paths/honey', level: 10, every: 50, when: 'hurt', boost: [['warmth', 1.6, 8], ['haste', 10, 8]], text: 'Heals you a little every second, and makes you 10% faster, for 8 seconds' },
      { id: 'queen', name: 'Wake the Queen', icon: 'paths/queen', level: 25, every: 110, when: 'strike', hit: 0.6, harm: ['bleed', 14, 10], status: ['weaken', 20, 10], text: 'You hit it. Then she does, for 10 seconds, and it hits 20% softer while it is busy' },
    ],
  },
]
export const PATH = Object.fromEntries(PATHS.map((p) => [p.id, p])) as Record<PathId, Path>
export const MOVE = Object.fromEntries(PATHS.flatMap((p) => p.moves.map((m) => [m.id, m]))) as Record<string, Move>
