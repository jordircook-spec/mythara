import { useEffect, useState } from 'preact/hooks'
import { FIRST_PAY, GAME, GAMES, MEDAL_PAY, MEDALS, PAID_GOES, type FairGame, type GameId } from '../../data/fair'
import * as P from '../../engine/places'
import { play } from '../../audio/sound'
import { fmt } from '../format'
import { Art, Btn, Head, Icon, Link, Panel } from '../kit'
import { app, bump, go } from '../store'
import { GAMES_UI } from './games'

export const Medal = ({ n, s = 26 }: { n: number; s?: number }) => <span class={`medal m${n}`} style={{ width: s, height: s }} role="img" aria-label={MEDALS[n]}>{n > 0 && <Icon n="star" s={s * 0.6} />}</span>
const count = (n: number, unit: string) => (n === 1 ? unit.replace(/s$/, '') : unit)
const Tickets = ({ n }: { n: number }) => <span class="gold"><Art k="items/fair_ticket" s={20} />{fmt(n)}</span>
export function Fair() {
  const x = GAME[app.arg as GameId]
  return x ? <Tent x={x} key={x.id} /> : <Ground />
}
function Ground() {
  const g = app.g, f = g.s.fair, dark = !!g.s.flags.fair_after_dark
  return (
    <>
      <Head region="hearthmere" icon="items/fair_ticket" title="The Fairground" sub="Eight tents, played with your own hands. Free, as often as you like." right={<button type="button" class="purse" onClick={() => go('shops', 'prizes')} title="The Prize Stall"><Tickets n={g.count('fair_ticket')} /></button>} />
      <div class="tents">{GAMES.map((x) => { const m = f.medals[x.id] ?? 0, left = P.goesLeft(g, x.id); return <button type="button" key={x.id} class="tent" style={{ '--c': x.colour }} onClick={() => go('fair', x.id)}><span class="awning" /><Art k={`fair/${x.id}`} s={128} /><b>{x.name}</b><small>{f.best[x.id] ? `Best: ${fmt(f.best[x.id])} ${count(f.best[x.id], x.unit)}` : 'Not tried yet'}</small><span class="medals">{[1, 2, 3].map((i) => <Medal key={i} n={i <= m ? i : 0} s={22} />)}</span><i>{left ? `${left} of ${PAID_GOES} goes pay tickets today` : 'Just for fun until tomorrow'}</i></button> })}</div>
      <Panel title="The last tent" cls={dark ? 'dark-tent open' : 'dark-tent'}>{dark ? <><p class="lore">It has no name on it, no lights, and there is a queue of nobody. Somebody inside is counting down from ten, very slowly, and has been since you got here.</p><Btn kind="gold" onClick={() => go('combat', 'bosses')}>Go in and see who it is</Btn></> : <p class="lore">There is a gap between the tents, about the width of a tent. People walk round it. {GAMES.filter((x) => (f.medals[x.id] ?? 0) >= 2).length} of the eight stallholders have started to nod at you. <span class="dim">Win silver or better at every game.</span></p>}</Panel>
      <div class="row centre"><Btn onClick={() => go('shops', 'prizes')}><Art k="items/fair_ticket" s={24} />The Prize Stall</Btn></div>
      <p class="dim centre">Three goes at each tent pay tickets every day. After that they are for fun, and a better medal still counts.</p>
    </>
  )
}
type Won = ReturnType<typeof P.finishGame> & { score: number }
/** pictures a game needs the moment it starts */
const AHEAD: Partial<Record<GameId, string>> = { ducks: 'pets/pet_goose', eggs: 'pets/herd_hens' }
function Tent({ x }: { x: FairGame }) {
  useEffect(() => { const k = AHEAD[x.id]; if (k) new Image().src = `art/${k}.webp` }, [])
  const g = app.g, [n, setN] = useState(0), [won, setWon] = useState<Won | null>(null), Game = GAMES_UI[x.id]
  const m = g.s.fair.medals[x.id] ?? 0, best = g.s.fair.best[x.id] ?? 0, left = P.goesLeft(g, x.id), next = x.medals.findIndex((v) => (won?.score ?? 0) < v)
  const over = (score: number) => { const r = P.finishGame(g, x.id, score); setWon({ ...r, score }); play(r.medal === 3 ? 'level' : r.medal ? 'quest' : 'tap'); bump() }
  const start = () => { setWon(null); setN(n + 1); play('open'); requestAnimationFrame(() => document.querySelector('.booth')?.scrollIntoView({ block: 'nearest' })) }
  return (
    <div class="tentpage" style={{ '--c': x.colour }}>
      <div class="row between"><Link to="fair" cls="btn sm">All the tents</Link><Tickets n={g.count('fair_ticket')} /></div>
      <section class={`booth g-${x.id}`}>
        <div class="awning" /><h1>{x.name}</h1>
        {n > 0 && !won ? <Game key={n} over={over} /> : (
          <div class="front">
            {won ? <><Medal n={won.medal} s={92} /><h2>{won.medal ? `${MEDALS[won.medal]}!` : 'Nearly'}</h2><p class="score">{fmt(won.score)} <small>{count(won.score, x.unit)}</small></p>{won.best && <p class="ok">That is your best yet</p>}{won.tickets > 0 && <p>You won <Tickets n={won.tickets} /></p>}{next >= 0 && <p class="dim">{MEDALS[next + 1]} is {fmt(x.medals[next])}</p>}</>
              : <><Art k={`fair/${x.id}`} s={190} /><p class="lore">{x.tent}</p><p>{x.how}</p></>}
            <Btn kind="gold huge" onClick={start}>{won ? 'Again' : 'Play'}</Btn>
            <small class="dim">{left ? `${left} ${left === 1 ? 'go pays' : 'goes pay'} tickets today` : 'You have had today’s tickets here. This one is for fun'}</small>
          </div>)}
      </section>
      <div class="medalrow">{x.medals.map((v, i) => <div key={v} class={m > i ? 'got' : ''}><Medal n={i + 1} s={34} /><b>{fmt(v)}</b><small>{MEDALS[i + 1]}</small><Tickets n={MEDAL_PAY[i + 1]} /><small>{m > i ? 'Won' : `+${FIRST_PAY[i + 1]} the first time`}</small></div>)}</div>
      {best > 0 && <p class="dim centre">Your best is {fmt(best)} {count(best, x.unit)}.</p>}
      <div class="row chips centre">{GAMES.filter((y) => y.id !== x.id).map((y) => <button type="button" key={y.id} onClick={() => go('fair', y.id)}>{y.name}</button>)}</div>
    </div>
  )
}
