import { ClanBadge } from '../clanbits'
import { useEffect, useState } from 'preact/hooks'
import { ITEMS } from '../../data/items'
import { ACHIEVEMENT, FRAMES, ROOM, ROOMS, TALENTS, TRACK, COSMETICS } from '../../data/meta'
import { FREE, HEROES, heroArt, LOOKS, lookName, OUTFITS, skinOf, type Outfit } from '../../data/outfits'
import { PATH } from '../../data/paths'
import { SKILL_IDS } from '../../data/skills'
import { REGION } from '../../data/world'
import { outfitAim, outfitsGot, outfitsNew, outfitCheck } from '../../engine/outfits'
import { pathLevel, pathNow } from '../../engine/paths'
import type { Talent } from '../../engine/types'
import { dur, fmt, full } from '../format'
import { Art, artUrl, Bar, Btn, Cell, Gold, Head, Icon, Need, Panel, Sheet, Tabs, skillName } from '../kit'
import { Boast } from '../boast'
import { shell } from '../shell'
import { HeroesPanel, RuleMarks } from '../heroes'
import { act, app, bump, close, go, open, saveNow, sharedFrames, useGame } from '../store'

/** you, in the frame you have chosen */
export function Portrait({ s, plain, of }: { s: number | string; plain?: boolean; of?: { name: string; look: { skin: number; frame: string } } }) {
  const l = of?.look ?? app.g.s.look, f = FRAMES[l.frame] ?? FRAMES.plain
  const art = <Art k={heroArt(l.skin)} s={plain ? s : '100%'} cls="hero" alt={of?.name ?? app.g.s.name} />
  return plain ? art : <span class="frame" style={{ width: s, height: s, '--a': f.colours[0], '--b': f.colours[1], '--c': f.colours[2] }}>{art}</span>
}
const TOWER: Record<string, string> = { glasshouse: 'Glasshouse', ballroom: 'Ballroom', summit: 'Rooftop' }
const bannerOf = (b: string) => (b === 'hearth' ? 'rooms/hearth' : TOWER[b] ? `trials/${b === 'summit' ? 'roof' : b}` : REGION[b] ? `regions/${b}` : 'regions/hearthmere')

export function Character() {
  const g = app.g, s = g.s, t = s.stats
  const spare = g.talentSpare()
  const [tab, setTab] = useState<'me' | 'outfits' | 'talents' | 'house'>(app.arg === 'talents' || app.arg === 'house' || app.arg === 'outfits' ? app.arg : 'me')
  const row = (a: string, b: string | number) => <tr><th>{a}</th><td>{b}</td></tr>
  return (
    <>
      <Head region={bannerOf(s.look.banner)} title={<>{s.name}{s.look.title && <em class="titled"> {s.look.title}</em>} <RuleMarks rules={s.rules} fell={s.fell?.by} s={30} /></>} sub={`Combat level ${g.combatLevel()}. Total level ${fmt(g.total())}.${s.clan ? ` Of ${s.clan.name}.` : ''}`} right={<span class="withbadge"><Portrait s={92} />{s.clan && <button type="button" title={s.clan.name} aria-label={s.clan.name} onClick={() => go('clan')}><ClanBadge badge={s.clan.badge} colour={s.clan.colour} s={40} crown={!!s.clan.crown} /></button>}</span>} />
      <Tabs items={[['me', 'Profile'], ['outfits', 'Outfits', outfitsNew(g) > 0 ? outfitsNew(g) : false], ['talents', 'Talents', spare > 0 ? spare : false], ['house', 'House']]} value={tab} set={setTab} />
      {tab === 'me' && <><div class="row"><Btn kind="gold" onClick={() => open(() => <Look />)}>Change how you look</Btn><Btn onClick={() => go('equipment')}>Equipment</Btn><Btn onClick={() => open(() => <Boast />)}>Make a card to share</Btn></div>
        <HeroesPanel />
        <div class="two"><Panel title="Record"><table class="stats wide"><tbody>
          {pathNow(g) && row('Hero path', `${pathNow(g)!.name}, level ${pathLevel(g)}`)}{row('Total experience', full(g.totalXp()))}{row('Skills at 99', `${SKILL_IDS.filter((k) => g.ever(k) >= 99).length} of ${SKILL_IDS.length}`)}{row('Skills at 200', `${SKILL_IDS.filter((k) => g.ever(k, 200) >= 200).length} of ${SKILL_IDS.length}`)}{row('Quests finished', Object.keys(s.questsDone).length)}{row('Monsters defeated', fmt(t.kills ?? 0))}{row('Bosses defeated', fmt(t.bosskills ?? 0))}{row('Dungeons cleared', fmt(t.dungeons ?? 0))}{row('Rare finds', fmt(t.uniques ?? 0))}{row('Things found', fmt(Object.keys(s.log).length))}{row('Achievement points', fmt(g.points()))}{row('Gold earned', fmt(t.goldEarned ?? 0))}{row('Defeats', fmt(t.deaths ?? 0))}{row('Time played', dur(s.clock))}{row('Adventuring since', new Date(s.created).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }))}</tbody></table></Panel>
          <Panel title="Trophies" right={<small class="dim">{s.trophies.length} of {g.trophySlots()} stands</small>}>{g.trophySlots() ? <><div class="cells">{s.trophies.map((id) => <Cell key={id} id={id} s={72} onClick={(x) => { g.display(x); bump() }} />)}</div><Btn onClick={() => open(() => <TrophySheet />)}>Choose trophies</Btn></> : <p class="dim">Build a Trophy Hall in your house to put your best finds on show. Each one on a stand is only for looking at, and for being looked at.</p>}</Panel></div></>}
      {tab === 'outfits' && <Outfits />}
      {tab === 'talents' && <Talents />}
      {tab === 'house' && <House />}
    </>
  )
}
function Look() {
  const g = useGame(), l = g.s.look
  const [name, setName] = useState(g.s.name)
  const titles = ['', ...new Set([...g.s.season.titles, ...Object.keys(g.s.achieved).map((a) => ACHIEVEMENT[a]?.title).filter((x): x is string => !!x)])]
  const banners = [...new Set(['hearthmere', ...g.s.season.banners])], frames = [...new Set(['plain', ...g.s.season.frames, ...shell.frames(), ...sharedFrames(), l.frame])], mine = [...new Set([...HEROES.keys()].filter((i) => i < FREE).concat(shell.heroes(), l.skin % LOOKS, OUTFITS.filter((o) => o.id in g.s.outfits).map((o) => skinOf(o.id))))]
  return <Sheet title="How you look" foot={<Btn kind="gold" onClick={() => { g.s.name = name.trim().slice(0, 20) || g.s.name; saveNow(); close() }}>Done</Btn>}>
    <label class="field">Name<input id="hero-name" value={name} maxLength={20} onInput={(e) => setName(e.currentTarget.value)} /></label>
    <h3>Who you are</h3><div class="heroes">{mine.map((i) => <button type="button" key={i} class={l.skin % LOOKS === i ? 'on' : ''} onClick={() => { l.skin = i; bump() }}><Art k={heroArt(i)} s={84} /><small>{lookName(i)}</small></button>)}</div>
    <h3>Frame</h3><div class="heroes">{frames.map((f) => <button type="button" key={f} class={l.frame === f ? 'on' : ''} onClick={() => { l.frame = f; bump() }}><span class="frame" style={{ width: 60, height: 60, '--a': FRAMES[f].colours[0], '--b': FRAMES[f].colours[1], '--c': FRAMES[f].colours[2] }} /><small>{FRAMES[f].name}</small></button>)}</div>
    <h3>Banner</h3><div class="heroes">{banners.map((b) => <button type="button" key={b} class={l.banner === b ? 'on' : ''} onClick={() => { l.banner = b; bump() }}><span class="thumb" style={{ backgroundImage: artUrl(bannerOf(b)) }} /><small>{b === 'hearth' ? 'Hearthlight' : TOWER[b] ?? REGION[b]?.name}</small></button>)}</div>
    <h3>Title</h3><div class="row chips">{titles.map((x) => <button type="button" key={x} class={l.title === x ? 'on' : ''} onClick={() => { l.title = x; bump() }}>{x || 'None'}</button>)}</div>
    <p class="dim">Outfits are earned by playing: there is a tab for them on this page. Frames, banners and titles come from the season, achievements, quests and hard rules. None of them make you stronger.</p></Sheet>
}
/** everything there is to wear: what is yours, and how the rest is earned */
function Outfits() {
  const g = app.g, s = g.s, on = s.look.skin % LOOKS
  // whatever is owed is here by the time anybody looks; and having been looked at, they stop being new
  const [fresh, setFresh] = useState<Set<string>>(new Set())
  useEffect(() => { outfitCheck(g); const l = Object.keys(s.outfits).filter((id) => s.outfits[id] === 1); if (l.length) { for (const id of l) s.outfits[id] = 2; setFresh(new Set(l)); saveNow() } }, [])
  const card = (o: Outfit) => {
    const got = o.id in s.outfits, skin = skinOf(o.id), [n, of] = outfitAim(g, o)
    return <button type="button" key={o.id} class={`outfit ${got ? '' : 'shut'} ${on === skin ? 'on' : ''}`} onClick={() => open(() => <OutfitSheet o={o} />)}><Art k={heroArt(skin)} s="100%" />{fresh.has(o.id) && <b class="new">New</b>}<b>{o.name}</b>
      <small>{got ? (on === skin ? 'Wearing it' : o.path ? PATH[o.path[0]].name : 'Yours') : o.path ? `${PATH[o.path[0]].name}, path level ${o.path[1]}` : o.deed!.how}</small>{!got && of > 1 && <Bar pct={(n / of) * 100} cls="mini gold" label="How far along you are" />}</button>
  }
  return <><p>You have <b class="ok">{outfitsGot(g)}</b> of {OUTFITS.length}. They change how you look and nothing else, so what you are really wearing still does all the work.</p>
    <Panel title="Earned by playing"><div class="outfits">{OUTFITS.filter((o) => o.deed).map(card)}</div></Panel>
    <Panel title="From a hero path"><div class="outfits">{OUTFITS.filter((o) => o.path).map(card)}</div></Panel></>
}
function OutfitSheet({ o }: { o: Outfit }) {
  const g = useGame(), s = g.s, got = o.id in s.outfits, skin = skinOf(o.id), worn = s.look.skin % LOOKS === skin, [n, of] = outfitAim(g, o)
  const put = (i: number) => { s.look.skin = i; saveNow(); act({ ok: true }, 'rustle') }
  return <Sheet title={<>{o.name}<small>{got ? worn ? 'You are wearing it' : 'Yours' : 'Not yours yet'}</small></>} foot={got ? worn ? <Btn onClick={() => { close(); open(() => <Look />) }}>Wear something else</Btn> : <Btn kind="gold" onClick={() => put(skin)}>Wear it</Btn> : o.path ? <Btn onClick={() => { close(); go('path') }}>Hero paths</Btn> : undefined}>
    <div class={`reveal ${got ? '' : 'shut'}`} style={{ '--p': o.path ? PATH[o.path[0]].colour : '#e8c060' }}><Art k={heroArt(skin)} s={240} /></div><p class="lore">{o.text}</p>
    {!got && <><p class="lockline"><Icon n="lock" s={15} />{o.path ? o.path[1] > 1 ? `Reach level ${o.path[1]} as a ${PATH[o.path[0]].name}` : `Take up the path of a ${PATH[o.path[0]].name}` : o.deed!.how}</p>{of > 1 && <Bar pct={(n / of) * 100} cls="gold tall">{n} / {of}</Bar>}</>}</Sheet>
}
function TrophySheet() { const g = useGame(); const l = Object.keys(g.s.log).filter((i) => ITEMS[i] && ['epic', 'legendary', 'mythic', 'divine'].includes(ITEMS[i].rarity)); return <Sheet title="Trophies" icon="items/talent_star"><p class="dim">Anything epic or better that you have ever found can stand here.</p><div class="cells">{l.map((i) => <Cell key={i} id={i} sel={g.s.trophies.includes(i)} s={56} onClick={(x) => { act(g.display(x)) }} />)}</div>{!l.length && <p>Nothing worth a stand yet. It will come.</p>}</Sheet> }

const TREES = { artisan: ['The Artisan', 'For those who make and gather'], warlord: ['The Warlord', 'For those who fight'], warden: ['The Warden', 'For those who endure'] } as const
function Talents() {
  const g = app.g, spare = g.talentSpare()
  return <>
    <p>You have <b class="ok">{spare}</b> point{spare === 1 ? '' : 's'} to spend. One comes with every 25 total levels, and one from each Talent Star.</p>
    <div class="paths">{(Object.keys(TREES) as Talent['path'][]).map((p) => <Panel key={p} title={TREES[p][0]}><p class="dim">{TREES[p][1]}</p><div class="tree">{[1, 2, 3, 4, 5].map((ring) => <div class="ring" key={ring}>{TALENTS.filter((t) => t.path === p && t.at[0] === ring).sort((a, b) => a.at[1] - b.at[1]).map((t) => { const n = g.s.talents[t.id] ?? 0, shut = !!t.needs && !g.s.talents[t.needs]; return <button type="button" key={t.id} class={`tal ${n ? 'got' : ''} ${n >= t.max ? 'full' : ''} ${shut ? 'shut' : ''} ${t.keystone ? 'key' : ''}`} onClick={() => open(() => <TalentSheet t={t} />)}><Art k={t.icon} s={t.keystone ? 60 : 48} /><small>{t.name}</small><b>{n}/{t.max}</b></button> })}</div>)}</div></Panel>)}</div>
    {g.talentSpent() > 0 && <Btn onClick={() => act(g.resetTalents(), 'rune')}>Start over for <Gold n={g.talentSpent() * 500} s={16} /></Btn>}</>
}
function TalentSheet({ t }: { t: Talent }) {
  const g = useGame(), n = g.s.talents[t.id] ?? 0, need = t.needs && TALENTS.find((x) => x.id === t.needs)
  return <Sheet title={<>{t.name}<small>{n} of {t.max} learned</small></>} icon={t.icon} foot={<Btn kind="gold" off={n >= t.max} onClick={() => act(g.learn(t.id), 'mastery')}>{n >= t.max ? 'Fully learned' : 'Learn'}</Btn>}><p>{t.text}{t.max > 1 ? ', for each point' : ''}.</p>{need && !g.s.talents[need.id] && <p class="lockline"><Icon n="lock" s={15} />Learn {need.name} first</p>}</Sheet>
}
function House() {
  const g = app.g
  const built = ROOMS.filter((r) => g.s.rooms[r.id]).length
  return <><p>{built ? `${built} of ${ROOMS.length} rooms stand. What you build here helps you everywhere.` : 'There is a plot behind the Elder’s barley field with your name on the gate. Saw some planks and it can be a house.'}</p>
    <div class="halls">{ROOMS.map((r) => { const n = g.s.rooms[r.id] ?? 0; return <button type="button" class={`hall ${n ? '' : 'unbuilt'}`} key={r.id} onClick={() => open(() => <RoomSheet id={r.id} />)}><div class="pic" style={{ backgroundImage: artUrl(`rooms/${r.id}`) }}><b>{r.name}</b><small>{n ? r.tiers[n - 1].name : 'Not built'}</small></div><span><span class="pips">{r.tiers.map((_, i) => <i key={i} class={i < n ? 'got' : ''} />)}</span>{n ? r.tiers[n - 1].text : `Construction ${r.level}`}</span></button> })}</div></>
}
function RoomSheet({ id }: { id: string }) {
  const g = useGame(), r = ROOM[id], n = g.s.rooms[id] ?? 0, c = g.roomCost(id)
  return <Sheet wide title={<>{r.name}<small>{n ? r.tiers[n - 1].name : 'Not built yet'}</small></>} foot={c && <Btn kind="gold" off={g.ever('construction') < c.level || g.s.gold < c.gold || c.cost.some(([i, k]) => !g.has(i, k))} onClick={() => act(g.build(id), 'chop')}>{n ? 'Improve' : 'Build'} for <Gold n={c.gold} s={18} /></Btn>}>
    <div class="portrait tall" style={{ backgroundImage: artUrl(`rooms/${id}`) }} /><p class="lore">{r.desc}</p>
    <ul class="steps">{r.tiers.map((t, i) => <li key={t.name} class={i < n ? 'got' : ''}><b>{i + 1}</b>{t.name}: {t.text}</li>)}</ul>
    {c && <><h3>Next: {c.name}</h3>{g.ever('construction') < c.level && <p class="lockline"><Icon n="lock" s={15} />Construction {c.level}</p>}<div class="needs big">{c.cost.map(([i, k]) => <Need key={i} id={i} have={g.count(i)} need={k} />)}</div></>}</Sheet>
}
void TRACK, void COSMETICS, void skillName
