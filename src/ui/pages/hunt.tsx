import { HUNT_LIFE, HUNT_MARKS, HUNT_TITLES } from '../../data/road'
import { FAMILIES } from '../../data/monsters'
import { REGION } from '../../data/world'
import * as R from '../../engine/road'
import { dur, fmt } from '../format'
import { Art, artUrl, Btn, Gold, Icon, Panel } from '../kit'
import { act, app, bump, go } from '../store'

export function Hunt() {
  const g = app.g, { beast, omen } = R.huntNow(g), h = g.s.hunt, top = R.huntTop(g), from = Math.min(h.from || 1, top), foe = R.huntFoe(g, from), paid = R.huntMarks(g), life = g.s.stats.trophies ?? 0
  const n = new Date(), left = Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() + 1) - n.getTime() + (7 - ((n.getUTCDay() + 6) % 7) - 1) * 86_400_000
  const set = (x: number) => { h.from = Math.max(1, Math.min(top, x)); act({ ok: true }) }
  const on = g.s.task?.kind === 'dungeon' && g.s.task.id === 'greathunt', v = g.validate({ kind: 'dungeon', id: 'greathunt' }), cb = g.combatLevel()
  const nextMark = HUNT_MARKS.find((m) => m > paid)
  return (
    <>
      <section class="quarry" style={{ backgroundImage: artUrl(`regions/${beast.region}`) }}>
        <div class="named"><small>The Great Hunt · a new beast in {dur(left)}</small><h1>{beast.name}</h1><p>{beast.boss!.title}, {FAMILIES[beast.family]?.toLowerCase()} of {REGION[beast.region].name}</p><span class={`omen ${omen.id}`}><b>{omen.name}</b>{omen.line}</span></div>
        <Art k={beast.art} s={280} />
      </section>
      <Panel title="Choose your rank" right={<small class="dim">Your best is {R.huntBest(g) || 'still to come'}</small>}>
        <div class="rankpick"><Btn kind="icon" title="Lower" off={from <= 1} onClick={() => set(from - 1)}>−</Btn><div><b>Rank {from}</b><small>Level {foe.level}, {fmt(foe.hp)} health</small></div><Btn kind="icon" title="Higher" off={from >= top} onClick={() => set(from + 1)}>+</Btn></div>
        {top > 5 && <div class="row chips centre">{[...new Set([1, Math.max(1, top - 10), Math.max(1, top - 5), top])].map((x) => <button type="button" key={x} class={x === from ? 'on' : ''} onClick={() => set(x)}>{x === top ? `Rank ${x}, a new best` : `Rank ${x}`}</button>)}</div>}
        <p class="dim centre">{foe.level > cb * 1.35 ? 'This one is well above you. Bring food.' : foe.level > cb * 1.05 ? 'A fair fight, if you are careful.' : 'You have the better of it at this rank.'} Win, and the next rank walks out to meet you. It ends when you fall or call it a day.</p>
        <div class="row centre"><Btn kind="gold huge" off={!v.ok && !on} onClick={() => { if (on) return go('combat'); if (act(g.start({ kind: 'dungeon', id: 'greathunt' }), 'boss')) go('combat') }}>{on ? 'Back to the hunt' : 'Begin the hunt'}</Btn></div>{!v.ok && !on && <p class="dim centre">{v.why}</p>}
      </Panel>
      <Panel title="This week’s marks" right={<small class="dim">{nextMark ? `Next at rank ${nextMark}` : 'All of them'}</small>}><p class="dim">Paid once each week, the first time you win at these ranks. Ranks themselves have no end.</p><div class="marks">{HUNT_MARKS.map((m) => { const p = R.huntPay(g, m); return <div key={m} class={m <= paid ? 'spent' : m === nextMark ? 'can' : ''}><b>Rank {m}</b><Gold n={p.gold} s={18} /><span class="gold"><Art k="items/slayer_mark" s={20} />{p.marks}</span><Art k={`items/${p.casket}`} s={34} />{m <= paid && <Icon n="check" />}</div> })}</div></Panel>
      <div class="two"><Panel title="Trophies" right={<b>{fmt(life)}</b>}><p class="dim">Every beast you bring down counts for life.</p><ol class="ranks">{HUNT_LIFE.map((x) => <li key={x.n} class={life >= x.n ? 'got' : ''}><b>{fmt(x.n)}</b><span><strong>{x.text}</strong></span><i>{life >= x.n ? <Icon n="check" s={16} /> : null}</i></li>)}</ol></Panel>
        <Panel title="What they call you"><p class="dim">Titles for the highest rank you have ever won.</p><ol class="ranks">{HUNT_TITLES.map((x) => <li key={x.n} class={h.best >= x.n ? 'got' : ''}><b>{x.n}</b><span><strong>{x.title}</strong></span><i>{h.best >= x.n ? <Icon n="check" s={16} /> : null}</i></li>)}</ol></Panel></div>
    </>
  )
}
void bump
