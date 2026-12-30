/** The room four friends are in: finding each other, setting off, and hearing what everybody has chosen. The fight itself is worked out on each phone, from the same moves. */
import { PARTY, RAID } from '../data/raids'
import * as M from '../engine/muster'
import * as O from '../engine/online'
import { suggest } from '../engine/raid'
import { play } from '../audio/sound'
import { scoresOn } from './pages/scores'
import { app, bump, go, saveNow, toast } from './store'

const FLAG = 'starmend.rooms'
const read = () => { try { return localStorage.getItem(FLAG) === '1' } catch { return false } }
export const L = { on: read(), room: null as O.RaidRoom | null, due: 0, lost: 0, heroes: [] as O.Mate[], fires: null as O.Fire[] | null, asked: 0 }
let busy = false, timer = 0, probed = false
/** raids with real people are there once the database has them */
export const roomsOn = () => scoresOn() && L.on
/** in a room, or in a fight that is happening in one */
const wanted = () => !!L.room || !!app.g?.s.raid.now?.room
function clock() {
  clearTimeout(timer)
  if (wanted()) timer = window.setTimeout(() => void look().finally(clock), app.g.s.raid.now ? 1300 : 2200)
}
function hear(r: O.RoomReply): boolean {
  if (!r.ok) return false
  const a = app.g.s.raid, now = a.now
  let room = r.room
  // one that is over for this hero, whose goodbye never got there
  if (room && (String(room.id) === a.left || (room.seed && now && !now.room))) { void O.leaveRaid(app.g).catch(() => {}); room = null }
  L.room = room; L.lost = 0; L.due = room?.left != null ? Date.now() + room.left : 0
  if (!now && room?.seed) {
    const x = M.gather(room)
    if (!x) { L.room = null; void O.leaveRaid(app.g).catch(() => {}); toast({ tone: 'bad', text: 'Your copy of the game does not know that one yet', sub: 'Close it and open it twice', key: 'room' }) }
    else { x.rounds.push(...rounds(room)); a.now = x; saveNow(); play('horn'); toast({ tone: 'gold', icon: 'raids/horn', text: 'Off we go', sub: RAID[room.raid].boss, key: 'room' }); go('raids') }
  } else if (now?.room) {
    if (!room || String(room.id) !== now.room) alone('The others have gone. Their heroes stay with you')
    else if (room.rounds.length && room.round - room.rounds.length === now.rounds.length) { now.rounds.push(...rounds(room)); saveNow() }
  }
  bump(); clock()
  return true
}
const rounds = (room: O.RaidRoom) => room.rounds.map((x) => Array.from({ length: PARTY }, (_, i) => (typeof x?.[i] === 'string' ? x[i] : null)))
/** goes on with the fight on this phone alone, with everybody else playing by themselves */
export function alone(why?: string) {
  const now = app.g.s.raid.now
  if (now?.room) { delete now.room; saveNow(); if (why) toast({ tone: 'plain', icon: 'raids/horn', text: why, key: 'room' }) }
  if (L.room) { L.room = null; void O.leaveRaid(app.g).catch(() => {}) }
  bump()
}
/** asks what has happened. Never throws */
export async function look(): Promise<void> {
  const g = app.g
  if (busy || app.otherTab || !g?.s.scores || document.hidden) return
  busy = true
  try { const r = await O.seeRaid(g, g.s.raid.now?.rounds.length ?? 0); if (g === app.g && !hear(r)) alone() } catch { L.lost++; bump() }
  busy = false
}
/** does something to the room, and says why when it cannot be done */
export async function ask(what: Promise<O.RoomReply>, sound = 'tap'): Promise<boolean> {
  const g = app.g
  try {
    const r = await what
    if (g !== app.g) return false
    if (!r.ok) { play('bad'); toast({ tone: 'bad', text: r.why === 'unreadable' ? 'That did not work. Please try again' : r.why, key: r.why }); return false }
    play(sound as 'tap'); return hear(r)
  } catch { L.lost++; toast({ tone: 'bad', text: 'Nobody is answering. Please try again in a while', key: 'lost' }); bump(); return false }
}
/** sends what this hero does this round. It can be changed until everybody has chosen */
export async function send(act: string): Promise<void> {
  const g = app.g, now = g.s.raid.now, room = L.room
  if (!now?.room) return
  if (room) { const me = room.seats[now.me]; if (me) me.act = act; bump() }
  try { hear(await O.raidMove(g, now.rounds.length + 1, act, now.rounds.length)) } catch { L.lost++; if (L.room?.seats[now.me]) delete L.room.seats[now.me].act; bump() }
}
/** the villagers who come along when there are not four */
export const setOff = () => { const room = L.room!; return ask(O.startRaid(app.g, suggest(room.seats.map((x) => x.info!.path), PARTY - room.seats.length)), 'tap') }
export function leave() { L.room = null; void O.leaveRaid(app.g).catch(() => {}); bump() }
/** the fight is over, or this hero has gone home: nobody need wait for them */
export function finished() { if (L.room) leave() }

/** has the database been given the raids yet? Asked once each time the game opens, until it has */
export async function probeRooms(): Promise<void> {
  if (!scoresOn() || (probed && L.on)) return
  const on = await O.hasRooms(); probed = true
  if (on === L.on) return
  L.on = on
  try { if (on) localStorage.setItem(FLAG, '1'); else localStorage.removeItem(FLAG) } catch { /* no room */ }
  bump()
}
/** and if so, who is about */
export async function hello(force = false): Promise<void> {
  const g = app.g
  if (!scoresOn() || app.otherTab || (!force && Date.now() - L.asked < 45_000)) return
  L.asked = Date.now()
  try {
    await probeRooms()
    if (!L.on || !g.s.scores) return
    const [r, fires] = await Promise.all([O.raiders(g, g.s.scores.friends ?? []), O.findRaids(g)])
    if (g !== app.g) return
    if (r.ok) L.heroes = r.heroes.filter((h) => h.info)
    L.fires = fires; L.lost = 0
    // a room from before the game was closed
    if (!L.room) await look()
    clock()
  } catch { L.lost++ }
  bump()
}
/** another hero has been picked up */
export function forgetRoom() { clearTimeout(timer); L.room = null; L.heroes = []; L.fires = null; L.asked = 0; L.lost = 0; if (app.g?.s.raid.now?.room) clock() }
