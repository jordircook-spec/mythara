/** The Enchanter's Table: six places, and what may go in each. */
export interface Socket { id: string; kind: 'blade' | 'ward' | 'craft'; level: number }
export const SOCKETS: Socket[] = [
  { id: 'blade1', kind: 'blade', level: 1 }, { id: 'ward1', kind: 'ward', level: 10 }, { id: 'craft1', kind: 'craft', level: 20 },
  { id: 'blade2', kind: 'blade', level: 45 }, { id: 'ward2', kind: 'ward', level: 60 }, { id: 'craft2', kind: 'craft', level: 75 },
]
export const SOCKET = Object.fromEntries(SOCKETS.map((x) => [x.id, x])) as Record<string, Socket>
export const KIND_NAME = { blade: 'Blade', ward: 'Ward', craft: 'Craft' }
/** how many of a sigil each rank takes */
export const RANK_COST = [1, 2, 5, 12, 30]
