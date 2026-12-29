import { useState } from 'preact/hooks'
import { DOUBLE_JOBS, GUILD, GUILDS, REP, type GuildId } from '../../data/guilds'
import { MONSTER } from '../../data/monsters'
import { ACTIVITY } from '../../data/activities'
import { NPC } from '../../data/world'
import * as P from '../../engine/places'
import type { Job } from '../../engine/state'
import { fmt } from '../format'
import { Art, Bar, Btn, Gold, Head, Icon, Panel } from '../kit'
import { act, app, bump, go } from '../store'

let last: GuildId = 'makers'
/** where a request can be done */
function goJob(j: Job) {
  const [k, id] = j.stat.split(':')
  if (k === 'act' && ACTIVITY[id]) go('skill', ACTIVITY[id].skill)
  else if (k === 'did') go('skill', id)
  else if (k === 'kill' && MONSTER[id]) go('combat', MONSTER[id].boss ? 'bosses' : id)
  else if (k === 'dungeon' || k === 'expeditions') go('dungeons')
  else if (k === 'voyages') go('harbour')
  else if (k === 'stars') go('sky')
  else if (k === 'caskets') go('bank')
  else go('skills')
}
export function Guilds() {
  const g = app.g, arg = app.arg as GuildId
  const [id, setId] = useState<GuildId>(GUILD[arg] ? arg : last)
  last = id
  useState(() => { P.fillJobs(g) })
  const x = GUILD[id], n = P.rankNo(g, id), rep = P.rep(g, id), next = REP[n], from = REP[n - 1], pay = P.jobPay(g, id), two = P.doubled(g, id)
  return (
    <div style={{ '--c': x.colour }}>
      <Head region="rooms/trophies" icon="items/guild_seal" title="The Guild Hall" sub="Four long tables, four opinions about how the fire should be laid." right={<button type="button" class="purse" onClick={() => go('shops', 'guildstore')} title="The Guild Stores"><span class="gold"><Art k="items/guild_seal" s={24} />{fmt(g.count('guild_seal'))}</span></button>} />
      <div class="guildrow">{GUILDS.map((q) => { const r = (g.s.guilds.jobs[q.id] ?? []).filter((j) => P.jobDone(g, j) >= j.goal).length; return <button type="button" key={q.id} class={q.id === id ? 'on' : ''} style={{ '--c': q.colour }} onClick={() => setId(q.id)}><Art k={q.icon} s={44} /><b>{q.short}</b><small>{q.ranks[P.rankNo(g, q.id) - 1].name}</small>{r > 0 && <b class="dot">{r}</b>}</button> })}</div>
      <Panel cls="guild" title={x.name} right={<small class="dim">Rank {n} of {REP.length}</small>}>
        <div class="keeper guildkeep"><Art k={NPC[x.keeper].art} s={130} /><p class="say">{x.hello[Math.floor(rep / 10) % x.hello.length]}<small>{NPC[x.keeper].name}. Motto: “{x.motto}”</small></p></div>
        <Bar cls="gold tall" pct={next ? ((rep - from) / (next - from)) * 100 : 100} label="Standing">{next ? `${x.ranks[n - 1].name}: ${fmt(rep)} of ${fmt(next)} standing` : `${x.ranks[n - 1].name}: ${fmt(rep)} standing`}</Bar>
        {next ? <p class="dim centre">Next is {x.ranks[n].name}: {x.ranks[n].text}{x.ranks[n].title ? `, and the title “${x.ranks[n].title}”` : ''}</p> : <p class="ok centre">There is no higher rank. They have started asking you where things go.</p>}
      </Panel>
      <Panel title="They could do with" right={<small class={two ? 'ok' : 'dim'}>{two ? `Next ${two === 1 ? 'one pays' : `${two} pay`} double today` : `${DOUBLE_JOBS} doubled again tomorrow`}</small>}>
        <div class="list">{(g.s.guilds.jobs[id] ?? []).map((j, i) => { const d = Math.max(0, P.jobDone(g, j)), ok = d >= j.goal; return <div class={`rowcard big ${ok ? 'on' : ''}`} key={`${j.stat}${j.from}`}><button type="button" class="plain" onClick={() => goJob(j)} title="Show me where"><Art k={j.icon} s={48} /><span><b>{j.text}</b><Bar pct={(d / j.goal) * 100} cls="mini gold" /><small>{fmt(d)} of {fmt(j.goal)}</small></span></button>{ok ? <Btn kind="gold" onClick={() => act(P.claimJob(g, id, i), 'coins')}>Hand in</Btn> : <Btn kind="sm" title={`Swap it for another, for ${fmt(P.swapCost(g))} gold`} onClick={() => act(P.swapJob(g, id, i), 'rustle')}>Swap <Gold n={P.swapCost(g)} s={15} /></Btn>}</div> })}</div>
        <p class="pays">Each one pays <b>{pay.rep} standing</b>, <span class="gold"><Art k="items/guild_seal" s={20} />{pay.seals}</span> and <Gold n={pay.gold} s={18} /></p>
        <p class="dim centre">Requests wait for you. They only count what you do after they go up.</p>
      </Panel>
      <Panel title="Ranks"><ol class="ranks">{x.ranks.map((r, i) => <li key={r.name} class={i < n ? 'got' : i === n ? 'next' : ''}><b>{i + 1}</b><span><strong>{r.name}</strong><small>{r.text}{r.title ? `. Title: ${r.title}` : ''}</small></span><i>{i < n ? <Icon n="check" s={16} /> : fmt(r.rep)}</i></li>)}</ol></Panel>
      <Btn onClick={() => go('shops', 'guildstore')}><Art k="items/guild_seal" s={26} />Spend seals at the Guild Stores</Btn>
    </div>
  )
}
void bump
