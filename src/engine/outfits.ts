/** Outfits: which have been earned, and how close the others are. */
import { FREE, OUTFIT, OUTFITS, outfitAt, type Deed, type Outfit } from '../data/outfits'
import { skyAt } from '../data/sky'
import { cupsWon } from './arena'
import type { Game } from './game'
import { pathLevel } from './paths'
import { kingdomsWhole } from './road'

const COUNT: Record<Deed, (g: Game) => number> = {
  harvests: (g) => g.s.stats.harvests ?? 0, hens: (g) => g.s.door.met.hen ?? 0, deaths: (g) => g.s.stats.deaths ?? 0, away: (g) => Math.floor((g.s.stats.awayMs ?? 0) / 3_600_000), voyages: (g) => g.s.stats.voyages ?? 0,
  diving: (g) => g.ever('diving'), cooking: (g) => g.ever('cooking'), mining: (g) => g.ever('mining'), ranching: (g) => g.ever('ranching'), cups: cupsWon, kingdoms: kingdomsWhole, hunt: (g) => g.s.hunt.best, sky: (g) => skyAt(g.s.sky.lit).done, climb: (g) => g.s.trials.best,
}
/** how far along an outfit is: what there is, and what it takes */
export function outfitAim(g: Game, o: Outfit): [number, number] {
  if (o.path) return [o.path[0] in g.s.path.xp ? pathLevel(g, o.path[0]) : 0, o.path[1]]
  return [Math.min(o.deed!.goal, COUNT[o.deed!.what](g)), o.deed!.goal]
}
export const outfitsGot = (g: Game) => Object.keys(g.s.outfits).length
export const outfitsNew = (g: Game) => Object.values(g.s.outfits).filter((x) => x === 1).length
/** hands over whatever has been earned. The first time, for somebody who has been playing for months, that can be a good many at once */
export function outfitCheck(g: Game) {
  const ids = OUTFITS.filter((o) => { if (o.id in g.s.outfits) return false; const [n, of] = outfitAim(g, o); return n >= of }).map((o) => o.id)
  if (!ids.length) return
  for (const id of ids) g.s.outfits[id] = 1
  if (g.tally) (g.tally.outfits ??= []).push(...ids)
  g.emit({ type: 'outfit', ids })
  g.touch()
}
/** the look a hero may have: an outfit has to have been earned */
export const mayWear = (outfits: Record<string, number>, skin: number) => { const o = outfitAt(skin); return !o || o.id in outfits }
export const mendSkin = (outfits: Record<string, number>, skin: unknown) => { const n = Math.floor(Number(skin)); return !(n >= 0 && n < 100) ? 0 : mayWear(outfits, n) ? n : n % FREE }
export const isOutfit = (id: string) => id in OUTFIT
