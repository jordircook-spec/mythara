/** Everything that is saved. Plain data only: no classes, no functions, no derived values. */
import type { Vault } from './vault'
import type { SkillId, Slot, StatusId, Style } from './types'
import { SKILL_IDS } from '../data/skills'
import { xpFor } from './xp'
import type { Rules } from '../data/rules'
import { newArena, type Arena } from './arena'
import { newMuster, type Muster } from './muster'
import { newDoor, type Door } from './door'
import { newPath, type PathState } from './paths'
import type { Boost } from '../data/paths'
import type { Build } from './build'

/** lamp oil, in the phone app: what it gives, how long each pour lasts and how much the lamp holds */
export const OIL_PCT = 10, OIL_EACH = 2 * 3_600_000, OIL_MAX = 4 * OIL_EACH
export const SAVE_VERSION = 1

export type Stance = 'accurate' | 'aggressive' | 'defensive' | 'balanced' | 'rapid' | 'longrange' | 'standard' | 'warding' | 'berserk' | 'shadow'
export interface Stack { id: string; n: number }
export interface Task {
  kind: 'skill' | 'fight' | 'dungeon'
  id: string
  /** stop after this many (0 = until something runs out) */
  goal: number
  /** or stop once the bank holds this many of something */
  until?: { item: string; n: number }
  /** part of a plan to get this item */
  plan?: string
  done: number
  /** milliseconds into the current action */
  t: number
  /** milliseconds of stun left */
  stun?: number
}
export type StatusMap = Partial<Record<StatusId, { power: number; left: number; tick: number }>>
export interface Foe {
  id: string
  hp: number
  max: number
  /** stat multiplier: 1 for ordinary foes, more on the Endless Stair */
  scale: number
  level: number
  next: number
  n: number
  used: string[]
  shield: number
  ward?: Style
  enrage: string[]
  status: StatusMap
  /** it has already got up once, where everything does */
  again?: boolean
  /** what is different about it, on the Great Hunt */
  omen?: string
  /** has been hit at least once */
  struck?: boolean
  /** how long you have been at each other, in milliseconds */
  age?: number
  /** its purse has been taken already */
  robbed?: boolean
  wind?: { ability: string; left: number; total: number; braced?: boolean }
  /** it knows that you are there; and how long until you have slipped away again */
  seen?: boolean
  slip?: number
}
export interface Fight {
  foe: Foe | null
  /** time until the next foe appears */
  wait: number
  waitTotal: number
  next: number
  n: number
  energy: number
  /** hits in a row, for claws */
  combo?: number
  status: StatusMap
  kills: number
  dungeon?: string
  wave?: number
  floor?: number
  noEat: boolean
  /** fallen back to recover before the next foe */
  resting?: boolean
  /** the next attack is a special */
  special?: boolean
  wind: boolean
  curse: number
  ward: number
  /** what the moves of your path have done for you, and for how long; and what still has to be broken before you are */
  boost?: Partial<Record<Boost, { n: number; left: number }>>
  barrier?: number
  /** time until the spirit beside you strikes */
  ally?: number
  /** how cross you are, out of 100; how long you will go on being berserk, and whether that has saved you once already */
  rage?: number
  fury?: number
  spared?: boolean
  started: number
  loot: Stack[]
  xp: number
  dealt: number
  taken: number
}
export interface Plot { crop?: string; at?: number; compost?: 0 | 1 | 2; seedN?: number }
export interface Buff { id: string; left: number }
export interface QuestState { step: number; n: number; flags: string[] }
export interface DailyTask { id: string; text: string; stat: string; goal: number; from: number; claimed?: boolean; icon: string }
export interface Job { text: string; stat: string; goal: number; from: number; icon: string }
export interface Save {
  v: number
  id: string
  name: string
  look: { skin: number; hair: number; hairColour: number; tunic: number; trim: number; frame: string; banner: string; title: string }
  created: number
  /** credited time, in ms: every growing or cooling thing is measured against this, never against the wall clock */
  clock: number
  /** last wall-clock moment that was credited, and the server's view of it when there was one */
  last: number
  lastServer?: number
  rng: number
  gold: number
  xp: Record<SkillId, number>
  mastery: Record<string, number>
  pool: Partial<Record<SkillId, number>>
  bank: Record<string, number>
  order: string[]
  locked: Record<string, 1>
  tabs: { name: string; icon: string; items: string[] }[]
  equip: Partial<Record<Slot, string>>
  ammo: number
  food: (Stack | null)[]
  foodAt: number
  loadouts: { name: string; equip: Partial<Record<Slot, string>>; stance: Stance; spell?: string }[]
  hp: number
  faith: number
  stance: Record<Style, Stance>
  /** the chosen attack spell, or empty for the best the hero can cast */
  spell: string
  curse?: string
  ward?: string
  prayers: string[]
  auto: { special: boolean; retreat: boolean; repeat: boolean; potion: boolean; meal: boolean; contract: boolean; /** the moves of your path are used by themselves */ moves: boolean }
  buffs: Buff[]
  hearth: { pct: number; left: number }
  /** lamp oil: milliseconds of extra experience left. Only the phone app has a way to pour any. */
  oil: number
  task: Task | null
  queue: Task[]
  fight: Fight | null
  plots: Record<string, Plot>
  expeditions: { id: string; at: number; ms: number }[]
  survey: Record<string, number>
  secrets: Record<string, 1>
  flags: Record<string, 1>
  regions: Record<string, 1>
  upgrades: Record<string, number>
  rooms: Record<string, number>
  trophies: string[]
  talents: Record<string, number>
  /** a specialisation for each skill, the callings you follow, and builds you have put by */
  specs: Partial<Record<SkillId, string>>
  calls: string[]
  builds: Build[]
  stars: number
  pets: Record<string, number>
  petOut: string[]
  quests: Record<string, QuestState>
  questsDone: Record<string, number>
  tracked?: string
  contract: { monster: string; n: number; left: number } | null
  contractsRow: number
  log: Record<string, number>
  kills: Record<string, number>
  best: Record<string, number>
  achieved: Record<string, number>
  stats: Record<string, number>
  daily: { day: string; tasks: DailyTask[]; week: string; weekly: DailyTask[] }
  season: { id: string; xp: number; claimed: number[]; tokens: number; frames: string[]; banners: string[]; titles: string[] }
  shop: { day: string; bought: Record<string, number> }
  trades: { item: string; n: number; gold: number; at: number }[]
  settings: { sound: number; music: number; motion: boolean; numbers: 'short' | 'full'; confirmSell: boolean; big: boolean; toasts: boolean; /** the phone app: vibrate, and send a reminder when something is ready */ buzz: boolean; remind: boolean; /** let callers knock at the door */ visitors: boolean }
  seen: Record<string, 1>
  /** time towards the next falling star, stars found but not yet put back, stars back in the sky, and when one was last seen falling */
  sky: { t: number; found: number; lit: number; fell: number }
  /** how many times over each rare thing should have been found by now, since it last was */
  dry: Record<string, number>
  /** sold the moment it is found */
  junk: Record<string, 1>
  letters: Record<string, number>
  /** letters from people who remember what you did: when each came, which are opened, and when the next may come */
  post: { next: number; got: Record<string, number>; read: Record<string, 1> }
  /** what the player wrote on the last blank page */
  page: string
  plan: { item: string; n: number; tries: number } | null
  /** the enchanter's table: what is set where, and how strong each sigil has been made */
  table: { sockets: Record<string, string>; ranks: Record<string, number> }
  /** what small lights are set in each piece of equipment, and the patterns that have been found */
  glims: { set: Record<string, (string | null)[]>; met: string[] }
  harbour: { name: string; ship: { hull?: number; sails?: number; hold?: number; lantern?: number }; out: { id: string; at: number; ms: number } | null; been: Record<string, number>; curios: Record<string, 1>; log: { id: string; at: number; line: number; curio?: 1 }[] }
  /** goes that have paid out today, best scores and best medals */
  fair: { goes: Record<string, number>; best: Record<string, number>; medals: Record<string, number> }
  guilds: { rep: Record<string, number>; done: Record<string, number>; jobs: Record<string, Job[]> }
  /** works finished in each kingdom, what has been handed over for the next, and the day its crates were last opened */
  road: { works: Record<string, number>; given: Record<string, Record<string, number>>; sent: number }
  /** the month the page is for, how far each line is, and the years each festival was finished in */
  almanac: { key: string; tasks: { from: number; claimed?: 1 }[]; stamps: Record<string, number[]> }
  /** the best rank ever, and this week's best and highest mark paid */
  hunt: { best: number; week: string; top: number; paid: number; from: number }
  /** the tower: the highest floor ever, this week's and which floors have paid since Monday, where to begin, and the last week whose placing was collected */
  trials: { best: number; week: string; top: number; done: number[]; from: number; prized: string }
  /** only for somebody who has joined the Hi Scores: the key that proves it is them, the name they chose, and who they follow */
  /** experience put down in a skill to start it again, and how many times that has been done */
  past: Partial<Record<SkillId, number>>
  dawns: Partial<Record<SkillId, number>>
  /** the clan this hero is in, as it was last heard: enough to wear its badge and feel its hall without asking anybody */
  clan: { id: number; name: string; badge: number; colour: number; hall: Record<string, number>; crown?: 1 } | null
  /** shared chests already opened, newest first */
  opened: string[]
  /** who has been to the door, and who is there now */
  door: Door
  /** companions in the ring: the team, the cups, the collars */
  arena: Arena
  /** the hero path being walked, and how far along each of them this hero has been */
  path: PathState
  /** the four big ones: stars, chests, and the fight that is going on */
  raid: Muster
  /** outfits earned: 1 until it has been looked at, then 2 */
  outfits: Record<string, number>
  /** the harder ways this hero is being played, and how the One Life ended, if it did */
  rules: Rules
  fell?: { by: string; at: number; total: number; xp: number; all?: 1 }
  /** when the last world event's gift runs out, by the game's own clock */
  boon: number
  /** the copy kept online, for somebody who asked for one */
  vault?: Vault
  /** how far Elder Ottoline has got with somebody new, or -1; the pages that have opened, or all of them; and the ones not looked at yet. Only `begin` in src/ui/store.ts starts one */
  guide: { at: number; all?: 1; open: Record<string, 1>; fresh: string[] }
  scores?: { key: string; name: string; friends: string[]; rank?: number; all?: number }
}

export function newSave(name: string, now: number, seed = (now ^ (Math.random() * 2 ** 31)) >>> 0): Save {
  return {
    v: SAVE_VERSION, id: Math.random().toString(36).slice(2, 10) + now.toString(36), name, look: { skin: 1, hair: 1, hairColour: 2, tunic: 0, trim: 0, frame: 'plain', banner: 'hearthmere', title: '' },
    created: now, clock: 0, last: now, rng: seed, gold: 40,
    xp: Object.fromEntries(SKILL_IDS.map((k) => [k, k === 'hitpoints' ? xpFor(10) : 0])) as Save['xp'], past: {}, dawns: {}, clan: null, opened: [], boon: 0, door: newDoor(), arena: newArena(), path: newPath(), raid: newMuster(), outfits: {}, rules: {}, mastery: {}, pool: {},
    bank: { shrimp: 12, bronze_arrow: 40, wisp_rune: 60, gale_rune: 60 }, order: ['shrimp', 'bronze_arrow', 'wisp_rune', 'gale_rune'], locked: {}, tabs: [],
    equip: { cape: 'travellers_cloak' }, ammo: 0, food: [null, null], foodAt: 0, loadouts: [], hp: 100, faith: 20, stance: { melee: 'accurate', ranged: 'accurate', magic: 'standard' }, spell: '', prayers: [],
    auto: { special: true, retreat: true, repeat: true, potion: false, meal: false, contract: false, moves: true }, buffs: [], hearth: { pct: 0, left: 0 }, task: null, queue: [], fight: null, plots: {}, expeditions: [], survey: {}, secrets: {}, flags: {}, regions: { hearthmere: 1 },
    upgrades: {}, rooms: {}, trophies: [], talents: {}, specs: {}, calls: [], builds: [], stars: 0, pets: {}, petOut: [], quests: {}, questsDone: {}, contract: null, contractsRow: 0, log: { travellers_cloak: 1, meridian_shard: 1, shrimp: 12, bronze_arrow: 40, wisp_rune: 60, gale_rune: 60 },
    kills: {}, best: {}, achieved: {}, stats: {}, daily: { day: '', tasks: [], week: '', weekly: [] }, season: { id: 'embers', xp: 0, claimed: [], tokens: 0, frames: ['plain'], banners: ['hearthmere'], titles: [] }, shop: { day: '', bought: {} }, trades: [],
    settings: { sound: 0.6, music: 0.35, motion: true, numbers: 'short', confirmSell: true, big: false, toasts: true, buzz: true, remind: false, visitors: true }, oil: 0, seen: {}, sky: { t: 0, found: 0, lit: 0, fell: -1 }, dry: {}, junk: {}, letters: {}, post: { next: 0, got: {}, read: {} }, page: '', plan: null, guide: { at: -1, all: 1, open: {}, fresh: [] },
    table: { sockets: {}, ranks: {} }, glims: { set: {}, met: [] }, harbour: { name: 'Unsinkable II', ship: {}, out: null, been: {}, curios: {}, log: [] }, fair: { goes: {}, best: {}, medals: {} }, guilds: { rep: {}, done: {}, jobs: {} },
    road: { works: {}, given: {}, sent: 0 }, almanac: { key: '', tasks: [], stamps: {} }, hunt: { best: 0, week: '', top: 0, paid: 0, from: 1 }, trials: { best: 0, week: '', top: 0, done: [], from: 1, prized: '' },
  }
}
