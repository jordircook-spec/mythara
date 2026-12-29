import { useEffect } from 'preact/hooks'
import './lamp.css'
import { FRAMES } from '../data/meta'
import { OIL_EACH, OIL_MAX, OIL_PCT } from '../engine/state'
import { dur } from '../ui/format'
import { Art, Bar, Btn, Head, Panel } from '../ui/kit'
import { HEROES } from '../ui/pages/character'
import { app, go } from '../ui/store'
import { adverts, buy, choices, has, links, look, prices, restore, status, type Thing, watch } from './shop'

const Show = ({ heroes, frames }: { heroes: number[]; frames: string[] }) => <div class="show">{heroes.map((h, i) => { const c = FRAMES[frames[i]].colours; return <span key={h}><span class="frame" style={{ width: 84, height: 84, '--a': c[0], '--b': c[1], '--c': c[2] }}><Art k={`people/hero_${h + 1}`} s="100%" cls="hero" /></span><small>{HEROES[h]}</small></span> })}</div>
function Buy({ x, kind = 'gold' }: { x: Thing; kind?: string }) {
  if (x !== 'tip' && has(x)) return <p class="ok"><b>Yours.</b> {x === 'keeper' ? 'The lamp is always lit.' : 'Choose them under Character.'}</p>
  const p = prices[x]
  return p ? <Btn kind={kind} off={!!status.busy} onClick={() => buy(x)}>{status.busy === x ? 'One moment…' : p}</Btn> : <p class="dim">{status.asked ? 'The App Store is not answering just now.' : 'Asking the App Store…'}</p>
}
export function Lamp() {
  const g = app.g, left = g.s.oil, keeper = has('keeper')
  useEffect(() => { void look() }, [])
  return <>
    <Head region="rooms/hearth" icon="items/last_lantern" title="The Lamp" sub="By a good light, everything you learn sticks a little better." />
    <Panel title="Lamp oil" right={<small class={g.oilPct() ? 'ok' : 'dim'}>{g.oilPct() ? `+${OIL_PCT}% experience` : 'Burning low'}</small>}>
      {keeper ? <p>You are a Lantern Keeper. Your lamp never needs filling: <b>+{OIL_PCT}% experience</b>, all the time.</p> : <>
        <Bar cls="gold tall" pct={(left / OIL_MAX) * 100} label="Oil in the lamp">{left > 0 ? `${dur(left)} left` : 'Empty'}</Bar>
        <p>While there is oil, everything you do teaches {OIL_PCT}% more, whether you are here or not. It only burns while your hero is working.</p>
        <Btn kind="gold" off={!!status.busy || left > OIL_MAX - OIL_EACH / 2} onClick={() => watch()}>{status.busy === 'advert' ? 'Finding one…' : left > OIL_MAX - OIL_EACH / 2 ? 'The lamp is full' : adverts ? `Watch an advert for ${OIL_EACH / 3_600_000} hours of oil` : `Pour in ${OIL_EACH / 3_600_000} hours of oil`}</Btn>
        {adverts && <p class="dim">Adverts never play unless you press this.</p>}</>}
    </Panel>
    <Panel title="Lantern Keeper"><div class="offer"><Show heroes={[11]} frames={['lamplit']} /><div><ul><li>The lamp is always lit{adverts ? ', with no adverts' : ''}</li><li>The Lamplighter, and the Lamplit Frame</li><li>Paid once. It is not a subscription.</li></ul><Buy x="keeper" /></div></div></Panel>
    <Panel title="Three more heroes"><Show heroes={[8, 9, 10]} frames={['starlit', 'cinder', 'rime']} /><p>Three more people to be, with a frame each. They look different. They are not stronger.</p><Buy x="looks" /></Panel>
    <Panel title="Leave a tip"><p>It gets you nothing but thanks. It helps keep the lamps on here.</p><Buy x="tip" kind="" /></Panel>
    <Panel title="Fair is fair"><p>Nothing here can win a fight for you. Weapons, armour, pets, gold and time are never for sale. The oil is the only help there is, and anybody can have it for nothing.</p>
      <div class="row"><Btn off={!!status.busy} onClick={() => restore()}>{status.busy === 'restore' ? 'Asking…' : 'Restore what I bought'}</Btn>{!keeper && adverts && <Btn onClick={() => void choices()}>Advert choices</Btn>}<Btn onClick={() => go('character')}>Character</Btn></div>
      <p class="dim"><a href={links.privacy} target="_blank" rel="noreferrer">Privacy</a> · <a href={links.help} target="_blank" rel="noreferrer">Help</a></p></Panel>
  </>
}
