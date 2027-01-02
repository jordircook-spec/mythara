/** How a hero can look. The first twelve heroes are chosen or belong to the apps; everything after them is earned by playing, and none of it makes anybody stronger. */
import type { PathId } from './paths'

export const HEROES = ['The Shepherd', 'The Ranger', 'The Scholar', 'The Sellsword', 'The Sailor', 'The Pilgrim', 'The Smith', 'The Stranger', 'The Starcaller', 'The Emberknight', 'The Frostwarden', 'The Lamplighter']
/** the first eight are everybody's; the other four belong to the apps */
export const FREE = 8

export interface Outfit {
  id: string
  name: string
  text: string
  /** walk this path, and then walk it this far */
  path?: [PathId, number]
  /** or do this much of something */
  deed?: { how: string; what: Deed; goal: number }
}
/** what can be counted towards an outfit; src/engine/outfits.ts knows how */
export type Deed = 'harvests' | 'hens' | 'deaths' | 'away' | 'voyages' | 'diving' | 'cooking' | 'mining' | 'cups' | 'kingdoms' | 'hunt' | 'sky' | 'ranching' | 'climb'
const path = (id: PathId, plain: [string, string], fine: [string, string]): [Outfit, Outfit] => [{ id, name: plain[0], text: plain[1], path: [id, 1] }, { id: `${id}_fine`, name: fine[0], text: fine[1], path: [id, 40] }]
const deed = (id: string, name: string, text: string, how: string, what: Deed, goal: number): Outfit => ({ id, name, text, deed: { how, what, goal } })

const WALKED = [
  path('knight', ['Knight’s Plate', 'Polished on Sundays, dented on Mondays.'], ['The Unmoved', 'Two banners, in case one of them is knocked over. Neither has been.']),
  path('ranger', ['Ranger’s Leathers', 'The colour of nothing much, on purpose.'], ['The Longshot', 'The leaves follow. Nobody has asked them to.']),
  path('mage', ['Mage’s Robes', 'Comes with a small storm. Do not feed it.'], ['The Loud', 'The storm has had children.']),
  path('bearer', ['Candlebearer’s Robes', 'There is wax on everything. There has always been wax on everything.'], ['The Last Light On', 'It hums, very quietly, if you stand close.']),
  path('magpie', ['Magpie’s Hood', 'The spoon was a present. So were all of the other spoons.'], ['The Very Innocent', 'The crown was just lying there. On a king.']),
  path('keeper', ['Beekeeper’s Whites', 'The netting is to protect other people.'], ['The Buzzing', 'She lets you carry her about. That is how she sees it.']),
]
/** in the order that the pictures are numbered, straight after the twelve heroes */
export const OUTFITS: Outfit[] = [
  ...WALKED.map((x) => x[0]), ...WALKED.map((x) => x[1]),
  deed('scarecrow', 'The Scarecrow', 'The crows have stopped being afraid. One of them has moved in.', 'Bring in 120 harvests', 'harvests', 120),
  deed('chicken', 'The Cluck', 'Marigold says that you may call yourself a hen. She said it with her eyes.', 'Catch Marigold at the front door 3 times', 'hens', 3),
  deed('ghost', 'A Bedsheet', 'Very frightening, if you happen to be a mattress.', 'Be defeated 15 times', 'deaths', 15),
  deed('night', 'The Night Shift', 'You do your best work asleep. Here is the uniform.', 'Get 48 hours of work done while you are away', 'away', 48),
  deed('captain', 'The Captain', 'The hat is bigger than some of the ships.', 'Bring 25 voyages home', 'voyages', 25),
  deed('diver', 'The Deep Diver', 'You can hear the sea in it. That is because of the leak.', 'Reach Diving 55', 'diving', 55),
  deed('baker', 'The Baker', 'Flour on the floor, flour on the ceiling, and a pie.', 'Reach Cooking 65', 'cooking', 65),
  deed('miner', 'The Old Prospector', 'The beard was not there this morning. It is just that sort of hat.', 'Reach Mining 70', 'mining', 70),
  deed('ringmaster', 'The Ringmaster', 'The smile is painted on. The rabbit is real.', 'Win 3 cups at the Pet Ring', 'cups', 3),
  deed('monarch', 'Kingmaker', 'You kept saying no to a crown, so they had one made in your size.', 'Restore 3 kingdoms', 'kingdoms', 3),
  deed('hunter', 'The Great Hunter', 'It is not a costume. It is a warning, with antlers.', 'Defeat 30 marks in the Great Hunt', 'hunt', 30),
  deed('stargazer', 'The Stargazer', 'Little Isbel has counted them. There are 60, and one of them is a button.', 'Finish 6 constellations', 'sky', 6),
  deed('sheep', 'One of the Flock', 'The others have not noticed. One of them suspects.', 'Reach Ranching 60', 'ranching', 60),
  deed('bellhop', 'The Bellhop', 'The buttons are real gold. The luggage is somebody else’s.', 'Clear floor 40 of the Eternal Trials', 'climb', 40),
  deed('summit', 'Top of the World', 'You have put a flag in it, so now it is official.', 'Clear floor 100 of the Eternal Trials', 'climb', 100),
]
export const LOOKS = HEROES.length + OUTFITS.length
export const OUTFIT = Object.fromEntries(OUTFITS.map((o) => [o.id, o]))
export const skinOf = (id: string) => HEROES.length + OUTFITS.findIndex((o) => o.id === id)
/** the outfit behind a look, for the ones that are outfits */
export const outfitAt = (skin: number): Outfit | undefined => OUTFITS[(skin % LOOKS) - HEROES.length]
export const heroArt = (skin: number) => `people/hero_${((skin % LOOKS) + LOOKS) % LOOKS + 1}`
export const lookName = (skin: number) => HEROES[skin % LOOKS] ?? outfitAt(skin)!.name
