/** The eight games. A press counts when the finger lands, not when it lifts; a click with no finger behind it (a screen reader) counts too.
 *  Everything moves by the clock, not by CSS, so they play the same with motion turned down; a hidden tab stops the clock. */
import type { ComponentChildren } from 'preact'
import { useEffect, useRef, useState } from 'preact/hooks'
import { chime, play } from '../../audio/sound'
import type { GameId } from '../../data/fair'
import { fresh, lines, moves, near, settle, SIZE, swap, SWAPS, worth, type Grid } from '../../engine/panes'
import { Art, Btn } from '../kit'

export interface Play { over: (score: number) => void }
const any = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)]
/** runs every frame with the seconds since the last one */
function useFrame(f: (dt: number) => void) {
  const fn = useRef(f), [, set] = useState(0)
  fn.current = f
  useEffect(() => {
    let id = 0, was = performance.now()
    const step = (t: number) => { const dt = Math.min(0.05, (t - was) / 1000); was = t; if (dt > 0) fn.current(dt); set((x) => (x + 1) % 1e6); id = requestAnimationFrame(step) }
    id = requestAnimationFrame(step)
    return () => cancelAnimationFrame(id)
  }, [])
}
const Bits = ({ left, children }: { left?: number; children: ComponentChildren }) => <div class="gbar">{children}{left !== undefined && <span class={`gtime ${left < 6 ? 'low' : ''}`}><i style={{ transform: `scaleX(${Math.max(0, left / 30)})` }} /><b>{Math.ceil(Math.max(0, left))}</b></span>}</div>
interface Pop { id: number; x: number; y: number; t: number; text: string; bad?: boolean }
let uid = 1
const Pops = ({ l }: { l: Pop[] }) => <>{l.map((p) => <b key={p.id} class={`gpop ${p.bad ? 'bad' : ''}`} style={{ left: `${p.x}%`, top: `${p.y - (0.8 - p.t) * 14}%`, opacity: Math.min(1, p.t * 2.5) }}>{p.text}</b>)}</>
const age = (l: Pop[], dt: number) => { for (const p of l) p.t -= dt; return l.filter((p) => p.t > 0) }

// ---------------------------------------------------------------- ring the bell
function Bell({ over }: Play) {
  const s = useRef({ t: Math.random(), hits: [] as number[], puck: -1, show: 0 }).current
  useFrame((dt) => {
    if (s.show > 0) { s.show -= dt; if (s.show <= 0) { if (s.hits.length >= 5) { over(s.hits.reduce((a, b) => a + b, 0)); return } s.puck = -1 } }
    else s.t += dt / (0.85 - s.hits.length * 0.09)
  })
  const half = s.t % 2, mark = half < 1 ? half : 2 - half, last = s.hits.at(-1) ?? 0
  const up = s.show > 0 ? Math.sin(Math.min(1, (1.3 - s.show) / 0.42) * Math.PI * 0.5) * last : 0
  const strike = () => { if (s.show > 0 || s.hits.length >= 5) return; const n = Math.round(mark * 100); s.hits.push(n); s.show = 1.3; play('hit'); if (n >= 92) setTimeout(() => { play('level') }, 380) }
  return (
    <>
      <Bits><b>{s.hits.reduce((a, b) => a + b, 0)}</b><span class="gdots">{Array.from({ length: 5 }, (_, i) => <i key={i} class={i < s.hits.length ? 'on' : ''}>{s.hits[i] ?? ''}</i>)}</span></Bits>
      <button type="button" class="field-g bellgame" onPointerDown={(e) => { e.preventDefault(); strike() }} onClick={(e) => { if (!e.detail) strike() }} onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) strike() } }} aria-label="Strike">
        <div class="tower"><span class={`gong ${s.show > 0 && last >= 92 && s.show < 0.95 ? 'rung' : ''}`} />{[20, 40, 60, 80].map((x) => <u key={x} style={{ bottom: `${x}%` }}>{x}</u>)}<em style={{ bottom: `${up}%` }} /></div>
        <div class="gauge"><i style={{ bottom: `${mark * 100}%` }} /></div>
        <Art k="fair/s_mallet" s={120} cls={`mallet ${s.show > 0.95 ? 'down' : ''}`} />
        <strong>{s.show > 0 ? last >= 92 ? 'It rang!' : last >= 75 ? 'So close' : last >= 45 ? 'Not bad' : 'Oh dear' : 'Tap to swing'}</strong>
      </button>
    </>
  )
}

// ---------------------------------------------------------------- hook a duck
interface Duck { id: number; lane: number; x: number; v: number; k: number; got: number }
function Ducks({ over }: Play) {
  const s = useRef({ left: 30, next: 0, n: 0, ducks: [] as Duck[], pops: [] as Pop[], t: 0 }).current
  useFrame((dt) => {
    if (s.left <= 0) return
    s.left -= dt; s.next -= dt; s.t += dt
    if (s.next <= 0) {
      const p = 1 - s.left / 30, r = Math.random(), dir = Math.random() < 0.5 ? 1 : -1
      s.next = 0.62 - p * 0.22
      s.ducks.push({ id: uid++, lane: Math.floor(Math.random() * 4), x: dir > 0 ? -12 : 112, v: dir * (17 + p * 15 + Math.random() * 9), k: r < 0.1 ? 4 : r < 0.22 ? 9 : Math.floor(Math.random() * 4), got: 0 })
    }
    for (const d of s.ducks) if (d.got) d.got += dt; else d.x += d.v * dt
    s.ducks = s.ducks.filter((d) => d.x > -14 && d.x < 114 && d.got < 0.35)
    s.pops = age(s.pops, dt)
    if (s.left <= 0) over(Math.max(0, s.n))
  })
  const hook = (d: Duck) => { if (d.got || s.left <= 0) return; d.got = 0.01; const n = d.k === 4 ? 4 : d.k === 9 ? -4 : 1; s.n = Math.max(0, s.n + n); play(n < 0 ? 'bad' : n > 1 ? 'coins' : 'splash'); s.pops.push({ id: uid++, x: d.x, y: 18 + d.lane * 21, t: 0.8, text: n > 0 ? `+${n}` : 'Honk!', bad: n < 0 }) }
  return (
    <>
      <Bits left={s.left}><b>{s.n}</b></Bits>
      <div class="field-g pond">{[0, 1, 2, 3].map((l) => <div class="lane" key={l} style={{ top: `${14 + l * 21}%`, backgroundPositionX: `${(l % 2 ? 1 : -1) * s.t * 16}px` }} />)}
        {s.ducks.map((d) => <button type="button" key={d.id} class={`duck ${d.k === 4 ? 'golden' : ''}`} style={{ left: `${d.x}%`, top: `${18 + d.lane * 21 + Math.sin(s.t * 3 + d.id) * 1.2 - d.got * 70}%`, transform: `translate(-50%,-50%) scaleX(${d.v > 0 ? -1 : 1}) rotate(${Math.sin(s.t * 2.4 + d.id) * 5}deg)`, opacity: 1 - d.got * 2.5 }} aria-label={d.k === 9 ? 'The goose' : d.k === 4 ? 'A gold duck' : 'A duck'} onPointerDown={() => hook(d)} onClick={() => hook(d)}><Art k={d.k === 9 ? 'pets/pet_goose' : `fair/s_duck${d.k}`} s={d.k === 9 ? 92 : 76} /></button>)}
        <Pops l={s.pops} />
      </div>
    </>
  )
}

// ---------------------------------------------------------------- three cups
function Cups({ over }: Play) {
  const s = useRef({ round: 1, ball: Math.floor(Math.random() * 3), at: [0, 1, 2], phase: 'show' as 'show' | 'mix' | 'pick' | 'tell', t: 1.5, swaps: 0, a: 0, b: 1, p: 1, picked: -1 }).current
  const pace = () => Math.max(0.17, 0.52 - s.round * 0.032)
  const deal = () => { const [a, b] = any([[0, 1], [1, 2], [0, 2]]); s.a = a; s.b = b; s.p = 0; play('rustle', 60) }
  useFrame((dt) => {
    if (s.phase === 'show') { s.t -= dt; if (s.t <= 0) { s.phase = 'mix'; s.swaps = 3 + s.round; deal() } }
    else if (s.phase === 'mix') {
      s.p += dt / pace()
      if (s.p >= 1) { const x = s.at.indexOf(s.a), y = s.at.indexOf(s.b); s.at[x] = s.b; s.at[y] = s.a; s.p = 1; if (--s.swaps > 0) deal(); else s.phase = 'pick' }
    } else if (s.phase === 'tell') {
      s.t -= dt
      if (s.t <= 0) { if (s.picked === s.ball) { s.round++; s.picked = -1; s.phase = 'show'; s.t = 0.7 } else over(s.round - 1) }
    }
  })
  const pick = (i: number) => { if (s.phase !== 'pick') return; s.picked = i; s.phase = 'tell'; s.t = 1.25; play(i === s.ball ? 'mastery' : 'bad') }
  const where = (i: number) => {
    const slot = s.at[i]
    if (s.phase !== 'mix' || (slot !== s.a && slot !== s.b)) return { x: 18 + slot * 32, y: 0, z: 1 }
    const to = slot === s.a ? s.b : s.a, e = s.p < 0.5 ? 2 * s.p * s.p : 1 - (2 - 2 * s.p) ** 2 / 2
    return { x: 18 + (slot + (to - slot) * e) * 32, y: Math.sin(e * Math.PI) * (slot === s.a ? 11 : -9), z: slot === s.a ? 2 : 0 }
  }
  const lift = (i: number) => (s.phase === 'show' && i === s.ball ? Math.sin(Math.min(1, Math.max(0, s.t) / 0.9) * Math.PI * 0.5) : s.phase === 'tell' && (i === s.picked || i === s.ball) ? Math.sin(Math.min(1, (1.25 - s.t) / 0.25) * Math.PI * 0.5) : 0)
  const b = where(s.ball)
  return (
    <>
      <Bits><b>Round {s.round}</b><span>{s.phase === 'show' ? 'Watch the ball' : s.phase === 'mix' ? 'Follow it' : s.phase === 'pick' ? 'Which cup?' : s.picked === s.ball ? 'There it is' : 'It was here'}</span></Bits>
      <div class="field-g cupgame">
        {s.phase !== 'mix' && <div class="ball" style={{ left: `${b.x}%`, opacity: lift(s.ball) > 0.05 ? 1 : 0 }}><Art k="fair/s_ball" s="100%" /></div>}
        {[0, 1, 2].map((i) => { const w = where(i); return <button type="button" key={i} class="cup" disabled={s.phase !== 'pick'} style={{ left: `${w.x}%`, top: `${52 + w.y - lift(i) * 24}%`, zIndex: 2 + w.z }} aria-label={`Cup ${s.at[i] + 1}`} onClick={() => pick(i)}><Art k="fair/s_cup" s="100%" /></button> })}
      </div>
    </>
  )
}

// ---------------------------------------------------------------- madame odd's cards
const FACES = ['heart', 'star', 'moon', 'leaf', 'gem', 'sun', 'cat', 'rose']
function Cards({ over }: Play) {
  const [deck] = useState(() => { const l = [...FACES, ...FACES]; for (let i = l.length; i > 1;) { const j = Math.floor(Math.random() * i--); [l[i], l[j]] = [l[j], l[i]] } return l })
  const [up, setUp] = useState<number[]>([]), [got, setGot] = useState<string[]>([]), [turns, setTurns] = useState(0)
  const wait = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(wait.current), [])
  const flip = (i: number) => {
    if (up.includes(i) || got.includes(deck[i])) return
    if (up.length === 2) { clearTimeout(wait.current); setUp([i]); play('rustle'); return }
    play('rustle')
    const n = [...up, i]
    setUp(n)
    if (n.length < 2) return
    const t = turns + 1
    setTurns(t)
    if (deck[n[0]] === deck[n[1]]) { const g = [...got, deck[i]]; setGot(g); setUp([]); play('mastery'); if (g.length === FACES.length) wait.current = setTimeout(() => over(Math.max(0, Math.round(100 - (t - 8) * 3.5))), 900) }
    else wait.current = setTimeout(() => setUp([]), 950)
  }
  return (
    <>
      <Bits><b>{turns} {turns === 1 ? 'turn' : 'turns'}</b><span>{got.length} of 8 pairs</span></Bits>
      <div class="field-g cardgame">{deck.map((c, i) => { const on = up.includes(i) || got.includes(c); return <button type="button" key={i} class={`card ${on ? 'up' : ''} ${got.includes(c) ? 'got' : ''}`} aria-label={on ? c : `Card ${i + 1}`} onClick={() => flip(i)}><span class="face">{on && <Art k={`fair/c_${c}`} s="100%" />}</span><span class="back" /></button> })}</div>
    </>
  )
}

// ---------------------------------------------------------------- follow the tune
const BELLS = ['#d8402c', '#e8b020', '#3a9a48', '#2c6ad0']
function Tune({ over }: Play) {
  const s = useRef({ song: [Math.floor(Math.random() * 4)], i: -1, t: 0.7, mine: 0, play: true, lit: -1, glow: 0, end: 0 }).current
  const gap = () => Math.max(0.24, 0.56 - s.song.length * 0.022)
  useFrame((dt) => {
    if (s.glow > 0) { s.glow -= dt; if (s.glow <= 0) s.lit = -1 }
    if (s.end > 0) { s.end -= dt; if (s.end <= 0) over(s.song.length - 1); return }
    if (!s.play) return
    s.t -= dt
    if (s.t > 0) return
    if (++s.i >= s.song.length) { s.play = false; s.mine = 0; return }
    s.lit = s.song[s.i]; s.glow = gap() * 0.7; s.t = gap(); chime(s.lit)
  })
  const hit = (k: number) => {
    if (s.play || s.end > 0) return
    s.lit = k; s.glow = 0.22
    if (k !== s.song[s.mine]) { play('bad'); s.end = 1; return }
    chime(k)
    if (++s.mine >= s.song.length) { s.song.push(Math.floor(Math.random() * 4)); s.play = true; s.i = -1; s.t = 0.9 }
  }
  return (
    <>
      <Bits><b>{s.song.length - 1} {s.song.length === 2 ? 'note' : 'notes'}</b><span>{s.end > 0 ? 'Not that one' : s.play ? 'Listen' : 'Your turn'}</span></Bits>
      <div class="field-g tunegame"><div class="beam" />{BELLS.map((c, k) => <button type="button" key={k} class={s.lit === k ? 'lit' : ''} style={{ '--b': c, transform: `rotate(${s.lit === k ? Math.sin(s.glow * 40) * 7 : 0}deg)` }} aria-label={['Red bell', 'Yellow bell', 'Green bell', 'Blue bell'][k]} onPointerDown={(e) => { e.preventDefault(); hit(k) }} onClick={(e) => { if (!e.detail) hit(k) }} onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); hit(k) } }}><i /><b /></button>)}</div>
    </>
  )
}

// ---------------------------------------------------------------- bop the goblin
interface Mole { hole: number; k: 0 | 1 | 2; t: number; stay: number; hits: number; bop: number }
function Goblins({ over }: Play) {
  const s = useRef({ left: 30, next: 0.4, n: 0, m: [] as Mole[], pops: [] as Pop[] }).current
  useFrame((dt) => {
    if (s.left <= 0) return
    s.left -= dt; s.next -= dt
    const p = 1 - s.left / 30
    if (s.next <= 0) {
      s.next = 0.72 - p * 0.3
      const free = [...Array(9).keys()].filter((h) => !s.m.some((x) => x.hole === h)), r = Math.random()
      if (free.length) s.m.push({ hole: any(free), k: r < 0.14 ? 2 : r < 0.32 ? 1 : 0, t: 0, stay: 1.35 - p * 0.45, hits: 0, bop: 0 })
    }
    for (const x of s.m) if (x.bop) x.bop += dt; else x.t += dt
    s.m = s.m.filter((x) => x.t < x.stay && x.bop < 0.3)
    s.pops = age(s.pops, dt)
    if (s.left <= 0) over(Math.max(0, s.n))
  })
  const bop = (x?: Mole) => {
    if (!x || x.bop || s.left <= 0) return
    const px = 17 + (x.hole % 3) * 33, py = 16 + Math.floor(x.hole / 3) * 31
    if (x.k === 1 && !x.hits) { x.hits = 1; x.t = Math.min(x.t, x.stay * 0.4); play('block'); return }
    x.bop = 0.01
    const n = x.k === 2 ? -4 : x.k === 1 ? 3 : 1
    s.n = Math.max(0, s.n + n)
    play(n < 0 ? 'bad' : 'hit')
    s.pops.push({ id: uid++, x: px, y: py, t: 0.8, text: n > 0 ? `+${n}` : 'Not me!', bad: n < 0 })
  }
  const rise = (x: Mole) => (x.bop ? 1 - x.bop * 3.4 : Math.min(1, x.t / 0.16, (x.stay - x.t) / 0.16))
  return (
    <>
      <Bits left={s.left}><b>{s.n}</b></Bits>
      <div class="field-g moles">{Array.from({ length: 9 }, (_, h) => { const x = s.m.find((q) => q.hole === h); return <button type="button" class="hole" key={h} aria-label={x ? ['A goblin', 'The goblin in the crown', 'Thistle'][x.k] : 'An empty hole'} onPointerDown={() => bop(x)} onClick={(e) => { if (!e.detail) bop(x) }} onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) bop(x) }}><span>{x && <i style={{ transform: `translate(-50%,${(1 - Math.max(0, rise(x))) * 100}%) scaleY(${x.bop ? 0.6 : 1})` }}><Art k={['fair/s_goblin', 'fair/s_goblin2', 'fair/s_thistle'][x.k]} s="100%" /></i>}</span></button> })}<Pops l={s.pops} /></div>
    </>
  )
}

// ---------------------------------------------------------------- hens on the roof
interface Egg { id: number; x: number; y: number; v: number; k: 0 | 1 | 2 }
function Eggs({ over }: Play) {
  const s = useRef({ x: 50, n: 0, miss: 0, next: 0.6, t: 0, eggs: [] as Egg[], pops: [] as Pop[], end: 0, keys: { l: false, r: false } }).current
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => { box.current?.focus({ preventScroll: true }) }, [])
  useFrame((dt) => {
    if (s.end) { s.end -= dt; if (s.end <= 0.01 && s.end > -1) { s.end = -2; over(s.n) } return }
    s.t += dt; s.next -= dt
    s.x = Math.max(8, Math.min(92, s.x + ((s.keys.r ? 1 : 0) - (s.keys.l ? 1 : 0)) * dt * 110))
    if (s.next <= 0) { s.next = Math.max(0.36, 1.05 - s.t * 0.0135); const r = Math.random(); s.eggs.push({ id: uid++, x: 12.5 + Math.floor(Math.random() * 4) * 25, y: 19, v: 34 + Math.min(42, s.t * 0.75), k: r < 0.07 ? 1 : r < 0.2 ? 2 : 0 }) }
    for (const e of s.eggs) {
      const was = e.y
      e.y += e.v * dt
      if (was < 84 && e.y >= 84 && Math.abs(e.x - s.x) < 13) {
        if (e.k === 2) { s.miss++; play('bad'); s.pops.push({ id: uid++, x: e.x, y: 76, t: 0.8, text: 'Eurgh', bad: true }) }
        else { const n = e.k ? 4 : 1; s.n += n; play(e.k ? 'coins' : 'tap'); s.pops.push({ id: uid++, x: e.x, y: 76, t: 0.8, text: `+${n}` }) }
        e.y = 999
      } else if (was < 95 && e.y >= 95) { if (e.k !== 2) { s.miss++; play('hurt'); s.pops.push({ id: uid++, x: e.x, y: 88, t: 0.8, text: 'Splat', bad: true }) } e.y = 999 }
    }
    s.eggs = s.eggs.filter((e) => e.y < 900)
    s.pops = age(s.pops, dt)
    if (s.miss >= 3) s.end = 0.9
  })
  const move = (e: PointerEvent) => { const r = box.current!.getBoundingClientRect(); s.x = Math.max(8, Math.min(92, ((e.clientX - r.left) / r.width) * 100)) }
  const key = (e: KeyboardEvent, on: boolean) => { if (e.key === 'ArrowLeft' || e.key === 'a') s.keys.l = on; else if (e.key === 'ArrowRight' || e.key === 'd') s.keys.r = on; else return; e.preventDefault() }
  return (
    <>
      <Bits><b>{s.n} {s.n === 1 ? 'egg' : 'eggs'}</b><span class="gdots">{[0, 1, 2].map((i) => <i key={i} class={i < s.miss ? 'bad' : ''}>{i < s.miss ? '×' : ''}</i>)}</span></Bits>
      <div class="field-g barn" ref={box} tabIndex={0} aria-label="Slide the basket with your finger, the mouse or the arrow keys" onPointerDown={move} onPointerMove={move} onKeyDown={(e) => key(e, true)} onKeyUp={(e) => key(e, false)}>
        <div class="roof" />{[0, 1, 2, 3].map((i) => <div class="hen" key={i} style={{ left: `${12.5 + i * 25}%`, transform: `translateX(-50%) translateY(${Math.abs(Math.sin(s.t * 2.2 + i * 1.7)) * -4}px) scaleX(${i % 2 ? -1 : 1})` }}><Art k="pets/herd_hens" s="100%" /></div>)}
        {s.eggs.map((e) => <div class={`egg ${e.k === 1 ? 'golden' : ''}`} key={e.id} style={{ left: `${e.x}%`, top: `${e.y}%`, transform: `translate(-50%,-50%) rotate(${e.y * 3 + e.id * 40}deg)` }}><Art k={['fair/s_egg', 'fair/s_eggold', 'fair/s_eggbad'][e.k]} s={36} /></div>)}
        <div class="basket" style={{ left: `${s.x}%` }}><Art k="fair/s_basket" s="100%" /></div><Pops l={s.pops} />
      </div>
    </>
  )
}

// ---------------------------------------------------------------- stained glass
const PANE = ['#e0483a', '#f0b428', '#3fa85a', '#3a7be0', '#a458d8', '#38bcc4']
const SHAPE = ['M50 6 94 50 50 94 6 50z', 'M50 5a45 45 0 1 0 .01 0z', 'M12 12h76v76H12z', 'M50 6 92 28v44L50 94 8 72V28z', 'M50 4 62 36 96 38 69 59 79 93 50 73 21 93 31 59 4 38 38 36z', 'M50 8 95 88H5z']
function Glass({ over }: Play) {
  const s = useRef({ g: fresh() as Grid, sel: -1, left: SWAPS, n: 0, phase: 'idle' as 'idle' | 'swap' | 'back' | 'gone' | 'drop' | 'end', p: 0, a: 0, b: 0, gone: new Set<number>(), drop: [] as number[], fall: 0, pops: [] as Pop[], note: '' }).current
  const down = useRef<{ i: number; x: number; y: number } | null>(null)
  const check = () => {
    const l = lines(s.g)
    if (l.cells.size) { const w = Math.round(worth(l.runs, s.fall)), c = [...l.cells][0]; s.n += w; s.gone = l.cells; s.phase = 'gone'; s.p = 0; s.pops.push({ id: uid++, x: ((c % SIZE) + 0.5) * (100 / SIZE), y: (Math.floor(c / SIZE) + 0.5) * (100 / SIZE), t: 0.8, text: `+${w}` }); play(s.fall ? 'star' : 'mastery'); return }
    s.gone = new Set(); s.fall = 0
    if (s.left <= 0) { s.phase = 'end'; s.p = 0; return }
    if (!moves(s.g).length) { s.g = fresh(); s.note = 'No rows left, so here is a new window' }
    s.phase = 'idle'
  }
  useFrame((dt) => {
    s.pops = age(s.pops, dt)
    if (s.phase === 'idle') return
    s.p += dt
    if (s.phase === 'swap' && s.p > 0.16) { const n = swap(s.g, s.a, s.b); s.p = 0; if (lines(n).cells.size) { s.g = n; s.left--; check() } else { s.phase = 'back'; play('miss') } }
    else if (s.phase === 'back' && s.p > 0.16) { s.phase = 'idle'; s.p = 0 }
    else if (s.phase === 'gone' && s.p > 0.24) { const x = settle(s.g, s.gone); s.g = x.g; s.drop = x.drop; s.gone = new Set(); s.phase = 'drop'; s.p = 0; s.fall++ }
    else if (s.phase === 'drop' && s.p > 0.22) { s.drop = []; s.p = 0; check() }
    else if (s.phase === 'end' && s.p > 0.7) { s.p = -99; over(s.n) }
  })
  const go_ = (a: number, b: number) => { s.a = a; s.b = b; s.sel = -1; s.phase = 'swap'; s.p = 0; s.note = ''; play('tap') }
  const pick = (i: number) => { if (s.phase !== 'idle' || s.left <= 0) return; if (s.sel >= 0 && near(s.sel, i)) go_(s.sel, i); else { s.sel = s.sel === i ? -1 : i; play('tap') } }
  const drag = (e: PointerEvent) => {
    const d = down.current
    if (!d || s.phase !== 'idle') return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) return
    const j = Math.abs(dx) > Math.abs(dy) ? d.i + Math.sign(dx) : d.i + Math.sign(dy) * SIZE
    down.current = null
    if (j >= 0 && j < SIZE * SIZE && near(d.i, j)) go_(d.i, j)
  }
  const step = 100 / SIZE
  return (
    <>
      <Bits><b>{s.n}</b><span>{s.note || `${s.left} ${s.left === 1 ? 'swap' : 'swaps'} left`}</span></Bits>
      <div class="field-g window" onPointerMove={drag} onPointerUp={() => { down.current = null }} onPointerLeave={() => { down.current = null }}>
        {s.g.map((k, i) => {
          let x = i % SIZE, y = Math.floor(i / SIZE), z = 1
          if ((s.phase === 'swap' || s.phase === 'back') && (i === s.a || i === s.b)) { const o = i === s.a ? s.b : s.a, e = Math.min(1, s.p / 0.16), f = s.phase === 'swap' ? e : 1 - e; x += ((o % SIZE) - x) * f; y += (Math.floor(o / SIZE) - Math.floor(i / SIZE)) * f }
          if (s.phase === 'drop' && s.drop[i]) y -= s.drop[i] * (1 - Math.min(1, s.p / 0.2)) ** 2
          if (s.gone.has(i)) z = 1 - Math.min(1, s.p / 0.22)
          return <button type="button" key={i} class={`pane ${s.sel === i ? 'sel' : ''}`} style={{ left: `${x * step}%`, top: `${y * step}%`, width: `${step}%`, height: `${step}%`, '--b': PANE[k] }} aria-label={`${['Red diamond', 'Yellow circle', 'Green square', 'Blue hexagon', 'Purple star', 'Teal triangle'][k]}, row ${Math.floor(i / SIZE) + 1}, column ${(i % SIZE) + 1}`} onPointerDown={(e) => { down.current = { i, x: e.clientX, y: e.clientY } }} onClick={() => pick(i)}><svg viewBox="0 0 100 100" style={{ transform: `scale(${z})` }} aria-hidden="true"><path d={SHAPE[k]} /></svg></button>
        })}
        <Pops l={s.pops} />
      </div>
    </>
  )
}
export const GAMES_UI: Record<GameId, (p: Play) => preact.JSX.Element> = { bell: Bell, ducks: Ducks, cups: Cups, cards: Cards, tune: Tune, goblins: Goblins, eggs: Eggs, glass: Glass }
void Btn
