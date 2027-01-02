import { useEffect, useState } from 'preact/hooks'
import { DEEDS } from '../../data/online'
import { SKILL_IDS, SKILLS } from '../../data/skills'
import * as O from '../../engine/online'
import type { SkillId } from '../../engine/types'
import { levelFor, TOP_LEVEL } from '../../engine/xp'
import { play } from '../../audio/sound'
import { fmt, full } from '../format'
import { Art, Btn, Empty, Head, Icon, Panel, Sheet, skillName, Tabs } from '../kit'
import { app, bump, close, go, open, saveNow, toast, useGame } from '../store'
import { Portrait } from './character'
import { forget, togetherOn } from '../together'
import { AskRace } from './races'
import { lookUpTeam } from './arena'
import { RuleMarks } from '../heroes'
import { RULE_BOARDS } from '../../data/rules'
import { readRules, ruled } from '../../engine/rules'

/** there are Hi Scores when there is somewhere to keep them, and the page is allowed to go there */
export const scoresOn = () => !!O.server() && !(window as unknown as { claude?: unknown }).claude
const DEED = Object.fromEntries(DEEDS.map((d) => [d.id, d]))
const HARD = Object.fromEntries(RULE_BOARDS.map((x) => [x.id, x]))
const isSkill = (b: string): b is SkillId => (SKILL_IDS as string[]).includes(b)
const nameOf = (b: string) => (b === 'overall' ? 'Overall' : b === 'week' ? 'This week' : b === 'lastweek' ? 'Last week' : isSkill(b) ? skillName(b) : HARD[b]?.name ?? DEED[b].name)
const iconOf = (b: string) => (isSkill(b) ? `skills/${b}` : DEED[b]?.icon ?? HARD[b]?.icon ?? 'season/cup_1')
const seen = (xp: number) => levelFor(xp, TOP_LEVEL)
const LOST = 'The scorekeeper is not answering. Everything you do is still counted on this device.'
export const place = (n: number) => { const t = n % 100, o = n % 10; return `${full(n)}${t > 10 && t < 14 ? 'th' : o === 1 ? 'st' : o === 2 ? 'nd' : o === 3 ? 'rd' : 'th'}` }
/** the big number and the small one beside a name */
function Mark({ b, score, tie }: { b: string; score: number; tie: number }) {
  if (b === 'overall' || b in HARD) return <span class="mark"><b>{fmt(score)}</b><small>{fmt(tie)} XP</small></span>
  if (isSkill(b)) return <span class="mark"><b>{seen(score)}</b><small>{fmt(score)} XP</small></span>
  if (b === 'climb' || b === 'lastclimb') return <span class="mark"><small>Floor</small><b>{score}</b></span>
  return <span class="mark"><b>{fmt(score)}</b><small>{DEED[b]?.unit ?? 'XP'}</small></span>
}
/** places on a board: the first three on a podium, and everybody else under it */
export const Standing = ({ rows, from, board }: { rows: O.Place[]; from: number; board: string }) => <>
  {from === 1 && rows.length >= 3 && <div class="podium">{[rows[1], rows[0], rows[2]].map((r) => <button type="button" key={r.name} class={`p${r.rank}${r.you ? ' you' : ''}`} onClick={() => open(() => <Rival name={r.name} />)}><Portrait s={r.rank === 1 ? 84 : 66} of={r} /><Art k={`season/cup_${r.rank}`} s={r.rank === 1 ? 54 : 44} /><strong>{r.name} <RuleMarks rules={readRules(r.look.rules ?? '')} fell={r.look.fell} s={18} /></strong>{board === 'one' && r.look.fell ? <em>Fell to {r.look.fell}</em> : r.look.title ? <em>{r.look.title}</em> : null}<Mark b={board} score={r.score} tie={r.tie} /></button>)}</div>}
  <ol class="board">{(from === 1 && rows.length >= 3 ? rows.slice(3) : rows).map((r) => <li key={r.name}><button type="button" class={r.you ? 'you' : ''} onClick={() => open(() => <Rival name={r.name} />)}><b class={`rk r${r.rank}`}>{full(r.rank)}</b><Portrait s={40} of={r} /><span><strong>{r.name} <RuleMarks rules={readRules(r.look.rules ?? '')} fell={r.look.fell} s={20} /></strong>{board === 'one' && r.look.fell ? <small>Fell to {r.look.fell}</small> : r.look.title ? <small>{r.look.title}</small> : null}</span><Mark b={board} score={r.score} tie={r.tie} /></button></li>)}</ol>
</>
/** how far off the next hero is, in words */
const gap = (b: string, mine: { score: number; tie: number }, a: { score: number; tie: number }) => {
  if (b === 'overall' || b in HARD) return a.score > mine.score ? `${full(a.score - mine.score)} ${a.score - mine.score === 1 ? 'level' : 'levels'}` : `${fmt(Math.max(1, a.tie - mine.tie))} XP`
  if (isSkill(b) || b === 'week' || b === 'lastweek') return `${fmt(a.score - mine.score)} XP`
  return a.score === mine.score ? 'nothing but who got there first' : `${full(a.score - mine.score)} ${DEED[b].unit === 'rank' ? 'ranks' : DEED[b].unit}`
}

export function Scores() {
  const g = app.g, me = g.s.scores
  const start = app.arg && (app.arg === 'friends' || app.arg === 'week' || isSkill(app.arg) || app.arg in DEED || app.arg in HARD) ? app.arg : 'overall'
  const [tab, setTab] = useState<'overall' | 'week' | 'skills' | 'deeds' | 'hard' | 'friends'>(isSkill(start) ? 'skills' : start in DEED ? 'deeds' : start in HARD ? 'hard' : start as 'overall')
  const [skill, setSkill] = useState<string>(isSkill(start) ? start : taskSkill())
  const [deed, setDeed] = useState(start in DEED ? start : 'bosses')
  const [rule, setRule] = useState(start in HARD ? start : ruled(g.s.rules)[0]?.id ?? 'one')
  const [last, setLast] = useState(false)
  const [among, setAmong] = useState('overall')
  const [from, setFrom] = useState(1)
  const [d, setD] = useState<{ key: string; board?: O.Board; friends?: O.Place[]; lost?: boolean; soon?: boolean } | null>(null)
  const [again, setAgain] = useState(0)
  const board = tab === 'skills' ? skill : tab === 'deeds' ? deed : tab === 'hard' ? rule : tab === 'week' ? (last ? 'lastweek' : 'week') : tab === 'friends' ? among : 'overall'
  const key = `${tab} ${board} ${from} ${me?.name ?? ''} ${me?.friends.join() ?? ''} ${again}`
  useEffect(() => {
    let on = true
    void (async () => {
      try {
        const r = await O.post(g)
        if (r && !r.ok && r.why === 'too fast') toast({ tone: 'plain', icon: 'season/cup_1', text: 'The scorekeeper is still adding that up', sub: 'Try again in a few hours', key: 'fast' })
        if (tab === 'friends') { const x = await O.readFriends(g, board); if (on) setD({ key, friends: x.rows }) }
        else {
          if (tab === 'hard' && !(await O.hasTeams())) { if (on) setD({ key, soon: true }); return }
          const x = await O.readBoard(g, board, from)
          if (board === 'overall' && x.me?.rank && g.s.scores) { g.s.scores.rank = x.me.rank; g.s.scores.all = x.all }
          if (on) setD({ key, board: x })
        }
      } catch { if (on) setD({ key, lost: true }) }
    })()
    return () => { on = false }
  }, [key])
  const pick = (f: () => void) => { f(); setFrom(1) }
  const now = d?.key === key ? d : null, b = now?.board ?? (d && !d.lost && d.key.startsWith(`${tab} ${board} `) ? d.board : undefined), rows = tab === 'friends' ? now?.friends ?? d?.friends : b?.rows
  const mine = b?.me
  return (
    <>
      <Head region="skyreach" icon="season/cup_1" title="Hi Scores" sub="Every name on here is a real player." right={me && <Btn kind="icon" title="Your name and friends" onClick={() => open(() => <Mine onChange={() => setAgain((x) => x + 1)} />)}><Icon n="more" /></Btn>} />
      {!me && <Join onDone={() => setAgain((x) => x + 1)} />}
      <Tabs items={[['overall', 'Overall'], ['week', 'This week'], ['skills', 'Skills'], ['deeds', 'Deeds'], ['hard', 'Hard modes'], ...(me ? [['friends', 'Friends'] as ['friends', string]] : [])]} value={tab} set={(v) => pick(() => setTab(v))} />
      {tab === 'skills' && <div class="skillpick" role="group" aria-label="Skill">{SKILLS.map((k) => <button type="button" key={k.id} class={skill === k.id ? 'on' : ''} title={k.name} aria-label={k.name} onClick={() => pick(() => setSkill(k.id))}><Art k={`skills/${k.id}`} s={36} /></button>)}</div>}
      {tab === 'deeds' && <div class="row chips scroll">{DEEDS.map((x) => <button type="button" key={x.id} class={deed === x.id ? 'on' : ''} onClick={() => pick(() => setDeed(x.id))}>{x.name}</button>)}</div>}
      {tab === 'hard' && <div class="row chips scroll">{RULE_BOARDS.map((x) => <button type="button" key={x.id} class={rule === x.id ? 'on' : ''} onClick={() => pick(() => setRule(x.id))}>{x.name}</button>)}</div>}
      {tab === 'week' && <div class="row chips"><button type="button" class={last ? '' : 'on'} onClick={() => pick(() => setLast(false))}>This week</button><button type="button" class={last ? 'on' : ''} onClick={() => pick(() => setLast(true))}>Last week</button></div>}
      {tab === 'friends' && <div class="row chips scroll">{['overall', 'week', ...DEEDS.map((x) => x.id)].map((x) => <button type="button" key={x} class={among === x ? 'on' : ''} onClick={() => pick(() => setAmong(x))}>{nameOf(x)}</button>)}</div>}
      <div class="boardhead"><Art k={iconOf(board)} s={44} /><span><h2>{tab === 'friends' ? `Friends: ${nameOf(board)}` : nameOf(board)}</h2><small>{board === 'week' ? `Experience learned since Monday. A fresh start for everybody in ${untilMonday()}.` : board === 'lastweek' ? 'How last week finished.' : board === 'overall' ? 'Every level in every skill, added up.' : isSkill(board) ? 'The most experience, and the level it makes.' : HARD[board]?.blurb ?? DEED[board].blurb}</small></span></div>
      {mine && <div class="mine"><b class="rk">{mine.rank ? place(mine.rank) : '-'}</b><span><strong>You{mine.rank ? <> of {full(b!.all)}</> : null}</strong><small>{!mine.rank ? 'Your name is being looked at, so it is not shown for now.' : mine.ahead ? <><button type="button" class="link" onClick={() => open(() => <Rival name={mine.ahead!.name} />)}>{mine.ahead.name}</button> is {gap(board, mine, mine.ahead)} ahead</> : board === 'lastweek' ? 'You won the week.' : 'Nobody is ahead of you. Do not look down.'}</small></span><Mark b={board} score={mine.score} tie={mine.tie} />{mine.rank && !rows?.some((r) => r.you) ? <Btn kind="sm" onClick={() => setFrom(Math.max(1, mine.rank! - 10))}>Find me</Btn> : null}</div>}
      {me && b && !mine && <p class="dim centre">{board === 'week' ? 'You are on this one as soon as you have learned something this week.' : board === 'lastweek' ? 'You were not on this one.' : tab === 'hard' ? 'This board is for heroes who set out with that rule. Start one under Settings, beside the one you have.' : 'You have nothing on this board yet.'}</p>}
      {now?.soon ? <Empty icon="rules/one">These boards are not switched on yet. Whoever looks after the Hi Scores has one more thing to paste.</Empty> : now?.lost ? <div class="empty"><Art k="season/cup_3" s={72} /><p>{LOST}</p><Btn onClick={() => setAgain((x) => x + 1)}>Try again</Btn></div>
        : !rows ? <div class="searching" role="status"><Art k="season/cup_1" s={72} /><p>Asking the scorekeeper</p></div>
        : tab === 'friends' && !me?.friends.length ? <Empty icon="season/cup_2">Nobody here yet but you. Find somebody by name and follow them, and you can race.</Empty>
        : !rows.length ? <Empty icon="season/cup_1">{from > 1 ? 'That is everybody.' : 'Nobody is on this board yet. First place is empty.'}</Empty>
        : <div class={now ? '' : 'stale'}>
            <Standing rows={rows} from={from} board={board} />
          </div>}
      {tab !== 'friends' && b && b.all > 50 && <div class="row centre pager"><Btn off={from === 1} onClick={() => setFrom(1)}>Top</Btn><Btn off={from === 1} onClick={() => setFrom(Math.max(1, from - 50))}>Up 50</Btn><Btn off={from + 50 > b.all} onClick={() => setFrom(from + 50)}>Down 50</Btn></div>}
      <Find />
    </>
  )
}
const taskSkill = () => { const t = app.g.s.task; return t?.kind === 'skill' ? t.id.split('.')[0] : 'woodcutting' }
function untilMonday() { const n = new Date(), day = (8 - (n.getUTCDay() || 7)) % 7 || 7, h = Math.ceil((Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() + day) - n.getTime()) / 3600000); return h > 48 ? `${Math.ceil(h / 24)} days` : `${h} ${h === 1 ? 'hour' : 'hours'}` }

/** looking somebody up by name */
function Find() {
  const [name, setName] = useState('')
  const look = () => { const n = name.trim(); if (n) open(() => <Rival name={n} />) }
  return <Panel title="Look somebody up"><form class="findhero" onSubmit={(e) => { e.preventDefault(); look() }}><label class="field">Their name<input id="hero-find" value={name} maxLength={16} autoComplete="off" autoCapitalize="words" onInput={(e) => setName(e.currentTarget.value)} /></label><Btn kind="gold" off={!name.trim()} onClick={look}>Look</Btn></form></Panel>
}
const tidy = (n: string) => n.replace(/[^A-Za-z0-9 _-]/g, '').replace(/ +/g, ' ').trim().slice(0, 16)
function NameForm({ first, onDone }: { first: string; onDone: () => void }) {
  const joined = !!app.g.s.scores
  const [name, setName] = useState(tidy(first)), [busy, setBusy] = useState(false), [why, setWhy] = useState('')
  const send = async () => {
    if (busy || name.trim().length < 3) return
    setBusy(true); setWhy('')
    try {
      const r = await O.join(app.g, name)
      if (r.ok) { play('quest'); saveNow(); onDone(); bump(); if (!joined) toast({ tone: 'gold', big: true, icon: 'season/cup_1', text: `Welcome, ${r.name}`, sub: 'You are on the Hi Scores' }); else toast({ tone: 'good', text: `You are ${r.name} now` }) } else setWhy(r.why)
    } catch { setWhy('The scorekeeper is not answering. Please try again in a while') }
    setBusy(false)
  }
  return <form onSubmit={(e) => { e.preventDefault(); void send() }}><label class="field">{joined ? 'Your name on the boards' : 'The name to put up'}<input id="score-name" value={name} maxLength={16} autoComplete="off" onInput={(e) => { setName(e.currentTarget.value); setWhy('') }} /></label>{why && <p class="wrong" role="alert">{why}.</p>}<Btn kind="gold" off={busy || name.trim().length < 3} onClick={() => void send()}>{busy ? 'One moment' : joined ? 'Change my name' : 'Join the Hi Scores'}</Btn></form>
}
export const Join = ({ onDone, why }: { onDone: () => void; why?: string }) => <Panel title={why ? 'First, a name' : 'Put your name up'} cls="joinup"><div class="joinrow"><Portrait s={84} /><div><p>{why ?? `Join, and you get a place on every board: overall, this week, all ${SKILL_IDS.length} skills, and more.`}</p><NameForm first={app.g.s.name} onDone={onDone} /><small class="dim">Other players see this name, your hero’s look and your scores. If you join a clan, the others in it also see what you do for it and when you last played. Please do not use your real name. You can leave whenever you like, and your scores go with you.</small></div></div></Panel>
function Mine({ onChange }: { onChange: () => void }) {
  const g = useGame(), me = g.s.scores, [sure, setSure] = useState(false), [busy, setBusy] = useState(false)
  if (!me) return <Sheet title="Hi Scores" icon="season/cup_1"><p>You are not on the Hi Scores.</p></Sheet>
  const off = async () => { setBusy(true); try { await O.leave(g); forget(); saveNow(); onChange(); close(); toast({ tone: 'plain', text: 'You are off the Hi Scores' }) } catch { toast({ tone: 'bad', text: 'The scorekeeper is not answering. Please try again in a while' }) } setBusy(false) }
  return <Sheet title={<>{me.name}<small>{me.rank ? `${place(me.rank)} of ${full(me.all ?? me.rank)} overall` : 'On the Hi Scores'}</small></>} icon="season/cup_1">
    <NameForm first={me.name} onDone={() => { onChange(); close() }} />
    <h3>Friends</h3>{me.friends.length ? <div class="list">{me.friends.map((n) => <div class="rowcard" key={n}><button type="button" class="plain" onClick={() => open(() => <Rival name={n} />)}><span><b>{n}</b></span></button><Btn kind="icon" title={`Stop following ${n}`} onClick={() => { me.friends = me.friends.filter((x) => x !== n); saveNow(); onChange(); bump() }}><Icon n="close" /></Btn></div>)}</div> : <p class="dim">Look somebody up and follow them, and they show here.</p>}
    <h3>Leave</h3><p class="dim">Takes your name and every score off the boards for good. Your hero is not touched.</p><Btn kind="red" off={busy} onClick={() => { if (sure) void off(); else setSure(true) }}>{sure ? 'Yes, take me off' : 'Leave the Hi Scores'}</Btn>
  </Sheet>
}

/** another hero: every level, every deed, and yours beside them */
export function Rival({ name }: { name: string }) {
  const g = useGame(), me = g.s.scores
  const [h, setH] = useState<O.Hero | null | undefined>(undefined), [lost, setLost] = useState(false), [told, setTold] = useState(0)
  useEffect(() => { let on = true; setH(undefined); O.readHero(name).then((x) => { if (on) setH(x) }, () => { if (on) setLost(true) }); return () => { on = false } }, [name])
  if (lost) return <Sheet title={name} icon="season/cup_3"><p>{LOST}</p></Sheet>
  if (h === undefined) return <Sheet title={name} icon="season/cup_1"><div class="searching" role="status"><p>Asking the scorekeeper</p></div></Sheet>
  if (h === null) return <Sheet title="Nobody of that name" icon="season/cup_3"><p>There is no {name} on the Hi Scores. They may have changed their name, or not joined yet.</p></Sheet>
  const sc = h.scores ?? {}, you = me && me.name === h.name, follows = me?.friends.some((x) => x.toLowerCase() === h.name.toLowerCase())
  const line = (b: string) => { const x = sc[b] ?? [0, 0, 0], y = O.mine(g, b); const a = isSkill(b) ? seen(x[0]) : x[0], c = isSkill(b) ? seen(y[0]) : y[0]; return { a, c, rank: x[1] } }
  const ahead = SKILL_IDS.filter((k) => (sc[k]?.[0] ?? 0) > O.mine(g, k)[0]).length
  return <Sheet wide title={<>{h.name}<small>{h.look.title || 'Adventurer'} <RuleMarks rules={readRules(h.look.rules ?? '')} fell={h.look.fell} s={20} /></small></>} foot={you ? undefined : <>
      {me && <Btn kind={follows ? '' : 'gold'} off={!follows && me.friends.length >= 49} onClick={() => { me.friends = follows ? me.friends.filter((x) => x.toLowerCase() !== h.name.toLowerCase()) : [...me.friends, h.name]; play('tap'); saveNow(); bump() }}>{follows ? 'Stop following' : 'Follow as a friend'}</Btn>}
      {me && togetherOn() && <Btn onClick={() => open(() => <AskRace name={h.name} hero={h} />)}>Race them</Btn>}
      <Btn onClick={() => void lookUpTeam(h.name)}>Fight their pets</Btn>
      {me && <Btn kind="sm" off={told === 2} onClick={() => { if (!told) setTold(1); else { setTold(2); O.report(g, h.name).then((r) => toast({ tone: r.ok ? 'plain' : 'bad', text: r.ok ? 'Thank you. It will be looked at' : r.why }), () => { setTold(0); toast({ tone: 'bad', text: 'The scorekeeper is not answering' }) }) } }}>{told === 2 ? 'Name reported' : told ? 'Report it: the name is rude' : 'Report this name'}</Btn>}
    </>}>
    <div class="rivalhead"><Portrait s={92} of={h} /><span><b>{sc.overall ? `${place(sc.overall[1])} overall` : 'Nothing scored yet'}</b><small>Total level {full(sc.overall?.[0] ?? 0)}, {fmt(sc.overall?.[2] ?? 0)} XP{sc.week ? <><br />{fmt(sc.week[0])} XP this week</> : null}</small>{!you && <small>{ahead === 0 ? 'You are ahead in every skill.' : ahead === SKILL_IDS.length ? 'Ahead of you in every skill. For now.' : `Ahead of you in ${ahead} of ${SKILL_IDS.length} skills.`}</small>}</span></div>
    <h3>Skills{!you && <small class="dim"> theirs, then yours</small>}</h3>
    <div class="versus">{SKILLS.map((k) => { const l = line(k.id); return <button type="button" key={k.id} title={`${k.name} board`} onClick={() => { close(); go('scores', k.id) }} class={you ? '' : l.a > l.c ? 'behind' : l.a < l.c ? 'ahead' : ''}><Art k={`skills/${k.id}`} s={34} /><b>{l.a}</b>{!you && <i>{l.c}</i>}</button> })}</div>
    <h3>Deeds</h3><table class="stats wide"><tbody>{DEEDS.map((x) => { const l = line(x.id); return <tr key={x.id}><th>{x.name}</th><td>{full(l.a)}{l.rank ? <small class="dim"> {place(l.rank)}</small> : null}</td>{!you && <td class="dim">{full(l.c)}</td>}</tr> })}</tbody></table>
  </Sheet>
}
