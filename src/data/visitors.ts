/** Who comes to the door. Each brings one small thing to do, none of them minds being sent away, and nobody is ever worse off for answering. */
import type { Mods } from '../engine/types'

export type VisitorId = 'pedlar' | 'thief' | 'child' | 'bard' | 'riddler' | 'soldier' | 'hen' | 'steward' | 'counter' | 'ghost' | 'collector' | 'stranger'
export interface Visitor {
  id: VisitorId
  name: string
  role: string
  /** what they say on the step, one of these each time */
  hello: string[]
  /** when it went well, when it did not, and when they are sent away */
  well: string
  badly: string
  away: string
  /** what they write in the visitors' book */
  wrote: string
  /** how often they come, against the others */
  often: number
  /** given on the third good visit, for keeps */
  gift: { name: string; icon: string; mods: Mods }
}
const v = (id: VisitorId, name: string, role: string, often: number, hello: string[], well: string, badly: string, away: string, wrote: string, gift: [string, string, Mods]): Visitor => ({ id, name, role, often, hello, well, badly, away, wrote, gift: { name: gift[0], icon: gift[1], mods: gift[2] } })

export const VISITORS: Visitor[] = [
  v('pedlar', 'Barnaby Tuck', 'Pedlar', 12, ['Good day! Three bargains, one careful owner, and I am not saying who.', 'I walked nine miles to your door. Eight of them were the wrong way.', 'Do not look at the donkey. The donkey is not for sale. The donkey has been very clear.'],
    'A pleasure. Tell your friends. Do not tell the shops.', 'Nothing today? The donkey is relieved.', 'Quite right. I would not answer the door to me either.', 'Lovely step. Sat on it for an hour before I knocked.', ['A Pedlar’s Bell', 'keep/pedlar', { 'gold.all': 1 }]),
  v('thief', 'Quick Nettie', 'In a hurry', 9, ['You did not see me! Somebody shouts from the lane: “Stop her, that is my purse!”', 'A small person with a large purse goes past your window. Then the owner of the purse goes past, slower.', 'Nettie runs straight through your kitchen, says sorry to the cat, and leaves by the back.'],
    'Fair catch! Here, have it. It was not even mine.', 'Too slow! She waves from the far side of the river. It is a very cheerful wave.', 'She has gone. She took her time about it, too.', 'Nice kitchen. Your back door sticks.', ['Nettie’s Lockpick', 'keep/thief', { 'success.thieving': 0.6 }]),
  v('child', 'Posy', 'Lost, a bit', 9, ['I am not lost. I know where I am. I do not know where home is.', 'My mum said wait by the big tree. There are a lot of trees.', 'I followed a duck. I would do it again.'],
    'That is it! That is home! I told you I was not lost.', 'This is not it. It is all right. The duck knows the way.', 'She nods, very seriously, and goes to ask the next house.', 'My name is Posy and I am six and I can do a P', ['A Drawing of You', 'keep/child', { 'xp.all': 0.4 }]),
  v('bard', 'Wren Halloway', 'Travelling singer', 10, ['I will sing for a warm step and half a biscuit. The step looks warm.', 'I have been told to move on from four villages. One of them moved on first.', 'Any requests? Not that one.'],
    'That is the one. Hum it while you work.', 'Another time, then. The song will keep.', 'No matter. I will practise on the sheep.', 'Good acoustics on the third stair.', ['A Spare String', 'keep/bard', { 'gold.minstrelsy': 4, 'xp.all': 0.2 }]),
  v('riddler', 'Granny Crake', 'Knows something you do not', 10, ['I have a riddle, and you have a chair. Shall we trade?', 'Eighty-one years old and not one person has got past me on a bridge.', 'I had three goats once. They were very good at this.'],
    'Oh, you are quick. I shall have to go away and think of a worse one.', 'No, dear. But you said it so nicely.', 'Then you will never know. She seems pleased about that.', 'I speak with no mouth and sign with no name. X', ['Granny’s Spectacles', 'keep/riddler', { 'mastery.all': 0.6 }]),
  v('soldier', 'Corporal Dunn', 'Walking home', 9, ['The war finished. Nobody told my feet. Is there anything to eat?', 'I had a map. I ate the map. It was a long winter.', 'Only a bite, and I will be off. There is somebody waiting, or there was.'],
    'I will not forget it. I forget a good deal, but not that.', 'No? Well. The next house looked warm.', 'He salutes the door, which is more than most people do.', 'Best meal since the bridge at Harrow.', ['A Brass Button', 'keep/soldier', { 'food.heal': 1.5 }]),
  v('hen', 'Marigold', 'A hen, at large', 8, ['There is a hen in the hall. She has a look in her eye. Somewhere, somebody is calling her name.', 'Marigold is out again. The whole lane has shut its gates.', 'A hen has knocked. You did not know that they could.'],
    'Got her! She pretends that it was her idea.', 'She has gone over the wall. A cheer goes up from the other hens.', 'She lets herself out.', '(a footprint, in jam)', ['One Good Feather', 'keep/hen', { nest: 3, 'double.ranching': 0.5 }]),
  v('steward', 'Mr Aubrey Pinch', 'The Queen’s steward', 9, ['The palace requires something, at once, and quietly, and by tonight.', 'I would not ask, but the banquet is this evening and the cook has locked herself in.', 'You were recommended. I will not say by whom. He was under a table.'],
    'Splendid. You have saved a dinner and at least one marriage.', 'I see. I shall tell them it was the weather.', 'He crosses you off a list. It is a very long list.', 'Service: prompt. Biscuits: adequate. A. Pinch.', ['A Royal Warrant', 'keep/steward', { 'gold.all': 1 }]),
  v('counter', 'Little Isbel', 'Counting the stars', 9, ['Hold the lantern still. No, stiller. I only need you for one count.', 'My sister says there are more than there were. I say she counts the same ones twice.', 'Quick! Before the cloud! How many?'],
    'Yes! That is what I made it! Write it down, write it down.', 'That is what my sister said, and she was wrong as well.', 'She has started again from one. She does not mind.', '4,011 so far. Your chimney was in the way of 6.', ['Isbel’s Notebook', 'keep/counter', { 'star.find': 2 }]),
  v('ghost', 'Somebody Late', 'Cannot remember who', 8, ['Oh! You can see me. That is nice. You would not happen to know my name?', 'It began with a letter. I am nearly sure of that.', 'I have been knocking on this door since before it was a door.'],
    'That is me! That was me all along! Oh, it is good to be introduced.', 'No. It is a lovely name, though. I hope that whoever has it is well.', 'They fade, very politely, starting with the hat.', '            (there is nothing here, but the page is cold)', ['A Cold Spot', 'keep/ghost', { 'prayer.cost': -1 }]),
  v('collector', 'Sir Percival Oddments', 'Collects things', 9, ['I hear that you have rather a lot of something. I should like rather a lot of it.', 'I have an entire wing with nothing in it. My wife says that is the good wing.', 'Money is no object. Objects are the object.'],
    'Marvellous. I shall put them next to the other ones.', 'A pity. I shall have to go home and look at the spoons.', 'He takes a small stone from your path. He asks first.', 'Bought well. Admired the doorstep. Was refused the doorstep.', ['A Very Good Spoon', 'keep/collector', { 'bank.slots': 4 }]),
  v('stranger', 'The Night Caller', 'Nobody saw them come', 3, ['There is nobody at the door. Then there is.'],
    'You do not hear the gate. When you look, there is something on the step.', 'The step is empty. It feels as if it was not, a moment ago.', 'There is nobody there. You are almost sure there was nobody there.', '(a small drawing of your house, with a light in every window)', ['A Light in the Window', 'keep/stranger', { 'xp.all': 0.5, rare: 0.5 }]),
]
export const VISITOR = Object.fromEntries(VISITORS.map((x) => [x.id, x])) as Record<VisitorId, Visitor>

/** good visits before the keepsake is given, and after that what the friendship is called */
export const GIFT_AT = 3
export const FRIEND: [number, string][] = [[0, 'Never met'], [1, 'Has called'], [3, 'Knows the way'], [10, 'Does not knock'], [25, 'Has a favourite chair'], [60, 'Part of the family']]
/** the cat who has been letting them all in: after this many good visits she stops pretending that she does not live here */
export const CAT_AT = 40

/** where Posy lives: three things she remembers, the vaguest first */
export const HOMES: Record<string, [string, string, string]> = {
  hearthmere: ['It smells of bread there, and nobody is ever in a hurry.', 'There is barley right up to the back door.', 'An old lady with bad knees tells everybody what to do.'],
  whisperwood: ['It is never quiet there, even when nobody is talking.', 'You have to duck under things to get to our house.', 'The trees say your name, but they get it a bit wrong.'],
  copperfang: ['It is up a hill, and then up another one.', 'Dad says to keep your hat on, because the neighbours steal hats.', 'The neighbours are green.'],
  coast: ['There are birds that shout at you.', 'Everything in the house is a bit salty, even the cat.', 'My uncle has a boat, and says that it is a different boat every time.'],
  barrows: ['You must be very polite there, because of who is listening.', 'Our garden is under water on Tuesdays.', 'There is a king at the bottom of the lane. He does not get up.'],
  gallowmoor: ['It is foggy, and then it is foggier.', 'There is a man on the road who has not got a head. He waves.', 'You are not allowed out after the bell, and nobody will say why.'],
  highlands: ['You can see all the way to the edge from my window.', 'The goats go up the walls.', 'Gran says that our hill used to walk about.'],
  brasswork: ['It hums. All the time. You stop noticing.', 'Everybody has a whistle, and nobody stops for lunch.', 'The man who makes our toast is made of tin.'],
  sunscar: ['Nobody has a coat.', 'You can dig anywhere, and there is always a pot.', 'They say the sun fell in there once, and I believe it.'],
  frostveil: ['Everybody has three coats, and you wear all of them.', 'We have a long, long house with a fire down the middle.', 'It is winter. It is always winter. I had a birthday in the winter and it is still winter.'],
  verdant: ['Everything has flowers on, even the gate, even the dog.', 'If you put your shoes down, they grow.', 'You must not sit still for too long.'],
  gloomdeep: ['We have lamps on in the daytime.', 'I have never seen the sky from home. I thought this was the ceiling.', 'You go down the steps, and down the steps, and down the steps.'],
  cinderforge: ['Our floor is always warm.', 'The washing dries in one minute, but then it is grey.', 'The mountain gets cross, and all the plates rattle.'],
  skyreach: ['You must never, ever run there.', 'We drop things and they do not come back.', 'The clouds are underneath.'],
}

export interface Riddle { ask: string; right: string; wrong: [string, string, string] }
const r = (ask: string, right: string, ...wrong: [string, string, string]): Riddle => ({ ask, right, wrong })
export const RIDDLES: Riddle[] = [
  r('I am always at your feet by noon, and three times your height by supper. I have never once worn your shoes.', 'Your shadow', 'Your cat', 'The barley', 'A tall friend'),
  r('The more of me you take, the more of me you leave behind you.', 'Footsteps', 'Biscuits', 'Time', 'Bad advice'),
  r('I have a neck and no head, and I am happiest when I am full.', 'A bottle', 'A shirt', 'A goose', 'A bell'),
  r('I was cut down, and beaten flat, and written on, and now everybody asks what I think.', 'A book', 'A bridge', 'A gravestone', 'A map-maker'),
  r('I eat everything you give me, and I die if you give me a drink.', 'A fire', 'A goat', 'The sea', 'A clay oven'),
  r('I go all round the field and never move a step.', 'A hedge', 'A scarecrow', 'The wind', 'The farmer'),
  r('I have teeth and never bite. I only ever go through one thing, and it hurts when it is tangled.', 'A comb', 'A saw', 'A rake', 'A key'),
  r('Two brothers live either side of a hill. They hear everything about each other, and have never met.', 'Your ears', 'Your eyes', 'Two bells', 'Two wells'),
  r('I am lighter than a feather, and the strongest smith alive cannot hold me for ten minutes.', 'Your breath', 'A soap bubble', 'A promise', 'Smoke'),
  r('I come in through the keyhole, and I fill the room, and I leave no mark on the floor.', 'Light', 'A mouse', 'Water', 'The neighbours'),
  r('You throw away my outside, cook my inside, eat my outside, and throw away my inside.', 'A corn cob', 'An egg', 'A pumpkin', 'A crab'),
  r('Whoever makes me sells me. Whoever buys me never uses me. Whoever uses me never sees me.', 'A coffin', 'A crown', 'A secret', 'A lock'),
  r('I am full of holes, and I hold more water than you would like.', 'A sponge', 'A bucket', 'A net', 'A roof'),
  r('I have a bed and I never sleep. I have a mouth and I never eat.', 'A river', 'A baby', 'A volcano', 'An innkeeper'),
  r('Say my name and I am gone.', 'Silence', 'Sleep', 'The cat', 'Yesterday'),
  r('I get wetter the more I dry.', 'A towel', 'The tide', 'A fish', 'Rain'),
  r('I climb the hill and I go down the hill, and I have not moved since your grandfather was born.', 'The road', 'The sun', 'The sheep', 'The mist'),
  r('I have one eye and I cannot see, and I leave my tail behind me a bit at a time.', 'A needle', 'A pirate', 'A comet', 'A potato'),
  r('The poor have me. The rich want for me. If you eat me, you will not last the week.', 'Nothing', 'Gold', 'Bread', 'Poison'),
  r('I am made of nothing but water, and I will be your death on the stairs.', 'Ice', 'Tears', 'Fog', 'Soup'),
  r('I grow downwards, I am older than the village, and I have never seen the sun.', 'A cave’s stone teeth', 'A turnip', 'An old well', 'The oldest root'),
  r('I travel the whole world and never leave my corner.', 'A stamp on a letter', 'A spider', 'The wind', 'The moon'),
  r('What a thief cannot take from you, and you can still lose.', 'Your temper', 'Your boots', 'Your purse', 'Your house'),
  r('Every night I am told what to do, and every morning I do it, and nobody says thank you.', 'The cockerel', 'The bed', 'The baker', 'The moon'),
]

/** what gives Nettie away. She is always where the clue says, for anybody who reads it. */
export const LANES = [['The left gate', 'left'], ['Straight on', 'middle'], ['The right gate', 'right']] as const
export const CLUES: Record<'left' | 'middle' | 'right', string[]> = {
  left: ['The hens by the left gate are all looking very surprised.', 'There is a wet footprint, and it points left.', 'Somebody in the left-hand garden shouts “Mind my beans!”', 'The left gate is still swinging.', 'The right gate is bolted, and a dog is asleep across the middle path.'],
  middle: ['Both of the gates are bolted.', 'The dust is up on the path straight ahead.', 'The washing on the middle line has one sheet fewer than it did.', 'There are bramble hooks on both gates, and no torn cloth on either.', 'The old man at the end of the lane points at his own feet: she went right by him.'],
  right: ['A cat shoots out of the right-hand garden with its tail like a brush.', 'You hear the right gate click.', 'There is a coin on the ground, just inside the right gate.', 'The left gate has a spider’s web across it, and the middle path is a pond.', 'Somebody has just jumped the wall on the right, and not well.'],
}

/** what Wren will sing: a bonus for a while, counted only while something is going on */
export const SONGS: { id: string; name: string; text: string; icon: string; mods: Mods }[] = [
  { id: 'working', name: 'The Working Song', text: 'Gathering and making teach 12% more', icon: 'items/steel_pickaxe', mods: { 'xp.gathering': 12, 'xp.artisan': 12 } },
  { id: 'marching', name: 'The Marching Song', text: 'Fighting teaches 12% more', icon: 'items/steel_sword', mods: { 'xp.combat': 12 } },
  { id: 'lucky', name: 'Lucky Mrs Malone', text: 'Rare finds come 8% more often', icon: 'collars/luck', mods: { rare: 8 } },
]
export const SONG = Object.fromEntries(SONGS.map((x) => [x.id, x]))
export const SONG_MS = 45 * 60_000

/** names that somebody late might have had: every letter is used once each time it appears */
export const LATE = ['ALBERT', 'AGATHA', 'BERTRAM', 'CLEMENT', 'CORDELIA', 'EDMUND', 'ELSPETH', 'FLORENCE', 'GERTRUDE', 'HARRIET', 'HUBERT', 'IGNATIUS', 'JOSEPHINE', 'LEOPOLD', 'MATILDA', 'MILDRED', 'NATHANIEL', 'OTTILIE', 'PERSIS', 'PRUDENCE', 'REGINALD', 'ROSALIND', 'THEODORE', 'URSULA', 'WILFRED', 'WINIFRED']

/** the Night Caller's story, a part each time they come, and then it goes round again */
export const TALE: string[] = [
  '“There was a lamplighter,” says the Night Caller, “who had one street. It had nine lamps. Every evening there were nine, and the lamplighter was content.”',
  '“One evening there were ten. It was a small lamp, at the far end, where there had been a wall. The lamplighter lit it. You would have, too.”',
  '“There were eleven the next night. By midsummer the street went out of the town, and over the hill, and the lamplighter did not get home until breakfast.”',
  '“You will ask why nobody stopped. It is hard to stop, when the next one is dark and you are holding a light.”',
  '“The street went into the sea, and the lamps went with it, and the lamplighter took off both boots. The water was not cold. It was full of windows.”',
  '“On the far side there was a house by each lamp. In each house somebody was awake, and pretending not to wait. The lamplighter did not knock. The light was the knock.”',
  '“The last lamp was at the top of the sky. It had been out for four hundred years. The lamplighter had walked so far by then that it did not look high.”',
  '“That is all of it,” says the Night Caller. “Except that nobody ever saw a tenth lamp being built. So I go round, and I look, and I ask at the doors. Yours was lit. I thought that you would like to know.”',
]
