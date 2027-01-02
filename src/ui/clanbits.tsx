/** Pieces that the clan, race and world event pages share. */
import { useEffect } from 'preact/hooks'
import { BADGES, CHESTS, COLOURS, EVENTS, taskOf } from '../data/clans'
import { chestGold, openShared, type SharedChest } from '../engine/clan'
import { fmt } from './format'
import { Art, Btn, Gold, Head, Icon, Panel } from './kit'
import { act, app, bump, saveNow } from './store'
import { sync, T } from './together'

/** a clan's badge: its picture on a shield of its colour, with a crown for the clan that won last week */
export function ClanBadge({ badge, colour, s = 64, crown, alt }: { badge: number; colour: number; s?: number; crown?: boolean; alt?: string }) {
  const c = COLOURS[colour] ?? COLOURS[0]
  return <span class="cbadge" style={{ width: s, height: s * 1.12, '--a': c.a, '--b': c.b }} role={alt ? 'img' : undefined} aria-label={alt} aria-hidden={alt ? undefined : true}><i class="rim" /><i class="field2" /><Art k={BADGES[badge] ?? BADGES[0]} s={s * 0.66} />{crown && <Art k="items/crown_of_scrap" s={s * 0.42} cls="crown" />}</span>
}
/** keeps what is shared up to date while one of these pages is being looked at */
export function useShared() {
  useEffect(() => { void sync(); const t = setInterval(() => { if (!document.hidden) void sync() }, 45_000); return () => clearInterval(t) }, [])
  return T.state
}
/** the page before anything has been heard, or when nobody is answering */
export const Asking = () => T.lost
  ? <div class="empty"><Art k="season/cup_3" s={72} /><p>Nobody is answering just now. Everything you do is still counted on this device, and is sent as soon as they are back.</p><Btn onClick={() => void sync(true)}>Try again</Btn></div>
  : <div class="searching" role="status"><Art k="items/scroll" s={72} /><p>Sending a bird</p></div>
/** a page that stopped hearing says so, and keeps what it last knew */
export const Stale = () => (T.lost && T.state ? <p class="lockline"><Icon n="clock" s={15} />Nobody is answering just now, so this is how things were a little while ago. Your work is still being counted.</p> : null)

const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
/** what a chest is for, from its number */
function forWhat(c: SharedChest): string {
  const p = c.id.split(':')
  if (p[0] === 't') return cap(taskOf(c.stat ?? '').text.replace('# ', '').replace(' # times', '').replace(' #', ''))
  if (p[0] === 'b') return `Giant beaten, star ${p[3]}`
  if (p[0] === 'e') return `${EVENTS[c.kind ?? 0]?.name ?? 'World event'}, part ${p[2]} of 4`
  if (p[0] === 'w') return c.won ? 'A clan war won' : 'A clan war fought'
  return c.tier > 1 ? 'A race won' : 'A race run'
}
/** shared chests that are waiting to be opened */
export function Chests({ list, title = 'Your share' }: { list: SharedChest[]; title?: string }) {
  const g = app.g
  if (!list.length) return null
  const one = (c: SharedChest) => { if (act(openShared(g, c), 'coins')) { saveNow(); bump() } }
  return <Panel title={title} cls="shares" right={<b class="gold2">{list.length === 1 ? '1 chest' : `${list.length} chests`}</b>}>
    <div class="list">{list.slice(0, 12).map((c) => { const [k, n] = CHESTS[c.tier] ?? CHESTS[1]; return <div class="rowcard on" key={c.id}><Art k={`items/${k}`} s={50} /><span><b>{forWhat(c)}</b><small class="row"><Gold n={chestGold(g, c.tier)} s={16} /> and {n === 1 ? 'a casket' : `${n} caskets`}</small></span><Btn kind="gold" onClick={() => one(c)}>Open</Btn></div> })}</div>
    {list.length > 12 && <p class="dim centre">And {fmt(list.length - 12)} more under those.</p>}
  </Panel>
}
/** shown when a page needs a name on the Hi Scores first */
export const TogetherHead = Head
