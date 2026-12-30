import { useEffect, useState } from 'preact/hooks'
import { BADGES, CHESTS, COLOURS, HALL, HALL_COST, HALL_ROOM, HALL_TOP, taskOf } from '../../data/clans'
import { ITEMS } from '../../data/items'
import * as C from '../../engine/clan'
import * as O from '../../engine/online'
import { play } from '../../audio/sound'
import { Asking, Chests, ClanBadge, Stale, useShared } from '../clanbits'
import { dur, fmt, full } from '../format'
import { Art, artUrl, Bar, Btn, Empty, Head, Icon, ModList, Panel, Sheet, Tabs } from '../kit'
import { act, app, close, go, open, saveNow, toast, useGame } from '../store'
import { ask, chestsOf, dayLeft, sync, T, weekLeft } from '../together'
import { Portrait } from './character'
import { Join, place, Rival } from './scores'
import { Trophies, War } from './war'

type Tab = 'today' | 'war' | 'boss' | 'hall' | 'members' | 'table'
const words = (stat: string, n: number) => taskOf(stat).text.replace('#', full(n))
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

export function Clan() {
  const g = app.g, me = g.s.scores, st = useShared(), c = st?.clan
  const [tab, setTab] = useState<Tab>((['war', 'boss', 'hall', 'members', 'table'] as string[]).includes(app.arg) ? app.arg as Tab : 'today')
  const top = (kids: preact.ComponentChildren) => <Head region="halls/clan" icon={g.s.clan ? undefined : 'items/last_lantern'} title={g.s.clan?.name ?? 'Clans'} sub={g.s.clan ? undefined : 'Up to twenty friends, one badge, and something new to do together every day.'} right={kids}>{null}</Head>
  if (!me) return <>{top(null)}<Join why="Clans go by the name you have on the Hi Scores, so choose that first. It takes a moment." onDone={() => void sync(true)} /><Promise_ /></>
  if (!st) return <>{top(null)}<Asking /></>
  if (!c) return <>{top(null)}<Stale /><Chests list={chestsOf('clan')} /><Start /></>
  const left = chestsOf('clan').length
  return <>
    <section class="clanhead" style={{ backgroundImage: artUrl('halls/clan') }}>
      <ClanBadge badge={c.badge} colour={c.colour} s={104} crown={c.last?.rank === 1} />
      <div class="named"><h1>{c.name}</h1><p>{c.members.length} of {st.limits.members} members{c.rank ? `, ${place(c.rank)} this week with ${full(c.points)} points` : ''}</p>
        <div class="row"><Btn kind="gold" onClick={() => open(() => <Invite />)}>Invite a friend</Btn><Btn kind="icon" title={c.leader ? 'Run the clan' : 'Clan choices'} onClick={() => open(() => <Drawer />)}><Icon n="more" /></Btn></div></div>
    </section>
    <Stale />
    <Tabs items={[['today', 'Today', left], ...(c.war ? [['war', 'War', c.leader ? c.war.asked.length : 0] as [Tab, string, number]] : []), ['boss', 'Giant'], ['hall', 'Hall'], ['members', 'Members'], ['table', 'Best clans']]} value={tab} set={setTab} />
    {tab === 'today' ? <><Chests list={chestsOf('clan')} /><Today c={c} /></> : tab === 'war' && c.war ? <><Chests list={chestsOf('clan').filter((x) => x.id.startsWith('w:'))} /><War c={c} w={c.war} /></> : tab === 'boss' ? <Giant c={c} /> : tab === 'hall' ? <Hall c={c} lim={st.limits} /> : tab === 'members' ? <Members c={c} /> : <Table />}
  </>
}
/** what a clan is, for somebody who has not seen one */
const Promise_ = () => <Panel title="What a clan does"><ul class="tellme">
  <li><Art k="skills/woodcutting" s={40} /><span><b>Three tasks a day</b><small>The same three for the whole clan, new every 24 hours. Everybody’s work adds up.</small></span></li>
  <li><Art k="items/casket_2" s={40} /><span><b>A chest for everybody who helped</b><small>Finish all three on several days in one week, and the chests get better.</small></span></li>
  <li><Art k="monsters/mossback" s={40} /><span><b>One giant a week</b><small>As strong as whoever is fighting it, so everybody’s wins count the same.</small></span></li>
  <li><Art k="items/ancient_cog" s={40} /><span><b>A hall of your own</b><small>Built together over months. Every room makes the whole clan a little better.</small></span></li>
  <li><Art k="items/moon_honey" s={40} /><span><b>Miss a day, and nothing is lost</b><small>There is one chest fewer. That is all that ever happens.</small></span></li>
</ul></Panel>

// ---------------------------------------------------------------- without a clan
function Start() {
  const g = app.g, [code, setCode] = useState(''), [busy, setBusy] = useState(false)
  const [list, setList] = useState<O.OpenClan[] | null | undefined>(undefined)
  useEffect(() => { let on = true; O.openClans().then((x) => { if (on) setList(x) }, () => { if (on) setList(null) }); return () => { on = false } }, [])
  const join = async (by: { code: string } | { name: string }) => { if (busy) return; setBusy(true); const r = await ask(O.joinClan(g, by), 'quest'); setBusy(false); if (r?.clan) toast({ tone: 'gold', big: true, icon: BADGES[r.clan.badge], text: `Welcome to ${r.clan.name}`, sub: r.clan.waits ? 'What you do counts for them from tomorrow' : 'Today’s tasks are waiting' }) }
  return <>
    <div class="two">
      <Panel title="A friend gave you a code"><form class="findhero" onSubmit={(e) => { e.preventDefault(); if (code.trim()) void join({ code }) }}><label class="field">Clan code<input id="clan-code" value={code} maxLength={12} autoComplete="off" autoCapitalize="characters" spellcheck={false} onInput={(e) => setCode(e.currentTarget.value.toUpperCase())} /></label><Btn kind="gold" off={busy || code.trim().length < 4} onClick={() => void join({ code })}>Join</Btn></form></Panel>
      <Panel title="Or start your own"><p class="dim">Give it a name and a badge. Then send your friends the code.</p><Btn kind="gold" onClick={() => open(() => <Make />)}>Start a clan</Btn></Panel>
    </div>
    <Promise_ />
    <Panel title="Clans anybody can join">{list === undefined ? <p class="dim">Having a look round.</p> : list === null ? <p class="dim">The list cannot be read just now.</p> : !list.length ? <p class="dim">There are none yet. If you start one, you can choose to let anybody in.</p>
      : <div class="list two-up">{list.map((x) => <div class="rowcard" key={x.name}><button type="button" class="plain" onClick={() => open(() => <Card name={x.name} />)}><ClanBadge badge={x.badge} colour={x.colour} s={44} /><span><b>{x.name}</b><small>{x.members} {x.members === 1 ? 'member' : 'members'}</small></span></button><Btn off={busy} onClick={() => void join({ name: x.name })}>Join</Btn></div>)}</div>}</Panel>
  </>
}
/** choosing a picture and a colour */
function Pick({ badge, colour, set }: { badge: number; colour: number; set: (b: number, c: number) => void }) {
  return <>
    <h3>Colour</h3><div class="cpick" role="group" aria-label="Colour">{COLOURS.map((x, i) => <button type="button" key={x.name} title={x.name} aria-label={x.name} aria-pressed={i === colour} class={i === colour ? 'on' : ''} style={{ '--a': x.a, '--b': x.b }} onClick={() => set(badge, i)} />)}</div>
    <h3>Badge</h3><div class="skillpick" role="group" aria-label="Badge">{BADGES.map((k, i) => <button type="button" key={k} title={ITEMS[k.slice(6)]?.name ?? 'Badge'} aria-label={ITEMS[k.slice(6)]?.name ?? 'Badge'} aria-pressed={i === badge} class={i === badge ? 'on' : ''} onClick={() => set(i, colour)}><Art k={k} s={38} /></button>)}</div>
  </>
}
const tidy = (n: string) => n.replace(/[^A-Za-z0-9 _-]/g, '').slice(0, 16)
function Make() {
  const g = app.g, [name, setName] = useState(''), [[b, k], set] = useState<[number, number]>([Math.floor(Math.random() * BADGES.length), Math.floor(Math.random() * COLOURS.length)]), [busy, setBusy] = useState(false)
  const make = async () => { if (busy || name.trim().length < 3) return; setBusy(true); const r = await ask(O.makeClan(g, name.trim(), b, k), 'quest'); setBusy(false); if (r?.clan) { open(() => <Invite first />) } }
  return <Sheet title="Start a clan" icon="items/last_lantern" foot={<Btn kind="gold" off={busy || name.trim().length < 3} onClick={() => void make()}>{busy ? 'One moment' : 'Start the clan'}</Btn>}>
    <form onSubmit={(e) => { e.preventDefault(); void make() }}><div class="makerow"><ClanBadge badge={b} colour={k} s={92} /><label class="field">What is it called?<input id="clan-name" value={name} maxLength={16} autoComplete="off" autoCapitalize="words" onInput={(e) => setName(tidy(e.currentTarget.value))} /><small>3 to 16 letters and numbers. Everybody can see it, so please keep it kind.</small></label></div></form>
    <Pick badge={b} colour={k} set={(x, y) => { set([x, y]); play('tap') }} />
  </Sheet>
}
const LINK = () => location.href.split('#')[0]
function Invite({ first }: { first?: boolean }) {
  useGame()
  const c = T.state?.clan
  if (!c) return <Sheet title="Invite a friend" icon="items/scroll"><p>You are not in a clan.</p></Sheet>
  const text = `Join my clan ${c.name} in Starmend. Open the game, choose Clan, and put in this code: ${c.code}`
  const copy = (t: string, what: string) => navigator.clipboard?.writeText(t).then(() => { play('tap'); toast({ tone: 'good', text: `${what} copied`, key: 'copied' }) }).catch(() => toast({ tone: 'bad', text: 'It could not be copied here', key: 'copied' }))
  const share = async () => { try { await navigator.share({ title: 'Starmend', text, url: LINK() }) } catch (e) { if ((e as Error).name !== 'AbortError') void copy(`${text}\n${LINK()}`, 'Message') } }
  return <Sheet title={first ? `${c.name} is ready` : 'Invite a friend'} icon={BADGES[c.badge]} foot={<>{typeof navigator.share === 'function' && <Btn kind="gold" onClick={() => void share()}>Send it to a friend</Btn>}<Btn kind={typeof navigator.share === 'function' ? '' : 'gold'} onClick={() => void copy(`${text}\n${LINK()}`, 'Message')}>Copy a message</Btn></>}>
    <p>This is your clan’s code. Anybody who has it can join.</p>
    <button type="button" class="thecode" title="Copy the code" onClick={() => void copy(c.code, 'Code')}>{c.code}</button>
    <ol class="howto"><li>Your friend opens the game.</li><li>They choose More, then Clan.</li><li>They put in the code and press Join.</li></ol>
  </Sheet>
}
/** the leader’s choices, and the way out for everybody */
function Drawer() {
  const g = useGame(), c = T.state?.clan, [name, setName] = useState(c?.name ?? ''), [look, setLook] = useState<[number, number]>([c?.badge ?? 0, c?.colour ?? 0]), [sure, setSure] = useState(false), [busy, setBusy] = useState(false)
  if (!c) return <Sheet title="Clan" icon="items/last_lantern"><p>You are not in a clan.</p></Sheet>
  const change = async (x: Parameters<typeof O.changeClan>[1], done: string) => { if (busy) return; setBusy(true); const r = await ask(O.changeClan(g, x)); setBusy(false); if (r) toast({ tone: 'good', text: done, key: 'clan' }) }
  const leave = async () => { setBusy(true); const r = await ask(O.leaveClan(g)); setBusy(false); if (r) { close(); toast({ tone: 'plain', text: `You have left ${c.name}` }) } }
  const moved = look[0] !== c.badge || look[1] !== c.colour
  return <Sheet title={c.name} icon={BADGES[c.badge]}>
    {c.leader && <>
      <div class="makerow"><ClanBadge badge={look[0]} colour={look[1]} s={84} /><form class="findhero" onSubmit={(e) => { e.preventDefault(); void change({ name: name.trim() }, 'Name changed') }}><label class="field">Clan name<input value={name} maxLength={16} autoComplete="off" onInput={(e) => setName(tidy(e.currentTarget.value))} /></label><Btn off={busy || name.trim().length < 3 || name.trim() === c.name} onClick={() => void change({ name: name.trim() }, 'Name changed')}>Change</Btn></form></div>
      <Pick badge={look[0]} colour={look[1]} set={(x, y) => { setLook([x, y]); play('tap') }} />
      {moved && <Btn kind="gold" off={busy} onClick={() => void change({ badge: look[0], colour: look[1] }, 'New badge up')}>Put up this badge</Btn>}
      <h3>Who can join</h3>
      <div class="row chips"><button type="button" class={c.open ? '' : 'on'} onClick={() => { if (c.open) void change({ open: false }, 'Only with the code now') }}>Only with the code</button><button type="button" class={c.open ? 'on' : ''} onClick={() => { if (!c.open) void change({ open: true }, 'Anybody can join now') }}>Anybody</button></div>
      <p class="row"><span class="dim">The code is <b class="gold2">{c.code}</b></span><Btn kind="sm" off={busy} onClick={() => void change({ code: true }, 'The old code no longer works')}>Make a new one</Btn></p>
    </>}
    <h3>Leaving</h3><p class="dim">{c.members.length === 1 ? 'You are the only one here, so the clan and its hall go when you do.' : 'What the hall gives you stops when you go. Chests you have already earned are still yours.'}{c.leader && c.members.length > 1 ? ' The member who has been here longest becomes the leader.' : ''}</p>
    {sure ? <div class="row"><Btn kind="red" off={busy} onClick={() => void leave()}>Yes, leave {c.name}</Btn><Btn onClick={() => setSure(false)}>Stay</Btn></div> : <Btn onClick={() => setSure(true)}>Leave the clan</Btn>}
  </Sheet>
}

// ---------------------------------------------------------------- today
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
function Today({ c }: { c: O.Clan }) {
  const today = c.week.length - 1, [k, n] = CHESTS[c.tier]
  return <>
    <Panel title="Today’s tasks" right={<small class="timer"><Icon n="clock" s={15} />New ones in {dur(dayLeft())}</small>}>
      {c.waits && <p class="lockline"><Icon n="clock" s={15} />You helped another clan today, so what you do counts for this one from tomorrow.</p>}
      <div class="tasks">{c.tasks.map((t) => { const w = taskOf(t.stat), got = t.mine >= t.need; return <div class={`task3 ${t.finished ? 'done' : ''}`} key={t.no}>
        <button type="button" class="plain" onClick={() => w.go[0] === 'clan' ? go('clan', 'boss') : go(...w.go)} title="Show me where"><Art k={w.icon} s={56} /><span><b>{cap(words(t.stat, t.goal))}</b><Bar pct={(t.done / t.goal) * 100} cls="gold tall" label="The clan">{full(Math.min(t.done, t.goal))} of {full(t.goal)}</Bar></span></button>
        <p class={got ? 'ok' : 'dim'}>{got ? <><Icon n="check" s={15} />{t.finished ? 'Done, and you have your share' : 'Your share is safe: a chest is yours when this is finished'}</> : t.finished ? `Finished. ${full(t.need - t.mine)} more from you today still earns the chest` : `You: ${full(t.mine)} of the ${full(t.need)} that earns you a chest`}</p>
      </div> })}</div>
      <p class="dim centre">It all adds up by itself, whatever you were going to do anyway. Miss a day and nothing is lost.</p>
    </Panel>
    <Panel title="This week" right={<small class="dim">{full(c.points)} points</small>}>
      <ol class="weekrow">{DAYS.map((d, i) => { const x = c.week[i]; return <li key={d} class={`${i === today ? 'now' : ''} ${x === 3 ? 'all' : ''}`}><b>{d}</b><span class="pips star">{[0, 1, 2].map((q) => <i key={q} class={x !== undefined && q < x ? 'on' : ''} />)}</span></li> })}</ol>
      <div class="rowcard"><Art k={`items/${k}`} s={48} /><span><b>Today’s chests: {ITEMS[k].name}{n > 1 ? ` and ${n - 1 === 1 ? 'another' : `${n - 1} more`}` : ''}</b><small>{c.tier >= 4 ? 'As good as they get. New week, fresh start.' : `Finish all three on ${wholeLeft(c)}, and they get better for the rest of the week.`}</small></span></div>
    </Panel>
  </>
}
/** how many more whole days until the chests go up */
const wholeLeft = (c: O.Clan) => { const now = c.week.slice(0, -1).filter((n) => n === 3).length, next = 2 * c.tier - 1, n = Math.max(1, next - now); return n === 1 ? 'one more day' : `${n} more days` }

// ---------------------------------------------------------------- the week's giant
function Giant({ c }: { c: O.Clan }) {
  const g = app.g, b = c.boss, m = C.giantNow(g), foe = C.giantFoe(g), on = g.s.task?.kind === 'dungeon' && g.s.task.id === 'giant', v = g.validate({ kind: 'dungeon', id: 'giant' }), got = b.mine >= b.need
  const by = [...c.members].filter((x) => x.blows > 0).sort((x, y) => y.blows - x.blows)
  return <>
    <section class="quarry giantq" style={{ backgroundImage: artUrl(`regions/${m.region}`) }}>
      <div class="named"><small>This week’s giant · gone in {dur(weekLeft())}</small><h1>{m.name}</h1><p>{m.boss!.title}</p><span class="pips star big">{[1, 2, 3, 4, 5].map((q) => <i key={q} class={q < b.star || (q === b.star && b.beaten) ? 'on' : ''} />)}</span></div>
      <Art k={m.art} s={280} />
    </section>
    <Panel title={b.beaten && b.star >= 5 ? 'Down for good, until next week' : `Star ${b.star} of 5`} right={<small class="dim">{full(Math.max(0, b.goal - b.done))} wins to go</small>}>
      <Bar cls="red tall" pct={100 - Math.min(100, (b.done / b.goal) * 100)} label="Its strength">{full(Math.max(0, b.goal - b.done))} of {full(b.goal)}</Bar>
      <p class={`centre ${got ? 'ok' : 'dim'}`}>{got ? <><Icon n="check" s={15} /> Your share of this star is safe.</> : `You: ${full(b.mine)} of the ${full(b.need)} ${b.need === 1 ? 'win that earns' : 'wins that earn'} you a share of this star.`}</p>
      <p class="dim centre">Every fight you win is one blow for the clan. {m.name} fights you at your own strength: level {foe.level}, {fmt(foe.hp)} health. Win, and it gets up again. It ends when you fall or call it a day, and it carries on while you are away.</p>
      <div class="row centre"><Btn kind="gold huge" off={!v.ok && !on} onClick={() => { if (on) return go('combat'); if (act(g.start({ kind: 'dungeon', id: 'giant' }), 'boss')) go('combat') }}>{on ? 'Back to the fight' : `Fight ${m.name}`}</Btn></div>{!v.ok && !on && <p class="dim centre">{v.why}</p>}
      {m.boss!.tips.map((t) => <p class="tip" key={t}><Icon n="check" s={14} /> {t}</p>)}
    </Panel>
    <Panel title="Wins this week">{by.length ? <ol class="board">{by.map((x, i) => <li key={x.name}><button type="button" class={x.you ? 'you' : ''} onClick={() => open(() => <Rival name={x.name} />)}><b class="rk">{i + 1}</b><Portrait s={38} of={x} /><span><strong>{x.name}</strong></span><span class="mark"><b>{full(x.blows)}</b><small>{x.blows === 1 ? 'win' : 'wins'}</small></span></button></li>)}</ol> : <p class="dim">Nobody yet. The first blow is always the loudest.</p>}</Panel>
  </>
}

// ---------------------------------------------------------------- the hall
function Hall({ c, lim }: { c: O.Clan; lim: O.Shared['limits'] }) {
  const g = app.g, done = C.hallTotal(g.s.clan?.hall ?? {}), mine = Math.max(0, lim.mine - c.sent[0]), all = Math.max(0, lim.all - c.sent[1]), can = Math.min(mine, all)
  return <>
    <Panel title="The hall" right={<small class="dim">{done} of {HALL_TOP} built</small>}>
      <Bar pct={(done / HALL_TOP) * 100} cls="gold tall" label="The hall">{done === HALL_TOP ? 'Every room, all the way to the roof' : `${Math.floor((done / HALL_TOP) * 100)}%`}</Bar>
      <p class="dim centre">{can ? `Send things you have made or found. You can send ${mine} more ${mine === 1 ? 'load' : 'loads'} today.` : mine ? 'The builders have all that they can use today.' : 'You have sent all that you can today. The builders thank you, and are sitting down.'} What is built is for everybody in the clan, all the time.</p>
    </Panel>
    {c.war && <Trophies w={c.war} />}
    <div class="hallrooms">{HALL.map((r) => { const [lv, n] = c.hall[r.id] ?? [0, 0], cost = C.roomCost(lv), have = C.loadsOf(g, r).reduce((t, x) => t + x.loads, 0); return <Panel key={r.id} cls={`hroom ${lv ? 'built' : ''}`} title={<><Art k={r.icon} s={40} />{r.name}</>} right={<span class="pips">{HALL_COST.map((_, i) => <i key={i} class={i < lv ? 'on' : ''} />)}</span>}>
      <p class="dim">{r.text}</p>{lv > 0 && <ModList mods={r.mods} scale={lv} />}
      {cost === undefined ? <p class="ok">Finished. They have hung a picture of you all over the door.</p> : <>
        <Bar pct={(n / cost) * 100} cls="gold tall" label={r.name}>{full(n)} of {full(cost)} loads</Bar>
        <div class="row between"><small class="dim">{r.wants}{lv === 0 ? <>. Gives <ModList mods={r.mods} /></> : null}</small><Btn kind={have && can ? 'gold' : ''} off={!can || !have} onClick={() => open(() => <Send room={r.id} />)}>{have ? 'Send' : 'Nothing to send'}</Btn></div></>}
    </Panel> })}</div>
  </>
}
function Send({ room }: { room: string }) {
  const g = useGame(), r = HALL_ROOM[room], st = T.state, c = st?.clan, list = C.loadsOf(g, r).filter((x) => x.loads > 0), [id, setId] = useState(''), [n, setN] = useState(0), [busy, setBusy] = useState(false)
  if (!c || !st) return <Sheet title={r.name} icon={r.icon}><p>You are not in a clan.</p></Sheet>
  const [lv, got] = c.hall[r.id] ?? [0, 0], cost = C.roomCost(lv) ?? 0, x = list.find((q) => q.id === id) ?? list[0]
  const most = x ? Math.min(x.loads, cost - got, st.limits.mine - c.sent[0], st.limits.all - c.sent[1]) : 0, k = Math.max(1, Math.min(n || most, most))
  const send = async () => {
    if (!x || busy || most < 1) return
    setBusy(true)
    const s = await ask(O.sendLoads(g, room, k), 'coins')
    setBusy(false)
    if (!s) return
    if (s.took) C.payLoads(g, x.id, x.per, s.took)
    saveNow(); setN(0)
    if (s.rose) { play('quest'); toast({ tone: 'gold', big: true, icon: r.icon, text: r.name, sub: `Level ${lv + 1}, thanks to everybody` }) } else toast({ tone: 'good', icon: r.icon, text: `${s.took} ${s.took === 1 ? 'load' : 'loads'} sent`, key: 'loads' })
    if ((s.clan?.sent[0] ?? 99) >= s.limits.mine || s.rose) close()
  }
  return <Sheet title={r.name} icon={r.icon} foot={x && most > 0 ? <Btn kind="gold" off={busy} onClick={() => void send()}>{busy ? 'One moment' : `Send ${k} ${k === 1 ? 'load' : 'loads'}`}</Btn> : undefined}>
    <Bar pct={(got / cost) * 100} cls="gold tall" label={r.name}>{full(got)} of {full(cost)} loads</Bar>
    {!list.length ? <p class="dim">You have nothing that it needs just now. It wants {r.wants.toLowerCase()}.</p> : most < 1 ? <p class="dim">That is all for today. Come back tomorrow.</p> : <>
      <h3>What to send</h3>
      <div class="list sendlist">{list.map((q) => <button type="button" key={q.id} class={`rowcard ${q === x ? 'on' : ''}`} aria-pressed={q === x} onClick={() => { setId(q.id); setN(0) }}><Art k={ITEMS[q.id]?.icon ?? 'items/gold'} s={40} /><span><b>{q.id === 'gold' ? 'Gold' : ITEMS[q.id].name}</b><small>{fmt(q.per)} make a load. You have enough for {fmt(q.loads)}</small></span></button>)}</div>
      <h3>How much</h3>
      <div class="rankpick"><Btn kind="icon" title="Fewer" off={k <= 1} onClick={() => setN(k - 1)}>−</Btn><div><b>{k} {k === 1 ? 'load' : 'loads'}</b><small>{fmt(k * x!.per)} {x!.id === 'gold' ? 'gold' : ITEMS[x!.id].name}</small></div><Btn kind="icon" title="More" off={k >= most} onClick={() => setN(k + 1)}>+</Btn></div>
      <p class="dim centre">Things you have locked in the bank are never offered. What you send is gone from your bank.</p></>}
  </Sheet>
}

// ---------------------------------------------------------------- members, and other clans
const ago = (ms: number) => { const d = Date.now() + T.drift - ms; return d < 900_000 ? 'playing now' : d < 86_400_000 ? `here ${dur(d).split(' ')[0]} ago` : d < 172_800_000 ? 'here yesterday' : `here ${Math.floor(d / 86_400_000)} days ago` }
function Members({ c }: { c: O.Clan }) {
  const g = app.g
  return <Panel title="Members" right={<Btn kind="sm" onClick={() => open(() => <Invite />)}>Invite</Btn>}>
    <div class="list">{c.members.map((x) => <div class={`rowcard member ${x.you ? 'on' : ''}`} key={x.name}><button type="button" class="plain" onClick={() => open(() => <Rival name={x.name} />)}><Portrait s={46} of={x} /><span><b>{x.name}{x.leader ? <em class="tagc">Leader</em> : null}</b><small>Total level {full(x.level)}, {x.you ? 'that is you' : ago(x.seen)}</small></span></button>
      <span class="pips star" title={`${x.today.length} of today’s tasks helped with`}>{[1, 2, 3].map((q) => <i key={q} class={x.today.length >= q ? 'on' : ''} />)}</span>
      {c.leader && !x.you && <Btn kind="icon" title={`${x.name}: choices`} onClick={() => open(() => <Manage name={x.name} g={g} />)}><Icon n="more" /></Btn>}</div>)}</div>
    <p class="dim centre">The three lights are today’s tasks. One is lit when somebody has done their share of it.</p>
    {c.members.length === 1 && <Empty icon="items/horn_whistle">It is only you so far. The tasks are sized for one, and grow as people join.</Empty>}
  </Panel>
}
function Manage({ name, g }: { name: string; g: typeof app.g }) {
  const [what, setWhat] = useState<'' | 'out' | 'leader'>(''), [busy, setBusy] = useState(false)
  const send = async () => { setBusy(true); const r = await ask(O.changeClan(g, what === 'out' ? { out: name } : { leader: name })); setBusy(false); if (r) { close(); toast({ tone: 'plain', text: what === 'out' ? `${name} is out of the clan, and the code has changed` : `${name} leads the clan now` }) } }
  return <Sheet title={name} icon="items/scroll">{what ? <><p>{what === 'out' ? `Ask ${name} to leave? They cannot come back, and the clan gets a new code.` : `Make ${name} the leader? You stay in the clan, and only they can change things.`}</p><div class="row"><Btn kind={what === 'out' ? 'red' : 'gold'} off={busy} onClick={() => void send()}>{what === 'out' ? 'Yes, ask them to leave' : 'Yes, make them leader'}</Btn><Btn onClick={() => setWhat('')}>No</Btn></div></> : <div class="row"><Btn onClick={() => setWhat('leader')}>Make them leader</Btn><Btn onClick={() => setWhat('out')}>Ask them to leave</Btn></div>}</Sheet>
}
const BOARDS: [string, string, string][] = [['week', 'This week', 'Points for tasks and giants since Monday.'], ['lastweek', 'Last week', 'How last week finished. The winner wears a crown.'], ['hall', 'Halls', 'The most rooms built.'], ['days', 'Whole days', 'Days with all three tasks finished, ever.']]
function Table() {
  const g = app.g, [b, setB] = useState('week'), [from, setFrom] = useState(1), [d, setD] = useState<{ key: string; r: Awaited<ReturnType<typeof O.readClans>> | null } | null>(null)
  const key = `${b} ${from}`
  useEffect(() => { let on = true; O.readClans(g, b, from).then((r) => { if (on) setD({ key, r }) }, () => { if (on) setD({ key, r: null }) }); return () => { on = false } }, [key])
  const r = d?.r, unit = b === 'hall' ? 'levels' : b === 'days' ? 'days' : 'points'
  return <Panel title="Best clans"><div class="row chips scroll">{BOARDS.map(([k, t]) => <button type="button" key={k} class={k === b ? 'on' : ''} onClick={() => { setB(k); setFrom(1) }}>{t}</button>)}</div>
    <p class="dim">{BOARDS.find(([k]) => k === b)![2]}</p>
    {!d ? <p class="dim centre">Counting.</p> : !r ? <p class="dim centre">Nobody is answering just now.</p> : !r.rows.length ? <Empty icon="season/cup_1">Nobody is on this one yet. First place is empty.</Empty>
      : <ol class={`board clans ${d.key === key ? '' : 'stale'}`}>{r.rows.map((x) => <li key={x.name}><button type="button" class={x.you ? 'you' : ''} onClick={() => open(() => <Card name={x.name} />)}><b class={`rk r${x.rank}`}>{full(x.rank)}</b><ClanBadge badge={x.badge} colour={x.colour} s={36} crown={b === 'lastweek' && x.rank === 1} /><span><strong>{x.name}</strong><small>{x.members} {x.members === 1 ? 'member' : 'members'}</small></span><span class="mark"><b>{fmt(x.score)}</b><small>{unit}</small></span></button></li>)}</ol>}
    {r && r.me && !r.rows.some((x) => x.you) ? <p class="centre">You are {place(r.me)}. <button type="button" class="link" onClick={() => setFrom(Math.max(1, r.me! - 12))}>Find us</button></p> : null}
    {r && r.all > 25 && <div class="row centre pager"><Btn off={from === 1} onClick={() => setFrom(Math.max(1, from - 25))}>Up 25</Btn><Btn off={from + 25 > r.all} onClick={() => setFrom(from + 25)}>Down 25</Btn></div>}
  </Panel>
}
/** another clan, as anybody may see it */
function Card({ name }: { name: string }) {
  const g = useGame(), [c, setC] = useState<O.ClanCard | null | undefined>(undefined), [lost, setLost] = useState(false), [told, setTold] = useState(0), [busy, setBusy] = useState(false)
  useEffect(() => { let on = true; O.readClan(name).then((x) => { if (on) setC(x) }, () => { if (on) setLost(true) }); return () => { on = false } }, [name])
  if (lost) return <Sheet title={name} icon="season/cup_3"><p>Nobody is answering just now.</p></Sheet>
  if (c === undefined) return <Sheet title={name} icon="items/last_lantern"><p class="dim">Having a look.</p></Sheet>
  if (c === null) return <Sheet title={name} icon="season/cup_3"><p>That clan is not here any more.</p></Sheet>
  const ours = T.state?.clan, hall = Object.values(c.hall).reduce((t, [n]) => t + n, 0)
  const join = async () => { setBusy(true); const r = await ask(O.joinClan(g, { name: c.name }), 'quest'); setBusy(false); if (r?.clan) { close(); go('clan') } }
  return <Sheet title={c.name} icon={BADGES[c.badge]} foot={ours?.name === c.name || !g.s.scores ? undefined : <>{c.open && !ours && g.s.scores && <Btn kind="gold" off={busy} onClick={() => void join()}>Join this clan</Btn>}{g.s.scores && ours?.name !== c.name && <Btn kind="sm" off={told === 2} onClick={() => { if (!told) setTold(1); else { setTold(2); O.reportClan(g, c.name).then((r) => toast({ tone: r.ok ? 'plain' : 'bad', text: r.ok ? 'Thank you. It will be looked at' : r.why }), () => { setTold(0); toast({ tone: 'bad', text: 'Nobody is answering' }) }) } }}>{told === 2 ? 'Name reported' : told ? 'Report it: the name is rude' : 'Report this name'}</Btn>}</>}>
    <div class="makerow"><ClanBadge badge={c.badge} colour={c.colour} s={84} /><span><b>{full(c.points)} points this week</b><br /><small class="dim">{full(c.days)} whole {c.days === 1 ? 'day' : 'days'} ever, {hall} of {HALL_TOP} rooms built. {c.open ? 'Anybody can join.' : 'You need a code to join.'}</small></span></div>
    <h3>Members</h3><ol class="board">{(c.members ?? []).map((x) => <li key={x.name}><button type="button" onClick={() => open(() => <Rival name={x.name} />)}><Portrait s={38} of={x} /><span><strong>{x.name}</strong>{x.leader && <small>Leader</small>}</span><span class="mark"><b>{full(x.level)}</b><small>total</small></span></button></li>)}</ol>
  </Sheet>
}
