/** Callings: twelve big choices on the skill tree. You can follow up to three at once, so no two heroes need be the same. */
import type { Mods, Talent } from '../engine/types'

/** a rule that numbers alone cannot say; see engine/build */
export type Quirk = 'cuts' | 'warming' | 'feast' | 'groove' | 'jack' | 'pack' | 'sleeper'
export interface Calling { id: string; name: string; path: Talent['path']; line: string; text: string; mods: Mods; quirk?: Quirk; icon: string }
const c = (id: string, path: Talent['path'], name: string, line: string, text: string, mods: Mods, quirk?: Quirk): Calling => ({ id, path, name, line, text, mods, icon: `talents/call_${id}`, ...(quirk && { quirk }) })
export const CALLINGS: Calling[] = [
  c('allin', 'warlord', 'All In', 'You left your shield at home. On purpose.', 'You hit much harder, and you have less to lose.', { 'dmg.all': 20, 'hp.pct': -18 }),
  c('anvil', 'warlord', 'Like an Anvil Falling', 'You swing once. It is usually enough.', 'Every hit is a great deal heavier and a good deal slower. Special attacks come round just as often, and are just as heavy.', { 'dmg.all': 50, atkspeed: -28 }),
  c('cuts', 'warlord', 'A Thousand Cuts', 'They hardly notice the first four hundred.', 'One hit in three leaves a wound that goes on hurting for 6 seconds.', { crit: 3 }, 'cuts'),
  c('brambles', 'warden', 'Coat of Brambles', 'It was a gift. Nobody has hugged you since.', 'Whoever hits you gets a share of it back. You hit a little less hard yourself.', { thorns: 16, dr: 4, 'dmg.all': -6 }),
  c('warming', 'warden', 'Only Getting Started', 'You stretch first. It annoys everybody.', 'For every 5 seconds against the same enemy you hit 2% harder, up to 30%. Made for bosses.', { 'hp.pct': 4 }, 'warming'),
  c('feast', 'warden', 'Second Helpings', 'You can hold a sword and a sandwich.', 'After every bite you hit 18% harder for 10 seconds.', { 'food.heal': 10 }, 'feast'),
  c('groove', 'artisan', 'In the Groove', 'Do not ask what you were thinking about. You were not.', 'The longer you stick at one thing, the faster you get: 1% for every 20 in a row, up to 15%.', {}, 'groove'),
  c('jack', 'artisan', 'Jack of All Trades', 'You are not the best at anything. You are the second best at all of it.', 'Your ten lowest skills learn 25% faster.', {}, 'jack'),
  c('fussy', 'artisan', 'Fussy', 'It is nearly right. Nearly.', 'You make and find more with less. You also take longer about it.', { 'double.all': 14, 'save.all': 8, 'speed.all': -10 }),
  c('pack', 'wanderer', 'One of the Pack', 'You have started turning round three times before you sit down.', 'Everything that your pets do for you, they do half as much again.', { 'pet.xp': 20 }, 'pack'),
  c('magpie', 'wanderer', 'Magpie', 'You did not see the gold. You were looking at the shiny thing next to it.', 'Rare things turn up far more often. Gold does not.', { rare: 22, gems: 20, 'gold.all': -15 }),
  c('sleeper', 'wanderer', 'Sleeps Like a Log', 'People have built things on you.', 'You carry on for longer while the game is closed, and you learn 8% faster while you do.', { 'offline.hours': 6 }, 'sleeper'),
]
export const CALLING = Object.fromEntries(CALLINGS.map((x) => [x.id, x])) as Record<string, Calling>
/** how many points have to be on the tree before you can follow one, two and three */
export const CALL_AT = [12, 45, 90] as const

export const TREES: Record<Talent['path'], { name: string; of: string; colour: string }> = {
  warlord: { name: 'The Warlord', of: 'For those who fight', colour: '#ff7a55' }, warden: { name: 'The Warden', of: 'For those who endure', colour: '#6fb6ff' },
  artisan: { name: 'The Artisan', of: 'For those who make and gather', colour: '#8ee05a' }, wanderer: { name: 'The Wanderer', of: 'For those who go and see', colour: '#d79bff' },
}
/** ready-made builds, for anybody who would rather be told. Points go down the branches in this order. */
export interface Ready { id: string; name: string; text: string; paths: Talent['path'][]; calls: string[] }
export const READY: Ready[] = [
  { id: 'giantkiller', name: 'The Giant-Killer', text: 'For bosses, Keepers and anything else with a name. Slow to start and very hard to stop.', paths: ['warlord', 'warden', 'wanderer', 'artisan'], calls: ['warming', 'anvil', 'feast'] },
  { id: 'whirlwind', name: 'The Whirlwind', text: 'For getting through a great many small monsters before tea.', paths: ['warlord', 'artisan', 'wanderer', 'warden'], calls: ['allin', 'cuts', 'magpie'] },
  { id: 'hedge', name: 'The Hedge', text: 'You stand there. They hurt themselves. Good for being left alone with.', paths: ['warden', 'warlord', 'wanderer', 'artisan'], calls: ['brambles', 'warming', 'feast'] },
  { id: 'maker', name: 'The Workshop', text: 'For long evenings of making things, and hardly ever running out of anything.', paths: ['artisan', 'wanderer', 'warden', 'warlord'], calls: ['groove', 'fussy', 'sleeper'] },
  { id: 'scholar', name: 'The Late Starter', text: 'For catching up. Everything you are worst at comes on fastest.', paths: ['artisan', 'wanderer', 'warlord', 'warden'], calls: ['jack', 'sleeper', 'groove'] },
  { id: 'collector', name: 'The Collector', text: 'For pets, rare things and a full log. You may never be rich.', paths: ['wanderer', 'artisan', 'warden', 'warlord'], calls: ['pack', 'magpie', 'sleeper'] },
]
export const BUILDS_MAX = 5
