/** How a raid goes, round by round. Nothing in here looks at a clock, a save or a screen: the same party, seed and moves always make the same fight, which is how four phones play one raid together. Whole numbers only, for the same reason. */
import { MOVE, PATH, type PathId, type Role } from '../data/paths'
import { COIN, COMPANION, KINDS, RAID, RAID_MOVES, ROLE_HIT, ROLE_TOUGH, STAR_HP, STAR_HURT, type RaidMove, type Turn } from '../data/raids'
import { Rng } from './rng'

/** one of the four. Strength and toughness are in percent of what the raid was built for. */
export interface Seat { name: string; path: PathId; level: number; art: string; might: number; tough: number; /** somebody from the village */ npc?: string }
export interface Setup { raid: string; stars: number; seed: number; seats: Seat[] }
export type Act = string
export interface Fighter {
  hp: number; max: number; hit: number; role: Role
  /** rounds until a move can be used again */
  wait: Record<string, number>
  shield: number; shieldFor: number
  brace: boolean; hold: boolean
  sick: number; sickFor: number
  asleep: boolean
  /** rounds that somebody else is wearing their face */
  faceless: number
  /** hits left that do more, rounds that everything does more */
  focus: number; hurry: number
  /** rounds inside something */
  inside: number
  done: number; mended: number; taken: number; knocks: number; falls: number
}
/** what it is about to do: worked out a round ahead, so that everybody has time to do something about it */
export interface Next { turn: Turn; who: number[]; need: number; spare?: true }
export interface Fight {
  setup: Setup; rng: Rng; round: number; hp: number; max: number; stage: number; at: number; next: Next; heroes: Fighter[]
  helpers: number
  harm: { n: number; left: number; by: number }[]
  soften: { pct: number; left: number }[]
  warm: { n: number; left: number; by: number }[]
  mask: { role: Role; of: number; left: number } | null
  /** harm done to it in the round before, which a moth can eat */
  last: number
  coins: number
  over: null | 'win' | 'lose'
}
/** something that happened, for the picture and the words */
export type Beat =
  | { t: 'act'; who: number; act: Act }
  | { t: 'hit'; who: number; n: number; crit?: true; how?: 'soft' | 'hard' }
  | { t: 'harm'; n: number }
  | { t: 'mend'; who: number; by: number; n: number }
  | { t: 'raise'; who: number; by: number }
  | { t: 'shoo'; who: number; n: number }
  | { t: 'coins'; n: number }
  | { t: 'stage'; stage: number }
  | { t: 'stopped'; kind: Turn['kind']; spat?: number }
  | { t: 'turn'; name: string; kind: Turn['kind'] }
  | { t: 'hurt'; who: number; n: number; from: 'blow' | 'nibble' | 'sick' | 'inside'; soaked?: number }
  | { t: 'miss'; who: number }
  | { t: 'down'; who: number }
  | { t: 'call'; n: number }
  | { t: 'sick'; who: number }
  | { t: 'sleep'; who: number }
  | { t: 'awake'; who: number }
  | { t: 'swallowed'; who: number }
  | { t: 'spat'; who: number }
  | { t: 'undone'; n: number }
  | { t: 'mask'; who: number; role: Role }
  | { t: 'unseen'; who: number }
  | { t: 'gorge'; n: number }
  | { t: 'over'; win: boolean }

const pc = (n: number, p: number) => Math.floor((n * p) / 100)
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n))
/** nobody is so weak that they cannot help, or so strong that nobody else need come */
export const LEAST = 70
export const MOST = 175
export const parHealth = (level: number) => 60 + level * 12
export const parHit = (level: number) => 20 + level * 3
/** after this it has had enough of you */
export const FURY = 20
const HP = 47
/** everything it does, in percent of what is written down for it */
const HURT = 130

export const raidOf = (f: Fight) => RAID[f.setup.raid]
export const stageOf = (f: Fight) => raidOf(f).stages[f.stage]
export const canStand = (h: Fighter) => h.hp > 0
/** on their feet, awake and not inside anything */
export const able = (h: Fighter) => h.hp > 0 && !h.asleep && !h.inside
const up = (f: Fight) => f.heroes.map((_, i) => i).filter((i) => f.heroes[i].hp > 0)

export function begin(setup: Setup): Fight {
  const r = RAID[setup.raid], stars = clamp(setup.stars, 1, 5), max = pc(parHit(r.level) * HP, 100 + STAR_HP * (stars - 1))
  const f: Fight = {
    setup, rng: new Rng(setup.seed), round: 1, hp: max, max, stage: 0, at: 0, next: null as never, helpers: 0, harm: [], soften: [], warm: [], mask: null, last: 0, coins: 0, over: null,
    heroes: setup.seats.map((s) => {
      const role = PATH[s.path].role, m = pc(parHealth(r.level), clamp(s.tough, LEAST, MOST))
      return { hp: m, max: m, hit: pc(parHit(r.level), clamp(s.might, LEAST, MOST)), role, wait: {}, shield: 0, shieldFor: 0, brace: false, hold: false, sick: 0, sickFor: 0, asleep: false, faceless: 0, focus: 0, hurry: 0, inside: 0, done: 0, mended: 0, taken: 0, knocks: 0, falls: 0 }
    }),
  }
  f.next = foresee(f)
  return f
}

// ---------------------------------------------------------------- what it does next
function foresee(f: Fight): Next {
  const st = stageOf(f), turn = st.turns[f.at % st.turns.length]
  f.at++
  return aim(f, turn)
}
function aim(f: Fight, turn: Turn): Next {
  const out = up(f).filter((i) => !f.heroes[i].inside), who: number[] = []
  const pick = () => {
    // it looks at whoever has the biggest shield first, more often than not
    const w = out.filter((i) => !who.includes(i)).flatMap((i) => (f.heroes[i].role === 'guard' ? [i, i] : [i]))
    if (w.length) who.push(f.rng.pick(w))
  }
  if (turn.kind === 'one' || turn.kind === 'swallow' || turn.kind === 'face') pick()
  if (turn.kind === 'dust' || turn.kind === 'rot') { pick(); pick() }
  const n = up(f).filter((i) => !f.heroes[i].asleep).length
  return { turn, who: who.sort((a, b) => a - b), need: turn.kind === 'wind' ? n + 3 : turn.kind === 'swallow' || turn.kind === 'undo' ? n + 1 : 0 }
}
/** what comes after what it is doing now, for people who have seen it before */
export const after = (f: Fight): Turn => { const t = stageOf(f).turns; return t[f.at % t.length] }

// ---------------------------------------------------------------- what somebody can do
export const movesOf = (f: Fight, i: number): RaidMove[] => PATH[f.setup.seats[i].path].moves.map((m) => RAID_MOVES[m.id])
export function why(f: Fight, i: number, act: Act): string | null {
  const h = f.heroes[i]
  if (f.over) return 'It is over'
  if (h.hp <= 0) return 'Somebody has to help you up'
  if (h.asleep) return 'Fast asleep'
  if (act === 'strike' || act === 'brace') return null
  if (h.inside) return 'There is not much room in here'
  if (act === 'swat') return f.helpers ? null : `There are no ${raidOf(f).helpers[0]}`
  if (act === 'up') return f.heroes.some((x) => x.hp <= 0) ? null : 'Everybody is standing'
  const m = movesOf(f, i).find((x) => x.id === act)
  if (!m) return 'That is not one of yours'
  if (h.faceless) return 'You cannot think who you are'
  if (h.wait[act]) return h.wait[act] === 1 ? 'Ready next round' : `Ready in ${h.wait[act]} rounds`
  return null
}
const can = (f: Fight, i: number, act: Act) => why(f, i, act) === null
export const knockOf = (f: Fight, i: number, act: Act): number => (act === 'strike' ? (f.heroes[i].inside ? 2 : 1) : (RAID_MOVES[act]?.knock ?? 0))
const bestKnock = (f: Fight, i: number): Act => {
  let best: Act = 'strike'
  for (const m of movesOf(f, i)) if (can(f, i, m.id) && knockOf(f, i, m.id) > knockOf(f, i, best)) best = m.id
  return best
}
const low = (f: Fight, pct: number) => f.heroes.filter((h) => h.hp > 0 && !h.inside && h.hp * 100 < h.max * pct).length

/** what a sensible person would do. Used for people from the village, for friends who are not here, and for anybody whose signal has gone. */
export function choose(f: Fight, i: number): Act {
  const h = f.heroes[i], t = f.next.turn, mine = f.next.who.includes(i), me = (id: string) => can(f, i, id), share = (h.hp * 100) / h.max
  if (h.hp <= 0 || h.asleep) return 'brace'
  if (h.inside) return 'strike'
  const down = f.heroes.filter((x) => x.hp <= 0).length, soon = after(f).kind, saving = soon === 'wind' || soon === 'undo' || soon === 'swallow'
  const spare = (id: string) => me(id) && !(saving && (RAID_MOVES[id].knock ?? 0) >= 3 && RAID_MOVES[id].wait > 0)
  // people first
  if (down && me('dawn')) return 'dawn'
  if (down && f.heroes.findIndex((x, k) => x.hp > 0 && !x.asleep && !x.inside && (x.role === 'mender' || x.role === 'helper' || k === i)) === i && !(mine && t.kind === 'one' && share < 60)) return 'up'
  if (h.role === 'mender') {
    if (low(f, 55) >= 2 && me('dawn')) return 'dawn'
    if (low(f, 62) && me('warm')) return 'warm'
    if (low(f, 88) >= 2 && me('oil')) return 'oil'
  }
  if (me('honey') && (low(f, 60) >= 1 || f.heroes.some((x) => x.sickFor > 1))) return 'honey'
  // then whatever is coming
  if (f.next.need) {
    const all = f.heroes.reduce((n, x, k) => n + (x.hp > 0 && !x.asleep ? knockOf(f, k, bestKnock(f, k)) : 0), 0)
    if (all >= f.next.need) return bestKnock(f, i)
    if (t.kind === 'wind') { for (const id of ['nottoday', 'hold', 'notthere', 'slow', 'sand']) if (me(id)) return id; return 'brace' }
  }
  if (t.kind === 'one' || t.kind === 'all') {
    if (me('hold') && t.kind === 'one' && !mine && share > 45) return 'hold'
    if (mine && share < (h.role === 'guard' ? 55 : 85)) return 'brace'
    if (t.kind === 'all') for (const id of ['nottoday', 'slow', 'sand', 'notthere']) if (me(id)) return id
    if (t.kind === 'one' && mine && me('sand')) return 'sand'
    if (t.kind === 'all' && share < 34) return 'brace'
  }
  if ((t.kind === 'face' || t.kind === 'dust') && mine) return 'brace'
  if (t.kind === 'face' && me('hold')) return 'hold'
  if (t.kind === 'dust' && h.role !== 'mender' && me('nottoday')) return 'nottoday'
  if (f.helpers >= 2) { for (const id of ['girls', 'everything']) if (me(id)) return id; if (h.role === 'helper' || h.role === 'guard') return 'swat' }
  if (f.helpers && h.role === 'guard' && t.kind !== 'tired') return 'swat'
  if (t.kind === 'shell') { if (me('loose')) return 'loose'; if (me('oil')) return 'oil'; if (me('girls')) return 'girls'; if (me('breath')) return 'breath'; if (share < 85) return 'brace' }
  if (h.role === 'mender' && t.kind !== 'tired') { if (low(f, 78) && me('warm')) return 'warm' }
  // and then the thing itself
  if (soon === 'tired' && t.kind !== 'tired' && me('breath')) return 'breath'
  for (const id of t.kind === 'tired' ? ['fallingstar', 'everything', 'queen', 'loose', 'two', 'fingers', 'bash', 'girls', 'sand', 'oil'] : ['girls', 'loose', 'two', 'fallingstar', 'everything', 'queen', 'fingers', 'oil', 'bash', 'sand']) if (spare(id)) return id
  return 'strike'
}

// ---------------------------------------------------------------- a round
/** everybody moves, and then it does. Anything that cannot be done, or is missing, is made up sensibly. */
export function play(f: Fight, acts: (Act | null | undefined)[]): Beat[] {
  const B: Beat[] = [], R = f.rng, H = f.heroes, t = f.next.turn, r = raidOf(f)
  if (f.over) return B
  const did = H.map((h, i) => (h.hp <= 0 || h.asleep ? null : acts[i] && can(f, i, acts[i]!) ? acts[i]! : choose(f, i)))
  let knocks = 0, dealt = 0, cured = false, dodge = false
  const mend = (who: number, by: number, p: number) => { const x = H[who]; if (x.hp <= 0 || x.inside) return; const n = Math.min(x.max - x.hp, pc(x.max, p)); if (n > 0) { x.hp += n; H[by].mended += n; B.push({ t: 'mend', who, by, n }) } }
  const harm = (n: number) => { n = Math.max(0, Math.min(f.hp, n)); f.hp -= n; dealt += n; return n }
  const use = (i: number, id: string) => { H[i].wait[id] = RAID_MOVES[id].wait + 1 }

  // things that have to be done before anybody is hurt
  for (const h of H) { h.brace = false; h.hold = false }
  did.forEach((a, i) => {
    if (!a) return
    const m = RAID_MOVES[a]
    if (a === 'brace') { H[i].brace = true; B.push({ t: 'act', who: i, act: a }); if (!H[i].inside) mend(i, i, 9); return }
    if (!m) return
    use(i, a)
    if (m.special === 'hold') H[i].hold = true
    if (m.special === 'dodge') dodge = true
    if (m.special === 'raise') H.forEach((x, k) => { if (x.hp <= 0) { x.hp = pc(x.max, 45); B.push({ t: 'raise', who: k, by: i }) } })
    if (m.shield) for (const x of H) if (x.hp > 0) { x.shield = Math.max(x.shield, pc(x.max, m.shield)); x.shieldFor = 2 }
    if (m.cure) { cured = true; H.forEach((x, k) => { x.sick = 0; x.sickFor = 0; if (x.asleep) { x.asleep = false; B.push({ t: 'awake', who: k }) } }) }
    if (m.soften) f.soften.push({ pct: m.soften[0], left: m.soften[1] })
    if (m.special === 'hurry') for (const x of H) if (x.hp > 0) x.hurry = 2
    if (m.warm) f.warm.push({ n: m.warm[0], left: m.warm[1], by: i })
    if (m.special && !m.hit || m.shield || m.warm || m.mend || m.mendAll) B.push({ t: 'act', who: i, act: a })
    if (m.mend) { const o = H.map((x, k) => ({ k, s: x.hp > 0 && !x.inside ? Math.floor((x.hp * 1000) / x.max) : 9999 })).sort((x, y) => x.s - y.s || x.k - y.k)[0]; H.forEach((_, k) => mend(k, i, k === o.k ? m.mend! : (m.mendAll ?? 0))) }
    else if (m.mendAll) H.forEach((_, k) => mend(k, i, m.mendAll!))
  })
  // getting people up, and shooing things off
  did.forEach((a, i) => {
    if (a === 'up') { const k = H.findIndex((x) => x.hp <= 0); B.push({ t: 'act', who: i, act: a }); if (k >= 0) { H[k].hp = pc(H[k].max, 35); H[k].sick = H[k].sickFor = 0; B.push({ t: 'raise', who: k, by: i }) } }
    if (a === 'swat') { const n = Math.min(f.helpers, H[i].role === 'helper' || H[i].role === 'striker' ? 2 : 1); B.push({ t: 'act', who: i, act: a }); if (n) { f.helpers -= n; B.push({ t: 'shoo', who: i, n }) } }
  })
  // and now the hits
  const thick = t.kind === 'shell' ? 25 : t.kind === 'tired' ? 150 : 100, wall = f.mask?.role === 'guard' ? 50 : f.mask?.role === 'helper' ? 70 : 100
  did.forEach((a, i) => {
    if (!a || f.hp <= 0) return
    const m = RAID_MOVES[a], h = H[i], p = a === 'strike' ? 100 : m?.hit
    if (a === 'strike' || (m && (m.hit || m.harm || m.knock))) { if (!(m && (m.special && !m.hit || m.shield || m.warm || m.mend || m.mendAll))) B.push({ t: 'act', who: i, act: a }) }
    if (p) {
      const crit = R.int(1, 100) <= 10, soft = thick < 100 && m?.special !== 'true'
      let n = pc(pc(h.hit, ROLE_HIT[h.role]), p)
      n = pc(n, R.int(92, 108))
      if (crit) n = pc(n, 150)
      if (h.focus > 0 && a !== 'breath') { n = pc(n, 180); h.focus-- }
      if (h.hurry) n = pc(n, 120)
      if (h.inside) n = pc(n, 220)
      n = pc(pc(n, 100 + pathPower(f.setup.seats[i].level)), wall)
      n = harm(soft && !h.inside ? pc(n, thick) : thick > 100 ? pc(n, thick) : n)
      h.done += n
      B.push({ t: 'hit', who: i, n, ...(crit && { crit: true as const }), ...(soft && !h.inside ? { how: 'soft' as const } : thick > 100 && { how: 'hard' as const }) })
    }
    if (m?.special === 'focus') h.focus = 2
    if (m?.harm) f.harm.push({ n: pc(pc(pc(h.hit, ROLE_HIT[h.role]), m.harm[0]), 100 + pathPower(f.setup.seats[i].level)), left: m.harm[1], by: i })
    if (m?.shoo && f.helpers) { const n = Math.min(m.shoo, f.helpers); f.helpers -= n; B.push({ t: 'shoo', who: i, n }) }
    if (m?.special === 'purse' && f.coins < 2) { f.coins++; B.push({ t: 'coins', n: 1 }) }
    const k = knockOf(f, i, a)
    knocks += k; h.knocks += k
  })
  // whatever is burning, biting or stinging it
  let hurt = 0
  for (const x of f.harm) { const n = harm(pc(x.n, wall)); H[x.by].done += n; hurt += n; x.left-- }
  f.harm = f.harm.filter((x) => x.left > 0)
  if (hurt) B.push({ t: 'harm', n: hurt })
  for (const x of f.warm) { H.forEach((_, k) => mend(k, x.by, x.n)); x.left-- }
  f.warm = f.warm.filter((x) => x.left > 0)
  if (f.hp <= 0) { f.over = 'win'; f.last = dealt; B.push({ t: 'over', win: true }); return B }

  // a third gone, and then another: whatever it was going to do, it has forgotten
  const stage = f.hp * 3 <= f.max ? 2 : f.hp * 3 <= f.max * 2 ? 1 : 0
  let turned = false, stopped = false
  if (stage > f.stage) { f.stage = stage; f.at = 0; turned = true; B.push({ t: 'stage', stage }) }
  const soft = f.soften.reduce((n, x) => Math.max(n, x.pct), 0)
  const rough = pc(pc(pc(100 + STAR_HURT * (clamp(f.setup.stars, 1, 5) - 1), Math.round(stageOf(f).hurt * 100)), 100 - soft), f.mask?.role === 'striker' ? 130 : 100) + Math.max(0, f.round - FURY) * 8
  const holder = H.findIndex((h) => h.hold && h.hp > 0 && !h.inside)
  const blow = (i: number, p: number, from: 'blow' | 'nibble' | 'inside') => {
    const h = H[i]
    if (h.hp <= 0) return
    if (dodge && from !== 'inside' && R.int(1, 2) === 1) { B.push({ t: 'miss', who: i }); return }
    let n = pc(pc(pc(parHealth(r.level), p), HURT), rough)
    n = pc(n, 100 - ROLE_TOUGH[h.role])
    n = pc(n, R.int(90, 110))
    if (h.brace) n = pc(n, 42)
    if (h.hold) n = pc(n, 50)
    else if (holder >= 0 && from === 'blow') n = pc(n, 72)
    const soaked = Math.min(h.shield, n)
    h.shield -= soaked; n -= soaked
    n = Math.min(h.hp, n)
    h.hp -= n; h.taken += n
    B.push({ t: 'hurt', who: i, n, from, ...(soaked && { soaked }) })
    if (h.hp <= 0) fall(i)
  }
  const fall = (i: number) => { const h = H[i]; h.falls++; h.hp = 0; h.sick = h.sickFor = 0; h.asleep = false; h.inside = 0; h.focus = 0; h.hurry = 0; h.shield = 0; B.push({ t: 'down', who: i }) }
  // whoever is inside gets out if everybody knocks hard enough, or when it has had enough of them
  H.forEach((h, i) => { if (h.inside && h.hp > 0) { if (knocks >= Math.max(3, up(f).length) || turned) { h.inside = 0; B.push({ t: 'spat', who: i }) } else { h.inside--; blow(i, 8 + f.stage, 'inside'); if (!h.inside && h.hp > 0) B.push({ t: 'spat', who: i }) } } })
  if (!turned) {
    const who = f.next.who.filter((i) => H[i].hp > 0 && !H[i].inside), aimed = who.map((i) => (holder >= 0 && ['one', 'swallow', 'face'].includes(t.kind) ? holder : i))
    if (f.next.need && knocks >= f.next.need) { stopped = true; B.push({ t: 'stopped', kind: t.kind }) }
    else {
      B.push({ t: 'turn', name: t.name, kind: t.kind })
      if (t.kind === 'one') for (const i of aimed) blow(i, t.n!, 'blow')
      if (t.kind === 'all' || t.kind === 'wind') H.forEach((h, i) => { if (!h.inside) blow(i, t.n!, 'blow') })
      if (t.kind === 'call') { const n = Math.min(6 - f.helpers, f.setup.stars >= 3 ? 4 : 3); f.helpers += n; B.push({ t: 'call', n }) }
      if (t.kind === 'rot') for (const i of who) if (!cured) { H[i].sick = t.n!; H[i].sickFor = 3; B.push({ t: 'sick', who: i }) } else B.push({ t: 'unseen', who: i })
      if (t.kind === 'dust') for (const i of who) if (!cured && !H[i].brace) { H[i].asleep = true; B.push({ t: 'sleep', who: i }) } else B.push({ t: 'unseen', who: i })
      if (t.kind === 'swallow') for (const i of aimed) { H[i].inside = 3; H[i].asleep = false; B.push({ t: 'swallowed', who: i }) }
      if (t.kind === 'face') for (const i of aimed) if (H[i].brace || H[i].hold) B.push({ t: 'unseen', who: i }); else { f.mask = { role: H[i].role, of: i, left: 3 }; H[i].faceless = 3; B.push({ t: 'mask', who: i, role: H[i].role }) }
      if (t.kind === 'undo' && f.last) { const n = Math.min(f.last, f.max - f.hp); f.hp += n; B.push({ t: 'undone', n }) }
    }
  }
  for (let q = f.helpers; q > 0; q--) { const o = up(f).filter((i) => !H[i].inside); if (o.length) blow(R.pick(o), 5, 'nibble') }
  // the end of the round
  H.forEach((h, i) => {
    if (h.sickFor && h.hp > 0) { const n = Math.min(h.hp, pc(pc(h.max, h.sick), HURT)); h.hp -= n; h.taken += n; h.sickFor--; B.push({ t: 'hurt', who: i, n, from: 'sick' }); if (h.hp <= 0) fall(i) }
    if (h.shieldFor && !--h.shieldFor) h.shield = 0
    if (h.faceless) h.faceless--
    if (h.hurry) h.hurry--
    for (const k of Object.keys(h.wait)) if (!--h.wait[k]) delete h.wait[k]
    // it wears off by itself, a round later
    if (h.asleep && did[i] === null && !B.some((b) => b.t === 'sleep' && b.who === i)) { h.asleep = false; B.push({ t: 'awake', who: i }) }
  })
  if (f.mask) { if (f.mask.role === 'mender') { const n = Math.min(f.max - f.hp, pc(f.max, 2)); if (n) { f.hp += n; B.push({ t: 'gorge', n }) } } if (!--f.mask.left) f.mask = null }
  for (const x of f.soften) x.left--
  f.soften = f.soften.filter((x) => x.left > 0)
  f.last = dealt
  f.round++
  if (!H.some((h) => h.hp > 0)) { f.over = 'lose'; B.push({ t: 'over', win: false }); return B }
  // something that big, stopped halfway, has to sit down
  f.next = stopped && t.kind === 'wind' ? { ...aim(f, { kind: 'tired', name: 'Winded', text: 'That took it by surprise. It has to stop for a moment.' }), spare: true } : foresee(f)
  return B
}
/** a path that has been walked for longer is worth up to a fifth more */
export const pathPower = (level: number) => Math.floor((clamp(level, 1, 50) * 2) / 5)

/** the fight as it stands after some rounds: only the moves are ever kept or sent */
export function replay(setup: Setup, rounds: (Act | null)[][]): Fight { const f = begin(setup); for (const r of rounds) play(f, r); return f }
/** somebody from the village keeps up with whoever asked them */
export const companion = (id: string, seats: Seat[]): Seat => {
  const c = COMPANION[id] ?? COMPANION.captain_hale, real = seats.filter((s) => !s.npc), avg = (k: 'might' | 'tough') => (real.length ? Math.floor(real.reduce((n, s) => n + clamp(s[k], LEAST, MOST), 0) / real.length) : 100)
  return { name: c.name, path: c.path, level: Math.max(5, ...real.map((s) => s.level)), art: c.art, might: clamp(pc(avg('might'), 92), 80, 145), tough: clamp(pc(avg('tough'), 96), 85, 145), npc: c.id }
}
/** the best three to ask, for whoever is going */
export function suggest(paths: PathId[], n: number): string[] {
  const has = paths.map((p) => PATH[p].role), out: string[] = []
  const pick = (role: Role) => Object.values(COMPANION).find((c) => PATH[c.path].role === role && !out.includes(c.id))!.id
  for (const role of ['guard', 'mender', 'striker', 'helper'] as Role[]) if (out.length < n && !has.includes(role)) out.push(pick(role))
  while (out.length < n) out.push(pick('striker'))
  return out
}
/** words with somebody in them. Whoever is reading is "you". */
export function words(text: string, who: number[], seats: { name: string }[], me: number): string {
  const you = who.length === 1 && who[0] === me, names = [...who].sort((a, b) => Number(b === me) - Number(a === me)).map((i) => (i === me ? 'you' : seats[i].name))
  const list = names.length ? names.join(' and ') : 'nobody in particular'
  let s = you ? text.replace(/\{who\}’s/g, 'your').replace(/\{who\} looks/g, 'you look') : text.replace(/\{who\}’s/g, `${list}’s`)
  s = s.replace(/\{who\}/g, list)
  return s.replace(/(^|[.!?] )([a-z])/g, (_, a: string, b: string) => a + b.toUpperCase())
}
export const moveName = (id: string) => MOVE[id]?.name ?? id
export { COIN, KINDS }
