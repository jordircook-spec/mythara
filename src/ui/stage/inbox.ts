/** What the engine has just done in a fight, waiting to be acted out. While nobody is acting, the store shows plain numbers instead. */
import type { GameEvent } from '../../engine/game'
export const inbox: { live: boolean; list: GameEvent[] } = { live: false, list: [] }
