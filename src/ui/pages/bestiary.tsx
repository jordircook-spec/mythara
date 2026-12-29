import { useState } from 'preact/hooks'
import { FAMILY_LIST, FAMILY_PCT, NOTE_PCT, NOTE_TOTAL, NOTES } from '../../data/beasts'
import { MONSTER } from '../../data/monsters'
import * as P from '../../engine/places'
import { fmt } from '../format'
import { Art, Bar, Head, Panel, Tabs } from '../kit'
import { app, open } from '../store'
import { MonsterSheet } from './combat'

export const Pips = ({ n }: { n: number }) => <span class="pips" aria-label={`${n} of ${NOTES.length} notes`}>{NOTES.map((_, i) => <i key={i} class={i < n ? 'on' : ''} />)}</span>
/** what is known about a creature, and what the next note asks for */
export function Notes({ id }: { id: string }) {
  const g = app.g, m = MONSTER[id], n = P.noteOf(g, id), k = g.s.kills[id] ?? 0, col = m.boss ? 2 : 1, next = NOTES[n], more = P.beastPct(g, id)
  return <div class="notes"><h3>Field notes <Pips n={n} /></h3><p>{n ? NOTES[n - 1][3] : 'Nothing yet. Somebody has drawn a question mark.'}</p>{next && <Bar pct={(k / (next[col] as number)) * 100} cls="mini gold" />}<small>{next ? `${next[0]} at ${fmt(next[col] as number)} defeated: you have ${fmt(k)}` : 'There is nothing left to learn about it'}{more ? `. You do ${more}% more damage to it` : ''}</small></div>
}
type F = 'all' | 'going' | 'new' | 'done'
export function Families() {
  const g = app.g, [f, setF] = useState<F>('all')
  const keep = (id: string) => { const n = P.noteOf(g, id); return f === 'all' || (f === 'new' ? !n : f === 'done' ? n >= NOTES.length : n > 0 && n < NOTES.length) }
  const show = FAMILY_LIST.map((x) => ({ x, l: x.beasts.filter((m) => keep(m.id)) })).filter((x) => x.l.length)
  return (
    <>
      <Tabs items={[['all', 'Every creature'], ['going', 'Being studied'], ['new', 'Never met'], ['done', 'Known by heart']]} value={f} set={setF} />
      {show.map(({ x, l }) => { const p = P.familyPct(g, x.id), low = Math.min(...x.beasts.map((m) => P.noteOf(g, m.id))), want = FAMILY_PCT.find(([n]) => low < n); return <Panel key={x.id} title={x.name} right={<b>{x.beasts.reduce((t, m) => t + P.noteOf(g, m.id), 0)}/{x.beasts.length * NOTES.length}</b>}>
        <p class={p ? 'ok' : 'dim'}>{p ? `You do ${p}% more damage to the whole family.` : ''}{want ? ` ${p ? 'All' : `All ${x.beasts.length === 1 ? '' : `${x.beasts.length} `}of them`} at “${NOTES[want[0] - 1][0]}” ${p ? 'makes it' : 'gives you'} ${want[1]}%${p ? '' : ' more damage to the whole family'}.` : ''}</p>
        <div class="foes sm">{l.map((m) => { const k = g.s.kills[m.id] ?? 0; return <button type="button" key={m.id} class={`foe ${k ? '' : 'unmet'}`} onClick={() => open(() => <MonsterSheet m={m} />)}><Art k={m.art} s="100%" /><b>{m.name}</b><Pips n={P.noteOf(g, m.id)} /><small>{k ? `${fmt(k)} defeated` : `Level ${m.level}`}</small></button> })}</div></Panel> })}
      {!show.length && <p class="dim centre">{f === 'new' ? 'You have met everything there is. It has met you too, and told the others.' : 'Nothing here yet.'}</p>}
    </>
  )
}
export function Bestiary() {
  const g = app.g, n = P.notesTotal(g)
  return (
    <>
      <Head region="rooms/library" icon="items/tome_of_wards" title="Bestiary" sub={`The more you meet a creature, the better you know where to put the pointy end. Each note after the first is ${NOTE_PCT}% more damage to it.`}><div class="xprow"><Bar pct={(n / NOTE_TOTAL) * 100} cls="gold tall">{fmt(n)} of {fmt(NOTE_TOTAL)} notes written</Bar></div></Head>
      <Families />
    </>
  )
}
