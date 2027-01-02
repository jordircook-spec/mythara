/** Joins the acting to the fight the engine is having. One canvas is kept for the whole evening and moved in and out of the page. */
import { useEffect, useRef } from 'preact/hooks'
import { ITEMS } from '../../data/items'
import { SPELL } from '../../data/magic'
import { MONSTER } from '../../data/monsters'
import { heroArt } from '../../data/outfits'
import { MOVE } from '../../data/paths'
import { play } from '../../audio/sound'
import { art as wayOf, mine, odds, raging, specialOf } from '../../engine/combat'
import type { GameEvent } from '../../engine/game'
import type { Foe } from '../../engine/state'
import { fmt } from '../format'
import { app, bump, since } from '../store'
import { edge, GLIM_LOOK, magicLook, magicSize } from './casting'
import type { Rect } from './gl'
import { inbox } from './inbox'
import { type Armed, battleArt, type Blow, Stage } from './stage'
import art from '../art.json'

const AT = art.at as Record<string, number>, BIG = art.big as unknown as Record<string, unknown>, N = art.grid
function tile(k: string): { url: string; rect: Rect } | undefined {
  const at = AT[k]
  if (at !== undefined) { const i = at % (N * N), e = 0.5 / (N * 192); return { url: `art/${art.sheets[Math.floor(at / (N * N))]}`, rect: [(i % N) / N + e, Math.floor(i / N) / N + e, 1 / N - 2 * e, 1 / N - 2 * e] } }
  return BIG[k] ? { url: `art/${k}.webp`, rect: [0, 0, 1, 1] } : undefined
}
let stage: Stage | null = null, canvas: HTMLCanvasElement | null = null, broken = false
/** when a device took the drawing away, which phones do to save themselves: after a few in a row it is left to still pictures */
let taken: number[] = []
function theStage(): Stage | null {
  if (broken) return null
  if (stage && (inbox.live || !stage.p.gl.isContextLost())) return stage
  try { canvas = document.createElement('canvas'); canvas.className = 'acting'; canvas.setAttribute('aria-hidden', 'true'); stage = new Stage(canvas); stage.p.lost = lose } catch { broken = true; stage = null }
  return stage
}
/** figures that could not be fetched, because there is no signal: the fight goes on with still pictures, which are always on the device, until they can be */
const lost = new Set<string>()
function lose(url: string) {
  if (!url.startsWith('art/battle/') || lost.has(url)) return
  lost.add(url); bump()
  const ask = () => { const im = new Image(); im.onload = () => { lost.delete(url); bump() }; im.onerror = () => setTimeout(ask, 15_000); im.src = url }
  setTimeout(ask, 15_000)
}
const there = (k: string) => battleArt(k) && !lost.has(`art/battle/${k}.webp`)
const quiet = () => !app.g.s.settings.motion || matchMedia('(prefers-reduced-motion: reduce)').matches
/** whether this fight can be acted out here: the pictures are there, the device can draw them, and its owner has not asked for stillness */
export const canAct = (foe?: string) => { const g = app.g; return !broken && !quiet() && there(heroArt(g.s.look.skin).split('/')[1]) && (!foe || foe === 'your_reflection' || there(foe)) && !!theStage() }

function dressed(): Armed {
  const g = app.g, s = g.s, id = s.equip.weapon, w = id ? ITEMS[id].equip : undefined, a = mine(g, s.fight?.foe ?? undefined), sp = a.spell?.id
  // the brightest glim in a weapon is the colour it swings in
  const lit = id ? (s.glims.set[id] ?? []).map((x) => (x ? ITEMS[x].glim : undefined)).filter((x) => !!x).sort((x, y) => y!.rank - x!.rank)[0]?.kind : undefined
  return { skin: heroArt(s.look.skin).split('/')[1], kind: w?.kind ?? 'none', art: id ? tile(ITEMS[id].icon) : undefined, edge: lit ? GLIM_LOOK[lit] : edge(w, id ?? ''), magic: sp ? magicLook(sp) : ((w?.element as Armed['magic']) ?? 'void'), grand: magicSize(sp), ammo: s.equip.ammo ? edge(ITEMS[s.equip.ammo].equip, s.equip.ammo) : 'steel' }
}
void SPELL
type Group = { who: 'me'; how: 'plain' | 'special' | 'move'; move?: string; list: Blow[] } | { who: 'foe'; trick: string | null; list: Blow[] } | { who: 'one'; go: () => void }

/** the numbers that fly up, each kept clear of the one before it */
const LANE = [0, -1, 1, -0.5, 0.5]; let lane = 0, lastAt = 0
function number(layer: HTMLElement, at: [number, number], kind: string, text: string) {
  const e = document.createElement('span'), w = layer.clientWidth, t = performance.now()
  if (!kind.startsWith('name')) { lane = t - lastAt < 420 ? lane + 1 : 0; lastAt = t; at = [at[0] + LANE[lane % 5] * Math.min(64, w * 0.15), at[1] + (lane % 2 ? 22 : -4)] }
  e.className = `dmg ${kind}`; e.textContent = text; e.style.left = `${Math.max(24, Math.min(w - 24, at[0]))}px`; e.style.top = `${Math.max(12, at[1])}px`
  e.style.setProperty('--d', `${Math.round(Math.random() * 46 - 23)}px`); e.addEventListener('animationend', () => e.remove(), { once: true })
  while (layer.childElementCount > 11) layer.firstElementChild!.remove()
  layer.append(e)
  // a long name is kept whole, whoever it is said over
  if (kind.startsWith('name')) { const half = e.offsetWidth / 2 + 6; e.style.left = `${Math.max(half, Math.min(w - half, at[0]))}px` }
}
const SOUND: Record<string, string> = { miss: 'miss', block: 'block', heal: 'eat', special: 'special', crit: 'crit', dot: '' }

export function Acting({ bg, box }: { bg: string; box: { current: HTMLElement | null } }) {
  const host = useRef<HTMLDivElement>(null), layer = useRef<HTMLDivElement>(null), scene = useRef(bg)
  scene.current = bg
  useEffect(() => {
    const st = theStage(), el = host.current!, nums = layer.current!, room = box.current!
    if (!st || !canvas) return
    el.prepend(canvas)
    inbox.live = true; inbox.list = []
    let raf = 0, last = performance.now(), foe: Foe | null = null, had = new Map<string, number>(), speed = { me: 2400, foe: 2400 }, checked = 0, slow = 0, dpr = Math.min(2, devicePixelRatio || 1), kills = app.g.s.fight?.kills ?? 0, fallAt = 0, w = 0, h = 0, spent = 0, closed = false
    const floor = Math.min(1, dpr)
    const loot = () => new Map((app.g.s.fight?.loot ?? []).map((l) => [l.id, l.n]))
    const size = () => {
      const a = el.getBoundingClientRect(), r = room.getBoundingClientRect(); if (!a.width || !r.height) return
      const H = Math.round(r.bottom - a.top + 64), again = a.width !== w || H !== h || st.p.dpr !== dpr
      w = a.width; h = H; canvas!.style.height = `${h}px`
      st.layout(w, h, r.top - a.top + Math.min(34, r.height * 0.1), r.bottom - a.top - Math.max(22, r.height * 0.09), dpr)
      if (again && st.hero) st.draw()
    }
    const blow = (e: Extract<GameEvent, { type: 'hit' }>): Blow => ({ on: e.on, n: e.n, kind: e.kind, show: (at) => {
      number(nums, at, `${e.kind} on${e.on}`, e.kind === 'miss' ? 'Miss' : e.kind === 'block' ? 'Blocked' : e.kind === 'heal' ? `+${fmt(e.n)}` : fmt(e.n))
      const s = SOUND[e.kind] ?? (e.on === 'foe' ? 'hit' : 'hurt'); if (s) play(s as Parameters<typeof play>[0], 55)
    } })
    /** turns what the engine did into what was done to whom */
    const sort = (list: GameEvent[]): Group[] => {
      const out: Group[] = []; let cur: Group | null = null
      const one = (go: () => void) => { out.push({ who: 'one', go }) }
      for (const e of list) {
        if (e.type === 'move') { cur = { who: 'me', how: 'move', move: e.id, list: [] }; out.push(cur); one(() => { play('special', 70); number(nums, [w * 0.72, st.ground - st.unit * 1.25], 'name', MOVE[e.id].name) }) }
        else if (e.type === 'trick') { cur = { who: 'foe', trick: e.id, list: [] }; out.push(cur); const m = st.m, a = m?.abilities?.find((x) => x.id === e.id); if (a) one(() => number(nums, [w * 0.28, st.ground - st.unit * 1.2], 'name onfoe', a.name)) }
        else if (e.type === 'purse') one(() => { play('coins', 70); number(nums, [w * 0.66, st.ground - st.unit], 'purse', `+${fmt(e.n)} gold`) })
        else if (e.type === 'again') one(() => { play('special'); st.again(); number(nums, [w * 0.28, st.ground - st.unit * 1.2], 'name onfoe', 'Again!') })
        else if (e.type === 'art') {
          const mine_ = [w * 0.72, st.ground - st.unit * 1.25] as [number, number]
          one(e.id === 'fury' ? () => { play('special'); st.fury(); number(nums, mine_, 'name', 'Berserk!') } : e.id === 'calm' ? () => st.cool() : e.id === 'unseen' ? () => st.unseen() : e.id === 'finish' ? () => st.tidy() : () => { play('special'); st.spared(); number(nums, mine_, 'name', 'Too cross to die') })
        }
        else if (e.type === 'hit') {
          const b = blow(e)
          if (e.kind === 'dot') one(() => st.tick(b)); else if (e.kind === 'ally') one(() => st.ally(b)); else if (e.kind === 'heal') one(() => st.heal(b))
          else if (e.on === 'foe') { if (!cur || cur.who !== 'me') { cur = { who: 'me', how: 'plain', list: [] }; out.push(cur) } if (e.kind === 'special' && cur.how === 'plain') { cur.how = 'special'; const sp = specialOf(app.g.weapon()); one(() => number(nums, [w * 0.7, st.ground - st.unit * 1.3], 'name', sp.name)) } cur.list.push(b) }
          else { if (!cur || cur.who !== 'foe') { cur = { who: 'foe', trick: null, list: [] }; out.push(cur) } cur.list.push(b) }
        }
      }
      return out
    }
    const frame = (now: number) => {
      if (closed) return
      raf = requestAnimationFrame(frame)
      const f = app.g.s.fight, real = Math.min(60, now - last), began = performance.now(); last = now
      if (!f || document.hidden) { inbox.list = []; return }
      if (st.p.gl.isContextLost()) return
      if (now - checked > 180) {
        checked = now; size(); st.place_(scene.current); st.dress(dressed()); const pal = app.g.spirit(); st.companion(pal ? pal.icon : null)
        if (f.foe) { speed = { me: mine(app.g, f.foe).speed, foe: odds(app.g, f.foe).b.speed } }
        const max = app.g.maxHp(); st.mood('me', { status: f.status, shield: f.barrier ? f.barrier / max * 3 : 0, rage: raging(app.g), low: app.g.s.hp / max < 0.25, dark: !!f.foe && !f.foe.seen && wayOf(app.g) === 'assassination' })
        st.mood('foe', f.foe ? { status: f.foe.status, shield: (f.foe.shield / f.foe.max) * 4, rage: f.foe.enrage.length > 0, low: false } : { status: {}, shield: 0, rage: false, low: false })
        // a phone that is struggling draws less, before it starts to stutter
        if (spent > 0) { if (slow > 24 && dpr > floor) { dpr = Math.max(floor, dpr - 0.25); slow = 0 } else if (slow > 24 && st.fx.much > 0.35) { st.fx.much -= 0.2; slow = 0 } else slow = Math.max(0, slow - 1) }
        st.p.forget(st.keep())
      }
      if (!w) return
      // what has happened since the last frame
      const list = inbox.list; inbox.list = []
      let landed = 0
      if (list.length > 26) { /* back from somewhere else: no use acting out the last ten minutes */ } else for (const x of sort(list)) {
        if (x.who === 'one') x.go()
        else if (x.who === 'me') { if (x.list.length) landed = Math.max(landed, st.strike(x.list, x.how, x.move)); else if (x.move) st.flair(x.move) }
        else if (x.list.length) st.answer(x.list, x.trick); else if (x.trick) st.self(x.trick)
      }
      if (f.foe !== foe) {
        if (foe && st.foe) {
          if (f.kills > kills && list.length <= 26) {
            const was = had, x = st.foe.x, m = MONSTER[foe.id], got: [string, number][] = []; for (const [k, n] of loot()) if (n > (was.get(k) ?? 0)) got.push([k, n]); const mine_ = st.foe
            fallAt = st.t + landed + 30
            st.after(landed + 16, () => { if (st.foe !== mine_) return; play('hit', 20); st.fall(() => { let i = 0; if (m.gold[1]) for (let k = 0; k < (m.boss ? 7 : 2); k++) { const t = tile('items/gold'); if (t) st.drop(x, t.url, t.rect, i++, false) } for (const [id] of got.slice(0, 6)) { const d = ITEMS[id], t = tile(d.icon); if (t) st.drop(x, t.url, t.rect, i++, d.rarity !== 'common' && d.rarity !== 'uncommon') } }) })
          } else if (f.foe) st.foe = null
          else { const gone = st.foe; st.tween(260, (p) => { gone.skin.alpha = 1 - p }, undefined, () => { if (st.foe === gone) st.foe = null }) }
        }
        foe = f.foe; kills = f.kills; had = loot()
        if (foe) { const m = MONSTER[foe.id], self = foe.id === 'your_reflection' ? dressed() : null, come = () => { if (foe && MONSTER[foe.id] === m) st.enter(m, !!m.boss && (foe.age ?? 0) < 3000, self) }; if (st.foe && fallAt > st.t) st.after(fallAt - st.t + 30, come); else come() }
      }
      if (f.foe && st.foe) {
        const s = since(); st.ahead('me', f.next - s, speed.me, null)
        if (f.foe.wind) st.ahead('foe', f.foe.wind.left - s, speed.foe, { id: f.foe.wind.ability, total: f.foe.wind.total }); else st.ahead('foe', f.foe.next - s, speed.foe, null)
      }
      st.step(real); st.draw()
      spent = performance.now() - began; if (real > 26 || spent > 14) slow++
    }
    const watch = new ResizeObserver(size); watch.observe(room); watch.observe(el); size(); st.dress(dressed())
    raf = requestAnimationFrame(frame)
    const back = () => { if (closed) return; if (document.hidden) { setTimeout(back, 500); return } app.stageAge++; bump() }
    const lost = (e: Event) => { e.preventDefault(); cancelAnimationFrame(raf); taken = [...taken.filter((t) => Date.now() - t < 60_000), Date.now()]; if (taken.length > 3) broken = true; setTimeout(back, 250) }
    canvas.addEventListener('webglcontextlost', lost)
    const cv = canvas
    return () => { closed = true; cancelAnimationFrame(raf); watch.disconnect(); inbox.live = false; inbox.list = []; cv.removeEventListener('webglcontextlost', lost); cv.remove(); st.clear() }
  }, [app.stageAge])
  return <div class="play" ref={host}><div class="nums" ref={layer} /></div>
}
