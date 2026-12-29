/** The desktop app, sold on Steam: paid for once, so everything the phone app sells is included. Saves are files, kept by apps/steam. */
import { FREE, HEROES } from '../ui/pages/character'
import { HeldStore } from '../engine/save'
import { shell } from '../ui/shell'

interface Desk { saves(): Record<string, string>; keep(slot: string, text: string | null): boolean; full(on?: boolean): Promise<boolean>; quit(): void }
export async function ready() {
  const desk = (window as unknown as { desk: Desk }).desk
  Object.assign(shell, {
    where: 'desktop', store: new HeldStore(desk.saves(), desk.keep), desk: { full: desk.full, quit: desk.quit },
    heroes: () => [...HEROES.keys()].slice(FREE), frames: () => ['starlit', 'cinder', 'rime', 'lamplit'],
    loaded: (g) => { g.keeper = true },
  } satisfies Partial<typeof shell>)
}
