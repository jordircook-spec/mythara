/** The Pet Ring: a bout, the three you send into it, and the stall beside the gate. */
import { useEffect, useRef, useState } from 'preact/hooks'
import { against, BUILDS, COLLAR, COLLARS, CUPS, cupOf, fightingOf, isLent, KINDS, LENT, LENT_BY, NATURES, RIVAL, TREAT, TRICK_2, type Kind, type Nature } from '../../data/arena'
import { PET, PET_MAX } from '../../data/meta'
import * as A from '../../engine/arena'
import * as O from '../../engine/online'
import { play } from '../../audio/sound'
import { fmt } from '../format'
import { Art, artUrl, Bar, Btn, Empty, Gold, Head, Icon, ModList, Panel, rar, Sheet, Tabs } from '../kit'
import { act, app, bump, close, go, open, saveNow, toast, useGame } from '../store'
import { scoresOn } from './scores'
import { T } from '../together'

export const Ribbons = ({ n, s = 20 }: { n: number; s?: number }) => <span class="gold ribbons"><Art k="arena/ribbon" s={s} />{fmt(n)}</span>
export const NatureTag = ({ n, s = 24 }: { n: Nature; s?: number }) => <span class="nature" style={{ '--n': NATURES[n].colour }}><Art k={`arena/${n}`} s={s} />{NATURES[n].name}</span>
const petOf = (id: string) => (LENT_BY[id] ?? PET[id]) as { name: string; icon: string; desc: string; rarity?: string }

// ---------------------------------------------------------------- a bout being watched
interface Live { of: number; who: A.Against; b: A.Bout; view: { me: A.Side; them: A.Side }; say: string; prize: A.Prize | null; words: { won: string; lost: string } | null }
let live: Live | null = null
/** kept for as long as the game is open: somebody who likes to watch likes to watch every time */
const taste = { auto: false, fast: false }
const copy = (b: A.Bout) => structuredClone({ me: b.me, them: b.them })
const mineNow = () => (live && live.of === app.g.s.created ? live : null)
export const boutOn = () => !!mineNow() && !mineNow()!.prize
export function start(who: A.Against, them: A.Side, words: Live['words'] = null) {
  const g = app.g, b = A.bout(A.mySide(g), them, (Math.random() * 0xffffffff) >>> 0)
  live = { of: g.s.created, who, b, view: copy(b), say: 'before' in who ? '' : `${them.name} sends in ${A.front(them).name}.`, prize: null, words }
  play('ring')
  go('arena')
}
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, taste.fast ? ms * 0.42 : ms))
const PACE: Record<A.Beat['what'], number> = { move: 560, hurt: 470, heal: 470, miss: 560, dazed: 640, lucky: 760, faint: 700, in: 560 }
const HOW = { hit: '', strong: 'That one really landed.', weak: 'It hardly felt that.', burn: 'Still smouldering.', hex: 'And there it is.', thorns: 'Prickles.', shell: 'The shell takes it.' }

interface Pop { id: number; who: A.Who; text: string; tone: string }
let pid = 0
function Bout() {
  const l = mineNow()!, b = l.b, [, set] = useState(0), again = () => set((x) => x + 1)
  const st = useRef({ busy: false, pose: { me: '', them: '' } as Record<A.Who, string>, pops: [] as Pop[], gone: false, sure: false }).current
  useEffect(() => { st.gone = false; return () => { st.gone = true } }, [])
  const pop = (who: A.Who, text: string, tone: string) => { const p = { id: ++pid, who, text, tone }; st.pops = [...st.pops.slice(-5), p]; setTimeout(() => { st.pops = st.pops.filter((x) => x !== p); if (!st.gone) again() }, 900) }
  const show = async (beats: A.Beat[]) => {
    for (const e of beats) {
      if (st.gone) break
      const s = l.view[e.who], x = A.front(s)
      if (e.what === 'move') { l.say = e.kind === 'strike' ? `${x.name} strikes.` : e.kind === 'guard' ? `${x.name} braces for it.` : `${x.name}: ${e.name}!`; st.pose[e.who] = e.kind === 'guard' || e.kind === 'shell' || e.kind === 'thorns' || e.kind === 'dodge' || e.kind === 'mend' ? 'puff' : 'lunge'; play(e.kind === 'strike' ? 'hit' : e.kind === 'burn' ? 'fire' : e.kind === 'guard' || e.kind === 'shell' || e.kind === 'thorns' ? 'block' : e.kind === 'mend' ? 'eat' : 'special') }
      else if (e.what === 'hurt') { if (e.how !== 'shell') x.hp = Math.max(0, x.hp - e.n); pop(e.who, e.how === 'shell' ? `${e.n} soaked` : `${e.crit ? 'Right on the nose! ' : ''}−${e.n}`, e.how === 'strong' || e.crit ? 'big' : e.how === 'weak' || e.how === 'shell' ? 'small' : ''); st.pose[e.who] = 'hurt'; if (HOW[e.how]) l.say = e.how === 'burn' ? `${x.name} is still smouldering.` : HOW[e.how]; play(e.crit || e.how === 'strong' || e.how === 'hex' ? 'crit' : e.how === 'shell' ? 'block' : 'hurt') }
      else if (e.what === 'heal') { const y = s.team[e.at]; y.hp = Math.min(y.max, y.hp + e.n); pop(e.who, `+${e.n}`, 'good'); if (e.at !== s.at) l.say = `${y.name} feels better.` }
      else if (e.what === 'miss') { l.say = `${x.name} is not there any more.`; pop(e.who, 'Missed', 'small'); st.pose[e.who] = 'dodge'; play('miss') }
      else if (e.what === 'dazed') { l.say = `${x.name} is seeing stars, and does nothing at all.`; st.pose[e.who] = 'dizzy' }
      else if (e.what === 'lucky') { l.say = `${x.name} should be down, and is not. Clover!`; pop(e.who, 'Lucky!', 'good'); play('rare') }
      else if (e.what === 'faint') { x.hp = 0; x.fx = {}; l.say = `${x.name} has had enough, and goes for a lie down.`; st.pose[e.who] = 'down'; play('death') }
      else if (e.what === 'in') { s.at = e.to; l.say = `${s.team[e.to].name} steps in.`; st.pose[e.who] = 'enter'; play('whoosh') }
      again()
      await wait(PACE[e.what])
      st.pose[e.who] = e.what === 'faint' ? 'down' : ''
    }
    l.view = copy(b)
    if (A.needsNext(b)) st.pose.me = 'down'
  }
  const done = () => { if (l.prize) return; l.prize = A.settle(app.g, b, l.who); play(l.prize.win ? (l.prize.cup !== undefined ? 'level' : 'quest') : 'bad'); saveNow(); bump() }
  const turn = async (m: A.Move) => { if (st.busy || b.over || A.needsNext(b)) return; st.busy = true; st.sure = false; await show(A.play(b, m, A.think(b, 'them'))); st.busy = false; if (b.over) done(); if (!st.gone) again() }
  const next = async (i: number) => { if (st.busy || !A.needsNext(b)) return; st.busy = true; await show(A.sendIn(b, i)); st.busy = false; if (!st.gone) again() }
  // watching: the same head for tactics as the other side has
  useEffect(() => { if (!taste.auto || st.busy || b.over) return; const t = setTimeout(() => { if (A.needsNext(b)) void next(A.best(b, 'me')); else void turn(A.think(b, 'me')) }, taste.fast ? 120 : 420); return () => clearTimeout(t) })
  // left in the middle of a turn: it was worked out already, so it is only caught up with
  useEffect(() => { l.view = copy(b); if (b.over) done(); again() }, [])
  const me = A.front(l.view.me), them = A.front(l.view.them), pick = A.needsNext(b) && !st.busy
  const how = (n: Nature) => { const k = against(n, them.nature); return k > 1.1 ? <em class="up">Strong</em> : k < 0.8 ? <em class="down">Weak</em> : null }
  return (
    <div class="boutpage">
      <div class="ringview" style={{ backgroundImage: artUrl('halls/ring') }}>
        {(['them', 'me'] as const).map((w) => { const s = l.view[w], x = A.front(s); return <div class={`corner ${w}`} key={w}>
          <div class="plate"><header><Art k={s.art} s={34} /><b>{x.name}</b><small>Lv {x.level}</small></header><Bar pct={(x.hp / x.max) * 100} cls={`hpb ${x.hp / x.max < 0.25 ? 'low' : x.hp / x.max < 0.55 ? 'mid' : ''}`} label={`${x.name} health`}>{fmt(x.hp)} / {fmt(x.max)}</Bar><div class="marks"><NatureTag n={x.nature} s={20} /><Marks f={x} rally={s.rally} /></div></div>
          <div class="stand"><div class={`beast ${st.pose[w]}`} key={`${w}${s.at}`}><Art k={x.icon} s="100%" cls={w === 'them' ? 'flip' : ''} />{x.collar && <Art k={COLLAR[x.collar].icon} s="30%" cls="worn" />}</div>{st.pops.filter((p) => p.who === w).map((p) => <b class={`bpop ${p.tone}`} key={p.id}>{p.text}</b>)}</div>
          <div class="bench">{s.team.map((y, i) => <i key={i} class={`${i === s.at ? 'at' : ''} ${y.hp <= 0 ? 'out' : ''}`} title={`${y.name}, level ${y.level}`}><Art k={y.icon} s={30} /></i>)}</div>
        </div> })}
      </div>
      <p class="saying" role="status">{l.prize ? (l.prize.win ? `${b.them.name} has nobody left. You win.` : 'All three of yours have had enough. They will be fine after a biscuit.') : pick ? 'Who is next?' : l.say}</p>
      {l.prize ? <After l={l} /> : <>
        {pick ? <div class="moves next">{b.me.team.map((y, i) => <button type="button" key={i} disabled={y.hp <= 0} onClick={() => void next(i)}><Art k={y.icon} s={52} /><span><b>{y.name}</b><small>{y.hp > 0 ? `${fmt(y.hp)} of ${fmt(y.max)}` : 'Lying down'}</small></span>{how(y.nature)}</button>)}</div>
          : <div class={`moves ${st.busy || taste.auto ? 'hold' : ''}`}>
            <button type="button" disabled={st.busy || taste.auto} onClick={() => void turn({ do: 'strike' })}><Art k={`arena/${me.nature}`} s={40} /><span><b>Strike</b><small>A good honest hit</small></span>{how(me.nature)}</button>
            {fightingOf(me.id)!.tricks.map(([kind, name], i) => { const t = me.tricks[i], shut = !t; return <button type="button" key={kind} class="trick" disabled={st.busy || taste.auto || shut || t.wait > 0} onClick={() => void turn({ do: 'trick', i })}><span class="tk"><Icon n={shut ? 'lock' : 'star'} s={22} />{t && t.wait > 0 && <b>{t.wait}</b>}</span><span><b>{name}</b><small>{shut ? `Learned at level ${TRICK_2}` : KINDS[kind].text}</small></span>{t && harms(kind) ? how(me.nature) : null}</button> })}
            <button type="button" disabled={st.busy || taste.auto} onClick={() => void turn({ do: 'guard' })}><Art k="items/steel_shield" s={40} /><span><b>Brace</b><small>Takes less, and tricks rest quicker</small></span></button>
          </div>}
        {!pick && <div class="swaps">{l.view.me.team.map((y, i) => i === l.view.me.at ? null : <button type="button" key={i} disabled={st.busy || taste.auto || y.hp <= 0} onClick={() => void turn({ do: 'swap', to: i })}><Art k={y.icon} s={40} /><span><b>{y.hp > 0 ? `Swap to ${y.name}` : `${y.name} is lying down`}</b><Bar pct={(y.hp / y.max) * 100} cls="mini green" /></span>{y.hp > 0 && how(y.nature)}</button>)}</div>}
        <div class="row centre"><Btn kind={taste.auto ? 'gold' : ''} onClick={() => { taste.auto = !taste.auto; play('tap'); again() }}>{taste.auto ? 'Let me choose' : 'Let them get on with it'}</Btn><Btn kind={taste.fast ? 'gold' : ''} onClick={() => { taste.fast = !taste.fast; play('tap'); again() }}>{taste.fast ? 'Normal speed' : 'Faster'}</Btn><Btn off={st.busy} onClick={() => { if (!st.sure) { st.sure = true; again(); return } b.over = 'loss'; done() }}>{st.sure ? 'Yes, give up' : 'Give up'}</Btn></div>
      </>}
    </div>
  )
}
const harms = (k: Kind) => !['shell', 'mend', 'thorns', 'dodge'].includes(k)
const Marks = ({ f, rally }: { f: A.Fighter; rally: number }) => <>{([[f.fx.burn, 'Burning', 'ember'], [f.fx.hex, `Hexed, ${f.fx.hex?.n}`, 'shade'], [f.fx.weak, 'Weakened', 'tide'], [f.fx.thorns, 'Prickly', 'leaf'], [f.fx.shell, `Shell ${f.fx.shell}`, 'craft'], [f.fx.dodge, 'Ready to dodge', 'shade'], [f.fx.daze, 'Seeing stars', 'star'], [rally > 0, 'Cheered on', 'star']] as [unknown, string, Nature][]).filter(([on]) => on).map(([, t, n]) => <span class="mark2" key={t} style={{ '--n': NATURES[n].colour }}>{t}</span>)}</>
function After({ l }: { l: Live }) {
  const p = l.prize!, g = app.g, cup = p.cup !== undefined ? CUPS[p.cup] : null, friend = 'player' in l.who, back = () => { live = null; bump() }
  return <Panel cls={`afterbout ${p.win ? 'won' : ''}`} title={p.win ? cup ? `${cup.name} is yours` : 'Well fought' : 'Not this time'}>
    {l.words && <p class="said">{p.win ? l.words.won : l.words.lost}</p>}
    {cup && <div class="keepsake"><Art k={cup.icon} s={110} /><span><small>For good</small><b>{cup.prize}</b>{p.pet && <small>{PET[p.pet].name} the tortoise has come home with you.</small>}</span></div>}
    <div class="leaves">{p.ribbons > 0 && <Ribbons n={p.ribbons} s={28} />}{p.gold > 0 && <Gold n={p.gold} s={26} />}<span class="xpgain"><Art k="items/feather" s={28} />+{fmt(p.xp)} XP for each of your pets</span></div>
    {p.run !== undefined && <p>{p.win ? `That is ${p.run} in a row.${p.best ? ` Level ${g.s.arena.best} is the best you have beaten.` : ''}` : p.run > 0 ? `You had won ${p.run} in a row.` : ''}</p>}
    {p.win && !friend && !('rival' in l.who) && !p.ribbons && <p class="dim">Today’s ribbons are all won. More tomorrow. Your pets still learn.</p>}
    {!p.win && <p class="dim">Losing costs nothing. Try a different three, or a collar, or put somebody in the practice yard.</p>}
    <div class="row">{'villager' in l.who ? <Btn kind="gold" onClick={() => start({ villager: true }, A.challenger(g))}>{p.win ? 'Next, please' : 'Try somebody else'}</Btn> : !p.win && 'rival' in l.who ? <Btn kind="gold" onClick={() => { const r = RIVAL[(l.who as { rival: string }).rival]; start(l.who, A.rivalSide(r.id), r) }}>Try again</Btn> : null}<Btn kind={'villager' in l.who || (!p.win && !friend) ? '' : 'gold'} onClick={back}>Back to the ring</Btn></div>
  </Panel>
}

// ---------------------------------------------------------------- before a bout
const Row = ({ s }: { s: A.Side }) => <div class="lineup">{s.team.map((x, i) => <div key={i}><Art k={x.icon} s={74} />{x.collar && <Art k={COLLAR[x.collar].icon} s={26} cls="tagged" />}<b>{x.name}</b><small>Level {x.level}</small><NatureTag n={x.nature} s={18} /></div>)}</div>
export function Meet({ who, them, words, said }: { who: A.Against; them: A.Side; words?: Live['words']; said?: string }) {
  const g = useGame(), mine = A.mySide(g), a = A.sideLevel(mine), z = A.sideLevel(them), lent = mine.team.some((x) => isLent(x.id))
  return <Sheet wide title={<>{them.name}<small>{'rival' in who ? CUPS[cupOf(who.rival)].name : 'player' in who ? 'A real player’s team' : 'From the village'}</small></>} foot={<><Btn kind="gold huge" onClick={() => { close(); start(who, them, words ?? null) }}>Into the ring</Btn><Btn onClick={() => { close(); go('arena', 'team') }}>Change my team</Btn></>}>
    <div class="meethead"><Art k={them.art} s={120} />{said && <p class="said">{said}</p>}</div>
    <Row s={them} /><p class="versusline"><span>against</span></p><Row s={mine} />
    <p class={z > a * 1.12 + 1 ? 'no' : 'dim'}>{z > a * 1.12 + 1 ? 'They have a good deal more practice than yours.' : z > a * 1.04 + 1 ? 'They are a little ahead of yours.' : z < a * 0.8 ? 'Yours should manage this one.' : 'An even match.'}{lent ? ' You are borrowing from the ring until you have three pets of your own.' : ''}</p>
  </Sheet>
}
const meetRival = (id: string) => { const r = RIVAL[id]; open(() => <Meet who={{ rival: id }} them={A.rivalSide(id)} words={r} said={r.before} />) }

// ---------------------------------------------------------------- the page
type Tab = 'ring' | 'team' | 'stall' | 'friends'
export function Arena() {
  const g = app.g, a = g.s.arena, [tab, setTab] = useState<Tab>((['team', 'stall', 'friends'] as string[]).includes(app.arg) ? app.arg as Tab : 'ring')
  if (mineNow()) return <Bout key={live!.b.seed} />
  const cups = A.cupsWon(g), next = A.nextRival(g), at = next ? cupOf(next.id) : -1
  return <>
    <Head region="halls/ring" icon="arena/ribbon" title="The Pet Ring" sub={cups === CUPS.length ? 'All six cups are yours. The village still wants a go.' : `Behind the mill. ${cups} of ${CUPS.length} cups won.`} right={<Ribbons n={a.ribbons} s={26} />} />
    <Tabs items={[['ring', 'Bouts'], ['team', 'My team'], ['stall', 'Stall and yard'], ...(scoresOn() ? [['friends', 'Friends’ teams'] as ['friends', string]] : [])]} value={tab} set={setTab} />
    {tab === 'ring' && <>
      {a.won + a.lost === 0 && <Panel cls="shares"><p>Two sides of three, one turn at a time. Pick a good match, save your tricks, and swap when it is going badly. Nobody is ever hurt. They only get tired.</p><Btn onClick={() => open(() => <How />)}>Who is strong against whom?</Btn></Panel>}
      {next && <Panel title={CUPS[at].name} right={<Art k={CUPS[at].icon} s={54} />}><p class="dim">{CUPS[at].text} The cup is worth having: {CUPS[at].prize.toLowerCase()}.</p>
        <div class="list">{CUPS[at].rivals.map((r) => { const beat = !!a.beat[r.id], on = next.id === r.id; return <button type="button" class={`rowcard ${on ? 'on' : beat ? 'spent' : ''}`} disabled={!beat && !on} key={r.id} onClick={() => meetRival(r.id)}><Art k={r.art} s={54} cls={beat || on ? '' : 'faded'} /><span><b>{r.who}</b><small>{beat ? 'Beaten. Have another go for practice' : on ? r.before : 'Waiting for their turn'}</small></span><span class="minis">{r.team.map(([p], i) => <Art k={PET[p].icon} s={32} key={i} cls={beat || on ? '' : 'unseen'} />)}</span>{on && <em class="cta">Next</em>}</button> })}</div></Panel>}
      <Panel title="Anybody from the village" right={<small class="dim">{A.paidLeft(g) ? `${A.paidLeft(g)} more ${A.paidLeft(g) === 1 ? 'win pays' : 'wins pay'} ribbons today` : 'Today’s ribbons are won'}</small>}><p>{a.run ? `You have won ${a.run} in a row, and they are getting better.` : 'There is always somebody who thinks that theirs is the best. Win, and the next one is a little harder.'}{a.best ? ` Your best is level ${a.best}.` : ''}</p><Btn kind="gold" onClick={() => open(() => <Meet who={{ villager: true }} them={A.challenger(g)} />)}>Who wants a go?</Btn></Panel>
      <Panel title="The shelf"><div class="cupshelf">{CUPS.map((c, i) => { const got = c.rivals.every((r) => a.beat[r.id]); return <button type="button" key={c.id} class={got ? 'got' : ''} onClick={() => open(() => <CupSheet n={i} />)}><Art k={c.icon} s={78} cls={got ? '' : 'unseen'} /><b>{c.name}</b><small>{got ? c.prize : `${c.rivals.filter((r) => a.beat[r.id]).length} of ${c.rivals.length}`}</small></button> })}</div><Btn onClick={() => open(() => <How />)}>Who is strong against whom?</Btn></Panel>
    </>}
    {tab === 'team' && <Team />}
    {tab === 'stall' && <Stall />}
    {tab === 'friends' && <Friends />}
  </>
}
function CupSheet({ n }: { n: number }) {
  const g = useGame(), c = CUPS[n], got = c.rivals.every((r) => g.s.arena.beat[r.id])
  return <Sheet title={<>{c.name}<small>{got ? 'Yours' : 'Not yours yet'}</small></>} icon={c.icon}><p class="lore">{c.text}</p><h3>{got ? 'For as long as it is on your shelf' : 'What it is worth'}</h3><p>{c.prize}</p><ModList mods={c.mods} />
    <div class="list">{c.rivals.map((r) => <button type="button" class="rowcard" key={r.id} disabled={!A.canFace(g, r.id)} onClick={() => meetRival(r.id)}><Art k={r.art} s={46} cls={A.canFace(g, r.id) ? '' : 'faded'} /><span><b>{r.who}</b><small>{g.s.arena.beat[r.id] ? 'Beaten' : A.canFace(g, r.id) ? 'Your next bout' : 'Not yet'}</small></span></button>)}</div></Sheet>
}
function How() {
  useGame()
  return <Sheet title="Who is strong against whom" icon="arena/star"><div class="list">{(Object.keys(NATURES) as Nature[]).map((n) => <div class="rowcard" key={n}><Art k={`arena/${n}`} s={46} /><span><b style={{ color: NATURES[n].colour }}>{NATURES[n].name}</b><small>{NATURES[n].text}</small></span></div>)}</div>
    <h3>In a bout</h3><ul class="howlist"><li>A strong match hits half as hard again. A weak one hits a third less.</li><li>Tricks need a rest after you use them. Bracing makes them ready sooner.</li><li>Swapping takes your turn, but it clears away burns and hexes.</li><li>Pets learn a second trick at level {TRICK_2}.</li><li>Collars, treats and the practice yard are at the stall.</li></ul></Sheet>
}

function Team() {
  const g = app.g, t = A.teamOf(g)
  return <><p class="dim">The first one goes in first. Tap a place to change who is in it. Being on the team does not stop anybody from being out with you.</p>
    <div class="teamrow">{t.map((id, i) => { const f = A.fighter(id, A.levelOf(g, id), A.wearing(g, id))!, x = fightingOf(id)!, p = petOf(id), lent = isLent(id), top = A.fighter('biscuit', f.level)!; return <Panel cls={`tcard ${p.rarity ? rar(p.rarity as 'rare') : ''}`} key={`${i}${id}`}>
      <button type="button" class="who3" onClick={() => open(() => <Pick i={i} />)}><b class="place">{i + 1}</b><Art k={p.icon} s={120} /><span><b class="rn">{p.name}</b><small>Level {f.level}{lent ? ', lent by the ring' : ''}</small></span></button>
      <div class="row centre"><NatureTag n={x.nature} /><span class="dim">{BUILDS[x.build].name}</span></div>
      <table class="stats powers"><tbody><tr><th>Health</th><td>{fmt(f.max)}</td><td><Bar pct={(f.max / top.max) * 70} cls="mini green" /></td></tr><tr><th>Hits for</th><td>{fmt(f.atk)}</td><td><Bar pct={(f.atk / top.atk) * 62} cls="mini gold" /></td></tr><tr><th>Speed</th><td>{fmt(f.spd)}</td><td><Bar pct={(f.spd / top.spd) * 50} cls="mini" /></td></tr></tbody></table>
      <ul class="tricks">{x.tricks.map(([k, name], j) => <li key={k} class={j && f.level < TRICK_2 ? 'shut' : ''}><b>{name}</b><small>{j && f.level < TRICK_2 ? `At level ${TRICK_2}` : KINDS[k].text}</small></li>)}</ul>
      <div class="row centre"><Btn kind="sm" onClick={() => open(() => <Pick i={i} />)}>Change</Btn>{!lent && <Btn kind="sm" onClick={() => open(() => <CollarFor pet={id} />)}>{f.collar ? <><Art k={COLLAR[f.collar].icon} s={22} /> {COLLAR[f.collar].name}</> : 'Give a collar'}</Btn>}</div>
    </Panel> })}</div></>
}
function Pick({ i }: { i: number }) {
  const g = useGame(), t = A.teamOf(g), all = [...A.pack(g).map((p) => p.id), ...(A.pack(g).length < 3 ? LENT.map((l) => l.id) : [])].sort((a, b) => A.levelOf(g, b) - A.levelOf(g, a))
  return <Sheet title={i ? i === 1 ? 'Second in' : 'Third in' : 'First in'} icon="arena/ribbon"><div class="list">{all.map((id) => { const p = petOf(id), x = fightingOf(id)!, at = t.indexOf(id); return <button type="button" class={`rowcard ${at === i ? 'on' : ''}`} key={id} onClick={() => { if (act(A.place(g, i, id), 'rustle')) { saveNow(); close() } }}><Art k={p.icon} s={56} /><span><b>{p.name}</b><small>Level {A.levelOf(g, id)}, {BUILDS[x.build].name.toLowerCase()}. {x.tricks.map(([, n]) => n).join(', ')}</small></span><NatureTag n={x.nature} s={20} />{at >= 0 && <em class="cta">{at === i ? 'Here' : at + 1}</em>}</button> })}</div>
    {A.pack(g).length < 3 && <p class="dim">The ring lends you somebody until you have three pets of your own. Pets turn up while you work, fight and explore.</p>}</Sheet>
}
function CollarFor({ pet }: { pet: string }) {
  const g = useGame(), on = A.wearing(g, pet), own = COLLARS.filter((c) => c.id in g.s.arena.collars)
  return <Sheet title={`A collar for ${petOf(pet).name}`} icon={petOf(pet).icon} foot={<Btn onClick={() => { close(); go('arena', 'stall') }}>See the stall</Btn>}>{own.length ? <div class="list">{own.map((c) => { const w = g.s.arena.collars[c.id]; return <button type="button" class={`rowcard ${w === pet ? 'on' : ''}`} key={c.id} onClick={() => { act(A.wear(g, c.id, w === pet ? '' : pet), 'rustle'); saveNow() }}><Art k={c.icon} s={50} /><span><b>{c.name}</b><small>{c.text}</small></span><small>{w === pet ? 'Wearing it' : w ? `On ${petOf(w).name}` : 'Spare'}</small></button> })}</div> : <p>You have no collars yet. They are sold at the stall, for ribbons.</p>}{on && <p class="dim">Tap it again to take it off.</p>}</Sheet>
}
function Stall() {
  const g = app.g, a = g.s.arena, slots = A.yardSlots(g), y = a.yard.filter((id) => id in g.s.pets)
  return <>
    <Panel title="The practice yard" right={<small class="dim">{y.length} of {slots}</small>}><p class="dim">Somebody in the yard goes on learning, whatever you are doing, even while the game is closed.</p>
      <div class="yardrow">{Array.from({ length: slots }, (_, i) => { const id = y[i]; return <button type="button" key={i} class={id ? 'busy' : ''} onClick={() => open(() => <Yard />)}>{id ? <><Art k={petOf(id).icon} s={84} /><b>{petOf(id).name}</b><small>Level {g.petLevel(id)}</small></> : <><Icon n="plus" s={34} /><small>Send somebody</small></>}</button> })}</div>
      {slots < 3 && <p class="dim">{slots === 1 ? 'Win the Harbour Cup for a second place.' : 'Win the Highland Cup for a third place.'}</p>}</Panel>
    <Panel title="The stall" right={<Ribbons n={a.ribbons} />}>
      <div class="stock"><button type="button" class="ware r-uncommon" onClick={() => open(() => <Treats />)}><Art k="arena/treat" s={56} /><span class="rn">A bag of treats</span><small>{fmt(TREAT.xp)} pet XP</small><small><span class={a.ribbons >= TREAT.price ? '' : 'no'}><Ribbons n={TREAT.price} s={18} /></span></small></button>
        {COLLARS.map((c) => { const own = c.id in a.collars; return <button type="button" class={`ware r-rare ${own ? 'spent' : ''}`} key={c.id} onClick={() => open(() => <CollarBuy id={c.id} />)}><Art k={c.icon} s={56} /><span class="rn">{c.name}</span><small>{c.text}</small><small>{own ? 'Yours' : <span class={a.ribbons >= c.price ? '' : 'no'}><Ribbons n={c.price} s={18} /></span>}</small></button> })}</div>
      <p class="dim">Ribbons are only ever won. They cannot be bought.</p></Panel></>
}
function CollarBuy({ id }: { id: string }) {
  const g = useGame(), c = COLLAR[id], own = id in g.s.arena.collars, w = g.s.arena.collars[id]
  return <Sheet title={c.name} icon={c.icon} foot={own ? <Btn kind="gold" onClick={() => { close(); go('arena', 'team') }}>Put it on somebody</Btn> : <Btn kind="gold" off={g.s.arena.ribbons < c.price} onClick={() => { act(A.buyCollar(g, id), 'coins'); saveNow() }}>Buy for <Ribbons n={c.price} s={18} /></Btn>}><p class="passive">{c.text}</p><p class="dim">{own ? (w ? `${petOf(w).name} is wearing it.` : 'Nobody is wearing it.') : 'One each. Any of your pets can wear it, one at a time.'}</p></Sheet>
}
function Treats() {
  const g = useGame(), l = A.pack(g).sort((a, b) => g.petLevel(b.id) - g.petLevel(a.id))
  return <Sheet title={<>Who is it for?<small>You have {fmt(g.s.arena.ribbons)} ribbons. A bag is {TREAT.price}</small></>} icon="arena/treat">{l.length ? <div class="list">{l.map((p) => { const lv = g.petLevel(p.id), a = 60 * (lv - 1) ** 2, b = 60 * lv ** 2; return <div class="rowcard" key={p.id}><Art k={p.icon} s={52} /><span><b>{p.name}</b><small>Level {lv}</small><Bar pct={lv >= PET_MAX ? 100 : ((g.s.pets[p.id] - a) / (b - a)) * 100} cls="mini gold" /></span><Btn kind="gold sm" off={g.s.arena.ribbons < TREAT.price || lv >= PET_MAX} onClick={() => { act(A.treat(g, p.id), 'eat'); saveNow() }}>Give</Btn></div> })}</div> : <p>You have no pets of your own yet. They turn up while you work, fight and explore. The ring’s own three are fed already.</p>}</Sheet>
}
function Yard() {
  const g = useGame(), y = g.s.arena.yard, l = A.pack(g).sort((a, b) => g.petLevel(b.id) - g.petLevel(a.id))
  return <Sheet title={<>The practice yard<small>{A.yardSlots(g) === 1 ? 'Room for one' : `Room for ${A.yardSlots(g)}`}</small></>} icon="items/feather">{l.length ? <div class="list">{l.map((p) => { const out = g.s.petOut.includes(p.id), on = y.includes(p.id); return <button type="button" class={`rowcard ${on ? 'on' : ''}`} disabled={out} key={p.id} onClick={() => { act(A.practise(g, p.id), 'rustle'); saveNow() }}><Art k={p.icon} s={52} /><span><b>{p.name}</b><small>Level {g.petLevel(p.id)}{out ? '. Out with you, and learning already' : ''}</small></span><small>{on ? 'Practising' : ''}</small></button> })}</div> : <p>You have no pets of your own yet. They turn up while you work, fight and explore.</p>}</Sheet>
}

// ---------------------------------------------------------------- real players' teams
const LOST = 'The ringmaster is not answering. Try again in a while.'
export const meetPlayer = (t: O.Team) => { const l = A.readTeam(t.team); if (!l.length) { toast({ tone: 'plain', text: `${t.name} has not sent a team yet` }); return } const n = (t.look?.skin ?? 0) % 12; open(() => <Meet who={{ player: t.name }} them={A.side(t.name, `people/hero_${n + 1}`, l)} words={{ won: `${t.name} will hear about this. Well, they will if you tell them.`, lost: `${t.name} was not even here, and won.` }} said="They picked this team themselves. It fights by its own head while they are away." />) }
export async function lookUpTeam(name: string) { try { const t = await O.readTeam(name); if (t) meetPlayer(t); else toast({ tone: 'plain', text: `${name} has not sent a team yet`, sub: 'They need to open the Pet Ring first' }) } catch (e) { toast({ tone: 'bad', text: (e as Error).message === '404' ? 'Friends’ teams are not switched on yet' : LOST }) } }
function Friends() {
  const g = app.g, me = g.s.scores, [l, setL] = useState<O.Team[] | null>(null), [bad, setBad] = useState<'' | 'lost' | 'none'>(''), [name, setName] = useState(''), [again, setAgain] = useState(0)
  const names = [...new Set([...(me?.friends ?? []), ...(T.state?.clan?.members.filter((m) => !m.you).map((m) => m.name) ?? [])])].slice(0, 49)
  useEffect(() => {
    let on = true
    if (!me) return
    setBad('')
    void (async () => { try { await O.post(g); const r = names.length ? await O.readTeams(names) : []; if (on) setL(r) } catch (e) { if (on) setBad((e as Error).message === '404' ? 'none' : 'lost') } })()
    return () => { on = false }
  }, [me?.name, names.join(), again, A.sentTeam(g).join()])
  if (!me) return <Panel title="Fight your friends’ teams"><p>Put your name on the Hi Scores, and your team is there for your friends to fight, and theirs for you.</p><Btn kind="gold" onClick={() => go('scores')}>Choose a name</Btn></Panel>
  if (bad) return <div class="empty"><Art k="arena/ribbon" s={72} /><p>{bad === 'none' ? 'Friends’ teams are not switched on yet. Everything else in the ring works.' : LOST}</p><Btn onClick={() => setAgain(again + 1)}>Try again</Btn></div>
  return <>
    <p class="dim">Your team is up on the board as {me.name}. Whoever you follow on the Hi Scores is here, with everybody in your clan.</p>
    {!l ? <div class="waiting" role="status"><Art k="arena/ribbon" s={72} /><p>Asking the ringmaster</p></div> : !l.length ? <Empty icon="arena/ribbon">{names.length ? 'None of them has sent a team yet. Tell them about the Pet Ring.' : 'You are not following anybody yet. Look somebody up below.'}</Empty>
      : <div class="list">{l.map((t) => { const x = A.readTeam(t.team), over = g.s.arena.over.includes(t.name); return <button type="button" class="rowcard" key={t.name} onClick={() => meetPlayer(t)}><Art k={`people/hero_${((t.look?.skin ?? 0) % 12) + 1}`} s={50} /><span><b>{t.name}</b><small>{over ? 'You have beaten this one' : `Level ${Math.round(x.reduce((a, [, n]) => a + n, 0) / Math.max(1, x.length))} on average`}</small></span><span class="minis">{x.map(([p], i) => <Art k={PET[p].icon} s={36} key={i} />)}</span><Icon n="right" /></button> })}</div>}
    <Panel title="Look for a team"><form class="findhero" onSubmit={(e) => { e.preventDefault(); if (name.trim()) void lookUpTeam(name.trim()) }}><label class="field">A player’s name<input id="team-find" value={name} maxLength={16} autoComplete="off" autoCapitalize="words" onInput={(e) => setName(e.currentTarget.value)} /></label><Btn kind="gold" off={!name.trim()} onClick={() => void lookUpTeam(name.trim())}>Look</Btn></form></Panel>
  </>
}
/** a win over the village still pays today, or a rival is waiting who is no better than the team */
export const ringWaits = () => { const g = app.g, r = A.nextRival(g); return A.pack(g).length > 0 && !!r && A.sideLevel(A.rivalSide(r.id)) <= A.sideLevel(A.mySide(g)) + 1 }
