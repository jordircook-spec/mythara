/** Elder Ottoline, for as long as somebody new wants her, and the menus filling up as they play. */
import { useEffect, useRef } from 'preact/hooks'
import { NPC } from '../data/world'
import { GUIDE } from '../data/guide'
import { QUEST } from '../data/quests'
import { SKILL } from '../data/skills'
import { dropGuide, guideDone, guideNow, guideTick, openAll, pagesToCome, skillsToCome } from '../engine/guide'
import { play } from '../audio/sound'
import { Art, Btn, Sheet } from './kit'
import { app, bump, close, go, note, open, saveNow, toast } from './store'
import { QuestSheet } from './pages/quests'

const list = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`)
/** the pages of this copy of the game, filled in by src/ui/app.tsx */
export const book: { name(id: string): { name: string; icon: string } | undefined } = { name: () => undefined }

let lookedAt = 0
/** called as often as the page is drawn, and looks a few times a second */
export function guideBeat() {
  const g = app.g, u = g.s.guide, now = performance.now()
  if (app.fresh || app.away || (u.at < 0 && u.all) || now - lookedAt < 300) return
  lookedAt = now
  const was = u.at, { pages, skills } = guideTick(g), p = pages.map((id) => book.name(id)).filter((x) => !!x)
  if (p.length || skills.length) {
    const more = skills.length ? `New ${skills.length > 1 ? 'skills' : 'skill'}: ${list(skills.map((k) => SKILL[k].name))}` : ''
    play('star'); toast({ tone: 'gold', big: true, icon: p[0]?.icon ?? `skills/${skills[0]}`, text: p.length ? `Now open: ${list(p.map((x) => x!.name))}` : more, sub: p.length ? more || 'You will find it under More' : 'On your Skills page' })
    for (const x of p) note(x!.icon, `${x!.name} opened`, 'gold')
    for (const k of skills) note(`skills/${k}`, `${SKILL[k].name} opened`, 'gold')
  }
  // she has said her piece, so her page gets out of the way of what she asked for
  if (u.at !== was && GUIDE[was]?.to === 'quest' && !g.s.questsDone.main_1) close()
  if (u.at !== was) play('quest')
  if (p.length || skills.length || u.at !== was) saveNow()
}

/** the light round whatever she is talking about. It is put on from outside, so no page has to know about her */
function usePoint(sel: string | undefined, on: boolean, look: number) {
  const seen = useRef(0)
  useEffect(() => {
    const el = on && sel ? ([...document.querySelectorAll<HTMLElement>(sel)].filter((e) => !(e as HTMLButtonElement).disabled && (!app.sheet || e.closest('.sheet'))).at(0) ?? null) : null
    for (const x of document.querySelectorAll('[data-lit]')) if (x !== el) x.removeAttribute('data-lit')
    if (el && !el.dataset.lit) el.dataset.lit = '1'
    if (el && seen.current !== look) { seen.current = look; el.scrollIntoView({ block: 'center', behavior: 'smooth' }) }
  })
  useEffect(() => () => { for (const x of document.querySelectorAll('[data-lit]')) x.removeAttribute('data-lit') }, [])
}
let looks = 1
export function Guide() {
  const g = app.g, s = guideNow(g), busy = !!s?.doing?.(g)
  const there = !!s && s.to !== 'quest' && app.page === s.to[0] && (!s.to[1] || app.arg === s.to[1])
  usePoint(s?.point, !!s && !busy && (there || (s.to === 'quest' && !!app.sheet)), there ? looks : 0)
  if (!s) return null
  const show = () => { looks++; if (s.to === 'quest') open(() => <QuestSheet q={QUEST.main_1} />); else go(...s.to); bump() }
  const finish = () => { if (guideDone(g)) { play('level'); toast({ tone: 'gold', big: true, icon: NPC.elder_maren.art, text: 'Something for the road', sub: 'A casket is in your satchel. More of the game opens as you play' }); saveNow(); go('inventory') } }
  return (
    <div class="guide" role="status">
      <Art k={NPC.elder_maren.art} s={76} />
      <div><p key={`${s.id}${busy}`}>{busy && s.busy ? s.busy : s.say}</p>
        <span class="row">{s.last?.(g) ? <Btn kind="gold sm" onClick={finish}>Thank you, Ottoline</Btn> : !busy && !(there && s.point) && <Btn kind="gold sm" onClick={show}>{s.ask}</Btn>}{there && s.point && !busy && <small>Press what is glowing</small>}<button type="button" class="link" onClick={() => open(() => <Skip />)}>I know the way</button></span></div>
    </div>
  )
}
function Skip() {
  const g = app.g, stop = (all: boolean) => { dropGuide(g); if (all) openAll(g); saveNow(); close() }
  return <Sheet title="You know the way?" icon={NPC.elder_maren.art} foot={<Btn onClick={close}>Let her carry on</Btn>}>
    <p>Elder Ottoline will leave you to it. What would you like?</p>
    <div class="list"><button type="button" class="rowcard big" onClick={() => stop(false)}><Art k="items/last_lantern" s={52} /><span><b>Let the game open up as I play</b><small>New pages and skills appear a few at a time</small></span></button>
      <button type="button" class="rowcard big" onClick={() => stop(true)}><Art k="items/crypt_key" s={52} /><span><b>Show me everything now</b><small>For somebody who has played before</small></span></button></div>
  </Sheet>
}
/** at the foot of the menus: that there is more, and when */
export function ToCome({ what }: { what: 'pages' | 'skills' }) {
  const g = app.g
  if (g.s.guide.all) return null
  const n = what === 'pages' ? pagesToCome(g).map(([id, at]) => [book.name(id)?.name, at] as const).filter(([x]) => x) : skillsToCome(g).flatMap(([at, l]) => l.map((k) => [SKILL[k].name, at] as const))
  if (!n.length) return null
  const first = n.filter(([, at]) => at === n[0][1]).map(([x]) => x!)
  return <div class="tocome"><p><b>{n.length} more {what === 'pages' ? (n.length === 1 ? 'page' : 'pages') : n.length === 1 ? 'skill' : 'skills'}</b> to come. Next {first.length > 1 ? 'are' : 'is'} {list(first)}, at total level {n[0][1]}. You are at {g.total()}.</p><button type="button" class="link" onClick={() => { openAll(g); saveNow(); bump() }}>Open everything now</button></div>
}
