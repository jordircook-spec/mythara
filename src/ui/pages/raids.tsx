/** Raids: the four big ones, the fight itself, who comes along, and the quartermaster's cart. */
import { useEffect, useRef, useState } from 'preact/hooks'
import { BASICS, COIN, COMPANION, COMPANIONS, KINDS, PARTY, pieceChance, piecePrice, PIECES, RAID, RAID_AT, RAID_MOVES, RAID_SETS, RAIDS, STARS, type Raid } from '../../data/raids'
import { ITEMS } from '../../data/items'
import { MOVE, PATH, ROLES, type PathId } from '../../data/paths'
import * as F from '../../engine/raid'
import * as M from '../../engine/muster'
import { play } from '../../audio/sound'
import { fmt } from '../format'
import { ItemSheet } from '../item'
import { Art, artUrl, Bar, Btn, Gold, Head, Icon, Lock, Panel, rar, Sheet, Tabs } from '../kit'
import { act, app, bump, close, go, open, saveNow, toast, useGame } from '../store'
import { RoleTag } from './path'
import { Join } from './scores'
import * as Room from '../raidroom'
import * as O from '../../engine/online'

export const Coins = ({ n, s = 22 }: { n: number; s?: number }) => <span class="gold coins"><Art k={`items/${COIN}`} s={s} />{fmt(n)}</span>
export const Stars = ({ n, of = STARS, s = 18 }: { n: number; of?: number; s?: number }) => <span class="rstars" aria-label={`${n} of ${of} stars`}>{Array.from({ length: of }, (_, i) => <i key={i} class={i < n ? 'lit' : ''}><Icon n="star" s={s} /></i>)}</span>

// ---------------------------------------------------------------- a fight being watched
type View = Pick<F.Fight, 'hp' | 'max' | 'stage' | 'helpers' | 'heroes' | 'next' | 'round' | 'mask'>
interface Live { of: number; go: M.Going; f: F.Fight; view: View; say: string; big: string; spoils: M.Spoils | null }
let live: Live | null = null
const taste = { auto: false, fast: false, tips: true }
const copy = (f: F.Fight): View => structuredClone({ hp: f.hp, max: f.max, stage: f.stage, helpers: f.helpers, heroes: f.heroes, next: f.next, round: f.round, mask: f.mask })
/** the fight that is in the save, worked out again if the game has been closed since */
function current(): Live | null {
  const g = app.g, n = g.s.raid.now
  if (live && live.of === g.s.created && (live.go === n || live.spoils)) return live
  if (!n) return (live = null)
  const f = M.standing(n)
  return (live = { of: g.s.created, go: n, f, view: copy(f), say: f.round > 1 ? 'Where were we?' : F.raidOf(f).stages[0].line, big: '', spoils: null })
}
export const raidOn = () => !!app.g.s.raid.now
/** a fight that is waiting, or a chest that has never been tried for */
export const raidBadge = () => (raidOn() ? 1 : 0)
const label = (id: string) => (id in BASICS ? BASICS[id as 'strike'].name : MOVE[id]?.name ?? id)
const iconOf = (id: string) => (id in BASICS ? BASICS[id as 'strike'].icon : MOVE[id]?.icon ?? 'items/steel_sword')
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, taste.fast ? ms * 0.4 : ms))
interface Pop { id: number; on: number; text: string; tone: string }
let pid = 0

function Fight() {
  const l = current()!, f = l.f, r = F.raidOf(f), me = l.go.me, seats = l.go.setup.seats, [, set] = useState(0), again = () => set((x) => x + 1)
  const st = useRef({ busy: false, pose: {} as Record<number, string>, pops: [] as Pop[], gone: false, sure: false, sending: false }).current
  useEffect(() => { st.gone = false; return () => { st.gone = true } }, [])
  const you = (i: number) => i === me, name = (i: number) => (you(i) ? 'You' : seats[i].name), does = (i: number, a: string, b: string) => `${name(i)} ${you(i) ? a : b}`
  /** -1 is the big one */
  const pop = (on: number, text: string, tone = '') => { const p = { id: ++pid, on, text, tone }; st.pops = [...st.pops.slice(-9), p]; setTimeout(() => { st.pops = st.pops.filter((x) => x !== p); if (!st.gone) again() }, 950) }
  const show = async (beats: F.Beat[]) => {
    const v = l.view
    for (let i = 0; i < beats.length; i++) {
      if (st.gone) break
      const b = beats[i], after = beats[i + 1], h = 'who' in b ? v.heroes[b.who] : null
      let ms = 420
      if (b.t === 'act') { l.say = b.act === 'strike' ? `${does(b.who, 'strike', 'strikes')}.` : b.act === 'brace' ? `${does(b.who, 'brace', 'braces')}.` : b.act === 'swat' ? `${r.shoo}!` : b.act === 'up' ? `${does(b.who, 'reach', 'reaches')} down a hand.` : `${name(b.who)}: ${label(b.act)}!`; st.pose = { [b.who]: 'act' }; if (b.act === 'brace') h!.brace = true; play(b.act === 'strike' ? 'hit' : b.act === 'brace' ? 'block' : b.act === 'swat' || b.act === 'up' ? 'whoosh' : 'special'); ms = b.act === 'brace' ? 260 : 330 }
      else if (b.t === 'hit') { v.hp = Math.max(0, v.hp - b.n); pop(-1, `−${fmt(b.n)}${b.crit ? '!' : ''}`, b.how === 'soft' ? 'small' : b.crit || b.how === 'hard' ? 'big' : ''); st.pose[-1] = 'hurt'; ms = 380 }
      else if (b.t === 'harm') { v.hp = Math.max(0, v.hp - b.n); pop(-1, `−${fmt(b.n)}`, 'dot'); l.say = `${r.boss} is still feeling that.`; ms = 380 }
      else if (b.t === 'mend') { h!.hp = Math.min(h!.max, h!.hp + b.n); pop(b.who, `+${fmt(b.n)}`, 'good'); ms = after?.t === 'mend' ? 60 : 420 }
      else if (b.t === 'raise') { h!.hp = f.heroes[b.who].hp || Math.round(h!.max * 0.35); l.say = `${does(b.who, 'are', 'is')} back up.`; pop(b.who, 'Up again', 'good'); play('eat'); ms = 520 }
      else if (b.t === 'shoo') { v.helpers = Math.max(0, v.helpers - b.n); l.say = `That is ${b.n} fewer.`; ms = 320 }
      else if (b.t === 'coins') { l.say = 'There was a coin in its pocket. One for everybody.'; pop(me, '+1 coin', 'good'); play('coins'); ms = 520 }
      else if (b.t === 'stage') { v.stage = b.stage; l.big = r.stages[b.stage].name; l.say = r.stages[b.stage].line; st.pose = { [-1]: 'roar' }; play('boss'); ms = 2300 }
      else if (b.t === 'stopped') { l.say = b.kind === 'undo' ? 'You knock it off its perch. What happened, happened.' : b.kind === 'swallow' ? 'You knock its mouth shut.' : 'You knock it right off its feet!'; pop(-1, 'Stopped!', 'good'); st.pose = { [-1]: 'dizzy' }; play('rare'); ms = 1100 }
      else if (b.t === 'turn') { l.say = `${b.name}!`; st.pose = { [-1]: b.kind === 'tired' || b.kind === 'shell' ? '' : 'lunge' }; if (b.kind !== 'tired') play(b.kind === 'shell' ? 'block' : 'whoosh'); ms = b.kind === 'tired' ? 500 : 520 }
      else if (b.t === 'hurt') { h!.hp = Math.max(0, h!.hp - b.n); if (b.soaked) h!.shield = Math.max(0, h!.shield - b.soaked); pop(b.who, b.n ? `−${fmt(b.n)}` : 'Soaked', b.n ? (b.from === 'blow' ? 'bad' : 'small') : 'small'); st.pose[b.who] = 'hurt'; if (b.from === 'nibble') l.say = `The ${r.helpers[0]} are nibbling.`; if (after?.t !== 'hurt') play('hurt'); ms = after?.t === 'hurt' || after?.t === 'miss' ? 90 : 520 }
      else if (b.t === 'miss') { pop(b.who, 'Missed', 'small'); ms = 120 }
      else if (b.t === 'down') { h!.hp = 0; l.say = `${does(b.who, 'are', 'is')} down.`; play('death'); ms = 620 }
      else if (b.t === 'call') { v.helpers += b.n; l.say = `${b.n} ${b.n === 1 ? r.helpers[1] : r.helpers[0]} arrive.`; ms = 620 }
      else if (b.t === 'sick') { h!.sickFor = 3; pop(b.who, 'Itching', 'bad'); ms = after?.t === 'sick' ? 80 : 520 }
      else if (b.t === 'sleep') { h!.asleep = true; pop(b.who, 'Asleep', 'bad'); ms = after?.t === 'sleep' ? 80 : 620 }
      else if (b.t === 'awake') { h!.asleep = false; l.say = `${does(b.who, 'wake', 'wakes')} up.`; ms = 300 }
      else if (b.t === 'swallowed') { h!.inside = 3; l.say = you(b.who) ? 'It is dark in here. Everything you do in here hurts it twice as much.' : `${name(b.who)} has been swallowed. Knock it, hard.`; pop(b.who, 'Gulp', 'bad'); play('death'); ms = 1100 }
      else if (b.t === 'spat') { h!.inside = 0; l.say = `Out ${you(b.who) ? 'you come' : `comes ${name(b.who)}`}, a bit damp.`; pop(b.who, 'Out!', 'good'); ms = 620 }
      else if (b.t === 'undone') { v.hp = Math.min(v.max, v.hp + b.n); l.say = 'And now that never happened.'; pop(-1, `+${fmt(b.n)}`, 'bad'); ms = 900 }
      else if (b.t === 'mask') { h!.faceless = 3; v.mask = { role: b.role, of: b.who, left: 3 }; l.say = you(b.who) ? 'It is wearing your face. You cannot remember your moves.' : `It is wearing ${name(b.who)}’s face.`; play('death'); ms = 1100 }
      else if (b.t === 'unseen') { l.say = `${does(b.who, 'were', 'was')} ready for it.`; pop(b.who, 'Ready', 'good'); ms = 420 }
      else if (b.t === 'gorge') { v.hp = Math.min(v.max, v.hp + b.n); pop(-1, `+${fmt(b.n)}`, 'bad'); ms = 320 }
      else if (b.t === 'over') { st.pose = { [-1]: b.win ? 'down' : '' }; l.say = b.win ? r.won : r.lost; ms = 900 }
      again()
      await wait(ms)
      if (b.t !== 'over') st.pose = {}
      if (b.t === 'stage') l.big = ''
    }
    l.view = copy(f)
  }
  const done = () => { if (l.spoils) return; document.querySelector('#main')?.scrollTo({ top: 0 }); l.spoils = M.collect(app.g, f); play(l.spoils.win ? (l.spoils.piece ? 'rare' : 'quest') : 'bad'); if (net) Room.finished(); saveNow(); bump() }
  // four phones: what everybody chose has come back, and is played here as it is on the others
  const net = !!l.go.room, room = net ? Room.L.room : null
  const hear = async () => {
    if (st.busy || f.over || l.go.rounds.length < f.round) return
    st.busy = true; st.sure = false
    // only the newest is watched: whoever has been away is caught up with the rest
    while (f.round < l.go.rounds.length && !f.over) F.play(f, l.go.rounds[f.round - 1])
    if (!f.over) { l.view = copy(f); await show(F.play(f, l.go.rounds[f.round - 1])) }
    st.busy = false
    if (f.over) done()
    if (!st.gone) again()
  }
  useEffect(() => { void hear() })
  useEffect(() => { if (!net || l.spoils) return; const t = setInterval(again, 1000); return () => clearInterval(t) }, [net, !!l.spoils])
  const round = async (a: F.Act | null) => {
    if (st.busy || f.over) return
    if (net) { if (l.go.rounds.length >= f.round) return; st.sure = false; st.sending = true; await Room.send(a ?? 'brace'); st.sending = false; if (!st.gone) again(); return }
    st.busy = true; st.sure = false
    const acts = Array.from({ length: PARTY }, (_, i) => (i === me ? a : null))
    l.go.rounds.push(acts); const beats = F.play(f, acts); saveNow()
    await show(beats)
    st.busy = false
    if (f.over) done()
    if (!st.gone) again()
  }
  const mine = f.heroes[me], idle = !F.able(mine) && !mine.inside
  useEffect(() => { if (st.busy || f.over || !(taste.auto || idle) || (net && (!room || !!room.seats[me]?.act || st.sending || Room.L.lost > 0 || l.go.rounds.length >= f.round))) return; const t = setTimeout(() => void round(idle ? null : F.choose(f, me)), idle ? (taste.fast ? 500 : 1100) : taste.fast ? 150 : 550); return () => clearTimeout(t) })
  // left in the middle of a round: it was worked out already, so it is only caught up with
  useEffect(() => { l.view = copy(f); if (f.over) done(); again() }, [])
  const v = l.view, n = v.next, k = KINDS[n.turn.kind], stage = r.stages[v.stage], tip = taste.tips && !st.busy && !idle ? F.choose(f, me) : ''
  // somebody real who is still thinking is not guessed at
  const real = (i: number) => (room?.seats[i] && !room.seats[i].npc && room.seats[i].here ? room.seats[i] : null), told = net ? room?.seats[me]?.act ?? '' : ''
  const thinking = net && !st.busy ? seats.map((_, i) => i).filter((i) => i !== me && real(i) && !real(i)!.act && f.heroes[i].hp > 0 && !f.heroes[i].asleep) : []
  const plan = seats.map((_, i) => (st.busy || i === me || thinking.includes(i) || (!F.able(f.heroes[i]) && !f.heroes[i].inside) ? '' : real(i)?.act ?? F.choose(f, i)))
  const secs = net && Room.L.due ? Math.max(0, Math.ceil((Room.L.due - Date.now()) / 1000)) : 0
  const theirs = plan.reduce((t, a, i) => t + (a ? F.knockOf(f, i, a) : 0), 0)
  const button = (id: string) => { const no = F.why(f, me, id), knock = F.knockOf(f, me, id), left = mine.wait[id], info = id in BASICS ? BASICS[id as 'strike'] : RAID_MOVES[id]; return <button type="button" key={id} class={`${id in BASICS ? '' : 'trick'} ${tip === id && !told ? 'idea' : ''} ${told === id ? 'told' : ''}`} disabled={st.busy || taste.auto || !!no} onClick={() => void round(id)}>
    <span class="mv"><Art k={iconOf(id)} s={44} />{left ? <b>{left}</b> : null}</span><span><b>{label(id)}</b>{no && !left ? <small>{no}</small> : <><small class="long">{info.text}</small><small class="short">{info.short}</small></>}</span>{n.need > 0 && knock > 0 && !no && <em class="kn">{knock} knock{knock === 1 ? '' : 's'}</em>}{told === id ? <em class="up">Chosen</em> : tip === id && !told && <em class="up">Good idea</em>}</button> }
  return (
    <div class="raidpage">
      <div class="raidtop"><div class="raidview" style={{ backgroundImage: artUrl(`regions/${r.region}`) }}>
        <div class={`cplate ${r.boss.length > 17 ? 'longname' : ''}`}><header><b>{r.boss}</b><small>Round {v.round}</small><span>{stage.name}</span></header><div class="thirds"><Bar pct={(v.hp / v.max) * 100} cls="hpb bossbar" label={`${r.boss} health`}>{fmt(v.hp)} / {fmt(v.max)}</Bar></div><div class="rmarks4">{l.go.setup.stars > 1 && <Stars n={l.go.setup.stars} of={l.go.setup.stars} s={14} />}{v.helpers > 0 && <span class="mark2 crowd">{v.helpers} {v.helpers === 1 ? r.helpers[1] : r.helpers[0]}</span>}{v.mask && <span class="mark2 crowd">Wearing {v.mask.of === me ? 'your' : `${seats[v.mask.of].name}’s`} face</span>}{v.round > F.FURY && <span class="mark2 crowd">Losing patience</span>}</div></div>
        <div class={`giant ${st.pose[-1] ?? ''}`}><Art k={r.art} s="100%" /></div>
        {st.pops.filter((p) => p.on === -1).map((p) => <b class={`bpop ${p.tone}`} key={p.id}>{p.text}</b>)}
        {l.big && <h2 class="stagename">{l.big}</h2>}
      </div>
      <div class="four">{seats.map((s, i) => { const h = v.heroes[i], up = h.hp > 0, eyed = !l.spoils && !st.busy && n.who.includes(i); return <div key={i} class={`hero4 ${you(i) ? 'me' : ''} ${up ? '' : 'out'} ${eyed ? 'eyed' : ''} ${st.pose[i] ?? ''} ${h.inside ? 'inside' : ''}`}>
        <div class="face"><Art k={s.art} s="100%" /><Art k={ROLES[PATH[s.path].role].icon} s={24} cls="rl" />{h.asleep && <Art k="raids/dust" s={30} cls="st" />}{h.inside > 0 && <Art k="raids/swallow" s={30} cls="st" />}{h.sickFor > 0 && !h.asleep && !h.inside && <Art k="raids/rot" s={30} cls="st" />}{h.faceless > 0 && <Art k="raids/face" s={30} cls="st" />}</div>
        <b>{you(i) ? 'You' : s.name}</b><Bar pct={(h.hp / h.max) * 100} cls={`mini hpb ${h.hp / h.max < 0.3 ? 'low' : h.hp / h.max < 0.6 ? 'mid' : ''} ${h.shield ? 'shielded' : ''}`} label={`${s.name} health`} />
        <small>{l.spoils ? '' : !up ? 'Down' : h.asleep ? 'Asleep' : h.inside ? 'Inside' : you(i) ? `${fmt(h.hp)}` : st.busy ? ' ' : plan[i] ? label(plan[i]) : thinking.includes(i) ? 'Thinking…' : ' '}</small>
        {st.pops.filter((p) => p.on === i).map((p) => <b class={`bpop ${p.tone}`} key={p.id}>{p.text}</b>)}
      </div> })}</div></div>
      {l.spoils ? <After l={l} /> : <>
        {st.busy ? <p class="saying" role="status">{l.say}</p> : <div class={`coming k-${n.turn.kind}`}><Art k={`raids/${n.turn.kind}`} s={62} /><span><small>What is coming</small><b>{n.turn.name}</b><span>{F.words(n.turn.text, n.who, seats, me)}</span><em>{k.hint}.</em>{n.need > 0 && <span class="knocks"><i>{Array.from({ length: Math.min(14, n.need) }, (_, q) => <u key={q} class={q < theirs ? 'on' : ''} />)}</i>It takes {n.need} knocks to stop it. The others have {theirs}{theirs >= n.need ? ', which is enough' : ''}.</span>}</span></div>}
        {net && !st.busy && <p class="waitline" role="status">{Room.L.lost > 1 ? <><span class="no">Nobody is answering. Trying again.</span> <button type="button" class="link" onClick={() => Room.alone('Their heroes stay with you')}>Go on without them</button></> : <>{!told && !idle ? 'Your move.' : thinking.length ? `Waiting for ${thinking.map((i) => seats[i].name).join(' and ')}.` : 'Everybody has chosen.'}{secs > 0 && <b>{secs}</b>}</>}</p>}
        {idle ? <p class="saying">{mine.hp <= 0 ? 'You are on your back, looking at the sky. Somebody will help you up.' : 'You are fast asleep.'}</p> : <div class={`moves ${st.busy || taste.auto ? 'hold' : ''}`}>
          {button('strike')}{F.movesOf(f, me).map((m) => button(m.id))}{button('brace')}{f.helpers > 0 && button('swat')}{f.heroes.some((x) => x.hp <= 0) && button('up')}
        </div>}
        <div class="row centre"><Btn kind={taste.auto ? 'gold' : ''} onClick={() => { taste.auto = !taste.auto; play('tap'); again() }}>{taste.auto ? 'Let me choose' : 'Play it for me'}</Btn><Btn kind={taste.fast ? 'gold' : ''} onClick={() => { taste.fast = !taste.fast; play('tap'); again() }}>{taste.fast ? 'Normal speed' : 'Faster'}</Btn><Btn onClick={() => { taste.tips = !taste.tips; play('tap'); again() }}>{taste.tips ? 'Hide ideas' : 'Show ideas'}</Btn><Btn onClick={() => { if (!st.sure) { st.sure = true; again(); return } M.giveUp(app.g); if (net) Room.finished(); live = null; saveNow(); bump() }}>{st.sure ? (net ? 'Yes, leave them to it' : 'Yes, go home') : 'Go home'}</Btn></div>
      </>}
    </div>
  )
}

function After({ l }: { l: Live }) {
  const p = l.spoils!, g = app.g, r = RAID[p.raid], f = l.f, seats = l.go.setup.seats, top = (k: 'done' | 'mended' | 'taken' | 'knocks') => { const m = Math.max(...f.heroes.map((h) => h[k])); return m > 0 ? f.heroes.findIndex((h) => h[k] === m) : -1 }
  const honours = ([['done', 'Hit it hardest'], ['mended', 'Mended the most'], ['taken', 'Took the most'], ['knocks', 'Knocked it about']] as const).map(([k, text]) => ({ i: top(k), k, text })).filter((x) => x.i >= 0)
  const back = () => { live = null; bump() }
  return <Panel cls={`afterbout ${p.win ? 'won' : ''}`} title={p.win ? `${r.boss}, beaten` : 'Not this time'}>
    <p class="said">{p.win ? r.won : r.lost}</p>
    {p.piece && <button type="button" class={`keepsake ${rar(ITEMS[p.piece].rarity)}`} onClick={() => open(() => <ItemSheet id={p.piece!} />)}><Art k={ITEMS[p.piece].icon} s={110} /><span><small>In the chest</small><b class="rn">{ITEMS[p.piece].name}</b><small>{ITEMS[p.piece].equip!.passiveText}</small></span></button>}
    {p.win && <div class="leaves"><Coins n={p.coins} s={28} /><Gold n={p.gold} s={26} /></div>}
    {p.win && p.best && <p><Stars n={p.stars} /> {p.opened ? `You can call ${r.boss} back with ${p.opened} stars now.` : `That is all five. You may call yourself “${r.honour}”.`}</p>}
    {p.win && !p.chest && <p class="dim">You have opened today’s chest from {r.boss} already, so this one was a few coins for your trouble.</p>}
    {!p.win && <p class="dim">Losing costs nothing. Watch what is coming, brace when it is looking at you, and knock it hard when it winds up. {l.go.setup.stars > 1 ? 'Or try it with fewer stars.' : ''}</p>}
    <div class="honours">{honours.map((x) => <span key={x.k}><Art k={seats[x.i].art} s={40} /><span><small>{x.text}</small><b>{x.i === l.go.me ? 'You' : seats[x.i].name}</b></span></span>)}</div>
    <div class="row">{!p.win && !l.go.room && <Btn kind="gold" onClick={() => { live = null; open(() => <Party id={r.id} stars={l.go.setup.stars} />); bump() }}>Try again</Btn>}<Btn kind={p.win || l.go.room ? 'gold' : ''} onClick={back}>Back to the fire</Btn>{p.win && M.missing(g, r).length > 0 && <Btn onClick={() => { back(); go('raids', 'cart') }}>See the cart</Btn>}</div>
  </Panel>
}

// ---------------------------------------------------------------- who is going
function Party({ id, stars: want }: { id: string; stars?: number }) {
  const g = useGame(), r = RAID[id], top = M.starsOpen(g, id), [stars, setStars] = useState(Math.min(want ?? top, top)), [who, setWho] = useState<M.Guest[]>(() => M.company(g).map((npc) => ({ npc }))), [pick, setPick] = useState(-1)
  const mine = PATH[g.s.path.id!], can = M.ready(g, id, stars), left = M.missing(g, r), chest = M.chestWaits(g, id)
  const has = (role: string) => mine.role === role || who.some((x) => PATH['npc' in x ? COMPANION[x.npc].path : x.info.path].role === role)
  const same = (x: M.Guest, y: M.Guest) => ('npc' in x ? 'npc' in y && y.npc === x.npc : !('npc' in y) && y.name === x.name)
  const swap = (x: M.Guest) => { setWho(who.map((y, i) => (i === pick ? x : same(x, y) ? who[pick] : y))); setPick(-1); play('rustle') }
  if (pick >= 0) return <Sheet title="Who shall we ask?" icon="raids/horn" foot={<Btn onClick={() => setPick(-1)}>Back</Btn>}>{Room.L.heroes.length > 0 && <><h3>Friends</h3><p class="dim">Their heroes come along and look after themselves, even while your friends are asleep.</p><div class="list">{Room.L.heroes.map((h) => <button type="button" class={`rowcard ${who.some((x) => same({ name: h.name, info: h.info }, x)) ? 'on' : ''}`} key={h.name} onClick={() => swap({ name: h.name, info: h.info })}><Art k={h.info.art} s={58} /><span><b>{h.name}</b><small>{PATH[h.info.path as PathId].name}, level {h.info.level}{h.clan ? ', from your clan' : ''}</small></span><RoleTag role={PATH[h.info.path as PathId].role} s={22} /></button>)}</div><h3>From the village</h3></>}<div class="list">{COMPANIONS.map((c) => { const on = who.some((x) => 'npc' in x && x.npc === c.id); return <button type="button" class={`rowcard ${on ? 'on' : ''}`} key={c.id} onClick={() => swap({ npc: c.id })}><Art k={c.art} s={58} /><span><b>{c.name}</b><small>“{c.hello}”</small></span><RoleTag role={PATH[c.path].role} s={22} /></button> })}</div></Sheet>
  return <Sheet wide title={<>{r.boss}<small>{r.title}</small></>} foot={<><Btn kind="gold huge" onClick={() => { if (act(M.setOut(g, id, stars, who), 'horn')) { if (Room.L.room) Room.leave(); live = null; saveNow(); close(); go('raids') } }}>Off we go</Btn></>}>
    <div class="raidhead" style={{ backgroundImage: artUrl(`regions/${r.region}`) }}><Art k={r.art} s={210} /></div>
    <p class="lore">{r.text}</p>
    <h3>How big shall it be?</h3>
    <div class="starpick">{Array.from({ length: STARS }, (_, i) => i + 1).map((n) => <button type="button" key={n} class={n === stars ? 'on' : ''} disabled={n > top} onClick={() => { setStars(n); play('tap') }}>{n > top ? <Icon n="lock" s={20} /> : <b>{n}</b>}<small>star{n === 1 ? '' : 's'}</small></button>)}</div>
    <p class={can.tone === 'bad' ? 'no' : can.tone === 'good' ? 'good' : ''}>{can.word}.{top < STARS && <span class="dim"> Win with {top} to open {top + 1}.</span>}</p>
    <h3>Who is going</h3>
    <div class="fourpick"><div class="me"><Art k={M.mySeat(g, id).art} s={86} /><b>You</b><RoleTag role={mine.role} s={20} /></div>{who.map((x, i) => { const c = 'npc' in x ? COMPANION[x.npc] : { name: x.name, art: x.info.art, path: x.info.path as PathId }; return <button type="button" key={i} onClick={() => setPick(i)}><Art k={c.art} s={86} /><b>{c.name}</b><RoleTag role={PATH[c.path].role} s={20} /><small>Change</small></button> })}</div>
    {!has('mender') && <p class="no">Nobody here can mend anybody. It is brave, but it is not wise.</p>}
    {has('mender') && !has('guard') && <p class="dim">Nobody here is a guard, so everybody will feel it.</p>}
    <h3>What it leaves behind</h3>
    <div class="lootrow">{r.loot.map((q) => <button type="button" key={q} class={`${rar(ITEMS[q].rarity)} ${M.owned(g, q) ? 'got' : ''}`} onClick={() => open(() => <ItemSheet id={q} />)}><Art k={ITEMS[q].icon} s={60} cls={M.owned(g, q) ? '' : 'unseen'} />{M.owned(g, q) && <Icon n="check" s={18} />}</button>)}</div>
    <p class="dim">{!chest ? 'You have opened today’s chest. Another win is worth a few coins, and a new one is ready tomorrow.' : !g.s.raid.won[id] ? 'The first time you win, one of these is in the chest for certain.' : left.length ? `One chest a day. There is a ${pieceChance(stars)}% chance of a piece you do not have, and always coins for the cart.` : 'You have everything it owns. The chest is full of coins instead.'}</p>
  </Sheet>
}

// ---------------------------------------------------------------- the page
type Tab = 'big' | 'friends' | 'cart'
export function Raids() {
  const g = app.g, a = g.s.raid, [tab, setTab] = useState<Tab>(app.arg === 'cart' ? 'cart' : app.arg === 'friends' || Room.L.room ? 'friends' : 'big')
  useEffect(() => { void Room.hello() }, [])
  if (current()) return <Fight key={live!.go.setup.seed} />
  const can = M.mayRaid(g), won = Object.values(a.won).reduce((x, y) => x + y, 0)
  return <>
    <Head region="halls/raid" icon="raids/horn" title="Raids" sub={won ? `${M.starsGot(g)} of ${RAIDS.length * STARS} stars. ${M.piecesGot(g)} of ${PIECES.length} pieces.` : 'Some things are too big for one of you.'} right={<Coins n={g.count(COIN)} s={26} />} />
    <Tabs items={[['big', 'The big ones'], ...(Room.roomsOn() ? [['friends', 'With friends', Room.L.room ? 1 : 0] as [Tab, string, number]] : []), ['cart', 'The cart']]} value={tab} set={setTab} />
    {tab === 'friends' ? <Friends off={!can.ok} /> : tab === 'big' ? <>
      {!won && <Panel cls="shares"><p>Four go together, and everybody has a job. You can see what it is going to do, so talk it over, and then all move at once. The village will lend you three good people.</p><div class="row"><Btn onClick={() => open(() => <How />)}>How does it work?</Btn></div></Panel>}
      {!can.ok && <Panel><Lock>{can.why}.</Lock>{!g.s.path.id && g.combatLevel(true) >= RAID_AT && <Btn kind="gold" onClick={() => go('path')}>Choose a hero path</Btn>}</Panel>}
      <div class="biglist">{RAIDS.map((r) => <Card r={r} key={r.id} off={!can.ok} />)}</div>
      {won > 0 && <div class="row centre"><Btn onClick={() => open(() => <How />)}>How does it work?</Btn></div>}
    </> : <Cart />}
  </>
}
// ---------------------------------------------------------------- with friends
const LINK = () => location.href.split('#')[0]
const copied = (t: string, what: string) => navigator.clipboard?.writeText(t).then(() => { play('tap'); toast({ tone: 'good', text: `${what} copied`, key: 'copied' }) }).catch(() => toast({ tone: 'bad', text: 'It could not be copied here', key: 'copied' }))
const WHO = [['code', 'Friends', 'Only people you give the code to'], ['clan', 'My clan', 'Anybody in your clan can walk in'], ['all', 'Anybody', 'Whoever is about can walk in']] as const
function Friends({ off }: { off: boolean }) {
  const g = useGame(), me = g.s.scores, room = Room.L.room, [code, setCode] = useState(''), [busy, setBusy] = useState(false), [raid, setRaid] = useState(''), [stars, setStars] = useState(1), [who, setWho] = useState<'code' | 'clan' | 'all'>(g.s.clan ? 'clan' : 'code')
  useEffect(() => { const t = setInterval(() => { if (!document.hidden && !Room.L.room) void Room.hello() }, 15_000); return () => clearInterval(t) }, [])
  const doing = async (what: () => Promise<unknown>) => { if (busy) return; setBusy(true); await what(); setBusy(false) }
  if (!me) return <Join why="Your friends need to know who you are, so choose a name first. It takes a moment." onDone={() => { Room.L.asked = 0; void Room.hello(true) }} />
  if (off) return <Panel><p>Raids open at combat level {RAID_AT}, and you need a hero path. Then you can go with your friends.</p></Panel>
  if (room) return <Waiting room={room} />
  const mine = RAIDS.filter((r) => M.isOpen(g, r)), r = RAID[raid] ?? mine[mine.length - 1], top = M.starsOpen(g, r.id), n = Math.min(stars, top), fires = Room.L.fires ?? []
  return <div class="stack">
    <Panel title="A friend gave me a code"><form class="findhero" onSubmit={(e) => { e.preventDefault(); if (code.length === 4) void doing(() => Room.ask(O.joinRaid(g, { code }))) }}><input id="raid-code" type="text" inputMode="text" autocomplete="off" autocapitalize="characters" spellcheck={false} maxLength={4} placeholder="ABCD" aria-label="Raid code" value={code} onInput={(e) => setCode(e.currentTarget.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4))} /><Btn kind="gold" off={busy || code.length !== 4} onClick={() => void doing(() => Room.ask(O.joinRaid(g, { code })))}>Join them</Btn></form></Panel>
    <Panel title="Call a raid"><p class="dim">You get a code to give to your friends. Up to four of you go, and somebody from the village fills any empty place.</p>
      <div class="callwho">{mine.map((x) => <button type="button" key={x.id} class={x === r ? 'on' : ''} onClick={() => { setRaid(x.id); play('tap') }}><Art k={x.art} s={74} /><b>{x.boss}</b></button>)}</div>
      <div class="starpick">{Array.from({ length: STARS }, (_, i) => i + 1).map((k) => <button type="button" key={k} class={k === n ? 'on' : ''} disabled={k > top} onClick={() => { setStars(k); play('tap') }}>{k > top ? <Icon n="lock" s={20} /> : <b>{k}</b>}<small>star{k === 1 ? '' : 's'}</small></button>)}</div>
      <h3>Who may come?</h3><div class="whopick">{WHO.filter(([k]) => k !== 'clan' || g.s.clan).map(([k, t, d]) => <button type="button" key={k} class={k === who ? 'on' : ''} onClick={() => { setWho(k); play('tap') }}><b>{t}</b><small>{d}</small></button>)}</div>
      <Btn kind="gold huge" off={busy} onClick={() => void doing(() => Room.ask(O.openRaid(g, r.id, n, who), 'horn'))}>Blow the horn</Btn></Panel>
    <Panel title="Fires burning now" right={<Btn onClick={() => { play('tap'); void doing(() => Promise.all([Room.hello(true), wait(500)])) }} off={busy}>{busy ? 'Looking' : 'Look again'}</Btn>}>
      {Room.L.lost > 0 && !Room.L.fires ? <p class="no">Nobody is answering. It will try again by itself.</p> : fires.length ? <div class="list">{fires.map((f) => { const x = RAID[f.raid]; return x && <div class="rowcard" key={f.id}><Art k={x.art} s={58} /><span><b>{f.host}</b><small>{x.boss}, {f.stars} star{f.stars === 1 ? '' : 's'}. {f.n} of {PARTY} there{f.clan ? ', from your clan' : ''}</small></span><Btn kind="gold" off={busy} onClick={() => void doing(() => Room.ask(O.joinRaid(g, { room: f.id })))}>Join</Btn></div> })}</div> : <p class="dim">Nobody is waiting just now. Call one yourself, and send a friend the code.</p>}</Panel>
  </div>
}
function Waiting({ room }: { room: O.RaidRoom }) {
  const r = RAID[room.raid], here = room.seats.length, text = `Come and help me beat ${r.boss} in Starmend. Open the game, choose Raids, then With friends, and put in this code: ${room.code}`, can = typeof navigator.share === 'function'
  const share = async () => { try { await navigator.share({ title: 'Starmend', text, url: LINK() }) } catch (e) { if ((e as Error).name !== 'AbortError') void copied(`${text}\n${LINK()}`, 'Message') } }
  return <Panel cls="fire" title={r.boss} right={<Stars n={room.stars} of={room.stars} />}>
    <div class="raidhead" style={{ backgroundImage: artUrl(`regions/${r.region}`) }}><Art k={r.art} s={190} /></div>
    <p>Give this code to your friends.</p><button type="button" class="thecode" title="Copy the code" onClick={() => void copied(room.code, 'Code')}>{room.code}</button>
    <div class="row centre">{can && <Btn onClick={() => void share()}>Send it to a friend</Btn>}<Btn onClick={() => void copied(`${text}\n${LINK()}`, 'Message')}>Copy a message</Btn></div>
    <div class="fourpick">{Array.from({ length: PARTY }, (_, i) => { const s = room.seats[i]; return <div key={i} class={s ? (s.seat === room.mine ? 'me' : '') : 'free'}>{s ? <><Art k={s.info!.art} s={86} /><b>{s.seat === room.mine ? 'You' : s.name}</b><RoleTag role={PATH[s.info!.path].role} s={20} />{!s.here && <small>Gone quiet</small>}</> : <><Icon n="plus" s={34} /><b>Empty</b><small>Or somebody from the village</small></>}</div> })}</div>
    {Room.L.lost > 1 && <p class="no">Nobody is answering. Trying again.</p>}
    {room.host ? <Btn kind="gold huge" onClick={() => void Room.setOff()}>{here === PARTY ? 'Off we go' : `Off we go, the ${here === 1 ? 'one' : here === 2 ? 'two' : 'three'} of us`}</Btn> : <p class="saying">Waiting for {room.caller} to say when.</p>}
    <div class="row centre"><Btn onClick={() => { Room.leave(); play('tap') }}>Leave</Btn></div>
  </Panel>
}
function Card({ r, off }: { r: Raid; off: boolean }) {
  const g = app.g, on = M.isOpen(g, r), best = g.s.raid.best[r.id] ?? 0, got = r.loot.filter((id) => M.owned(g, id)).length, shut = !on || off
  return <button type="button" class={`bigcard ${shut ? 'shut' : ''}`} style={{ backgroundImage: artUrl(`regions/${r.region}`) }} disabled={shut} onClick={() => open(() => <Party id={r.id} />)}>
    <Art k={r.art} s="100%" cls={on ? '' : 'unseen'} /><span class="bw"><small>{r.name}, level {r.level}</small><b>{r.boss}</b><span>{on ? r.line : `Opens at combat level ${M.opensAt(r)}.`}</span>{on && <span class="bs"><Stars n={best} /><small>{got} of {r.loot.length} pieces</small>{!off && M.chestWaits(g, r.id) && <em class="cta">Chest ready</em>}</span>}</span>
  </button>
}
function Cart() {
  const g = app.g, n = g.count(COIN)
  return <><p class="dim">The quartermaster picks up whatever gets dropped. Everything on the cart can be bought with Muster Coins, once you have beaten the one it belonged to. Coins are only ever won.</p>
    {RAIDS.map((r) => { const s = RAID_SETS.find((x) => x.raid === r.id)!, price = piecePrice(r), beat = !!g.s.raid.won[r.id], worn = s.parts.filter((p) => Object.values(g.s.equip).includes(p)).length
      return <Panel key={r.id} title={`From ${r.boss}`} right={<small class="dim">{r.loot.filter((id) => M.owned(g, id)).length} of {r.loot.length}</small>}>
        <div class="stock">{r.loot.map((id) => { const d = ITEMS[id], own = M.owned(g, id); return <button type="button" key={id} class={`ware ${rar(d.rarity)} ${own ? 'spent' : ''}`} onClick={() => open(() => <Buy id={id} />)}><Art k={d.icon} s={62} cls={beat || own ? '' : 'unseen'} /><span class="rn">{d.name}</span><small>{d.equip!.passiveText}</small><small>{own ? 'Yours' : beat ? <span class={n >= price ? '' : 'no'}><Coins n={price} s={18} /></span> : <><Icon n="lock" s={13} /> Beat it once</>}</small></button> })}</div>
        <div class={`setbox ${worn === s.parts.length ? 'on' : ''}`}><b>{s.name} set</b> {worn}/{s.parts.length} worn<br />{s.text}</div></Panel> })}
  </>
}
function Buy({ id }: { id: string }) {
  const g = useGame(), d = ITEMS[id], p = PIECES.find((x) => x.id === id)!, r = RAID[p.raid], own = M.owned(g, id), price = piecePrice(r), beat = !!g.s.raid.won[p.raid]
  return <Sheet title={<span class={rar(d.rarity)}><span class="rn">{d.name}</span></span>} icon={d.icon} foot={own ? <Btn kind="gold" onClick={() => open(() => <ItemSheet id={id} />)}>Look at it</Btn> : <Btn kind="gold" off={!beat || g.count(COIN) < price} onClick={() => { if (act(M.buyPiece(g, id), 'coins')) { saveNow(); toast({ tone: 'gold', icon: d.icon, text: d.name, sub: 'Yours, with a little straw on it', key: id }) } }}>Buy for <Coins n={price} s={18} /></Btn>}>
    <p class="lore">{d.desc}</p><p class="passive">{d.equip!.passiveText}</p><p class="dim">Needs {Object.entries(d.equip!.req).map(([k, v]) => `${k[0].toUpperCase()}${k.slice(1)} ${v}`).join(', ')}. {own ? 'You have one.' : beat ? `You have ${fmt(g.count(COIN))} coins.` : `Beat ${r.boss} once, and it goes on the cart for you.`}</p>
  </Sheet>
}
function How() {
  useGame()
  return <Sheet wide title="How a raid works" icon="raids/horn">
    <ul class="howlist"><li>Everybody chooses at the same time, and then it does what it said it would.</li><li>Your hero path decides your job, and gives you three moves that nobody else has.</li><li>When it winds up for something enormous, knock it. If you all knock hard enough, it stops.</li><li>If somebody goes down, help them up. You only lose if all four are down at once.</li><li>Nobody is really hurt, nothing is used up, and losing costs nothing.</li></ul>
    <h3>Four jobs</h3><div class="list">{(Object.keys(ROLES) as (keyof typeof ROLES)[]).map((k) => <div class="rowcard" key={k}><Art k={ROLES[k].icon} s={46} /><span><b>{ROLES[k].name}</b><small>{ROLES[k].text}</small></span></div>)}</div>
    <h3>What it might do</h3><div class="list">{Object.entries(KINDS).map(([k, x]) => <div class="rowcard" key={k}><Art k={`raids/${k}`} s={46} /><span><b>{x.name}</b><small>{x.hint}</small></span></div>)}</div>
  </Sheet>
}
