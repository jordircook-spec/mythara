/** Talking to the Hi Scores. Nothing is sent until a player joins, and then only what is written in `sheet`. */
import { HISCORES } from '../data/online'
import { RAID_RULES } from '../data/raids'
import { RULE_BOARDS } from '../data/rules'
import { SKILL_IDS } from '../data/skills'
import { type Sent, sentTeam } from './arena'
import { counters, type SharedChest } from './clan'
import type { Game } from './game'
import { infoOf, type Info } from './muster'
import { rulesText } from './rules'
import { climbWeek, isoWeek } from './trials'
import type { SkillId } from './types'

/** `rules` are the hard rules that still hold, and `fell` is what ended a One Life */
export interface Looks { skin: number; frame: string; title: string; rules?: string; fell?: string }
export interface Place { rank: number; name: string; look: Looks; score: number; tie: number; you?: boolean }
export interface Board { all: number; me: { rank: number | null; score: number; tie: number; ahead: { name: string; score: number; tie: number } | null } | null; rows: Place[] }
export interface Hero { name: string; look: Looks; joined: string; posted: string | null; scores: Record<string, [score: number, rank: number, tie: number]> | null }
export type Answer = { ok: true; name?: string; later?: boolean } | { ok: false; why: string }

const RULE_KINDS = Object.fromEntries(RULE_BOARDS.map((b) => [b.id, b]))
/** the address and key in use, or nothing when there are none. The tests bring their own. */
export const server = () => { const o = (globalThis as { starmendScores?: typeof HISCORES }).starmendScores ?? HISCORES; return o.url && o.key ? o : null }

/** `last` is for something sent as the page is put away, which the browser then finishes by itself */
export async function call<T>(fn: string, args: Record<string, unknown>, last = false): Promise<T> {
  const o = server()
  if (!o) throw new Error('no server')
  const body = JSON.stringify(args), stop = new AbortController(), t = setTimeout(() => stop.abort(), 9000)
  try {
    const r = await fetch(`${o.url}/rest/v1/rpc/${fn}`, {
      method: 'POST', signal: stop.signal, credentials: 'omit', referrerPolicy: 'no-referrer',
      // the older kind of key is also a token, and has to be shown as one
      headers: { apikey: o.key, 'content-type': 'application/json', ...(o.key.startsWith('eyJ') && { authorization: `Bearer ${o.key}` }) },
      body, ...(last && body.length < 60_000 && { keepalive: true }),
    })
    if (!r.ok) throw new Error(`${r.status}`)
    return await r.json() as T
  } finally { clearTimeout(t) }
}

/** everything the Hi Scores are ever told about a hero */
export const sheet = (g: Game) => {
  const s = g.s
  return {
    xp: Object.fromEntries(SKILL_IDS.map((k) => [k, Math.floor(g.life(k))])),
    more: {
      quests: Object.keys(s.questsDone).length, works: g.measure('works'), hunt: s.hunt.best, points: g.points(), log: Object.keys(s.log).length,
      bosses: g.measure('bosskills'), kills: g.measure('kills'), laurels: g.measure('laurels'), medals: g.measure('medalsNow'), dawns: g.measure('dawns'), arena: s.arena.best, trials: s.trials.best,
    } as Record<string, number>,
    look: { skin: s.look.skin, frame: s.look.frame, title: s.look.title },
    rules: rulesText(s.rules),
    ...(s.fell && { fell: s.fell.by.slice(0, 40) }),
    team: sentTeam(g) as Sent,
    // the week it belongs to goes with it, so that last week's is never taken for this one
    ...(s.trials.top > 0 && s.trials.week && { climb: { week: isoWeek(s.trials.week), floor: s.trials.top } }),
  }
}
/** what a board would say about this hero right now, without asking anybody */
export const mine = (g: Game, board: string): [score: number, tie: number] => board === 'overall' || board in RULE_KINDS ? [g.total(), Math.floor(g.totalXp())] : board === 'climb' ? [climbWeek(g), 0] : board in g.s.xp ? [Math.floor(g.life(board as SkillId)), 0] : [sheet(g).more[board] ?? 0, 0]

const newKey = () => Array.from(crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(16).padStart(2, '0')).join('')
/** joins, or changes the name of somebody who has */
export async function join(g: Game, name: string): Promise<Answer> {
  const had = g.s.scores, key = had?.key ?? newKey()
  const r = await call<Answer>('join_hiscores', { key, name })
  if (r.ok) g.s.scores = { ...had, key, name: r.name ?? name, friends: had?.friends ?? [] }
  return r
}
let sent = '', sentAt = 0, flying: Promise<Answer | null> | null = null
/** sends what has changed. Quietly does nothing for somebody who has not joined, or who was here a minute ago.
 *  Anybody who asks while one is on its way waits for that one, so a board read afterwards has it on. */
export const post = (g: Game, now = Date.now()) => flying ??= send(g, now).finally(() => { flying = null })
async function send(g: Game, now: number): Promise<Answer | null> {
  const me = g.s.scores
  if (!me || !server() || now - sentAt < 45_000) return null
  const what = sheet(g), text = me.key + JSON.stringify(what)
  if (text === sent) return null
  sentAt = now
  const r = await call<Answer>('post_scores', { key: me.key, sent: what })
  if (r.ok && !r.later) sent = text
  // left from another device, or taken off: this copy forgets it too
  if (!r.ok && r.why === 'unknown' && g.s.scores?.key === me.key) delete g.s.scores
  return r
}
export async function leave(g: Game) { const me = g.s.scores; if (!me) return; await call('leave_hiscores', { key: me.key }); delete g.s.scores; sent = ''; sentAt = 0 }
export const readBoard = (g: Game, board: string, start = 1) => call<Board>('read_board', { board, start, key: g.s.scores?.key ?? null })
export const readFriends = (g: Game, board: string) => call<{ rows: Place[] }>('read_friends', { board, names: g.s.scores?.friends ?? [], key: g.s.scores?.key ?? null })
/** the tower's week. A `404` means the database has not been given this part yet */
export interface Climb { week: string; all: number; last: { rank: number; floor: number; all: number } | null }
/** this week, as the scorekeeper writes it */
export const sheetWeek = (g: Game) => isoWeek(g.s.daily.week)
export const readClimb = (g: Game) => call<Climb>('read_climb', { key: g.s.scores?.key ?? null })
export const readHero = (name: string) => call<Hero | null>('read_hero', { name })
export const report = (g: Game, name: string) => call<Answer>('report_name', { key: g.s.scores?.key ?? '', name })

// ---------------------------------------------------------------- friends' pets
export interface Team { name: string; look: Looks; team: unknown }
/** teams go up with everything else. A `404` from these means the database has not been given this part yet */
export const readTeams = (names: string[]) => call<Team[]>('read_teams', { names })
let teams = false
export async function hasTeams(): Promise<boolean> { if (!teams) try { await readTeams([]); teams = true } catch (e) { if ((e as Error).message !== '404') throw e } return teams }
export const readTeam = async (name: string): Promise<Team | null> => (await readTeams([name]))[0] ?? null

// ---------------------------------------------------------------- clans, races and world events (server/clans.sql)
export interface ClanTask { no: number; stat: string; goal: number; need: number; done: number; mine: number; finished: boolean }
export interface Member { name: string; look: Looks; leader: boolean; you: boolean; loads: number; level: number; seen: number; today: number[]; blows: number }
export interface Clan {
  id: number; name: string; badge: number; colour: number; code: string; open: boolean; leader: boolean; days: number; made: string
  /** somebody who left another clan today counts from tomorrow */
  waits: boolean
  /** how good the chests are today, and this week's points and place */
  tier: number; points: number; rank: number | null; last: { points: number; rank: number } | null
  /** tasks finished each day since Monday */
  week: number[]; tasks: ClanTask[]
  boss: { star: number; goal: number; need: number; done: number; mine: number; beaten: boolean }
  hall: Record<string, [level: number, loads: number]>; sent: [mine: number, all: number]; members: Member[]
  /** missing until the database has been given wars.sql */
  war?: WarRoom
}
export type WarSide = [name: string, badge: number, colour: number, size: number]
export interface War {
  id: number; /** the other side is made up, and the game says so */ house: boolean; begins: number; ends: number; need: number
  /** gathering, making, fighting: this hero's points, and then ours and theirs for each member */
  mine: number[]; us: WarSide; them: WarSide; fronts: [us: number, them: number][]; won: 1 | 0 | -1 | null
  top?: { name: string; look: Looks; n: number; you: boolean }[]
}
export type Trophy = Pick<War, 'id' | 'house' | 'ends' | 'them' | 'fronts' | 'won'>
export interface WarAsk { id: number; name: string; badge: number; colour: number; members?: number; no?: boolean }
export interface WarRoom { looking: number | null; now: War | null; last: War | null; asked: WarAsk[]; asking: WarAsk[]; record: [won: number, even: number, lost: number]; trophies: Trophy[] }
export interface WorldGoal { kind: number; goal: number; need: number; done: number; mine: number; helpers: number; top: { name: string; look: Looks; n: number; you: boolean }[]; boon: number | null }
export interface Race { id: number; skill: SkillId; with: string; look: Looks; asked: boolean; made: number; ends: number | null; mine: number; theirs: number; over: boolean; declined: boolean }
export interface Shared {
  ok: true; now: number; day: string; week: string; limits: { members: number; mine: number; all: number; asking: number }
  clan: Clan | null; chests: SharedChest[]; event: WorldGoal; races: Race[]; posted?: Answer; took?: number; rose?: boolean
}
export type Reply = Shared | { ok: false; why: string }
export interface ClanRow { rank: number; name: string; badge: number; colour: number; score: number; open: boolean; you: boolean; members: number }
export interface ClanCard { name: string; badge: number; colour: number; open: boolean; days: number; made: string; hall: Record<string, [number, number]>; points: number; members: { name: string; look: Looks; leader: boolean; level: number }[] }
export interface OpenClan { name: string; badge: number; colour: number; members: number; points: number }

/** whether the database has been given clans.sql yet: true, false, or a thrown error when nobody answers */
export async function hasClans(): Promise<boolean> { try { await call('open_clans', {}); return true } catch (e) { if ((e as Error).message === '404') return false; throw e } }
/** sends what this hero has done, scores and all, and brings back everything shared with other people */
export async function together(g: Game): Promise<Reply> {
  const me = g.s.scores
  if (!me) return { ok: false, why: 'Choose a player name first' }
  const r = await call<Reply>('together', { key: me.key, sent: { ...sheet(g), did: counters(g) } })
  if (!r.ok && r.why === 'unknown' && g.s.scores?.key === me.key) delete g.s.scores
  if (r.ok) sentAt = Date.now()
  return r
}
const as = (g: Game) => ({ key: g.s.scores?.key ?? '' })
export const makeClan = (g: Game, name: string, badge: number, colour: number) => call<Reply>('make_clan', { ...as(g), name, badge, colour })
export const joinClan = (g: Game, by: { code: string } | { name: string }) => call<Reply>('join_clan', { ...as(g), ...by })
export const leaveClan = (g: Game) => call<Reply>('leave_clan', as(g))
export const changeClan = (g: Game, change: { badge?: number; colour?: number; open?: boolean; name?: string; code?: true; out?: string; leader?: string }) => call<Reply>('change_clan', { ...as(g), change })
export const sendLoads = (g: Game, room: string, n: number) => call<Reply>('send_loads', { ...as(g), room, n })
export const findWar = (g: Game, how: { house?: true; stop?: true } = {}) => call<Reply>('find_war', { ...as(g), ...how })
export const askWar = (g: Game, name: string) => call<Reply>('ask_war', { ...as(g), name })
export const answerWar = (g: Game, id: number, yes: boolean) => call<Reply>('answer_war', { ...as(g), id, yes })
export const readClans = (g: Game, board: string, start = 1) => call<{ all: number; me: number | null; rows: ClanRow[] }>('read_clans', { board, start, key: g.s.scores?.key ?? null })
export const openClans = () => call<OpenClan[]>('open_clans', {})
export const readClan = (name: string) => call<ClanCard | null>('read_clan', { name })
export const reportClan = (g: Game, name: string) => call<Answer>('report_clan', { ...as(g), name })
export const askRace = (g: Game, name: string, skill: SkillId) => call<Reply>('ask_race', { ...as(g), name, skill })
export const answerRace = (g: Game, id: number, yes: boolean) => call<Reply>('answer_race', { ...as(g), id, yes })

// ---------------------------------------------------------------- raids with friends (server/raids.sql)
export interface RoomSeat { seat: number; name: string; npc?: string; info?: Info; /** what they have chosen for this round */ act?: string; here?: boolean }
export interface RaidRoom {
  id: number; code: string; raid: string; stars: number; mine: number; host: boolean; caller: string; open: boolean; clan: boolean
  /** there once it has begun */
  seed: number | null; round: number; left: number | null; seats: RoomSeat[]; rounds: (string | null)[][]
}
export type RoomReply = { ok: true; now: number; room: RaidRoom | null } | { ok: false; why: string }
export interface Fire { id: number; raid: string; stars: number; host: string; n: number; clan: boolean; rules: number }
export interface Mate { name: string; info: Info; clan: boolean }
/** whether the database has been given raids.sql yet */
export async function hasRooms(): Promise<boolean> { try { await call('find_raids', { key: '' }); return true } catch (e) { if ((e as Error).message === '404') return false; throw e } }
export const raiders = (g: Game, names: string[]) => call<{ ok: true; heroes: Mate[] } | { ok: false; why: string }>('raiders', { ...as(g), info: g.s.path.id ? infoOf(g) : null, names })
export const findRaids = (g: Game) => call<Fire[]>('find_raids', as(g))
export const openRaid = (g: Game, raid: string, stars: number, who: 'code' | 'clan' | 'all') => call<RoomReply>('open_raid', { ...as(g), raid, stars, rules: RAID_RULES, info: infoOf(g), who })
export const joinRaid = (g: Game, by: { code: string } | { room: number }) => call<RoomReply>('join_raid', { ...as(g), rules: RAID_RULES, info: infoOf(g), ...by })
export const startRaid = (g: Game, fill: string[]) => call<RoomReply>('start_raid', { ...as(g), fill })
export const raidMove = (g: Game, n: number, act: string, have: number) => call<RoomReply>('raid_move', { ...as(g), n, act, have })
export const seeRaid = (g: Game, have: number) => call<RoomReply>('see_raid', { ...as(g), have })
export const leaveRaid = (g: Game) => call<{ ok: boolean }>('leave_raid', as(g))
