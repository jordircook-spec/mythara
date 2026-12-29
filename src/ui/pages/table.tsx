import { ITEMS } from '../../data/items'
import { KIND_NAME, RANK_COST, SOCKETS, type Socket } from '../../data/table'
import * as P from '../../engine/places'
import { fmt } from '../format'
import { Art, Btn, Head, Icon, Link, ModList, Panel, Sheet } from '../kit'
import { act, app, close, open, useGame } from '../store'

const SIGILS = Object.values(ITEMS).filter((d) => d.sigil)
const Ranks = ({ n }: { n: number }) => <span class="pips star" aria-label={`Strength ${n} of ${RANK_COST.length}`}>{RANK_COST.map((_, i) => <i key={i} class={i < n ? 'on' : ''} />)}</span>
export const tableBadge = () => SIGILS.filter((d) => ready(d.id)).length
const ready = (id: string) => { const g = app.g, c = RANK_COST[P.rankOf(g, id)]; return c !== undefined && g.has(id, c) }
export function Table() {
  const g = app.g, t = g.s.table, lv = g.level('enchanting'), pow = g.mod('sigil.power'), scale = (id: string) => P.rankOf(g, id) * (1 + pow / 100)
  return (
    <>
      <Head region="rooms/shrine" icon="skills/enchanting" title="The Enchanter’s Table" sub="Six places cut into the stone. Whatever you set in them works on you, wherever you are." />
      <Panel title="Set in the table" right={<small class="dim">Enchanting {lv}</small>}>
        <div class="sockets">{SOCKETS.map((k) => { const id = t.sockets[k.id], shut = lv < k.level; return <button type="button" key={k.id} class={`${k.kind} ${id ? 'set' : ''} ${shut ? 'shut' : ''}`} onClick={() => open(() => <Choose k={k} />)}>{id ? <Art k={ITEMS[id].icon} s={64} /> : <span class="hole">{shut ? <Icon n="lock" s={22} /> : <Icon n="plus" s={24} />}</span>}<b>{id ? ITEMS[id].name : `${KIND_NAME[k.kind]} place`}</b><small>{shut ? `Enchanting ${k.level}` : id ? KIND_NAME[k.kind] : 'Empty'}</small>{id && <Ranks n={P.rankOf(g, id)} />}</button> })}</div>
        <div class="mods-all">{SOCKETS.map((k) => t.sockets[k.id]).filter(Boolean).map((id) => <ModList key={id} mods={ITEMS[id].sigil!.mods} scale={scale(id)} />)}</div>
        {!Object.keys(t.sockets).length && <p class="dim">Nothing set yet. Make a sigil with <Link to="skill" arg="enchanting">Enchanting</Link>, press it into the table, and it goes in the first place that fits.</p>}
      </Panel>
      {(['blade', 'ward', 'craft'] as const).map((kind) => <Panel key={kind} title={`${KIND_NAME[kind]} sigils`}><div class="list">{SIGILS.filter((d) => d.sigil!.socket === kind).map((d) => { const r = P.rankOf(g, d.id), c = RANK_COST[r], have = g.count(d.id), on = Object.values(t.sockets).includes(d.id); return <div class={`rowcard big ${on ? 'on' : ''}`} key={d.id}><Art k={d.icon} s={52} cls={r || have ? '' : 'unseen'} /><span><b>{d.name}{on ? ' (set)' : ''}</b><ModList mods={d.sigil!.mods} scale={r ? scale(d.id) : 1} /><small>{c === undefined ? 'As strong as it will go' : `${r ? 'Stronger' : 'Learned'} with ${c}. You have ${fmt(have)}`}</small><Ranks n={r} /></span>{c !== undefined && <Btn kind={have >= c ? 'gold' : ''} off={have < c} onClick={() => act(P.press(g, d.id), 'rune')}>Press {c}</Btn>}</div> })}</div></Panel>)}
      <p class="dim centre">Pressing uses the sigils up. A strength you have reached is never lost, and you may swap what is set as often as you like.</p>
    </>
  )
}
function Choose({ k }: { k: Socket }) {
  const g = useGame(), t = g.s.table, now = t.sockets[k.id], shut = g.level('enchanting') < k.level, l = SIGILS.filter((d) => d.sigil!.socket === k.kind && P.rankOf(g, d.id))
  return (
    <Sheet title={<>{KIND_NAME[k.kind]} place<small>{shut ? `Opens at Enchanting ${k.level}` : 'Choose what to set here'}</small></>} icon="skills/enchanting" foot={now ? <Btn onClick={() => { if (act(P.place(g, k.id, null), 'rustle')) close() }}>Take it out</Btn> : undefined}>
      {shut ? <p class="lore">The stone is still smooth here. It knows you are not ready, and is being polite about it.</p>
        : l.length ? <div class="list">{l.map((d) => <button type="button" class={`rowcard big ${now === d.id ? 'on' : ''}`} key={d.id} onClick={() => { if (act(P.place(g, k.id, d.id), 'rune')) close() }}><Art k={d.icon} s={52} /><span><b>{d.name}</b><ModList mods={d.sigil!.mods} scale={P.rankOf(g, d.id) * (1 + g.mod('sigil.power') / 100)} /><Ranks n={P.rankOf(g, d.id)} /></span></button>)}</div>
          : <><p class="lore">You have not pressed any {KIND_NAME[k.kind].toLowerCase()} sigils yet.</p><p><Link to="skill" arg="enchanting">Make one with Enchanting</Link>, then press it on this page.</p></>}
    </Sheet>
  )
}
