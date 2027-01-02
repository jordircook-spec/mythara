/** Elder Ottoline's ten minutes with somebody new, and when each page and skill opens for them. */
import type { Game } from '../engine/game'
import type { SkillId } from '../engine/types'

export interface GuideStep {
  id: string
  say: string
  /** said instead while they are in the middle of it */
  busy?: string
  doing?: (g: Game) => boolean
  /** where the button goes, or 'quest' for the first quest */
  to: [page: string, arg?: string] | 'quest'
  /** what is lit up there, and then inside whatever opens */
  point?: string
  ask: string
  done: (g: Game) => boolean
  /** finished by pressing the button, once this is so */
  last?: (g: Game) => boolean
}
const at = (n: number) => (g: Game) => !!g.s.questsDone.main_1 || (g.s.quests.main_1?.step ?? 0) >= n
const on = (id: string) => (g: Game) => g.s.task?.id === id
export const GUIDE: GuideStep[] = [
  { id: 'hello', say: 'You are awake. Good. Come and sit by the fire, and I will tell you what I know.', to: 'quest', point: '.sheet .btn.gold', ask: 'Sit down', done: at(1) },
  { id: 'chop', say: 'The fire is low. Cut me ten pine logs. Press the tree once, and you keep going by yourself.', busy: 'See? You carry on without being watched. Have a look around while you wait.', doing: on('woodcutting.pine'), to: ['skill', 'woodcutting'], point: '[data-p="woodcutting.pine"]', ask: 'Show me the trees', done: at(2) },
  { id: 'fish', say: 'That will burn nicely. Now eight shrimp from the weir. They are not clever.', busy: 'Patience. It is most of fishing, and the rest is wet.', doing: on('fishing.shrimp'), to: ['skill', 'fishing'], point: '[data-p="fishing.shrimp"]', ask: 'Show me the weir', done: at(3) },
  { id: 'cook', say: 'Cook five of them. Some will burn. We do not talk about those.', busy: 'That smells almost like supper.', doing: on('cooking.shrimp'), to: ['skill', 'cooking'], point: '[data-p="cooking.shrimp"]', ask: 'Show me the pan', done: at(4) },
  { id: 'rats', say: 'You can look after yourself. Come here, I have something less pleasant to ask.', to: 'quest', point: '.sheet .btn.gold', ask: 'Go to her', done: at(5) },
  { id: 'food', say: 'Nobody fights hungry. Put some shrimp in your satchel first.', to: ['inventory'], point: '.food .btn.gold, .sheet .list .rowcard', ask: 'Open my satchel', done: (g) => g.s.food.some(Boolean) || at(6)(g) },
  { id: 'fight', say: 'Five rats, please. If your health gets low, tap the food to eat it.', busy: 'Mind your ankles. Tap the food if you are hurt.', doing: on('meadow_rat'), to: ['combat'], point: '[data-p="meadow_rat"], .sheet footer .btn.gold', ask: 'Show me the rats', done: at(6) },
  { id: 'circles', say: 'All five? Then come and hear what it means.', to: 'quest', point: '.sheet .btn.gold', ask: 'Go to her', done: at(99) },
  { id: 'wear', say: 'That sword was my nephew’s. He never drew it. Press Best melee, and it goes on, shield and all.', to: ['equipment'], point: '[title^="Wear the best melee"]', ask: 'Open my wardrobe', done: (g) => !!g.s.equip.weapon },
  { id: 'away', say: 'One last thing. Set yourself to work at something, then close the game and go and live your life. You carry on without it, for twelve hours.', busy: 'There. You could close the game now, and come back to a pile of it. Here is something for the road.', doing: (g) => g.s.task?.kind === 'skill', to: ['skills'], ask: 'Find some work', done: () => false, last: (g) => g.s.task?.kind === 'skill' },
]
/** what she gives them at the end */
export const GUIDE_GIFT = { gold: 250, items: [['casket_1', 1], ['shrimp', 25]] as [string, number][] }

/** the total level each page opens at. A new hero begins at 50. Anything not here is there from the start. */
export const PAGES_AT: Record<string, number> = {
  shops: 54, world: 56, season: 62, achievements: 66, sky: 70, door: 74, collections: 78, pets: 84, bestiary: 90, path: 92, scores: 96, builds: 99, dungeons: 102, almanac: 110, glims: 104, clan: 116, fair: 122,
  guilds: 132, arena: 142, raids: 147, races: 150, event: 150, hunt: 158, harbour: 172, trials: 212, table: 187, kingdoms: 202,
}
/** or sooner, for somebody who has already met what is in it */
export const SOONER: Record<string, (g: Game) => boolean> = {
  shops: (g) => !!g.s.questsDone.main_1, world: (g) => !!g.s.questsDone.main_1, sky: (g) => g.s.sky.found > 0 || g.s.sky.lit > 0, door: (g) => !!g.s.door.here || !!g.s.door.last, pets: (g) => Object.keys(g.s.pets).length > 0,
  glims: (g) => g.s.order.some((id) => id.startsWith('glim_')) || Object.keys(g.s.glims.set).length > 0 || !!g.s.quests.glim_1,
  builds: (g) => g.s.stars > 0 || g.talentSpent() > 0, dungeons: (g) => g.s.expeditions.length > 0, scores: (g) => !!g.s.scores, clan: (g) => !!g.s.clan, path: (g) => !!g.s.path.id || g.combatLevel() >= 12, harbour: (g) => (g.s.harbour.ship.hull ?? 0) > 0, kingdoms: (g) => Object.keys(g.s.road.works).length > 0,
}
export const SKILLS_AT: [number, SkillId[]][] = [
  [56, ['smithing', 'fletching', 'ranged']], [64, ['crafting', 'farming', 'magic']], [74, ['hunter', 'herblore', 'prayer']], [84, ['thieving', 'runecrafting', 'slayer']], [90, ['berserking', 'assassination']], [96, ['construction', 'cartography']],
  [108, ['beekeeping', 'ranching', 'tailoring']], [122, ['archaeology', 'diving', 'brewing']], [138, ['stargazing', 'glassblowing', 'sailing']], [154, ['enchanting', 'tinkering']], [172, ['inscription', 'minstrelsy']], [192, ['taming', 'summoning']],
]
