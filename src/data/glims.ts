/** Glims: small lights that have decided to stay. They are set into what you wear, where each does one thing in a weapon and another in anything else. */
import type { Drop, ItemDef, Monster, Mods, Rarity, Slot } from '../engine/types'

export interface GlimKind { id: string; name: string; colour: string; desc: string; /** one unit of it in a weapon, and in anything else you wear */ blade: Mods; ward: Mods }
const k = (id: string, name: string, colour: string, blade: Mods, ward: Mods, desc: string): GlimKind => ({ id, name, colour, blade, ward, desc })
export const GLIMS: GlimKind[] = [
  k('candle', 'Candle', '#ffd66b', { 'acc.all': 0.8 }, { 'def.all': 0.6 }, 'Somebody left it in a window, and then came home.'),
  k('hearth', 'Hearth', '#ff7a3c', { 'dmg.all': 0.6 }, { 'hp.pct': 0.35 }, 'The last of a fire that nobody wanted to be the one to put out.'),
  k('glowworm', 'Glow-worm', '#8cff6a', { lifesteal: 0.2 }, { regen: 2 }, 'She is not in there. It is only what she was thinking.'),
  k('firefly', 'Firefly', '#dfff5a', { atkspeed: 0.3 }, { evade: 0.12 }, 'It will not keep still. Hold it any way you like.'),
  k('moon', 'Moonlight', '#cfe2ff', { crit: 0.35 }, { 'faith.max': 1 }, 'Spilled on a doorstep, and picked up before it dried.'),
  k('beacon', 'Lighthouse', '#fff4d0', { 'dmg.boss': 0.8 }, { dr: 0.12 }, 'It goes round. If you wait, it will come back to you.'),
  k('foxfire', 'Foxfire', '#3cf0c0', { 'dmg.slayer': 0.8 }, { 'gold.monster': 1 }, 'It grows on old wood, and does not care to be asked about the fox.'),
  k('catseye', 'Cat’s Eye', '#ffb52e', { 'ammo.save': 1, 'rune.save': 1 }, { rare: 0.3 }, 'There were two. The cat is keeping the other one.'),
  k('forge', 'Forge', '#ff4a2f', { 'speed.artisan': 0.4 }, { 'xp.combat': 0.25 }, 'The first spark off a new anvil. Every smith keeps one, and says they don’t.'),
  k('deep', 'Deep Water', '#39a8ff', { 'speed.gathering': 0.4 }, { 'star.find': 1.5 }, 'Something was using this to fish with.'),
  k('storm', 'Lightning', '#b08cff', { 'dmg.all': 0.35, crit: 0.2 }, { thorns: 0.3 }, 'It struck twice. It was told that it couldn’t.'),
  k('dawn', 'First Light', '#ff9ad8', { 'double.all': 0.25 }, { 'xp.all': 0.15 }, 'The very front edge of a morning.'),
]
export const GLIM = Object.fromEntries(GLIMS.map((x) => [x.id, x])) as Record<string, GlimKind>

/** how bright each one is, and how many units that is worth */
export const RANKS = ['Faint', 'Small', 'Steady', 'Bright', 'Undying']
export const WORTH = [1, 2, 3, 4.5, 6]
/** it takes three of a kind to make one that is brighter, and this much gold */
export const MELD = 3, MELD_GOLD = [300, 2500, 15_000, 90_000]
const RARE: Rarity[] = ['uncommon', 'rare', 'epic', 'legendary', 'mythic'], VALUE = [40, 160, 600, 2400, 9000]
export const glimId = (kind: string, rank: number) => `glim_${kind}_${rank}`
export const GLIM_ITEMS = GLIMS.flatMap((g) => RANKS.map((r, i) => [glimId(g.id, i + 1), `${r} ${g.name} Glim`, 'glim', RARE[i], VALUE[i], g.desc, { icon: `glims/${g.id}_${i + 1}`, untradeable: true, glim: { kind: g.id, rank: i + 1 } }] as [string, string, ItemDef['type'], Rarity, number, string, Partial<ItemDef>]))

/** how many a piece can hold: one for anything plain, up to three for the best of them, and one more in anything that takes both hands */
const ROOM: Record<Rarity, number> = { common: 1, uncommon: 1, rare: 2, epic: 2, legendary: 3, mythic: 3, divine: 3 }
const MOST: Partial<Record<Slot, number>> = { gloves: 2, boots: 2, cape: 1, amulet: 1, ring: 1, ammo: 0 }
export function holesOf(d: ItemDef | undefined): number {
  const e = d?.equip
  return !e || !d ? 0 : Math.min(MOST[e.slot] ?? 3, ROOM[d.rarity]) + (e.twoHand ? 1 : 0)
}
export const inWeapon = (d: ItemDef) => d.equip?.slot === 'weapon'

/** Three particular glims in one piece do something more. Nobody is told which: there is only what somebody once wrote on the back of a receipt. */
export interface Pattern { id: string; name: string; of: [string, string, string]; riddle: string; mods: Mods; text: string }
const p = (id: string, name: string, of: [string, string, string], riddle: string, mods: Mods, text: string): Pattern => ({ id, name, of, riddle, mods, text })
export const PATTERNS: Pattern[] = [
  p('home', 'Home by Dark', ['candle', 'hearth', 'beacon'], 'One for the window, one for the grate, and one for the rocks.', { 'hp.pct': 3, 'food.heal': 6 }, '+3% health, and food heals 6% more'),
  p('small_hours', 'The Small Hours', ['moon', 'firefly', 'catseye'], 'Who is up at three in the morning? That is, and so is that, and so is whatever is looking at you.', { evade: 2, crit: 2 }, '+2% dodge and +2% critical chance'),
  p('kitchen', 'Grandmother’s Kitchen', ['hearth', 'catseye', 'candle'], 'The one that is lit, the one asleep in front of it, and the one on the cake.', { 'food.heal': 10, regen: 20 }, 'Food heals 10% more, and +20% regeneration'),
  p('poacher', 'The Poacher', ['moon', 'foxfire', 'glowworm'], 'Nobody brought a lamp. There was one up there, and two in the hedge.', { rare: 5 }, '+5% rare find'),
  p('hat', 'Not With a Hat', ['firefly', 'storm', 'foxfire'], 'Three things that somebody’s uncle has tried to catch in a hat. He has lost the hat, the eyebrows, and the argument with the log.', { atkspeed: 3 }, '+3% attack speed'),
  p('rocks', 'Keep Off the Rocks', ['deep', 'moon', 'beacon'], 'One pulls the water, one lives at the bottom of it, and one would like a word with the captain.', { dr: 2, 'def.all': 3 }, '2% less damage taken, and +3% defence'),
  p('warning', 'Weather Warning', ['storm', 'beacon', 'deep'], 'One above, one below, and one in between them, shouting.', { 'dmg.boss': 6 }, '+6% damage to bosses'),
  p('shift', 'The Long Shift', ['forge', 'candle', 'dawn'], 'Start by the one, work by the other, and go home by the third.', { 'speed.artisan': 3, 'xp.artisan': 4 }, 'Making things is 3% faster, and gives 4% more experience'),
  p('together', 'Not to Be Put Together', ['hearth', 'forge', 'storm'], 'NOBODY IS TO PUT THESE THREE TOGETHER. You will know which three. They will be the three that you want to.', { 'dmg.all': 4 }, '+4% damage'),
  p('grew', 'It Grew Its Own', ['glowworm', 'firefly', 'deep'], 'One in the grass, one in the air, and one in the sea. None of them has ever bought a candle.', { lifesteal: 1.5, regen: 15 }, 'Heals you for 1.5% of what you do, and +15% regeneration'),
  p('watch', 'The Last Watch', ['moon', 'candle', 'dawn'], 'The one that is going off duty, the one that is nearly finished, and the one they have both been waiting for.', { 'xp.combat': 5 }, '+5% experience from fighting'),
  p('round', 'The Paper Round', ['dawn', 'foxfire', 'forge'], 'Up before the first one. Past the second one, in the lane. Warm your hands at the third, and the smith will pretend that he hasn’t seen you.', { 'speed.gathering': 3, 'xp.gathering': 4 }, 'Gathering is 3% faster, and gives 4% more experience'),
]
/** a pattern is as strong as the faintest light in it */
export const PATTERN_POWER = [0.4, 0.55, 0.7, 0.85, 1]

// ---------------------------------------------------------------- where they are found
const IN: Record<string, string> = {
  hearthmere: 'candle', whisperwood: 'glowworm', copperfang: 'foxfire', coast: 'beacon', barrows: 'moon', gallowmoor: 'catseye', pennyfall: 'candle', highlands: 'firefly', brasswork: 'forge', sunscar: 'hearth',
  frostveil: 'moon', verdant: 'glowworm', sunkenreach: 'deep', gloomdeep: 'foxfire', cinderforge: 'hearth', shattered: 'catseye', skyreach: 'beacon', rift: 'firefly', lowdark: 'deep', farfall: 'forge',
}
const drop = (kind: string, rank: number, odds: number): Drop => ({ item: glimId(kind, rank), min: 1, max: 1, odds, rare: rank >= 3 })
/** the glims a creature may have about it. Ordinary ones have the sort that belongs to where they live; the two rarest are only ever on bosses and in chests */
export function glimDrops(m: Monster): Drop[] {
  const a = IN[m.region] ?? 'candle', l = m.level
  if (!m.boss) return [drop(a, 1, Math.round(400 - Math.min(100, l) * 2.6)), ...(l >= 65 ? [drop(a, 2, 900)] : [])]
  if (l < 45) return [drop(a, 1, 5), drop('storm', 1, 14)]
  if (l < 75) return [drop(a, 1, 4), drop('storm', 1, 9), drop(a, 2, 22)]
  if (l < 95) return [drop(a, 2, 9), drop('storm', 2, 18), drop(a, 3, 90)]
  return [drop(a, 2, 7), drop('dawn', 2, 16), drop('storm', 2, 14), drop(a, 3, 60)]
}
/** and what is in the chest at the bottom of a dungeon */
export function glimChest(d: { region: string; level: number }): Drop[] {
  const a = IN[d.region] ?? 'candle', l = d.level
  return l < 45 ? [drop(a, 1, 2), drop('dawn', 1, 10)] : l < 75 ? [drop(a, 2, 4), drop('dawn', 1, 5)] : [drop(a, 2, 2), drop('dawn', 2, 7), drop(a, 3, 25)]
}
