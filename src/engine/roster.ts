/** More than one hero on a device. The first keeps the storage names the game has always used, so nothing is moved and nothing can be lost; the others sit beside it. */
import { RULE, type Rules } from '../data/rules'
import { Saver, type SaveStore } from './save'
import type { Save } from './state'

/** where a hero is kept: nothing for the first one */
export type Slot = '' | 'h1' | 'h2' | 'h3'
export const SLOTS: Slot[] = ['', 'h1', 'h2', 'h3']
export interface HeroCard { slot: Slot; made: number; name: string; skin: number; frame: string; rules: Rules; total: number; combat: number; last: number; fell?: string }
export interface Roster {
  now: Slot
  list: HeroCard[]
  /** frames won the hard way, which every hero on the device may wear */
  frames: string[]
  /** One Life heroes who have fallen, by when they were made: an earlier save does not bring the life back */
  fallen: number[]
}
/** the same storage, under names of its own */
class Beside implements SaveStore {
  constructor(private base: SaveStore, private slot: Slot) {}
  private at(k: string) { return `${this.slot}.${k}` }
  read(k: string) { return this.base.read(this.at(k)) }
  write(k: string, v: string) { return this.base.write(this.at(k), v) }
  remove(k: string) { this.base.remove(this.at(k)) }
  works() { return this.base.works() }
}
/** the other heroes keep one rolling copy each instead of three, because browsers give a page about 5 MB */
export const saverFor = (base: SaveStore, slot: Slot) => (slot ? new Saver(new Beside(base, slot), 1) : new Saver(base))

const isSlot = (x: unknown): x is Slot => SLOTS.includes(x as Slot)
const words = (x: unknown): string[] => (Array.isArray(x) ? x.filter((y): y is string => typeof y === 'string') : [])
export function readRoster(base: SaveStore): Roster {
  let x: Partial<Roster> = {}
  try { x = JSON.parse(base.read('heroes') ?? '{}') as Partial<Roster> ?? {} } catch { /* unreadable: the heroes themselves are still there, and are found again below */ }
  const list: HeroCard[] = []
  for (const c of Array.isArray(x.list) ? x.list : []) {
    if (!c || !isSlot(c.slot) || list.some((y) => y.slot === c.slot)) continue
    list.push({ slot: c.slot, made: Number(c.made) || 0, name: String(c.name ?? 'Adventurer').slice(0, 20), skin: Number(c.skin) || 0, frame: String(c.frame ?? 'plain'), rules: Object.fromEntries(Object.keys(RULE).filter((k) => (c.rules as Record<string, unknown> | undefined)?.[k] === 1).map((k) => [k, 1])) as Rules, total: Number(c.total) || 0, combat: Number(c.combat) || 0, last: Number(c.last) || 0, ...(typeof c.fell === 'string' && { fell: c.fell.slice(0, 40) }) })
  }
  return { now: isSlot(x.now) ? x.now : '', list, frames: words(x.frames), fallen: (Array.isArray(x.fallen) ? x.fallen : []).filter((n): n is number => typeof n === 'number') }
}
export const writeRoster = (base: SaveStore, r: Roster) => base.write('heroes', JSON.stringify(r))
/** heroes who have a save but no card: the list was lost, or came from somewhere else */
export function findLost(base: SaveStore, r: Roster, card: (slot: Slot, s: Save) => HeroCard) {
  for (const slot of SLOTS) { if (r.list.some((c) => c.slot === slot)) continue; const s = saverFor(base, slot).load().save; if (s) r.list.push(card(slot, s)) }
  r.list = r.list.filter((c) => base.read(c.slot ? `${c.slot}.save` : 'save') !== null || c.slot === r.now)
  r.list.sort((a, b) => SLOTS.indexOf(a.slot) - SLOTS.indexOf(b.slot))
}
export const spareSlot = (r: Roster): Slot | null => SLOTS.find((s) => !r.list.some((c) => c.slot === s)) ?? null
/** a life that has been lost stays lost, whichever save is loaded */
export function keepFallen(r: Roster, s: Save) {
  if (!s.rules.one || !r.fallen.includes(s.created)) return
  const c = r.list.find((x) => x.made === s.created)
  delete s.rules.one
  s.fell ??= { by: c?.fell ?? 'something with teeth', at: s.last, total: c?.total ?? 0, xp: 0 }
}
