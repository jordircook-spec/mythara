import { roomsOn } from '../raidroom'
import { place, scoresOn } from './scores'
import { chestsOf, eventNow, T, togetherOn } from '../together'
import { ClanBadge } from '../clanbits'
import { NEWS } from '../../data/news'
import { ACTIVITIES, ACTIVITY, PLOTS } from '../../data/activities'
import { ITEMS } from '../../data/items'
import { VOYAGE } from '../../data/harbour'
import { MONSTER, MONSTERS } from '../../data/monsters'
import { QUESTS } from '../../data/quests'
import { KINGDOMS } from '../../data/road'
import { SKILL, SKILL_IDS } from '../../data/skills'
import { skyAt } from '../../data/sky'
import { NPC } from '../../data/world'
import { taskName } from '../../engine/game'
import * as P from '../../engine/places'
import * as R from '../../engine/road'
import type { SkillId } from '../../engine/types'
import { masteryProgress, progress, TOP_LEVEL } from '../../engine/xp'
import { dur, fmt } from '../format'
import { Art, Bar, Btn, Cell, Icon, Panel, Section, Vignette } from '../kit'
import { app, bump, go, open, saveNow, since } from '../store'
import { heroArt, skinOf } from '../../data/outfits'
import { PATHS } from '../../data/paths'
import { HomeTip } from '../homescreen'
import { VaultTip } from '../vault'
import { nextRival } from '../../engine/arena'
import { ringWaits } from './arena'
import { orderReady } from './door'
import { Heroes } from '../heroes'
import { pageOpen, skillOpen } from '../../engine/guide'
import { buildDue, specsDue } from '../../engine/build'
import { ActivitySheet, SCENE } from './skill'
import { QuestSheet, stepNeeds, stepText } from './quests'
import { MonsterSheet } from './combat'

/** what is close, so there is always one more thing */
function nearly() {
  const g = app.g, out: { icon: string; text: string; sub: string; pct: number; go: () => void }[] = []
  for (const k of SKILL_IDS) { const p = progress(g.s.xp[k]); if (g.s.xp[k] > 0 && p.level < TOP_LEVEL && p.pct > 55) { const nx = ACTIVITIES.find((a) => a.skill === k && a.level === p.level + 1); out.push({ icon: `skills/${k}`, text: `${SKILL[k].name} ${p.level + 1}`, sub: nx ? `Opens ${nx.name}` : `${fmt(p.need - p.into)} XP to go`, pct: p.pct + (nx ? 12 : 0), go: () => go('skill', k) }) } }
  for (const id in g.s.mastery) { const p = masteryProgress(g.s.mastery[id]); if (p.level < 99 && p.pct > 80 && ACTIVITY[id]) out.push({ icon: ACTIVITY[id].icon, text: `${ACTIVITY[id].name} mastery ${p.level + 1}`, sub: 'Nearly there', pct: p.pct - 12, go: () => open(() => <ActivitySheet a={ACTIVITY[id]} />) }) }
  return out.sort((a, b) => b.pct - a.pct).slice(0, 4)
}
export function Home() {
  const g = app.g, s = g.s, t = s.task
  const active = QUESTS.filter((q) => g.questState(q.id) === 'active')
  const q = active.find((x) => x.id === s.tracked) ?? active[0] ?? QUESTS.find((x) => g.questState(x.id) === 'open' && x.line === 'main') ?? QUESTS.find((x) => g.questState(x.id) === 'open' && x.line === 'well') ?? QUESTS.find((x) => g.questState(x.id) === 'open')
  const o = q && g.objective(q.id), qp = q && g.questState(q.id) === 'active' ? g.questProgress(q.id) : null
  const a = t?.kind === 'skill' ? ACTIVITY[t.id] : null
  const crops = PLOTS.map((p) => g.plotState(p.id)).filter(Boolean), ripe = crops.filter((c) => c!.ready).length
  const hunt = MONSTERS.filter((m) => m.boss && g.s.regions[m.region] && g.meets(m.req) && !g.s.kills[m.id] && m.level <= g.combatLevel() + 15).sort((x, y) => x.level - y.level)[0]
  const rise = KINGDOMS.find((k) => R.canStart(g, k).ok && !R.whole(g, k.id) && R.canRaise(g, k.id).ok) ?? KINGDOMS.find((k) => R.canStart(g, k).ok && !R.whole(g, k.id)), fest = R.festivalNow(g)
  const near = nearly(), sk = skyAt(s.sky.lit)
  return (
    <>
      <header class="front-door">
        <div class="sky" />
        <Art k="brand/logo" s="100%" cls="logotype" alt="Starmend: The Forgotten Kingdoms" />
        <h1>Well met, {s.name}</h1>
        <p>Total level {fmt(g.total())}. Combat {g.combatLevel()}. Away for up to {g.offlineHours()} hours.</p>
      </header>
      {a && t ? <button type="button" class="doing goes" onClick={() => go('skill', a.skill)}><Vignette region={a.survey ?? a.region ?? SCENE[a.skill as SkillId]!} k={a.icon} /><span><b>{taskName(t)}</b><small>{SKILL[a.skill].name} {g.shown(a.skill)} · {fmt(g.rateNow().xpHour)} XP an hour · {fmt(t.done)} done</small><Bar cls="gold" f={() => { const x = app.g.s.task; return !x || x.stun || x.kind !== 'skill' ? 0 : (x.t + since()) / app.g.rateNow().ms }} label="Progress" /><Bar pct={progress(s.xp[a.skill]).pct} cls="xp" label="Level progress" /></span></button>
        : t ? <button type="button" class="doing goes" onClick={() => go('combat')}><Vignette region={(s.fight?.foe && MONSTER[s.fight.foe.id]?.region) || 'shattered'} k={s.fight?.foe ? MONSTER[s.fight.foe.id].art : 'items/steel_sword'} /><span><b>{taskName(t)}</b><small>{fmt(s.fight?.kills ?? 0)} defeated so far</small></span></button>
          : <Panel title="Pick something to do"><p>Anything you start keeps going until it runs out, even with the game closed.</p><div class="starters">{(['woodcutting', 'mining', 'fishing', 'foraging'] as SkillId[]).map((k) => <button type="button" key={k} onClick={() => go('skill', k)}><Art k={`skills/${k}`} s={64} /><b>{SKILL[k].name}</b></button>)}</div></Panel>}
      {q && <button type="button" class={`quest goes ${qp && g.questReady(q.id) ? 'ready' : ''}`} onClick={() => open(() => <QuestSheet q={q} />)}><Vignette region={q.region} k={NPC[q.giver].art} /><span><b>{q.name}</b><small>{qp && o ? stepNeeds(o) ? `${stepText(o)}. ${stepNeeds(o)}` : stepText(o) : q.blurb}</small>{qp && qp[1] > 1 && <Bar pct={(qp[0] / qp[1]) * 100} cls="mini gold" />}</span><i>{qp ? (g.questReady(q.id) ? <em>Ready</em> : 'Quest') : <em>New</em>}</i></button>}
      <div class="two">
        <div>
          <VaultTip />
          <HomeTip />
          <PathTip />
          <WhatsNew />
          {togetherOn() && s.scores && T.state && <Company />}
          {near.length > 0 && <Section icon="nav/achievements" title="Nearly there"><div class="list">{near.map((n) => <button type="button" class="rowcard goes" key={n.text} onClick={n.go}><Art k={n.icon} s={42} /><span><b>{n.text}</b><small>{n.sub}</small><Bar pct={Math.min(100, n.pct)} cls="mini gold" /></span></button>)}</div></Section>}
          {pageOpen(g, 'season') && <Section icon="nav/season" title="Today" right={<Btn kind="sm" onClick={() => go('season')}>All tasks</Btn>}><div class="list">{s.daily.tasks.map((d) => { const n = Math.max(0, g.taskDone(d)); return <button type="button" class={`rowcard goes ${d.claimed ? 'spent' : n >= d.goal ? 'on' : ''}`} key={d.id} onClick={() => go('season')}><Art k={d.icon} s={36} /><span><b>{d.text}</b><Bar pct={(n / d.goal) * 100} cls="mini gold" /></span>{d.claimed ? <Icon n="check" /> : n >= d.goal ? <em class="ok">Claim</em> : <i>{fmt(n)}/{fmt(d.goal)}</i>}</button> })}</div></Section>}
        </div>
        <div>
          <Section icon="nav/world" title="Around the realm" cls="ifany"><div class="list">
            {buildDue(g) > 0 && pageOpen(g, 'builds') && <button type="button" class="rowcard on" onClick={() => go('builds', g.talentSpare() > 0 ? '' : specsDue(g).length ? 'specs' : 'callings')}><Art k="nav/builds" s={42} /><span><b>{g.talentSpare() > 0 ? `${g.talentSpare()} point${g.talentSpare() > 1 ? 's' : ''} for your Skill Tree` : specsDue(g).length ? `${SKILL[specsDue(g)[0]].name}${specsDue(g).length > 1 ? ` and ${specsDue(g).length - 1} more` : ''} can specialise` : 'There is room for a calling'}</b><small>What sort of hero are you?</small></span></button>}
            {crops.length > 0 && <button type="button" class={`rowcard goes ${ripe ? 'on' : ''}`} onClick={() => go('skill', 'farming')}><Art k="skills/farming" s={42} /><span><b>{ripe ? `${ripe} plot${ripe > 1 ? 's' : ''} ready to harvest` : 'Your crops are growing'}</b><small>{ripe ? 'They will keep' : `Next in ${dur(Math.min(...crops.filter((c) => !c!.ready).map((c) => c!.left)))}`}</small></span></button>}
            {!crops.length && skillOpen(g, 'farming') && <button type="button" class="rowcard goes" onClick={() => go('skill', 'farming')}><Art k="skills/farming" s={42} /><span><b>Your fields are empty</b><small>Crops grow while you do other things</small></span></button>}
            {s.expeditions.map((x, i) => <button type="button" class={`rowcard goes ${g.expeditionReady(i) ? 'on' : ''}`} key={i} onClick={() => go('dungeons', 'expeditions')}><Art k="items/treasure_map_1" s={42} /><span><b>{g.expeditionReady(i) ? 'A party is back' : 'A party is out'}</b><small>{g.expeditionReady(i) ? 'See what they found' : `Back in ${dur(x.ms - (s.clock - x.at))}`}</small></span></button>)}
            {s.harbour.out && <button type="button" class={`rowcard goes ${P.home(g) ? 'on' : ''}`} onClick={() => go('harbour')}><Art k={`ships/ship_${s.harbour.ship.hull ?? 0}`} s={42} /><span><b>{P.home(g) ? `${s.harbour.name} is home` : `${s.harbour.name} is at sea`}</b><small>{P.home(g) ? `Back from ${VOYAGE[s.harbour.out.id].name}` : `${VOYAGE[s.harbour.out.id].name}, back in ${dur(s.harbour.out.ms - (s.clock - s.harbour.out.at))}`}</small></span></button>}
            {!s.harbour.out && (s.harbour.ship.hull ?? 0) > 0 && <button type="button" class="rowcard goes" onClick={() => go('harbour')}><Art k={`ships/ship_${s.harbour.ship.hull}`} s={42} /><span><b>{s.harbour.name} is in harbour</b><small>Bored. Send her somewhere</small></span></button>}
            {R.crateDays(g) > 0 && <button type="button" class="rowcard on" onClick={() => go('kingdoms')}><Art k="items/casket_2" s={42} /><span><b>Crates on the doorstep</b><small>From the kingdoms you put back</small></span></button>}
            {P.jobReady(g) > 0 && <button type="button" class="rowcard on" onClick={() => go('guilds')}><Art k="items/guild_seal" s={42} /><span><b>{P.jobReady(g)} guild {P.jobReady(g) === 1 ? 'request' : 'requests'} to hand in</b><small>The Guild Hall</small></span></button>}
            {togetherOn() && !(s.scores && T.state) && pageOpen(g, 'clan') && <button type="button" class="rowcard goes" onClick={() => go('clan')}><Art k="items/steel_shield" s={42} /><span><b>Clans</b><small>Three tasks a day with your friends, and a hall to build</small></span></button>}
            {scoresOn() && s.scores?.rank && <button type="button" class="rowcard goes" onClick={() => go('scores')}><Art k="season/cup_1" s={42} /><span><b>You are {place(s.scores.rank)} on the Hi Scores</b><small>Of {fmt(s.scores.all ?? s.scores.rank)} players</small></span></button>}
            {s.door.order && <button type="button" class={`rowcard goes ${orderReady() ? 'on' : ''}`} onClick={() => go('door')}><Art k={ITEMS[s.door.order.item].icon} s={42} /><span><b>{orderReady() ? 'The palace order is ready to hand in' : 'An order for the palace'}</b><small>{fmt(Math.min(s.door.order.n, g.count(s.door.order.item)))} of {fmt(s.door.order.n)} {ITEMS[s.door.order.item].name}</small></span></button>}
            {ringWaits() && pageOpen(g, 'arena') && <button type="button" class="rowcard goes" onClick={() => go('arena')}><Art k={nextRival(g)!.art} s={42} /><span><b>{nextRival(g)!.who} is waiting at the Pet Ring</b><small>Your three look ready for it</small></span></button>}
            {s.contract && <button type="button" class="rowcard goes" onClick={() => go('skill', 'slayer')}><Art k="skills/slayer" s={42} /><span><b>Contract: {MONSTERS.find((m) => m.id === s.contract!.monster)!.name}</b><small>{s.contract.left} of {s.contract.n} to go</small></span></button>}
            {(g.s.sky.found > 0 || g.s.sky.lit > 0) && <button type="button" class={`rowcard goes ${s.sky.found ? 'on' : ''}`} onClick={() => go('sky')}><Art k="items/star_fragment" s={42} /><span><b>{s.sky.found ? `${fmt(s.sky.found)} star${s.sky.found > 1 ? 's' : ''} to put back` : 'The sky is healing'}</b><small>{sk.now ? `${sk.now.name}: ${sk.into} of ${sk.now.stars.length}` : 'Every constellation is whole'}</small></span></button>}
            {rise && pageOpen(g, 'kingdoms') && <button type="button" class={`rowcard goes ${R.canRaise(g, rise.id).ok ? 'on' : ''}`} onClick={() => go('kingdoms', rise.id)}><Art k="items/meridian_shard" s={42} /><span><b>{rise.name}: {R.work(g, rise.id)!.name}</b><Bar pct={R.workPct(g, rise.id) * 100} cls="mini gold" /><small>{R.canRaise(g, rise.id).ok ? 'Everything is there. Raise it' : `${R.worksDone(g, rise.id)} of ${rise.works.length} raised`}</small></span></button>}
            {pageOpen(g, 'almanac') && <button type="button" class={`rowcard goes ${R.pageReady(g) ? 'on' : ''}`} onClick={() => go('almanac')}><Art k={`almanac/${fest.id}`} s={42} /><span><b>{fest.name}</b><small>{R.pageReady(g) ? 'Something on this month’s page is finished' : `${s.almanac.tasks.filter((x) => x.claimed).length} of ${fest.tasks.length} on this month’s page`}</small></span></button>}
            {g.combatLevel() >= 45 && pageOpen(g, 'trials') && <button type="button" class="rowcard goes" onClick={() => go('trials')}><Art k="nav/trials" s={42} /><span><b>The Eternal Trials</b><small>{s.trials.best >= 100 ? 'You have stood on the roof' : s.trials.best ? `Floor ${s.trials.best} of 100. Next Keeper on floor ${Math.floor(s.trials.best / 10) * 10 + 10}` : 'A hundred floors, and nobody has come down'}</small></span></button>}
            {g.combatLevel() >= 12 && pageOpen(g, 'hunt') && <button type="button" class="rowcard goes" onClick={() => go('hunt')}><Art k={R.huntNow(g).beast.art} s={42} /><span><b>This week’s hunt: {R.huntNow(g).beast.name}</b><small>{R.huntNow(g).omen.name}. {s.hunt.best ? `Your best is rank ${s.hunt.best}` : 'Not hunted yet'}</small></span></button>}
            {hunt && <button type="button" class="rowcard goes" onClick={() => open(() => <MonsterSheet m={hunt} />)}><Art k={hunt.art} s={48} /><span><b>{hunt.name}</b><small>{hunt.boss!.title}, never defeated by you. Level {hunt.level}</small></span></button>}
          </div></Section>
          <Section icon="nav/almanac" title="Lately">{app.feed.length ? <div class="feed">{app.feed.slice(0, 8).map((f) => <p key={f.id} class={f.tone ? `t-${f.tone}` : ''}><Art k={f.icon} s={28} />{f.text}</p>)}</div> : <p class="dim">Levels, rare finds and discoveries appear here.</p>}</Section>
        </div>
      </div>
    </>
  )
}
/** told once, to somebody who was here before it was */
/** for somebody who has not said yet what sort of hero they are */
function PathTip() {
  const g = app.g
  if (g.s.path.id || !pageOpen(g, 'path') || g.s.flags.nopath || g.s.guide.at >= 0) return null
  return <Panel title="What sort of hero are you?" right={<Btn kind="sm" onClick={() => { g.s.flags.nopath = 1; saveNow(); bump() }}>Later</Btn>}><button type="button" class="pathtip" onClick={() => go('path')}>{PATHS.map((p) => <Art key={p.id} k={heroArt(skinOf(p.id))} s={74} />)}<span>Pick one of six paths. Each has three moves of its own, and an outfit to go with them. You can change your mind.</span></button></Panel>
}
function WhatsNew() {
  const g = app.g, n = NEWS.find((x) => !g.s.stats[`news:${x.id}`] && (!x.together || togetherOn()) && (!x.rooms || roomsOn()))
  return n ? <Panel title={n.title} cls="shares" right={<Btn kind="sm" onClick={() => { g.stat(`news:${n.id}`); saveNow(); bump() }}>Got it</Btn>}><div class="list">{n.things.map((x) => <button type="button" class="rowcard goes" key={x.name} onClick={() => (x.go[0] === 'heroes' ? open(() => <Heroes />) : go(...x.go))}><Art k={x.icon} s={42} /><span><b>{x.name}</b><small>{x.text}</small></span></button>)}</div></Panel> : null
}
/** what is going on with other people */
function Company() {
  const g = app.g, st = T.state, c = st?.clan, own = g.s.clan, e = eventNow(), x = st?.event, ch = (['clan', 'race', 'event'] as const).map((k) => [k, chestsOf(k).length] as const).find(([, n]) => n), ask = st?.races.find((r) => r.asked && !r.ends && !r.declined), run = st?.races.find((r) => r.ends && !r.over)
  return <Section icon="nav/friends" title="With other people"><div class="list">
    {ch && <button type="button" class="rowcard on" onClick={() => go(ch[0] === 'race' ? 'races' : ch[0])}><Art k="items/casket_3" s={42} /><span><b>{ch[1] === 1 ? 'A shared chest is waiting' : `${ch[1]} shared chests are waiting`}</b><small>{ch[0] === 'clan' ? 'You did your share for the clan' : ch[0] === 'race' ? 'From a friend race' : 'You did your share for the world event'}</small></span></button>}
    {ask && <button type="button" class="rowcard on" onClick={() => go('races')}><Art k={`skills/${ask.skill}`} s={42} /><span><b>{ask.with} wants to race you</b><small>{SKILL[ask.skill].name}, for a day</small></span></button>}
    {run && <button type="button" class="rowcard goes" onClick={() => go('races')}><Art k={`skills/${run.skill}`} s={42} /><span><b>{run.mine >= run.theirs ? `Ahead of ${run.with}` : `Behind ${run.with}`}</b><small>{SKILL[run.skill].name} race: {fmt(run.mine)} against {fmt(run.theirs)} XP</small></span></button>}
    {own ? <button type="button" class="rowcard goes" onClick={() => go('clan')}><ClanBadge badge={own.badge} colour={own.colour} s={40} crown={!!own.crown} /><span><b>{own.name}</b><small>{c ? c.waits ? 'What you do counts from tomorrow' : c.tasks.every((t) => t.finished) ? 'All three of today’s tasks are done' : `${c.tasks.filter((t) => t.finished).length} of 3 tasks done today` : 'Your clan'}</small></span></button>
      : <button type="button" class="rowcard goes" onClick={() => go('clan')}><Art k="items/steel_shield" s={42} /><span><b>Clans</b><small>Three tasks a day with your friends, and a hall to build</small></span></button>}
    {x && <button type="button" class="rowcard goes" onClick={() => go('event')}><Art k={e.icon} s={42} /><span><b>{e.name}</b><Bar pct={(x.done / x.goal) * 100} cls="mini gold" /><small>{x.done >= x.goal ? 'Done, by everybody together' : 'The whole world is working on it'}</small></span></button>}
  </div></Section>
}
void Cell, void ITEMS
