import { roomFor } from '../engine/glims'
import { Glims } from './pages/glims'
import { raidBadge, Raids } from './pages/raids'
import { Component, type ComponentChildren, type VNode } from 'preact'
import { useEffect, useRef, useState } from 'preact/hooks'
import { ACTIVITY } from '../data/activities'
import { MONSTER } from '../data/monsters'
import { ARTISAN, COMBAT_IDS, GATHERING, SKILL } from '../data/skills'
import { DUNGEON } from '../data/world'
import { taskIcon, taskName } from '../engine/game'
import type { SkillId } from '../engine/types'
import { progress } from '../engine/xp'
import { dur, fmt } from './format'
import { Art, Bar, Btn, Gold, Icon, rar, Sheet } from './kit'
import { Portrait } from './pages/character'
import { app, bump, go, open, since, useGame } from './store'
import { Home } from './pages/home'
import { Skills } from './pages/skills'
import { SkillPage } from './pages/skill'
import { Combat } from './pages/combat'
import { Quests } from './pages/quests'
import { postBadge } from './pages/remember'
import { Bank, Equipment, Satchel } from './pages/bank'
import { Shops } from './pages/shops'
import { RegionPage, World } from './pages/world'
import { Dungeons } from './pages/dungeons'
import { Achievements, Collections } from './pages/collections'
import { Pets } from './pages/pets'
import { Character } from './pages/character'
import { Season } from './pages/season'
import { Options } from './pages/options'
import { AwayReport, Begin, Clash, Opened, Raised } from './pages/moments'
import { Falling, Sky, skyBadge } from './pages/sky'
import { Harbour, harbourBadge } from './pages/harbour'
import { Guilds } from './pages/guilds'
import { Bestiary } from './pages/bestiary'
import { Table, tableBadge } from './pages/table'
import { Kingdoms, kingdomsBadge } from './pages/kingdoms'
import { Almanac } from './pages/almanac'
import { Hunt } from './pages/hunt'
import { Fair } from './pages/fair'
import { Scores, scoresOn } from './pages/scores'
import { Clan } from './pages/clan'
import { Races } from './pages/races'
import { Arena, ringWaits } from './pages/arena'
import { Door, doorBadge, Knocking } from './pages/door'
import { HeroPath } from './pages/path'
import { outfitsNew } from '../engine/outfits'
import { Fell } from './heroes'
import { pageOpen, skillOpen, visited } from '../engine/guide'
import { book, Guide, guideBeat, ToCome } from './guide'
import { WorldEvent } from './pages/event'
import { Trials } from './pages/trials'
import { Builds } from './pages/builds'
import { buildDue } from '../engine/build'
import { chestsOf, invites, probe, togetherOn } from './together'
import { probeRooms } from './raidroom'
import { jobReady } from '../engine/places'
import { pageReady } from '../engine/road'
import { openFinder, setPages } from './find'
import { shell } from './shell'
import { ITEMS } from '../data/items'

/** The pages by what they are for. This order is the order everywhere: on the menu, down the side, and across the top of each page. */
const KIN: [string, string, string[]][] = [
  ['go', 'Playing', ['home', 'skills']],
  ['hunt', 'Fighting', ['combat', 'dungeons', 'trials', 'raids', 'hunt', 'bestiary']],
  ['bag', 'What you own', ['inventory', 'equipment', 'glims', 'bank', 'table', 'shops']],
  ['hero', 'Your hero', ['character', 'builds', 'path', 'pets', 'arena', 'door']],
  ['book', 'Journal', ['quests', 'season', 'achievements', 'collections', 'almanac']],
  ['world', 'The world', ['world', 'kingdoms', 'harbour', 'guilds', 'fair', 'sky']],
  ['friends', 'With other people', ['clan', 'races', 'event', 'scores']],
  ['game', 'The game', ['options', 'lamp']],
]
export const NAV: { id: string; name: string; /** when there is only room for a word */ short?: string; icon: string; page: () => VNode; on?: () => boolean }[] = [
  { id: 'home', name: 'Home', icon: 'nav/home', page: () => <Home /> },
  { id: 'skills', name: 'Skills', icon: 'nav/skills', page: () => <Skills /> },
  { id: 'combat', name: 'Combat', icon: 'nav/combat', page: () => <Combat key={['spells', 'prayers', 'bosses'].includes(app.arg) ? app.arg : 'fight'} /> },
  { id: 'quests', name: 'Quests', icon: 'nav/quests', page: () => <Quests /> },
  { id: 'season', name: 'Tasks', icon: 'nav/season', page: () => <Season /> },
  { id: 'inventory', name: 'Satchel', icon: 'nav/inventory', page: () => <Satchel /> },
  { id: 'equipment', name: 'Equipment', icon: 'nav/equipment', page: () => <Equipment /> },
  { id: 'glims', name: 'Glims', icon: 'nav/glims', page: () => <Glims /> },
  { id: 'bank', name: 'Bank', icon: 'nav/bank', page: () => <Bank /> },
  { id: 'table', name: 'Enchanter’s Table', short: 'Table', icon: 'nav/table', page: () => <Table /> },
  { id: 'pets', name: 'Pets', icon: 'nav/pets', page: () => <Pets /> },
  { id: 'character', name: 'Character', short: 'Hero', icon: 'nav/character', page: () => <Character key={app.arg} /> },
  { id: 'builds', name: 'Skill Tree', short: 'Tree', icon: 'nav/builds', page: () => <Builds key={app.arg} /> },
  { id: 'path', name: 'Hero Path', short: 'Path', icon: 'nav/path', page: () => <HeroPath key={app.arg} /> },
  { id: 'door', name: 'Front Door', short: 'Door', icon: 'nav/door', page: () => <Door /> },
  { id: 'clan', name: 'Clan', icon: 'nav/clan', page: () => <Clan key={app.arg} />, on: togetherOn },
  { id: 'races', name: 'Friend Races', short: 'Races', icon: 'nav/races', page: () => <Races />, on: togetherOn },
  { id: 'event', name: 'World Event', short: 'Event', icon: 'nav/event', page: () => <WorldEvent />, on: togetherOn },
  { id: 'scores', name: 'Hi Scores', icon: 'nav/scores', page: () => <Scores key={app.arg} />, on: scoresOn },
  { id: 'world', name: 'World', icon: 'nav/world', page: () => <World /> },
  { id: 'kingdoms', name: 'Kingdoms', icon: 'nav/kingdoms', page: () => <Kingdoms key={app.arg} /> },
  { id: 'dungeons', name: 'Dungeons', icon: 'nav/dungeons', page: () => <Dungeons key={app.arg} /> },
  { id: 'trials', name: 'Eternal Trials', short: 'Trials', icon: 'nav/trials', page: () => <Trials key={app.arg} /> },
  { id: 'hunt', name: 'Great Hunt', short: 'Hunt', icon: 'nav/hunt', page: () => <Hunt /> },
  { id: 'harbour', name: 'Harbour', icon: 'nav/harbour', page: () => <Harbour /> },
  { id: 'fair', name: 'Fairground', short: 'Fair', icon: 'nav/fair', page: () => <Fair key={app.arg} /> },
  { id: 'raids', name: 'Raids', icon: 'nav/raids', page: () => <Raids key={app.arg} /> },
  { id: 'arena', name: 'Pet Ring', icon: 'nav/arena', page: () => <Arena key={app.arg} /> },
  { id: 'guilds', name: 'Guild Hall', short: 'Guilds', icon: 'nav/guilds', page: () => <Guilds key={app.arg} /> },
  { id: 'shops', name: 'Shops', icon: 'nav/shops', page: () => <Shops key={app.arg} /> },
  { id: 'sky', name: 'The Sky', short: 'Sky', icon: 'nav/sky', page: () => <Sky key={app.arg} /> },
  { id: 'almanac', name: 'Almanac', icon: 'nav/almanac', page: () => <Almanac /> },
  { id: 'achievements', name: 'Achievements', short: 'Awards', icon: 'nav/achievements', page: () => <Achievements /> },
  { id: 'collections', name: 'Collections', icon: 'nav/collections', page: () => <Collections key={app.arg} /> },
  { id: 'bestiary', name: 'Bestiary', icon: 'nav/bestiary', page: () => <Bestiary /> },
  { id: 'lamp', name: 'The Lamp', short: 'Lamp', icon: 'nav/lamp', page: () => shell.lamp!(), on: () => !!shell.lamp },
  { id: 'options', name: 'Settings', icon: 'nav/options', page: () => <Options /> },
]
/** the pages this copy of the game has */
const pages = () => NAV.filter((n) => !n.on || n.on())
setPages(pages)
book.name = (id) => pages().find((n) => n.id === id)
/** the ones on the menus: all of them, except for somebody new */
const shown = () => pages().filter((n) => pageOpen(app.g, n.id))
const family = (ids: string[]) => { const all = shown(); return ids.map((id) => all.find((n) => n.id === id)!).filter(Boolean) }
const groups = () => KIN.map(([k, t, ids]) => [k, t, family(ids)] as const).filter(([, , x]) => x.length)
const isNew = (id: string) => app.g.s.guide.fresh.includes(id)
/** something waiting, or a page nobody has looked at yet */
const Dot = ({ id }: { id: string }) => (badge(id) > 0 ? <b class="dot">{badge(id)}</b> : isNew(id) ? <b class="dot new">New</b> : null)
const EXTRA: Record<string, () => VNode> = { skill: () => <SkillPage id={app.arg as SkillId} key={app.arg} />, region: () => <RegionPage id={app.arg} key={app.arg} /> }
const BOTTOM = ['home', 'skills', 'combat', 'bank']

function badge(id: string): number {
  const g = app.g
  if (id === 'season') return [...g.s.daily.tasks, ...g.s.daily.weekly].filter((t) => !t.claimed && g.taskDone(t) >= t.goal).length + Array.from({ length: g.seasonTier() }, (_, i) => i + 1).filter((t) => !g.s.season.claimed.includes(t)).length
  if (id === 'quests') return Object.keys(g.s.quests).filter((q) => g.questReady(q)).length + postBadge()
  if (id === 'dungeons') return g.s.expeditions.filter((_, i) => g.expeditionReady(i)).length
  if (id === 'character') return outfitsNew(g)
  if (id === 'builds') return buildDue(g)
  if (id === 'sky') return skyBadge()
  if (id === 'harbour') return harbourBadge()
  if (id === 'guilds') return jobReady(g)
  if (id === 'kingdoms') return kingdomsBadge()
  if (id === 'almanac') return pageReady(g)
  if (id === 'table') return tableBadge()
  if (id === 'glims') return roomFor(g)
  if (id === 'clan' || id === 'event') return togetherOn() ? chestsOf(id).length : 0
  if (id === 'door') return doorBadge()
  if (id === 'raids') return raidBadge()
  if (id === 'arena') return ringWaits() ? 1 : 0
  if (id === 'races') return togetherOn() ? chestsOf('race').length + invites() : 0
  return 0
}
const taskPage = () => { const t = app.g.s.task; if (!t) return go('skills'); if (t.kind === 'skill') go('skill', ACTIVITY[t.id].skill); else go('combat') }

/** what you are doing, always in reach */
function Now() {
  const g = app.g, t = g.s.task, f = g.s.fight
  if (!t) return <div class="now idle"><button type="button" class="what" onClick={() => go('skills')}><Art k="items/last_lantern" s={36} /><span><b>Nothing underway</b><small>Pick a skill or a fight to begin</small></span></button><Btn kind="gold sm" onClick={() => go('skills')}>Choose</Btn></div>
  const a = t.kind === 'skill' ? ACTIVITY[t.id] : null
  const left = a ? Math.min(g.canMake(a), t.goal ? t.goal - t.done : Infinity, t.until ? Math.ceil((t.until.n - g.count(t.until.item)) / Math.max(1, g.yieldOf(a, t.until.item))) : Infinity) : Infinity
  const ms = a ? g.rateNow().ms : 0
  return (
    <div class="now">
      <button type="button" class="what" onClick={taskPage}>
        <Art k={f?.foe ? MONSTER[f.foe.id].art : taskIcon(t)} s={36} />
        <span><b>{taskName(t)}</b><small>{a ? <>{fmt(t.done)}{t.goal ? ` of ${fmt(t.goal)}` : ''} done{Number.isFinite(left) ? `, ${dur(left * ms)} left` : ''}</> : f ? <>{f.floor ? `Floor ${f.floor}` : f.dungeon && !DUNGEON[f.dungeon].giant ? `Fight ${f.wave! + 1} of ${DUNGEON[f.dungeon].waves.length}` : `${fmt(f.kills)} defeated`} · {Math.max(0, Math.ceil(g.s.hp))}/{g.maxHp()} health</> : ''}{g.queueUsed() ? ` · ${g.queueUsed()} queued` : ''}</small></span>
      </button>
      <Btn kind="icon" title="Queue" onClick={() => open(() => <QueueSheet />)}><Icon n="queue" />{g.queueUsed() > 0 && <b class="dot">{g.queueUsed()}</b>}</Btn>
      <Btn kind="icon red" title="Stop" onClick={() => { g.halt(); bump() }}><Icon n="stop" /></Btn>
      {a ? <Bar cls="thin gold" f={() => { const x = app.g.s.task; return !x || x.kind !== 'skill' ? 0 : x.stun ? 0 : (x.t + since()) / app.g.rateNow().ms }} label="Progress" /> : <Bar cls="thin red" pct={f?.foe ? (f.foe.hp / f.foe.max) * 100 : 0} label="Enemy health" />}
    </div>
  )
}
function QueueSheet() {
  const g = useGame(), steps = g.s.queue.filter((q) => q.plan)
  return (
    <Sheet title="Queue" icon="items/tome_of_wards">
      <p class="dim">When an activity runs out of materials or reaches its goal, the next one starts by itself, even while you are away.</p>
      <div class="list">
        {g.s.task && <div class="rowcard on"><Art k={taskIcon(g.s.task)} s={44} /><span><b>{taskName(g.s.task)}</b><small>Now{g.s.task.until ? `, until you have ${fmt(g.s.task.until.n)} ${ITEMS[g.s.task.until.item].name}` : g.s.task.goal ? `, until ${fmt(g.s.task.goal)}` : ''}</small></span></div>}
        {g.s.plan && <div class="rowcard planrow"><Art k={ITEMS[g.s.plan.item].icon} s={44} /><span><b>Plan: {ITEMS[g.s.plan.item].name}</b><small>{steps.length ? `Then ${steps.map((q) => taskName(q)).join(', ')}` : 'On the last step'}</small></span><Btn kind="icon" title="Give up the plan" onClick={() => { g.dropPlan(); bump() }}><Icon n="close" /></Btn></div>}
        {g.s.queue.map((q, i) => q.plan ? null : <div class="rowcard" key={i}><Art k={taskIcon(q)} s={44} /><span><b>{taskName(q)}</b><small>{q.goal ? `${fmt(q.goal)} times` : 'Until it runs out'}</small></span>{i > 0 && <Btn kind="icon" title="Do this first" onClick={() => { g.promote(i); bump() }}><Icon n="upward" /></Btn>}<Btn kind="icon" title="Remove" onClick={() => { g.unqueue(i); bump() }}><Icon n="close" /></Btn></div>)}
        {Array.from({ length: Math.max(0, g.queueSlots() - g.queueUsed()) }, (_, i) => <div class="rowcard empty" key={`e${i}`}>Empty place. Add to it from any activity’s menu.</div>)}
      </div>
      <Btn onClick={() => go('shops', 'upgrades')}>Buy more places</Btn>
    </Sheet>
  )
}
function More() {
  useGame()
  return <Sheet title="Where to?" icon="nav/world">{groups().map(([k, t, x]) => <div key={k}><h3 class="rule">{t}</h3><div class="tiles">{x.map((n) => <button type="button" key={n.id} class={app.page === n.id ? 'on' : ''} onClick={() => go(n.id)}><Art k={n.icon} s={46} /><span>{n.name}</span><Dot id={n.id} /></button>)}</div></div>)}<ToCome what="pages" /></Sheet>
}
const SkillRow = ({ k }: { k: SkillId }) => { const p = progress(app.g.s.xp[k]); const t = app.g.s.task; const on = t?.kind === 'skill' && ACTIVITY[t.id].skill === k; return <button type="button" class={`sk ${app.page === 'skill' && app.arg === k ? 'on' : ''} ${on ? 'busy' : ''}`} onClick={() => go('skill', k)}><Art k={`skills/${k}`} s={26} /><span>{SKILL[k].name}</span><b>{p.level}</b></button> }

function Side() {
  const g = app.g
  return (
    <nav class="side" aria-label="Main">
      <button type="button" class="logo" onClick={() => go('home')}><Art k="brand/logo" s={212} alt="Starmend: The Forgotten Kingdoms" /></button>
      <button type="button" class="me" onClick={() => go('character')}><Portrait s={46} /><span><b>{g.s.name}</b><small>Total {fmt(g.total())} · Combat {g.combatLevel()}</small><Gold n={g.s.gold} s={16} /></span></button>
      <button type="button" class="finder" onClick={openFinder}><Icon n="search" s={18} /><span>Find anything</span><kbd>/</kbd></button>
      <div class="links">
        {groups().map(([k, t, x]) => <div key={k}>{k !== 'go' && <h3>{t}</h3>}{x.map((n) => <button type="button" key={n.id} class={app.page === n.id ? 'on' : ''} onClick={() => go(n.id)}><Art k={n.icon} s={26} /><span>{n.name}</span><Dot id={n.id} /></button>)}</div>)}
        <h3>Combat</h3>{([...COMBAT_IDS, 'slayer'] as SkillId[]).map((k) => skillOpen(app.g, k) && <SkillRow k={k} key={k} />)}
        <h3>Gathering</h3>{GATHERING.filter((k) => skillOpen(app.g, k)).map((k) => <SkillRow k={k} key={k} />)}
        <h3>Making</h3>{ARTISAN.filter((k) => skillOpen(app.g, k)).map((k) => <SkillRow k={k} key={k} />)}
      </div>
    </nav>
  )
}
function Top() {
  const g = app.g
  return (
    <div class="top">
      <button type="button" class="who" onClick={() => go('character')}><Portrait s={50} /><span><b>{g.s.name}</b><small>Total level {fmt(g.total())}</small></span></button>
      <span class="row"><Btn kind="icon" title="Find anything" onClick={openFinder}><Icon n="search" /></Btn><button type="button" class="purse" onClick={() => go('shops')}><Gold n={g.s.gold} s={20} /></button></span>
    </div>
  )
}
/** across the top of a page: the pages that go with it. On a skill's page, the skills that go with it. */
function Kin() {
  const g = app.g, row = useRef<HTMLDivElement>(null)
  useEffect(() => { const r = row.current, b = r?.querySelector<HTMLElement>('.on'); if (r && b) r.scrollLeft = b.offsetLeft - (r.clientWidth - b.offsetWidth) / 2 }, [app.page, app.arg])
  if (app.page === 'skill') {
    const k = app.arg as SkillId, all = ([[...COMBAT_IDS, 'slayer'], GATHERING, ARTISAN] as SkillId[][]).find((x) => x.includes(k))?.filter((x) => skillOpen(g, x)) ?? []
    return all.length > 1 ? <nav class="kin slim" aria-label="Skills like this one" ref={row}>{all.map((x) => <button type="button" key={x} class={x === k ? 'on' : ''} title={SKILL[x].name} aria-label={SKILL[x].name} onClick={() => go('skill', x)}><Art k={`skills/${x}`} s={36} /><b class="lv">{progress(g.s.xp[x]).level}</b></button>)}</nav> : null
  }
  const at = app.page === 'region' ? 'world' : app.page, x = family(KIN.find(([k, , ids]) => k !== 'go' && ids.includes(at))?.[2] ?? [])
  return x.length > 1 ? <nav class="kin" aria-label="Pages like this one" ref={row}>{x.map((n) => <button type="button" key={n.id} class={n.id === at ? 'on' : ''} aria-label={n.name} aria-current={n.id === at ? 'page' : undefined} onClick={() => go(n.id)}><Art k={n.icon} s={34} /><span>{n.short ?? n.name}</span><Dot id={n.id} /></button>)}</nav> : null
}
/** one page failing must not take the game with it: the clock, the save and the other pages carry on */
class Safe extends Component<{ children: ComponentChildren }, { bad: boolean }> {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  componentDidCatch(e: unknown) { console.error(e) }
  render() { return this.state.bad ? <div class="block"><Art k="items/ancient_cog" s={84} /><h1>This page has jammed</h1><p>Your save is fine and your hero is still at work. Try another page, or load this one again.</p><Btn kind="gold" onClick={() => this.setState({ bad: false })}>Try again</Btn></div> : this.props.children }
}
function Toasts() {
  return <div class="toasts" aria-live="polite">{app.toasts.map((t) => <div key={t.tone === 'bad' ? `${t.id}.${t.n ?? 1}` : t.id} data-n={t.n ?? 1} class={`toast ${t.tone} ${t.big ? 'big' : ''} ${t.rarity ? rar(t.rarity) : ''}`} onClick={() => { app.toasts = app.toasts.filter((x) => x !== t); bump() }}>{t.icon && <Art k={t.icon} s={t.big ? 60 : 34} />}<span><b>{t.text}</b>{t.sub && <small>{t.sub}</small>}</span></div>)}</div>
}
export function App() {
  const g = useGame()
  const [, set] = useState(0)
  useEffect(() => { void probe(); void probeRooms().catch(() => { /* offline: whatever was so last time */ }) }, [])
  guideBeat()
  useEffect(() => { if (!app.fresh) visited(app.g, app.page === 'skill' ? `s:${app.arg}` : app.page) }, [app.page, app.arg, app.g])
  if (app.otherTab) return <div class="block"><Art k="items/meridian_shard" s={96} /><h1>Playing somewhere else</h1><p>{app.otherTab === 'device' ? 'Another device has been playing this save. Two at once would overwrite each other, so this one has stepped aside.' : 'Starmend is open in another tab. Two at once would overwrite each other, so this one has stepped aside.'}</p><Btn kind="gold" onClick={() => location.reload()}>Play here instead</Btn></div>
  if (app.clash) return <Clash />
  if (app.fresh) return <><Begin done={() => set((x) => x + 1)} />{app.sheet?.()}<Toasts /></>
  const page = EXTRA[app.page] ?? (pages().find((n) => n.id === app.page) ?? NAV[0]).page
  const inTab = BOTTOM.includes(app.page) || (app.page === 'skill' && !['prayer', 'slayer'].includes(app.arg))
  return (
    <div class="shell">
      <Side />
      <div class="stage">
        <Top />
        <Guide />
        <main id="main" key="main"><Kin /><Safe key={`${app.page}/${app.arg}`}>{page()}</Safe></main>
        <Knocking />
        <Now />
        <nav class="bottom" aria-label="Main">
          {NAV.filter((n) => BOTTOM.includes(n.id)).map((n) => <button type="button" key={n.id} class={app.page === n.id || (n.id === 'skills' && app.page === 'skill') ? 'on' : ''} onClick={() => go(n.id)}><Art k={n.icon} s={34} /><span>{n.name}</span></button>)}
          <button type="button" class={inTab ? '' : 'on'} onClick={() => open(() => <More />)}><Art k="nav/more" s={34} /><span>More</span>{shown().some((n) => !BOTTOM.includes(n.id) && (badge(n.id) > 0 || isNew(n.id))) && <b class="dot" />}</button>
        </nav>
      </div>
      {app.sheet?.()}
      <Opened />
      <Raised />
      <Falling />
      <Fell />
      {app.away && <AwayReport t={app.away} />}
      <Toasts />
      <b hidden>{g.version}</b>
    </div>
  )
}
