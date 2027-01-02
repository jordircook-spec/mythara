/** Glims: what is set in your gear, the jar the rest live in, and the patterns nobody will tell you about. */
import { useState } from 'preact/hooks'
import { GLIM, glimId, GLIMS, holesOf, inWeapon, MELD, MELD_GOLD, PATTERN_POWER, PATTERNS, RANKS, WORTH } from '../../data/glims'
import { ITEMS } from '../../data/items'
import { SOURCES } from '../../data/registry'
import { canMeld, carry, emptyOut, fillAll, glimMods, meld, meldAll, patternsIn, patternsOn, pieces, roomFor, setGlim, setIn, tidyGlims } from '../../engine/glims'
import { fmt } from '../format'
import { Art, Btn, Empty, Gold, Head, Icon, ModList, Panel, rar, Sheet } from '../kit'
import { act, app, close, go, open, toast, useGame } from '../store'
import { ItemSheet, Where } from '../item'

const glow = (kind: string) => ({ '--g': GLIM[kind].colour }) as Record<string, string>
/** the places in a piece, as small as they need to be */
export function Holes({ piece, s = 26, tap }: { piece: string; s?: number; tap?: (i: number) => void }) {
  return <span class="holes">{setIn(app.g, piece).map((id, i) => {
    const in_ = id ? <Art k={ITEMS[id].icon} s={s} /> : <i style={{ width: s, height: s }} />, name = id ? ITEMS[id].name : 'Empty place'
    return tap ? <button type="button" key={i} class={id ? 'set' : ''} style={id ? glow(ITEMS[id].glim!.kind) : undefined} onClick={() => tap(i)} aria-label={name}>{in_}{!id && <em>+</em>}</button> : <span key={i} class={id ? 'set' : ''} style={id ? glow(ITEMS[id].glim!.kind) : undefined} title={name}>{in_}</span>
  })}</span>
}
const jar = () => app.g.s.order.filter((id) => ITEMS[id].glim)

export function Glims() {
  const g = app.g, { worn, kept } = pieces(g), have = jar(), total = have.reduce((n, id) => n + g.count(id), 0), on = patternsOn(g), room = roomFor(g), meldable = canMeld(g), holding = kept.filter((p) => g.s.glims.set[p])
  const [which, setWhich] = useState('')
  tidyGlims(g)
  const list = which ? have.filter((id) => ITEMS[id].glim!.kind === which) : have
  const lit = worn.reduce((n, p) => n + setIn(g, p).filter(Boolean).length, 0), places = worn.reduce((n, p) => n + holesOf(ITEMS[p]), 0)
  return (
    <>
      <Head region="rooms/shrine" icon="nav/glims" title="Glims" sub="Small lights that have decided to stay. Set them into what you wear. You can change your mind as often as you like." />
      <Panel title="In what you are wearing" right={<small class="dim">{lit} of {places} places lit</small>}>
        {worn.length ? <div class="gearlights">{worn.map((p) => <button type="button" key={p} class={rar(ITEMS[p].rarity)} onClick={() => open(() => <PieceSheet piece={p} />)}><Art k={ITEMS[p].icon} s={52} /><span><b>{ITEMS[p].name}</b><Holes piece={p} /></span></button>)}</div>
          : <Empty icon="items/iron_helm">You are not wearing anything that could hold one.</Empty>}
        <div class="row">{room > 0 && <Btn kind="gold" onClick={() => { const n = fillAll(g); act({ ok: n > 0, why: 'None of those will go together' } as never, 'rune'); if (n) toast({ tone: 'good', icon: 'nav/glims', text: `${n} glim${n > 1 ? 's' : ''} set`, key: 'glims' }) }}>Fill the empty places for me</Btn>}<Btn onClick={() => go('equipment')}>Equipment</Btn></div>
        {holding.length > 0 && <><h3>Set in things you are not wearing</h3><div class="gearlights">{holding.map((p) => <button type="button" key={p} class={rar(ITEMS[p].rarity)} onClick={() => open(() => <PieceSheet piece={p} />)}><Art k={ITEMS[p].icon} s={52} /><span><b>{ITEMS[p].name}</b><Holes piece={p} /></span></button>)}</div></>}
      </Panel>
      <Panel title="The jar" right={<small class="dim">{fmt(total)} glim{total === 1 ? '' : 's'}</small>}>
        {have.length ? <>
          <div class="kindpick"><button type="button" class={which ? '' : 'on'} onClick={() => setWhich('')}>All</button>{GLIMS.filter((k) => have.some((id) => ITEMS[id].glim!.kind === k.id)).map((k) => <button type="button" key={k.id} class={which === k.id ? 'on' : ''} style={glow(k.id)} onClick={() => setWhich(which === k.id ? '' : k.id)} aria-label={k.name} aria-pressed={which === k.id}><Art k={`glims/${k.id}_1`} s={30} /></button>)}</div>
          <div class="jar">{list.sort((a, b) => ITEMS[b].glim!.rank - ITEMS[a].glim!.rank || GLIMS.findIndex((k) => k.id === ITEMS[a].glim!.kind) - GLIMS.findIndex((k) => k.id === ITEMS[b].glim!.kind)).map((id) => <button type="button" key={id} class={rar(ITEMS[id].rarity)} onClick={() => open(() => <GlimSheet id={id} />)}><Art k={ITEMS[id].icon} s={54} /><b>{fmt(g.count(id))}</b><small>{RANKS[ITEMS[id].glim!.rank - 1]} {GLIM[ITEMS[id].glim!.kind].name}</small></button>)}</div>
          <p class="dim">Three the same can be melded into one that is brighter.</p>
          {meldable && <Btn kind="gold" onClick={() => { const n = meldAll(g); act({ ok: n > 0, why: 'Not enough gold' } as never, 'level'); if (n) toast({ tone: 'gold', icon: 'nav/glims', text: `Melded ${n} brighter glim${n > 1 ? 's' : ''}`, key: 'meld' }) }}>Meld everything I can</Btn>}
        </> : <Empty icon="glims/candle_1">The jar is empty. Anything you fight might have a glim about it. Bosses have better ones, and so do the chests at the bottom of dungeons.</Empty>}
      </Panel>
      <Panel title="Patterns" right={<small class="dim">{g.s.glims.met.length} of {PATTERNS.length} found</small>}>
        <p class="dim">Three particular glims in the same thing do something more. Somebody once worked them all out, and wrote them on the backs of receipts.</p>
        <div class="patterns">{PATTERNS.map((p) => { const met = g.s.glims.met.includes(p.id), now = on.find((x) => x.p.id === p.id); return <div key={p.id} class={`${met ? 'met' : ''} ${now ? 'on' : ''}`}>
          <span class="trine">{met ? p.of.map((k) => <Art key={k} k={`glims/${k}_1`} s={34} />) : [0, 1, 2].map((i) => <i key={i}>?</i>)}</span>
          <span><b>{met ? p.name : 'Not found yet'}</b><q>{p.riddle}</q>{met && <small>{p.text}{now ? `. ${now.rank === 5 ? 'Yours is as strong as it goes' : `Yours is at ${Math.round(PATTERN_POWER[now.rank - 1] * 100)}% of that`}` : '. Not set in anything you are wearing'}</small>}</span></div> })}</div>
      </Panel>
    </>
  )
}

/** one piece of equipment: what is in it, and what could be */
export function PieceSheet({ piece }: { piece: string }) {
  const g = useGame(), d = ITEMS[piece], set = setIn(g, piece), blade = inWeapon(d), worn = Object.values(g.s.equip).includes(piece)
  const [at, setAt] = useState(() => Math.max(0, set.findIndex((x) => !x)))
  const now = set[at], others = set.filter((x, i) => x && i !== at).map((x) => ITEMS[x!].glim!.kind), have = jar().filter((id) => !others.includes(ITEMS[id].glim!.kind)).sort((a, b) => ITEMS[b].glim!.rank - ITEMS[a].glim!.rank)
  const from = pieces(g), old = [...from.worn, ...from.kept].filter((p) => p !== piece && ITEMS[p].equip!.slot === d.equip!.slot && g.s.glims.set[p])[0]
  return (
    <Sheet title={<><span class={`rn ${rar(d.rarity)}`}>{d.name}</span><small>{set.length} place{set.length > 1 ? 's' : ''} for a glim{worn ? '' : ', and you are not wearing it'}</small></>} icon={d.icon} tone={rar(d.rarity)}
      foot={<>{set.some(Boolean) && <Btn onClick={() => act(emptyOut(g, piece), 'rustle')}>Take them all out</Btn>}<Btn onClick={() => open(() => <ItemSheet id={piece} />)}>About this</Btn></>}>
      <div class="bigholes">{set.map((id, i) => <button type="button" key={i} class={`${i === at ? 'on' : ''} ${id ? 'set' : ''}`} style={id ? glow(ITEMS[id].glim!.kind) : undefined} onClick={() => setAt(i)}>{id ? <Art k={ITEMS[id].icon} s={74} /> : <i><em>+</em></i>}<small>{id ? ITEMS[id].name : 'Empty'}</small></button>)}</div>
      {set.filter((x): x is string => !!x).map((id) => <div class="gives" key={id} style={glow(ITEMS[id].glim!.kind)}><Art k={ITEMS[id].icon} s={28} /><ModList mods={glimMods(id, piece)} /></div>)}
      {patternsIn(set).map(({ p, rank }) => <div class="setbox on" key={p.id}><b>{p.name}</b><ModList mods={p.mods} scale={PATTERN_POWER[rank - 1]} /></div>)}
      {old && !set.some(Boolean) && <Btn kind="gold" onClick={() => act(carry(g, old, piece), 'rune')}>Bring over what is in your {ITEMS[old].name}</Btn>}
      <h3>{now ? 'Change it for' : 'Put in'}</h3>
      <div class="list">{now && <button type="button" class="rowcard" onClick={() => act(setGlim(g, piece, at, null), 'rustle')}><span class="hole0"><Icon n="close" s={22} /></span><span><b>Nothing</b><small>{ITEMS[now].name} goes back in the jar</small></span></button>}
        {have.map((id) => <button type="button" class="rowcard" key={id} onClick={() => { if (act(setGlim(g, piece, at, id), 'rune')) { const s = setIn(g, piece), i = s.findIndex((x) => !x); if (i >= 0) setAt(i) } }}><Art k={ITEMS[id].icon} s={46} /><span><b class={rar(ITEMS[id].rarity)}>{ITEMS[id].name}</b><ModList mods={glimMods(id, piece)} /></span><b>{fmt(g.count(id))}</b></button>)}</div>
      {!have.length && <p class="dim">{jar().length ? 'The rest of the jar is the same as what is in here already, and two of the same only argue.' : `The jar is empty. Anything you fight might have a glim about it. ${blade ? 'In a weapon they help you hit.' : 'In what you wear they look after you.'}`}</p>}
    </Sheet>
  )
}

/** one sort of glim: what it does in a weapon, what it does in anything else, and making a brighter one */
export function GlimSheet({ id }: { id: string }) {
  const g = useGame(), d = ITEMS[id], x = d.glim!, k = GLIM[x.kind], n = g.count(id), next = x.rank < WORTH.length ? glimId(x.kind, x.rank + 1) : null, cost = MELD_GOLD[x.rank - 1]
  return (
    <Sheet title={<><span class={`rn ${rar(d.rarity)}`}>{d.name}</span><small>{n ? `${fmt(n)} in the jar` : 'None in the jar'}</small></>} icon={d.icon} tone={rar(d.rarity)}
      foot={next && <Btn kind="gold" off={n < MELD || g.s.gold < cost} onClick={() => { if (act(meld(g, id), 'level') && !g.has(id)) { close(); open(() => <GlimSheet id={next} />) } }}>Meld {MELD} into one for <Gold n={cost} s={18} /></Btn>}>
      <p class="lore">{d.desc}</p>
      <div class="does"><div><b>In a weapon</b><ModList mods={k.blade} scale={WORTH[x.rank - 1]} /></div><div><b>In anything else</b><ModList mods={k.ward} scale={WORTH[x.rank - 1]} /></div></div>
      <div class="rungs">{RANKS.map((r, i) => <button type="button" key={r} class={i + 1 === x.rank ? 'on' : ''} onClick={() => { close(); open(() => <GlimSheet id={glimId(x.kind, i + 1)} />) }}><Art k={`glims/${x.kind}_${i + 1}`} s={46} /><small>{r}</small><b>{fmt(g.count(glimId(x.kind, i + 1)))}</b></button>)}</div>
      {next && <p class="dim">{MELD} of these make one {ITEMS[next].name}.{n < MELD ? ` You need ${MELD - n} more.` : ''}</p>}
      <p class="dim">You can have one of each sort in a thing. Two the same only argue.</p>
      <Where title="Where to find it" list={SOURCES[id]} />
    </Sheet>
  )
}
