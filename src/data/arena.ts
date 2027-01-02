/** The Menagerie Ring: what each companion is like in a friendly bout, who there is to face, and what can be won. Nobody is ever hurt; they only get tired. */
import type { Mods } from '../engine/types'

// ---------------------------------------------------------------- natures
export type Nature = 'ember' | 'leaf' | 'tide' | 'star' | 'shade' | 'craft'
export const NATURES: Record<Nature, { name: string; colour: string; text: string }> = {
  ember: { name: 'Ember', colour: '#f07a3a', text: 'Strong against Leaf. Tide puts it out.' },
  leaf: { name: 'Leaf', colour: '#7cbf4e', text: 'Strong against Tide. Ember burns it.' },
  tide: { name: 'Tide', colour: '#4fa8dc', text: 'Strong against Ember. Leaf drinks it.' },
  star: { name: 'Star', colour: '#f2d472', text: 'Strong against Shade, and Shade is strong against it.' },
  shade: { name: 'Shade', colour: '#9a7ae0', text: 'Strong against Star, and Star is strong against it.' },
  craft: { name: 'Craft', colour: '#c89a68', text: 'Made by hand. Strong against nothing, and everything is a little weak against it.' },
}
const BEATS: Partial<Record<Nature, Nature>> = { ember: 'leaf', leaf: 'tide', tide: 'ember', star: 'shade', shade: 'star' }
export const STRONG = 1.5, WEAK = 0.7
export function against(a: Nature, d: Nature): number {
  if (BEATS[a] === d) return STRONG
  if (BEATS[d] === a) return WEAK
  return d === 'craft' ? 0.94 : 1
}

// ---------------------------------------------------------------- builds and tricks
export const BUILDS = {
  steady: { name: 'Steady', hp: 1.04, atk: 1, spd: 1 },
  stout: { name: 'Stout', hp: 1.24, atk: 0.88, spd: 0.8 },
  quick: { name: 'Quick', hp: 0.9, atk: 1, spd: 1.3 },
  fierce: { name: 'Fierce', hp: 0.9, atk: 1.17, spd: 1.02 },
} as const
export type Build = keyof typeof BUILDS
export type Kind = 'smash' | 'flurry' | 'burn' | 'leech' | 'shell' | 'mend' | 'daze' | 'weaken' | 'rally' | 'thorns' | 'dodge' | 'hex'
export const KINDS: Record<Kind, { text: string; rest: number }> = {
  smash: { text: 'One very hard hit', rest: 3 },
  flurry: { text: 'Three quick hits that go through a shell', rest: 2 },
  burn: { text: 'A hit that goes on hurting for three turns', rest: 3 },
  leech: { text: 'A hit that gives back most of what it takes', rest: 3 },
  shell: { text: 'A shell that soaks up blows until it breaks', rest: 4 },
  mend: { text: 'Heals whoever on your side needs it most', rest: 4 },
  daze: { text: 'A light hit, and they miss their next turn', rest: 4 },
  weaken: { text: 'A hit, and theirs are weaker for three turns', rest: 3 },
  rally: { text: 'A light hit, and your whole side hits harder for three turns', rest: 4 },
  thorns: { text: 'For three turns, blows do less, and hurt whoever lands them', rest: 4 },
  dodge: { text: 'The next blow misses, and is answered', rest: 4 },
  hex: { text: 'Nothing at all, and then, three turns later, a great deal', rest: 4 },
}
/** the second trick comes with the second shape a pet grows into, and with the third everything is a little stronger */
export const TRICK_2 = 20, GROWN = 40
export interface Fighting { nature: Nature; build: Build; tricks: [[Kind, string], [Kind, string]] }
const f = (nature: Nature, build: Build, a: Kind, an: string, b: Kind, bn: string): Fighting => ({ nature, build, tricks: [[a, an], [b, bn]] })
export const FIGHTING: Record<string, Fighting> = {
  biscuit: f('leaf', 'stout', 'smash', 'Truffle Shove', 'mend', 'Share the Turnip'),
  twig: f('leaf', 'steady', 'thorns', 'Bristle Bark', 'leech', 'Drink Deep'),
  pebble: f('craft', 'stout', 'shell', 'Be a Rock', 'smash', 'Be a Bigger Rock'),
  nipper: f('tide', 'fierce', 'flurry', 'Nip Nip Nip', 'shell', 'Into the Shell'),
  puffcap: f('leaf', 'stout', 'weaken', 'Puff', 'hex', 'Slow Spores'),
  ash: f('shade', 'quick', 'flurry', 'Snap and Circle', 'rally', 'Call the Pack'),
  tock: f('star', 'steady', 'hex', 'Told You So', 'dodge', 'Saw That Coming'),
  slip: f('shade', 'quick', 'dodge', 'Not There', 'smash', 'Behind You'),
  wick: f('ember', 'steady', 'burn', 'Drip of Wax', 'rally', 'Turn Up the Light'),
  cinder: f('ember', 'quick', 'burn', 'Hot Paws', 'dodge', 'Heat Haze'),
  smudge: f('ember', 'steady', 'smash', 'Forge Breath', 'shell', 'Slag Skin'),
  spindle: f('shade', 'quick', 'daze', 'All Tied Up', 'leech', 'Late Supper'),
  blot: f('tide', 'stout', 'weaken', 'Get It Off Me', 'mend', 'Pull Together'),
  mote: f('star', 'quick', 'flurry', 'Sparkle', 'hex', 'Unfinished Rune'),
  grubling: f('leaf', 'fierce', 'smash', 'Royal Decree', 'rally', 'Rabble, Rouse'),
  bramble: f('leaf', 'stout', 'leech', 'Bear Hug', 'smash', 'Bigger Hug'),
  morrow: f('shade', 'steady', 'daze', 'Boo', 'dodge', 'See Through'),
  khepri: f('ember', 'stout', 'shell', 'Gilded Back', 'burn', 'Roll the Sun'),
  pip: f('tide', 'fierce', 'daze', 'Sneeze', 'flurry', 'Three Sneezes'),
  scorch: f('ember', 'fierce', 'burn', 'Sign Here', 'hex', 'The Small Print'),
  orchid: f('leaf', 'steady', 'mend', 'New Leaves', 'thorns', 'Do Not Pick'),
  iris: f('shade', 'fierce', 'weaken', 'Long Stare', 'hex', 'Longer Stare'),
  starling: f('star', 'steady', 'mend', 'Wish', 'rally', 'Follow That Star'),
  null: f('shade', 'fierce', 'hex', 'Absence', 'leech', 'Would Like a Fish'),
  bumble: f('leaf', 'stout', 'flurry', 'Bump, Bump, Bump', 'mend', 'Lick of Honey'),
  mabel: f('star', 'stout', 'daze', 'Count to Sleep', 'shell', 'More Wool'),
  button: f('tide', 'steady', 'smash', 'Belly Flop', 'mend', 'Fish Supper'),
  luna: f('star', 'quick', 'weaken', 'Wing Dust', 'dodge', 'Round the Lamp'),
  gullible: f('tide', 'quick', 'flurry', 'Where Are My Chips', 'weaken', 'Scream'),
  patches: f('craft', 'steady', 'mend', 'Needle and Thread', 'dodge', 'Come Apart'),
  dregs: f('tide', 'stout', 'leech', 'Long Tongue', 'daze', 'Vintage Breath'),
  chime: f('craft', 'quick', 'thorns', 'Broken Edge', 'daze', 'High Note'),
  earl: f('craft', 'stout', 'burn', 'Scald', 'mend', 'Nice Cup of Tea'),
  sprocket: f('craft', 'quick', 'rally', 'Wind Everybody Up', 'flurry', 'Tick Tick Tick'),
  footnote: f('craft', 'steady', 'hex', 'See Page Nine', 'weaken', 'Correction'),
  quaver: f('star', 'quick', 'rally', 'Chorus', 'daze', 'Wrong Note'),
  pincushion: f('leaf', 'steady', 'thorns', 'Would Like a Hug', 'shell', 'Into a Ball'),
  fetch: f('shade', 'quick', 'rally', 'Good Boy', 'leech', 'Lick'),
  goldie: f('star', 'fierce', 'smash', 'Honk', 'shell', 'Golden Down'),
  dapple: f('leaf', 'quick', 'dodge', 'Straight Past You', 'mend', 'Quiet Clearing'),
  bunbury: f('shade', 'quick', 'dodge', 'Back in the Hat', 'hex', 'Is This Your Card'),
  rivet: f('craft', 'fierce', 'flurry', 'Three Rivets', 'rally', 'End of Shift'),
  inkling: f('tide', 'steady', 'weaken', 'Ink', 'leech', 'A Feeling About You'),
  soot: f('ember', 'fierce', 'smash', 'Small Eruption', 'burn', 'Ashfall'),
  someone: f('star', 'steady', 'hex', 'Remember Me', 'leech', 'Be Somebody'),
  second_prize: f('craft', 'stout', 'rally', 'Roll Up, Roll Up', 'smash', 'Off the Top Shelf'),
  noctua: f('star', 'fierce', 'daze', 'Turn Her Head', 'smash', 'Night Falls'),
  sol: f('ember', 'steady', 'burn', 'Sunrise', 'mend', 'Rise Again'),
  clause: f('craft', 'quick', 'weaken', 'In Very Small Letters', 'dodge', 'Loophole'),
  some: f('shade', 'stout', 'leech', 'Mine', 'mend', 'Go Halves'),
  latch: f('ember', 'quick', 'leech', 'Second Breakfast', 'dodge', 'Was Never There'),
  thunder: f('craft', 'stout', 'shell', 'Home', 'thorns', 'Mind the Steps'),
  percival: f('tide', 'stout', 'shell', 'Nobody In', 'smash', 'The Whole Tower'),
}
/** lent by the ring to anybody who has not found three friends of their own yet */
export interface Lent extends Fighting { id: string; name: string; icon: string; desc: string }
export const LENT: Lent[] = [
  { id: 'lent_hen', name: 'Bettina', icon: 'pets/ring_hen', desc: 'A hen who believes that she is a phoenix. Nobody has told her.', ...f('ember', 'fierce', 'burn', 'I Am the Sun', 'flurry', 'Peck Peck Peck') },
  { id: 'lent_goat', name: 'Colin', icon: 'pets/ring_goat', desc: 'A goat. He has eaten the rules.', ...f('leaf', 'stout', 'smash', 'Colin', 'shell', 'Still Colin') },
  { id: 'lent_duck', name: 'Mrs Paddock', icon: 'pets/ring_duck', desc: 'A duck, with standards.', ...f('tide', 'steady', 'weaken', 'A Hard Look', 'mend', 'There, There') },
]
export const LENT_BY = Object.fromEntries(LENT.map((x) => [x.id, x])) as Record<string, Lent>
export const isLent = (id: string) => id in LENT_BY
export const fightingOf = (id: string): Fighting | undefined => LENT_BY[id] ?? FIGHTING[id]
/** a rarer friend is a little stronger, never by enough to decide it */
export const EDGE: Record<string, number> = { common: 1, uncommon: 1, rare: 1, epic: 1.02, legendary: 1.04, mythic: 1.06 }

// ---------------------------------------------------------------- collars
export interface Collar { id: string; name: string; icon: string; text: string; price: number; colour: string }
const c = (id: string, name: string, colour: string, price: number, text: string): Collar => ({ id, name, icon: `collars/${id}`, text, price, colour })
export const COLLARS: Collar[] = [
  c('oak', 'Oak Collar', '#8a5a34', 30, '12% more health'),
  c('red', 'Red Collar', '#c0392b', 30, 'Hits 10% harder'),
  c('bell', 'Bell Collar', '#d8b040', 30, '25% quicker off the mark'),
  c('moss', 'Moss Collar', '#5f8f45', 45, 'Gets back 4% of its health each turn'),
  c('thorn', 'Bramble Collar', '#6a3f5c', 45, 'Whoever hits it takes 12% of the blow'),
  c('glass', 'Looking-Glass Collar', '#7fc4d8', 60, 'A strong nature only counts for half as much against it'),
  c('star', 'Star Collar', '#5a6ad0', 60, 'Tricks are ready one turn sooner'),
  c('luck', 'Clover Collar', '#3fa060', 75, 'The first blow that should have finished it does not'),
]
export const COLLAR = Object.fromEntries(COLLARS.map((x) => [x.id, x])) as Record<string, Collar>
export const TREAT = { price: 6, xp: 2700 }

// ---------------------------------------------------------------- the cups
export interface Rival { id: string; who: string; art: string; team: [pet: string, level: number, collar?: string][]; before: string; won: string; lost: string }
export interface Cup { id: string; name: string; text: string; icon: string; rivals: Rival[]; mods: Mods; prize: string }
const v = (who: string, art: string, team: Rival['team'], before: string, won: string, lost: string): Rival => ({ id: `${art}_${team[0][1]}`, who, art: `people/${art}`, team, before, won, lost })
const cup = (n: number, name: string, text: string, mods: Mods, prize: string, rivals: Rival[]): Cup => ({ id: `cup${n}`, name, text, icon: `arena/cup_${n}`, mods, prize, rivals })
export const CUPS: Cup[] = [
  cup(1, 'The Barnyard Cup', 'Held behind the mill, on Saturdays, unless it is wet.', { 'pet.xp': 6 }, 'Pets learn 6% faster', [
    v('Elder Ottoline', 'elder_maren', [['biscuit', 3]], 'He is a very gentle pig. Do not let that put you off.', 'Well done, dear. He let you.', 'Oh, Biscuit. Say sorry. No? No.'),
    v('Old Thistle', 'thistle', [['puffcap', 4], ['twig', 4]], 'They have had a good rain and they are full of opinions.', 'Mushrooms are bad losers. Wash your hands.', 'I told you. Nothing red, nothing blue, and never turn your back on a sapling.'),
    v('Hob Merrin', 'hob', [['bumble', 6], ['biscuit', 5]], 'She is not angry. That is just the noise she makes.', 'I shall have to tell them. They take these things to heart.', 'Slowly, I said. You came in too fast.'),
    v('Mistress Tack', 'tack', [['patches', 7], ['pincushion', 7], ['spindle', 7]], 'I made one of these. The other two came with the building.', 'I can mend that. I can mend anything. Do not look at me.', 'Tidy work, if I say so myself, and I do.'),
  ]),
  cup(2, 'The Harbour Cup', 'On the quay at low tide. The front row will get wet.', { 'pet.chance': 6 }, 'Pets turn up 6% more often, and a second place in the practice yard', [
    v('Pell', 'pell', [['button', 10], ['nipper', 9]], 'Hello. He wanted to come. I just hold the bucket.', 'He is not cross. He is already asleep.', 'Sorry. Was that all right? Sorry.'),
    v('Tilda Saltmarrow', 'tilda', [['nipper', 11], ['gullible', 11], ['blot', 11]], 'Sixty years I have been trying to catch that crab. We have an understanding now.', 'Aye, well. The sea gives and the sea takes your ribbon.', 'Bring a hat next time. The gull remembers faces.'),
    v('Jack Tunn', 'jack', [['dregs', 13], ['earl', 12], ['blot', 12]], 'The toad is sober. I would like that written down.', 'He was not even trying. He was not even awake.', 'That is one to the cellar. Have a small beer. It is free. It is the same one.'),
    v('Captain Ines Marlowe', 'marlowe', [['gullible', 15], ['inkling', 14], ['button', 15]], 'My crew. They are paid in fish and they are overpaid.', 'I have lost to storms with worse manners. Well sailed.', 'Back to port with you, and mind the bollard.'),
  ]),
  cup(3, 'The Hedge Cup', 'In a clearing that was not there last week.', { 'pet.xp': 8 }, 'Pets learn 8% faster', [
    v('Bracken Lowe', 'bracken', [['ash', 17], ['pincushion', 17], ['dapple', 16]], 'None of them are mine. They heard that there was going to be a fuss.', 'They like you. I can tell, because they are pretending not to.', 'Do not take it badly. They have been practising on me.'),
    v('Professor Quill', 'quill', [['tock', 19], ['khepri', 19], ['footnote', 18]], 'The ancients held this contest once a year. The losers were given soup. So were the winners.', 'Fascinating. I must write that down. Has anybody seen my pen? She has eaten my pen.', 'As I predicted, on page nine, in a very small footnote.'),
    v('Rook', 'rook', [['slip', 20], ['goldie', 20], ['bunbury', 20]], 'I found all three of these. I did not look very hard for the owners.', 'You have earned it. Check that you still have it.', 'You were watching the goose. Everybody watches the goose.'),
    v('Nim Arrowood', 'nim', [['mote', 22], ['earl', 22], ['luna', 21, 'star']], 'I am twelve and I have been doing this for a very long time.', 'That is allowed. I checked the rules, and then I wrote them.', 'You blinked. It is mostly about not blinking.'),
  ]),
  cup(4, 'The Highland Cup', 'Up on the tops, where nobody can hear the referee.', { 'pet.chance': 8 }, 'Pets turn up 8% more often, and a third place in the practice yard', [
    v('Dorrit Fell', 'dorrit', [['mabel', 25], ['bramble', 24], ['grubling', 24, 'oak']], 'She will count you, and then she will knock you down. It is how she shows love.', 'Off the hill with us, then. Come on, you lot. Heads up.', 'We walk everywhere as if something was behind us. Now it is you.'),
    v('Jarl Sigrun', 'jarl_sigrun', [['pip', 27], ['ash', 27, 'red'], ['bramble', 26]], 'In Hushwinter we settle everything like this. It is why we have so few chairs.', 'Good! Now you are cousins with the bear. There is a dinner.', 'You did not cry. There will be a verse about it. A short one.'),
    v('Tamsin Cogg', 'tamsin', [['sprocket', 29, 'bell'], ['rivet', 29], ['chime', 28]], 'If one of them stops ticking, get behind me.', 'It worked! I mean, it broke. But it broke exactly how I said it would.', 'Ha! And that is with the brake on.'),
    v('Captain Hale', 'captain_hale', [['wick', 31], ['morrow', 30], ['fetch', 31, 'red']], 'The Order trains every night. So do they. I only ask that you do not name the ghost. He gets attached.', 'You run towards things. I said so when we met.', 'Stand down. No shame in it. Few people get past the dog.'),
  ]),
  cup(5, 'The Starlit Cup', 'By invitation. Yours was under the door, and it was dated last year.', { 'xp.all': 0.5, 'pet.xp': 6 }, '+0.5% experience, and pets learn 6% faster', [
    v('Mistress Pompery', 'pompery', [['second_prize', 34, 'oak'], ['bunbury', 33], ['quaver', 33]], 'ROLL up for the— sorry. Roll up for the main event, which is you, dear.', 'And we have a WINNER. It is not often that I get to say that.', 'So close! Everybody is so close. That is the business.'),
    v('Yarrow Vane', 'yarrow', [['fetch', 36, 'moss'], ['morrow', 36], ['iris', 36]], 'I called, and they came. I did ask them to go easy on you. They did not answer.', 'They will be glad. It has been so long since anybody won.', 'Hush, now. They are only out of earshot of the bell.'),
    v('Magister Velis', 'magister_velis', [['iris', 38, 'glass'], ['null', 37], ['mote', 38, 'star']], 'I taught the court how to do this. The court is gone. Draw your own conclusions.', 'Adequate. That is the highest mark there is.', 'See me after class. It has been after class for three hundred years.'),
    v('Keeper Anu', 'keeper_anu', [['starling', 40, 'moss'], ['tock', 40], ['noctua', 39, 'red']], 'Eight thousand and nine. These three make eight thousand and twelve.', 'You have made me lose count again. I do not mind it as much as I say.', 'If you never stop, it is not losing.'),
  ]),
  cup(6, 'The Last Lantern Cup', 'There is no crowd at this one. There are nine lamps, and four of them are lit for you.', { 'xp.all': 1, rare: 1 }, '+1% experience, +1% rare find, and an old champion who would like a new home', [
    v('Old Bram', 'bram', [['smudge', 42, 'thorn'], ['soot', 42, 'red'], ['pebble', 42, 'oak']], 'Forty years I have fed these three. Not one of them has said thank you. Hit it until it is a win.', 'Hah! No refunds.', 'Mind the beard. All of the beards.'),
    v('Pim', 'pim', [['someone', 44, 'luck'], ['starling', 44], ['sol', 44, 'red']], 'We used to be all the same size, up there. It is much more exciting down here.', 'Oh, well done! Is this what winning is like? It is very warm.', 'Did we win? We did not mean to. You can have it, if you like.'),
    v('The Night Caller', 'v_stranger', [['null', 45, 'star'], ['slip', 45, 'luck'], ['noctua', 45, 'moss']], 'There were three at the door. There are always three, if you wait.', 'Yours was lit. I thought that you would like to know.', 'Leave it on. I will come round again.'),
    v('The Echo', 'the_echo', [['someone', 47, 'glass'], ['null', 47, 'red'], ['thunder', 47, 'oak']], 'You know how this goes. You taught them.', 'You took your time. So did I. Look after the old one. He was always going to be yours.', 'We have had this bout. You were better at it.'),
  ]),
]
export const RIVALS = CUPS.flatMap((x) => x.rivals)
export const RIVAL = Object.fromEntries(RIVALS.map((x) => [x.id, x])) as Record<string, Rival>
export const cupOf = (rival: string) => CUPS.findIndex((x) => x.rivals.some((r) => r.id === rival))

/** villagers who will always give you a bout. Made-up people, and said to be so in the game. */
export const VILLAGERS = ['Ned from the mill', 'The baker’s twins', 'Aunt Hesper', 'Young Tolly', 'The reeve', 'A visiting bishop', 'Widow Marrick', 'Jory Pike', 'The new schoolmistress', 'Two boys and a wheelbarrow', 'Old Sal', 'The toll keeper', 'Constance, aged nine', 'The second fiddle', 'A knight on his day off', 'Marl the ferryman', 'The dairy, all of it', 'Somebody’s uncle', 'The night watch', 'Peg Ansell']
/** bouts that pay out each day, and ribbons for one */
export const PAID = 5, PAY = 4
export const YARD = [1, 1, 2, 2, 3, 3, 3]
