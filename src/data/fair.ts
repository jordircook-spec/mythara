/** The fairground. Eight games you play with your own hands, free, as often as you like. */
export type GameId = 'bell' | 'ducks' | 'cups' | 'cards' | 'tune' | 'goblins' | 'eggs' | 'glass'
export interface FairGame { id: GameId; name: string; tent: string; how: string; unit: string; medals: [number, number, number]; colour: string }
export const GAMES: FairGame[] = [
  { id: 'bell', name: 'Ring the Bell', tent: 'A very large hammer and a very small audience.', how: 'The mark climbs and falls. Strike when it is as high as it will go. Five swings.', unit: 'points', medals: [250, 380, 460], colour: '#c8503c' },
  { id: 'ducks', name: 'Hook a Duck', tent: 'Every duck a winner. Not every bird a duck.', how: 'Tap the ducks before they drift away. Gold ones are worth more. Leave the goose alone. Thirty seconds.', unit: 'points', medals: [16, 28, 40], colour: '#3c8ac0' },
  { id: 'cups', name: 'Three Cups', tent: 'Rook’s cousin runs this one. He has promised to use only three.', how: 'Watch which cup the red ball is under and follow it. It gets quicker. One wrong guess and you are done.', unit: 'rounds', medals: [4, 8, 12], colour: '#7a4aa8' },
  { id: 'cards', name: 'Madame Odd’s Cards', tent: 'She knows which card you will turn over. She is trying not to look smug.', how: 'Find the eight pairs. Fewer turns is a better score.', unit: 'points', medals: [40, 64, 82], colour: '#2f7f74' },
  { id: 'tune', name: 'Follow the Tune', tent: 'Finch is on the bandstand, and has invited everybody to join in, which was a mistake.', how: 'Listen, then play it back. One more note each time.', unit: 'notes', medals: [5, 8, 12], colour: '#d0a030' },
  { id: 'goblins', name: 'Bop the Goblin', tent: 'The goblins are volunteers. They are paid in hats, and one of them has got ideas.', how: 'Tap a goblin when it pops up. The one in the crown takes two. Do not bop Thistle. Thirty seconds.', unit: 'points', medals: [16, 28, 40], colour: '#5a9a3c' },
  { id: 'eggs', name: 'Hens on the Roof', tent: 'Nobody knows how they got up there. They will not come down until they are finished.', how: 'Slide the basket to catch the eggs. Let the green ones fall: those are not from the hens. Three broken eggs and the farmer notices.', unit: 'eggs', medals: [15, 30, 50], colour: '#c87a30' },
  { id: 'glass', name: 'Stained Glass', tent: 'Sable Voss breaks one window every year, on purpose, so that people can put it back.', how: 'Swap two neighbours to make a row of three or more. Longer rows are worth more. Twenty swaps.', unit: 'points', medals: [800, 1200, 1600], colour: '#4a68c8' },
]
export const GAME = Object.fromEntries(GAMES.map((x) => [x.id, x])) as Record<GameId, FairGame>
export const MEDALS = ['No medal', 'Bronze', 'Silver', 'Gold']
/** tickets for a medal, and how many goes at each game pay out in a day */
export const MEDAL_PAY = [1, 2, 4, 7], PAID_GOES = 3
/** once only, the first time each medal is won */
export const FIRST_PAY = [0, 5, 10, 25]
