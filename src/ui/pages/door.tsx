/** Somebody is at the door. One sheet for the visit, whoever it is, and one page for the visitors' book. */
import { useEffect, useRef, useState } from 'preact/hooks'
import { ITEMS } from '../../data/items'
import { CAT_AT, GIFT_AT, HOMES, LANES, RIDDLES, SONG, TALE, VISITOR, VISITORS, type Visitor } from '../../data/visitors'
import { SKILL } from '../../data/skills'
import { REGION } from '../../data/world'
import * as D from '../../engine/door'
import { play } from '../../audio/sound'
import { dur, fmt } from '../format'
import { Art, artUrl, Bar, Btn, Cell, Gold, Head, Icon, ModList, Panel, Sheet } from '../kit'
import { act, app, bump, close, open, saveNow, toast, useGame } from '../store'

export const answerDoor = () => { play('dig'); open(() => <Visit />) }
/** the strip over the bar at the bottom. It takes its own room, so it never lands on top of a button */
export function Knocking() {
  const g = app.g, c = g.s.door.here
  if (!c) return null
  const v = VISITOR[c.id]
  return <div class="knocking"><button type="button" class="what" onClick={answerDoor}><Art k={`people/v_${c.id}`} s={40} /><span><b>{v.name} is at the door</b><small>{v.role}</small></span></button><Btn kind="gold sm" onClick={answerDoor}>Answer</Btn><Btn kind="icon" title="Not now" onClick={() => { D.sendAway(g); saveNow(); bump() }}><Icon n="close" /></Btn></div>
}

/** the visit itself. What was said and left is kept here, because by then the caller has gone */
function Visit() {
  const g = useGame(), first = useRef(g.s.door.here).current, [left, setLeft] = useState<D.Left | null>(null), [gone, setGone] = useState(false)
  const c = g.s.door.here
  if (!first) return <Sheet title="The front door" icon="keep/stranger"><p>There is nobody here just now.</p></Sheet>
  const v = VISITOR[first.id], over = !!left || gone || !c
  const end = (l: D.Left | null | undefined) => { if (!l) return; setLeft(l); play(l.keepsake || l.cat ? 'star' : l.well ? 'quest' : 'bad'); saveNow(); bump() }
  return (
    <Sheet title={<>{v.name}<small>{v.role}</small></>} foot={over ? <Btn kind="gold huge" onClick={close}>Close the door</Btn> : first.id === 'pedlar' ? undefined : <Btn onClick={() => { D.sendAway(g); setGone(true); saveNow(); bump() }}>Not today, thank you</Btn>}>
      <div class={`doorstep ${over ? 'after' : 'hen' in first.ask || 'stars' in first.ask || 'home' in first.ask ? 'busy' : ''}`} style={{ backgroundImage: artUrl('halls/door') }}><Art k={`people/v_${first.id}`} s={190} cls="caller" /></div>
      <p class="said">{left ? left.text : gone ? v.away : !c ? 'They have waited as long as they can, and gone on their way.' : v.hello[first.line] ?? v.hello[0]}</p>
      {left ? <Leaving l={left} v={v} /> : !over && c && <Ask c={c} end={end} />}
    </Sheet>
  )
}
function Leaving({ l, v }: { l: D.Left; v: Visitor }) {
  const g = app.g, n = g.s.door.met[v.id] ?? 0
  return <>
    {(l.gold > 0 || l.xp || l.items.length > 0) && <div class="leaves">{l.gold > 0 && <Gold n={l.gold} s={26} />}{l.xp && <span class="xpgain"><Art k={`skills/${l.xp.skill}`} s={30} />+{fmt(l.xp.n)} {SKILL[l.xp.skill].name} XP</span>}{l.items.map(([i, k]) => <Cell key={i} id={i} n={k} s={52} />)}</div>}
    {l.keepsake && <div class="keepsake"><Art k={v.gift.icon} s={96} /><span><small>A keepsake, to stay on the mantelpiece</small><b>{v.gift.name}</b><ModList mods={v.gift.mods} /></span></div>}
    {l.cat && <div class="keepsake"><Art k="pets/pet_doorcat" s={96} /><span><small>Somebody has been letting them all in</small><b>Latch has moved in</b><small>She says that she always lived here.</small></span></div>}
    {l.well && !l.keepsake && n < GIFT_AT && <p class="dim">{GIFT_AT - n === 1 ? 'One more good visit' : `${GIFT_AT - n} more good visits`}, and {v.name} will leave you something to keep.</p>}
  </>
}
function Ask({ c, end }: { c: D.Caller; end: (l: D.Left | null | undefined) => void }) {
  const g = app.g, a = c.ask
  if ('bargains' in a) return <>
    <div class="list">{a.bargains.map((b, i) => { const d = ITEMS[b.item], ok = b.gold ? g.s.gold >= b.gold : g.has(...b.swap!); return <div class={`rowcard ${b.done ? 'spent' : ''}`} key={i}><Cell id={b.item} n={b.n} s={50} /><span><b>{d.name}</b><small>{b.gold ? <>for <Gold n={b.gold} s={16} /></> : <>for {fmt(b.swap![1])} of your {ITEMS[b.swap![0]].name}</>}</small></span>{b.done ? <span class="ok"><Icon n="check" /></span> : <Btn kind="gold sm" off={!ok} onClick={() => { act(D.bargain(g, i), 'coins'); saveNow() }}>{b.gold ? 'Buy' : 'Swap'}</Btn>}</div> })}</div>
    <Btn kind="huge" onClick={() => end(D.packUp(g))}>{a.bargains.some((b) => b.done) ? 'That is all, thank you' : 'Nothing for me, thank you'}</Btn></>
  if ('lanes' in a) return <Chase a={a} end={end} />
  if ('home' in a) return <>
    <ul class="clues">{HOMES[a.home].slice(0, a.told).map((t) => <li key={t}>“{t}”</li>)}</ul>
    <p class="dim">Where does Posy live? The fewer things you ask her, the better the thanks.</p>
    <div class="homes">{a.among.map((r) => <button type="button" key={r} style={{ backgroundImage: artUrl(`regions/${r}`) }} onClick={() => end(D.takeHome(g, r))}><b>{REGION[r].name}</b></button>)}</div>
    {a.told < 3 && <Btn onClick={() => { D.moreClue(g); play('tap'); bump() }}>Ask her something else</Btn>}</>
  if ('songs' in a) return <><p class="dim">Pick one, and it stays in your head for 45 minutes of work.</p><div class="list">{a.songs.map((id) => { const s = SONG[id]; return <button type="button" class="rowcard" key={id} onClick={() => end(D.sing(g, id))}><Art k={s.icon} s={46} /><span><b>{s.name}</b><small>{s.text}</small></span><Icon n="right" /></button> })}</div></>
  if ('riddle' in a) return <><p class="riddle">{RIDDLES[a.riddle].ask}</p><p class="dim">What am I?</p><div class="answers">{a.among.map((x) => <Btn key={x} onClick={() => end(D.answer(g, x))}>{x}</Btn>)}</div></>
  if ('feeds' in a) { const l = D.feeds(g).slice(0, 12); return l.length ? <><p class="dim">Give him three of something to eat. He does not forget.</p><div class="cells">{l.map((i) => <Cell key={i} id={i} n={g.count(i)} s={56} onClick={(x) => end(D.feed(g, x))} />)}</div></> : <p class="dim">You have nothing left in the house to give him. He says that it is quite all right.</p> }
  if ('hen' in a) return <Hen end={end} />
  if ('stars' in a) return <Stars a={a} end={end} />
  if ('letters' in a) return <Letters a={a} end={end} />
  if ('buys' in a) return <Sells a={a} end={end} />
  if ('part' in a) return <><p class="lore tale-told">{TALE[a.part]}</p><Btn kind="gold huge" onClick={() => end(D.listen(g))}>Listen to the end</Btn></>
  return <><div class="rowcard"><Cell id={a.item} n={a.n} s={56} /><span><b>{fmt(a.n)} {ITEMS[a.item].name}</b><small>You have {fmt(g.count(a.item))}. It pays <Gold n={a.gold} s={16} /></small></span></div>
    <p class="dim">You have six hours. The Queen’s order waits on your Front Door page, and there is nothing to pay if you cannot.</p>
    <Btn kind="gold huge" onClick={() => { const o = a; if (act(D.takeOrder(g), 'rune')) { saveNow(); close(); toast({ tone: 'plain', icon: ITEMS[o.item].icon, text: 'The Queen’s order is yours to fill', sub: 'Hand it in at your Front Door' }); bump() } }}>I will see to it</Btn></>
}
function Chase({ a, end }: { a: Extract<D.Ask, { lanes: unknown }>; end: (l: D.Left | null) => void }) {
  const [was, setWas] = useState<('right' | 'wrong')[]>([]), at = a.lanes[a.at]
  if (!at) return null
  const run = (i: number) => { const r = D.chase(app.g, i); if (r === 'right' || r === 'wrong') { setWas([...was, r]); play(r === 'right' ? 'craft' : 'miss'); bump() } else end(r) }
  return <>
    <div class="gdots chase">{a.lanes.map((_, i) => <i key={i} class={was[i] === 'right' ? 'on' : was[i] === 'wrong' ? 'off' : i === a.at ? 'now' : ''}>{was[i] === 'right' ? <Icon n="check" s={14} /> : was[i] === 'wrong' ? <Icon n="close" s={14} /> : i + 1}</i>)}</div>
    <p class="riddle" key={a.at}>{at.clue}</p>
    <p class="dim">{a.at ? was[a.at - 1] === 'right' ? 'You can hear her laughing. She is not far ahead.' : 'Wrong way. You cut back through a hedge.' : 'Which way did she go? Two out of three will catch her.'}</p>
    <div class="answers three">{LANES.map(([name], i) => <Btn key={name} kind="big" onClick={() => run(i)}>{name}</Btn>)}</div></>
}
/** five touches of a hen who does not want to be touched */
function Hen({ end }: { end: (l: D.Left | null) => void }) {
  const s = useRef({ on: false, n: 0, left: D.CATCH.ms, x: 50, y: 55, tx: 50, ty: 55, flip: false, startled: 0, over: false }).current, [, set] = useState(0)
  useEffect(() => {
    let id = 0, was = performance.now()
    const step = (t: number) => {
      const dt = Math.min(0.05, (t - was) / 1000); was = t
      if (s.on && !s.over) {
        s.left -= dt * 1000; s.startled = Math.max(0, s.startled - dt)
        const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy)
        if (d < 3) { s.tx = 10 + Math.random() * 80; s.ty = 22 + Math.random() * 62 } else { const v = (26 + s.n * 5) * (s.startled > 0 ? 2.6 : 1); s.x += dx / d * Math.min(d, v * dt); s.y += dy / d * Math.min(d, v * dt * 0.8); s.flip = dx < 0 }
        if (s.left <= 0) { s.over = true; end(D.caught(app.g, s.n)); return }
        set((x) => (x + 1) % 1e6)
      }
      id = requestAnimationFrame(step)
    }
    id = requestAnimationFrame(step)
    return () => cancelAnimationFrame(id)
  }, [])
  const grab = () => {
    if (!s.on || s.over || s.startled > 0.35) return
    s.n++; play(s.n >= D.CATCH.need ? 'coins' : 'rustle')
    if (s.n >= D.CATCH.need) { s.over = true; end(D.caught(app.g, s.n)); return }
    s.startled = 0.7; s.tx = s.x > 50 ? 12 + Math.random() * 20 : 68 + Math.random() * 20; s.ty = 24 + Math.random() * 58; set((x) => x + 1)
  }
  return <>
    <div class="gbar"><b>{s.n} of {D.CATCH.need}</b><span class={`gtime ${s.left < 4000 ? 'low' : ''}`}><i style={{ transform: `scaleX(${Math.max(0, s.left / D.CATCH.ms)})` }} /></span></div>
    <div class="henyard">{s.on ? <button type="button" aria-label="Marigold" class="hen" style={{ left: `${s.x}%`, top: `${s.y}%`, transform: `translate(-50%,-50%) ${s.flip ? 'scaleX(-1)' : ''}` }} onPointerDown={(e) => { e.preventDefault(); grab() }} onClick={(e) => { if (!e.detail) grab() }}><Art k="people/v_hen" s={92} /></button>
      : <Btn kind="gold huge" onClick={() => { s.on = true; play('rustle'); set((x) => x + 1) }}>Go after her</Btn>}</div>
    <p class="dim">Get a hand on her five times before she reaches the wall.</p></>
}
/** where the stars are: the same every time the same sky is looked at, and never one on top of another */
function sky(seed: number, n: number) {
  let r = seed >>> 0
  const next = () => { r = (Math.imul(r ^ (r >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0; return ((r ^ (r >>> 13)) >>> 0) / 4294967296 }
  const l: { x: number; y: number; s: number }[] = []
  for (let k = 0; l.length < n && k < 4000; k++) { const x = 6 + next() * 88, y = 9 + next() * 80; if (l.every((o) => Math.hypot(o.x - x, (o.y - y) * 0.62) > 9 - k / 900)) l.push({ x, y, s: 20 + Math.round(next() * 13) }) }
  return l
}
function Stars({ a, end }: { a: Extract<D.Ask, { stars: number }>; end: (l: D.Left | null) => void }) {
  const [at, setAt] = useState<'before' | 'look' | 'say'>('before'), l = useRef(sky(a.seed, a.stars)).current, ms = 2600 + a.stars * 430
  useEffect(() => { if (at !== 'look') return; const t = setTimeout(() => setAt('say'), ms); return () => clearTimeout(t) }, [at])
  return <>
    <div class={`starsky ${at}`} style={{ '--ms': `${ms}ms` }}>{at === 'look' && l.map((s, i) => <i key={i} style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s }} />)}{at === 'look' && <u />}{at === 'before' && <Btn kind="gold huge" onClick={() => { play('rune'); setAt('look') }}>Hold the lantern</Btn>}{at === 'say' && <p>The cloud has come over.</p>}</div>
    {at === 'say' ? <><p class="dim">How many were there?</p><div class="answers four">{a.among.map((n) => <Btn key={n} kind="big" onClick={() => end(D.counted(app.g, n))}>{n}</Btn>)}</div></> : <p class="dim">Count them before the cloud comes over.</p>}</>
}
/** a name in the wrong order. The first letter is the one thing they are sure of */
function Letters({ a, end }: { a: Extract<D.Ask, { letters: string }>; end: (l: D.Left | null) => void }) {
  const lead = a.letters.indexOf(a.name[0]), [got, setGot] = useState<number[]>([lead])
  const put = (i: number) => { play('tap'); setGot([...got, i]) }
  const word = got.map((i) => a.letters[i]).join('')
  return <>
    <div class="nameplate" aria-label={`So far: ${word}`}>{[...a.name].map((_, i) => <b key={i} class={i < got.length ? 'on' : ''}>{got[i] === undefined ? '' : a.letters[got[i]]}</b>)}</div>
    <div class="scrabble">{[...a.letters].map((x, i) => <button type="button" key={i} disabled={got.includes(i)} onClick={() => put(i)}>{x}</button>)}</div>
    <div class="row centre"><Btn off={got.length < 2} onClick={() => setGot(got.slice(0, -1))}>Take one back</Btn><Btn kind="gold" off={got.length < a.name.length} onClick={() => end(D.named(app.g, word))}>Is that you?</Btn></div>
    <p class="dim">Somebody’s name, with the letters in the wrong order. They are quite sure about the first one.</p></>
}
function Sells({ a, end }: { a: Extract<D.Ask, { buys: string }>; end: (l: D.Left | null) => void }) {
  const g = app.g, most = Math.min(a.most, g.count(a.buys)), [n, setN] = useState(most), d = ITEMS[a.buys], k = Math.max(1, Math.min(n, most))
  const steps = [...new Set([0.25, 0.5, 1].map((x) => Math.max(1, Math.round(most * x))))]
  if (!most) return <p class="dim">You have none left. He looks at the empty shelf, and says that he admires that as well.</p>
  return <><div class="rowcard"><Cell id={a.buys} n={g.count(a.buys)} s={56} /><span><b>{d.name}</b><small>He pays <Gold n={a.each} s={16} /> each. A shop gives you {fmt(d.value)}.</small></span></div>
    <div class="row chips">{steps.map((x) => <button type="button" key={x} class={k === x ? 'on' : ''} onClick={() => setN(x)}>{fmt(x)}</button>)}</div>
    <Btn kind="gold huge" onClick={() => end(D.sellTo(g, k))}>Sell {fmt(k)} for <Gold n={k * a.each} s={18} /></Btn></>
}

// ---------------------------------------------------------------- the visitors' book
export const doorBadge = () => { const d = app.g.s.door; return (d.here ? 1 : 0) + (orderReady() ? 1 : 0) }
export const orderReady = () => { const g = app.g, o = g.s.door.order; return !!o && g.count(o.item) >= o.n && g.s.clock <= o.until }
export function Door() {
  const g = app.g, d = g.s.door, o = d.order, good = D.goodVisits(g), kept = D.keepsakes(g)
  return <>
    <Head region="halls/door" icon="keep/pedlar" title="The Front Door" sub={good ? `${fmt(good)} good ${good === 1 ? 'visit' : 'visits'}. ${kept} of ${VISITORS.length} keepsakes on the mantelpiece.` : 'Now and then, while you play, somebody knocks.'} />
    {d.here && <button type="button" class="quest ready" onClick={answerDoor}><Art k={`people/v_${d.here.id}`} s={72} /><span><b>{VISITOR[d.here.id].name} is at the door</b><small>{VISITOR[d.here.id].role}</small></span><i><em>Answer</em></i></button>}
    {(o || d.parcel > 0 || d.song) && <Panel title="Going on"><div class="list">
      {o && <div class={`rowcard ${orderReady() ? 'on' : ''}`}><Cell id={o.item} s={48} /><span><b>For the palace: {fmt(o.n)} {ITEMS[o.item].name}</b><small>{fmt(Math.min(o.n, g.count(o.item)))} of {fmt(o.n)}. Pays <Gold n={o.gold} s={15} />. {g.s.clock > o.until ? 'Too late now' : `${dur(o.until - g.s.clock)} left`}</small><Bar pct={(g.count(o.item) / o.n) * 100} cls="mini gold" /></span>{orderReady() ? <Btn kind="gold sm" onClick={() => { act(D.handIn(g), 'coins'); saveNow() }}>Hand it in</Btn> : <Btn kind="icon" title="Give the order back" onClick={() => { D.dropOrder(g); saveNow(); bump() }}><Icon n="close" /></Btn>}</div>}
      {d.parcel > 0 && <div class="rowcard"><Art k="people/v_soldier" s={48} /><span><b>A parcel is on its way</b><small>From Corporal Dunn. {d.parcel > g.s.clock ? `About ${dur(d.parcel - g.s.clock)}` : 'Any minute now'}</small></span></div>}
      {d.song && <div class="rowcard"><Art k="people/v_bard" s={48} /><span><b>{SONG[d.song.id].name}</b><small>{SONG[d.song.id].text}, for {dur(d.song.left)} more of work</small></span></div>}
    </div></Panel>}
    {good === 0 && !d.here && <Panel><p>Travellers, thieves, a lost child, and a hen. Each one brings one small thing to do, and leaves something behind. You can always say “not today”, and it never costs you anything.</p><p class="dim">They only come while you are here and playing. The first will not be long.</p></Panel>}
    <h3>The visitors’ book</h3>
    <div class="visitors">{VISITORS.map((v) => { const n = d.met[v.id] ?? 0, seen = !!d.seen[v.id]; return <div class={`visitor ${seen ? '' : 'unmet'}`} key={v.id}>
      <Art k={`people/v_${v.id}`} s={92} cls={seen ? '' : 'unseen'} />
      <div><b>{seen ? v.name : 'Not called yet'}</b><small>{seen ? v.role : 'Somebody will'}</small>{n > 0 && <p class="wrote">{v.wrote}</p>}{seen && <small class="bond">{D.friendship(n)}{n ? `, ${fmt(n)} ${n === 1 ? 'visit' : 'visits'}` : ''}</small>}
        {seen && <span class={`gift ${n >= GIFT_AT ? 'got' : ''}`}><Art k={v.gift.icon} s={38} cls={n >= GIFT_AT ? '' : 'unseen'} />{n >= GIFT_AT ? <span><b>{v.gift.name}</b><ModList mods={v.gift.mods} /></span> : <small>A keepsake after {GIFT_AT} good visits</small>}</span>}</div>
    </div> })}</div>
    {good > 0 && !('latch' in g.s.pets) && <div class="rowcard"><Art k="pets/pet_doorcat" s={48} cls="unseen" /><span><b>Somebody keeps opening the door</b><small>You have never seen who. {fmt(good)} of {CAT_AT} good visits</small><Bar pct={(good / CAT_AT) * 100} cls="mini gold" /></span></div>}
    <label class="check"><input id="set-visitors" type="checkbox" checked={g.s.settings.visitors} onChange={(e) => { g.s.settings.visitors = e.currentTarget.checked; saveNow(); bump() }} />Let visitors knock</label>
  </>
}
