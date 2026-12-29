import { ALMANAC, PAGES, type Festival } from '../../data/road'
import * as R from '../../engine/road'
import { dur, fmt } from '../format'
import { Art, Bar, Btn, Gold, Head, Icon, Panel, Sheet } from '../kit'
import { act, app, go, open } from '../store'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const SCENE: Record<string, string> = { firstfoot: 'frostveil', letters: 'hearthmere', lambing: 'verdant', fools_moon: 'gallowmoor', green_crown: 'whisperwood', longest_day: 'coast', honeytide: 'verdant', falling_stars: 'skyreach', harvest_home: 'hearthmere', lantern_night: 'gallowmoor', the_quiet: 'barrows', midwinter: 'frostveil' }
const WHERE: Record<string, [string, string?]> = { dailies: ['season'], contracts: ['skill', 'slayer'], jobs: ['guilds'], harvests: ['skill', 'farming'], kills: ['combat'], bosskills: ['combat', 'bosses'], fairgoes: ['fair'], voyages: ['harbour'], dungeons: ['dungeons'], stars: ['sky'], actions: ['skills'] }
const where = (stat: string) => { const [k, id] = stat.split(':'); if (k === 'did') go('skill', id); else go(...(WHERE[k] ?? ['skills'])) }
export function Almanac() {
  const g = app.g, f = R.festivalNow(g), al = g.s.almanac, d = g.today(), left = new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime() - d.getTime(), n = R.pagesDone(g), pay = R.pagePay(g), have = al.stamps[f.id]?.length ?? 0, next = PAGES.find((p) => p.n > n)
  return (
    <>
      <Head region={SCENE[f.id]} icon={`almanac/${f.id}`} title={f.name} sub={`${MONTHS[f.month - 1]}. ${f.blurb}`} />
      <Panel title="This month’s page" right={<small class="dim">The page turns in {dur(left)}</small>}>
        <div class="list">{f.tasks.map((x, i) => { const t = al.tasks[i], q = R.pageLeft(g, i), ok = q >= x.goal; return <div class={`rowcard big ${t?.claimed ? 'spent' : ok ? 'on' : ''}`} key={x.text}><button type="button" class="plain" onClick={() => where(x.stat)} title="Show me where"><span><b>{x.text}</b><Bar pct={(q / x.goal) * 100} cls="mini gold" /><small>{fmt(q)} of {fmt(x.goal)}</small></span></button>{t?.claimed ? <span class="ok"><Icon n="check" /></span> : ok ? <Btn kind="gold" onClick={() => act(R.claimPage(g, i), 'coins')}>Claim</Btn> : null}</div> })}</div>
        <p class="pays">Each one pays <Gold n={pay.gold} s={18} /> and {pay.season} season XP.</p>
        <div class={`rowcard big keep ${have ? 'on' : ''}`}><Art k={`almanac/${f.id}`} s={76} cls={have ? '' : 'unseen'} /><span><b>{have ? f.keep.name : 'Fill the page'}</b><small>{have ? f.keep.desc : `Something to keep: ${f.keep.text}, for good.`}</small>{have > 0 && <em>{f.keep.text}</em>}</span></div>
        <p class="dim centre">Miss a month and nothing is lost: it comes round again next year, and what you have kept is yours.</p>
      </Panel>
      <Panel title="The year" right={<b>{ALMANAC.filter((x) => al.stamps[x.id]?.length).length}/12</b>}><div class="year">{ALMANAC.map((x) => { const got = al.stamps[x.id]; return <button type="button" key={x.id} class={`${got?.length ? 'got' : ''} ${x.id === f.id ? 'on' : ''}`} onClick={() => open(() => <Page f={x} />)}><small>{MONTHS[x.month - 1]}</small><Art k={`almanac/${x.id}`} s={62} cls={got?.length ? '' : 'unseen'} /><b>{x.name}</b>{got?.length ? <i>{got.length > 1 ? `${got.length} years` : got[0]}</i> : <i class="dim">{x.id === f.id ? 'This month' : 'Not yet'}</i>}</button> })}</div></Panel>
      <Panel title="Full pages" right={<b>{n}</b>}><p class="dim">Filled pages add up over the years.{next ? ` ${next.n - n} more to the next.` : ''}</p><ol class="ranks">{PAGES.map((p) => <li key={p.n} class={n >= p.n ? 'got' : p === next ? 'next' : ''}><b>{p.n}</b><span><strong>{p.text}</strong></span><i>{n >= p.n ? <Icon n="check" s={16} /> : null}</i></li>)}</ol></Panel>
    </>
  )
}
function Page({ f }: { f: Festival }) {
  const g = app.g, got = g.s.almanac.stamps[f.id] ?? []
  return <Sheet title={<>{f.name}<small>{MONTHS[f.month - 1]}{got.length ? `. Filled in ${got.join(', ')}` : ''}</small></>} icon={`almanac/${f.id}`}><p class="lore">{f.blurb}</p><ul class="steps">{f.tasks.map((t) => <li key={t.text}>{t.text}</li>)}</ul><h3>To keep</h3><div class="rowcard big"><Art k={`almanac/${f.id}`} s={64} cls={got.length ? '' : 'unseen'} /><span><b>{got.length ? f.keep.name : 'You will see'}</b>{got.length > 0 && <small>{f.keep.desc}</small>}<em>{f.keep.text}</em></span></div></Sheet>
}
