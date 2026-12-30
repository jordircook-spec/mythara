import { ACTIVITY } from '../../data/activities'
import { ARTISAN, COMBAT_IDS, GATHERING, SKILL, SKILL_IDS } from '../../data/skills'
import { laurels } from '../../engine/road'
import type { SkillId } from '../../engine/types'
import { progress, TOP_LEVEL } from '../../engine/xp'
import { fmt, full, pct } from '../format'
import { Art, Bar, Head } from '../kit'
import { app, go } from '../store'
import { Dawns } from './skill'
import { skillOpen } from '../../engine/guide'
import { ToCome } from '../guide'

function Card({ k }: { k: SkillId }) {
  const g = app.g, p = progress(g.s.xp[k]), t = g.s.task
  const busy = t?.kind === 'skill' && ACTIVITY[t.id].skill === k
  const pool = SKILL[k].mastery ? g.poolPct(k) : null
  return (
    <button type="button" class={`skillcard ${busy ? 'busy' : ''} ${p.level >= 99 ? 'nine' : ''}`} style={{ '--c': SKILL[k].colour }} onClick={() => go('skill', k)}>
      <Art k={`skills/${k}`} s={52} />
      {g.s.guide.fresh.includes(`s:${k}`) && <em class="newskill">New</em>}
      <span class="n">{SKILL[k].name}{g.s.dawns[k] ? <Dawns n={g.s.dawns[k]!} /> : null}</span>
      <span class="l"><b>{p.level}</b>{p.level < 99 ? <i>/99</i> : p.level < TOP_LEVEL && <i>/{TOP_LEVEL}</i>}</span>
      <Bar pct={p.pct} cls="xp" label={`${SKILL[k].name} progress`} />
      <small>{p.level >= TOP_LEVEL ? (laurels(g, k) ? `${fmt(laurels(g, k))} laurels` : 'Complete') : `${fmt(p.need - p.into)} XP to go`}{pool !== null ? ` · pool ${pct(pool, 0)}` : ''}</small>
    </button>
  )
}
export function Skills() {
  const g = app.g, seen = (l: SkillId[]) => l.filter((k) => skillOpen(g, k)).map((k) => <Card k={k} key={k} />)
  return (
    <>
      <Head region="highlands" icon="items/steel_pickaxe" title="Skills" sub={`Total level ${fmt(g.total())} of ${fmt(SKILL_IDS.length * TOP_LEVEL)}. ${full(g.totalXp())} experience.`} />
      <h2 class="rule">Gathering</h2><div class="skillgrid">{seen(GATHERING)}</div>
      <h2 class="rule">Making</h2><div class="skillgrid">{seen(ARTISAN)}</div>
      <h2 class="rule">Combat</h2><div class="skillgrid">{seen([...COMBAT_IDS, 'slayer'] as SkillId[])}</div>
      <ToCome what="skills" />
    </>
  )
}
