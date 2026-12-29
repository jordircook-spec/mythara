/** What this copy of the game can do because of where it is running. In a browser that is nothing extra, and none of the code for it is there.
 *  The phone and desktop apps fill this in before the game starts: src/shell/phone.tsx and src/shell/desktop.ts. */
import type { VNode } from 'preact'
import type { Game } from '../engine/game'
import type { SaveStore } from '../engine/save'

export type Buzz = 'tap' | 'good' | 'big' | 'bad'
export interface Shell {
  where: 'browser' | 'phone' | 'desktop'
  /** where saves are kept */
  store?: SaveStore
  /** the page for lamp oil and anything on sale */
  lamp?: () => VNode
  /** looks that have been bought: hero numbers, counted from 0, and the names of frames */
  heroes: () => number[]
  frames: () => string[]
  /** a character has been loaded */
  loaded(g: Game): void
  buzz(how: Buzz): void
  /** the player has left, or has come back */
  left(g: Game): void
  back(): void
  /** turns reminders on, asking the phone first. False if the phone says no. */
  remind?: () => Promise<boolean>
  /** the desktop app's window */
  desk?: { full(on?: boolean): Promise<boolean>; quit(): void }
  /** sends a picture to the phone's own share sheet */
  share?: (png: string, file: string, text: string) => Promise<void>
}
const nothing = () => {}
export const shell: Shell = { where: 'browser', heroes: () => [], frames: () => [], loaded: nothing, buzz: nothing, left: nothing, back: nothing }
