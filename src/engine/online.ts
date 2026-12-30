/** Talking to the Hi Scores. Nothing is sent until a player joins, and then only what is written in `sheet`. */
import { HISCORES } from '../data/online'
import { SKILL_IDS } from '../data/skills'
import type { Game } from './game'
import type { SkillId } from './types'

export interface Looks { skin: number; frame: string; title: string }
export interface Place { rank: number; name: string; look: Looks; score: number; tie: number; you?: boolean }
export interface Board { all: number; me: { rank: number | null; score: number; tie: number; ahead: { name: string; score: number; tie: number } | null } | null; rows: Place[] }
export interface Hero { name: string; look: Looks; joined: string; posted: string | null; scores: Record<string, [score: number, rank: number, tie: number]> | null }
export type Answer = { ok: true; name?: string; later?: boolean } | { ok: false; why: string }

/** the address and key in use, or nothing when there are none. The tests bring their own. */
export const server = () => { const o = (globalThis as { starmendScores?: typeof HISCORES }).starmendScores ?? HISCORES; return o.url && o.key ? o : null }

async function call<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const o = server()
  if (!o) throw new Error('no server')
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 9000)
  try {
    const r = await fetch(`${o.url}/rest/v1/rpc/${fn}`, {
      method: 'POST', signal: stop.signal, credentials: 'omit', referrerPolicy: 'no-referrer',
      // the older kind of key is also a token, and has to be shown as one
      headers: { apikey: o.key, 'content-type': 'application/json', ...(o.key.startsWith('eyJ') && { authorization: `Bearer ${o.key}` }) },
      body: JSON.stringify(args),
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
      bosses: g.measure('bosskills'), kills: g.measure('kills'), laurels: g.measure('laurels'), medals: g.measure('medalsNow'), dawns: g.measure('dawns'),
    } as Record<string, number>,
    look: { skin: s.look.skin, frame: s.look.frame, title: s.look.title },
  }
}
/** what a board would say about this hero right now, without asking anybody */
export const mine = (g: Game, board: string): [score: number, tie: number] => board === 'overall' ? [g.total(), Math.floor(g.totalXp())] : board in g.s.xp ? [Math.floor(g.life(board as SkillId)), 0] : [sheet(g).more[board] ?? 0, 0]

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
export const readHero = (name: string) => call<Hero | null>('read_hero', { name })
export const report = (g: Game, name: string) => call<Answer>('report_name', { key: g.s.scores?.key ?? '', name })
