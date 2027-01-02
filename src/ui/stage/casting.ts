/** Who fights how: the size of everybody, what their blows look like, and the weather where they live. */
import { MONSTER } from '../../data/monsters'
import { SPELL } from '../../data/magic'
import type { Ability, Equip, Monster } from '../../engine/types'
import type { Air, LookId } from './fx'

/** how a weapon is held: how long it is beside the hero, where along itself it is gripped, and the way it is used */
export interface Hold { way: 'swing' | 'stab' | 'shoot' | 'aim' | 'throw' | 'cast' | 'point'; len: number; grip: number; rest: number }
export const HOLDS: Record<string, Hold> = {
  dagger: { way: 'stab', len: 0.46, grip: 0.2, rest: 112 }, sword: { way: 'swing', len: 0.72, grip: 0.16, rest: 74 }, scimitar: { way: 'swing', len: 0.68, grip: 0.16, rest: 74 }, battleaxe: { way: 'swing', len: 0.8, grip: 0.24, rest: 70 }, warhammer: { way: 'swing', len: 0.78, grip: 0.24, rest: 70 },
  greatsword: { way: 'swing', len: 1, grip: 0.16, rest: 64 }, spear: { way: 'stab', len: 1.16, grip: 0.42, rest: 112 }, mace: { way: 'swing', len: 0.68, grip: 0.2, rest: 74 }, claws: { way: 'swing', len: 0.42, grip: 0.3, rest: 100 }, halberd: { way: 'swing', len: 1.16, grip: 0.36, rest: 76 },
  bow: { way: 'shoot', len: 0.72, grip: 0.68, rest: 196 }, longbow: { way: 'shoot', len: 0.94, grip: 0.68, rest: 196 }, crossbow: { way: 'aim', len: 0.6, grip: 0.34, rest: 160 }, chakram: { way: 'throw', len: 0.5, grip: 0.2, rest: 60 }, staff: { way: 'cast', len: 1.1, grip: 0.42, rest: 72 }, wand: { way: 'point', len: 0.48, grip: 0.2, rest: 76 },
  none: { way: 'swing', len: 0, grip: 0, rest: 90 },
}
const PASSIVE: Record<string, LookId> = { bleed: 'blood', poison: 'venom', burn: 'ember', chill: 'frost', stun: 'storm', leech: 'blood', starfall: 'star', rupture: 'void', wave: 'tide', spark: 'storm', execute: 'dark' }
const METAL: [RegExp, LookId][] = [[/dragon|ember|cinder|ash|last_match|sun|foreman|thornlash/, 'ember'], [/celestial|star|comet|dawn|magic_|long_view|moon|wick/, 'star'], [/abyssal|void|corrupt|nought|echo|eclipse|unmak|worldender/, 'void'], [/frost|winter|ice/, 'frost'], [/tide|coral|pearl|fathom/, 'tide'], [/storm|bottled|runic|runeweave/, 'storm'], [/ancient/, 'honey'], [/rotbloom|mycel|brood|ratcatch/, 'venom']]
const OWN: Record<string, LookId> = { grudge: 'ember', vendetta: 'ember', last_straw: 'ember', dark_secret: 'void', scandal: 'blood', foregone_conclusion: 'star' }
/** a weapon with a glim in it swings in that glim's own light */
export const GLIM_LOOK: Record<string, LookId> = { candle: 'honey', hearth: 'ember', glowworm: 'slime', firefly: 'leaf', moon: 'frost', beacon: 'star', foxfire: 'gale', catseye: 'brass', forge: 'ember', deep: 'tide', storm: 'storm', dawn: 'life' }
/** the colour a weapon leaves in the air */
export function edge(w: Equip | undefined, id: string): LookId { return OWN[id] ?? PASSIVE[w?.passive?.[0] ?? ''] ?? METAL.find(([r]) => r.test(id))?.[1] ?? 'steel' }
export const magicLook = (id: string | undefined): LookId => { const s = id ? SPELL[id] : undefined; return s?.element ? (s.element as LookId) : id === 'blood_pact' ? 'blood' : id === 'soulfire' ? 'void' : id === 'frozen_hour' ? 'frost' : id === 'black_sun' ? 'dark' : id === 'devouring_dark' ? 'dark' : 'void' }
/** how grand a spell is, from a dart to the sky falling in */
export const magicSize = (id: string | undefined) => { const s = id ? SPELL[id] : undefined; if (!s) return 1; const n = /_(\d)$/.exec(s.icon)?.[1]; return n ? Number(n) : 5 }

export type Blow = 'bite' | 'claw' | 'blade' | 'slam' | 'burst' | 'shoot' | 'magic' | 'peck'
export interface Cast { size: number; hover: number; blow: Blow; look: LookId; bits: LookId }
type Kin = [size: number, blow: Blow, bits: LookId, hover?: number]
const KIN: Record<string, Kin> = {
  vermin: [0.66, 'bite', 'dust'], plant: [1.1, 'slam', 'leaf'], goblin: [0.84, 'blade', 'dust'], beast: [0.95, 'bite', 'dust'], spider: [0.92, 'bite', 'venom'], troll: [1.24, 'slam', 'dust'], shell: [0.84, 'claw', 'stone'], corsair: [1.04, 'blade', 'dust'], undead: [1.04, 'claw', 'bone'], slime: [0.86, 'burst', 'slime'], bandit: [1.02, 'blade', 'dust'],
  mimic: [0.9, 'bite', 'dust'], serpent: [1.08, 'bite', 'venom'], elemental: [1.06, 'burst', 'star', 0.05], golem: [1.22, 'slam', 'stone'], orc: [1.16, 'blade', 'dust'], giant: [1.44, 'slam', 'dust'], cultist: [1.04, 'magic', 'dust'], dragon: [1.38, 'bite', 'ember'], lizardfolk: [1.06, 'claw', 'leaf'], fungal: [0.98, 'burst', 'leaf'], gazer: [1, 'magic', 'void', 0.14], demon: [1.12, 'claw', 'ember'],
  construct: [1.1, 'slam', 'brass'], celestial: [1.16, 'magic', 'star', 0.03], abyssal: [1.18, 'claw', 'void'], deepfolk: [1, 'claw', 'tide'],
}
const ALSO: Record<string, Partial<Cast>> = {
  cave_bat: { hover: 0.34, size: 0.8 }, lampeater: { hover: 0.2 }, mourning_wraith: { hover: 0.08, bits: 'dark' }, regal_shade: { bits: 'dark' }, lantern_ray: { hover: 0.2, bits: 'tide' }, void_gazer: { hover: 0.14, blow: 'magic' }, rift_crawler: { blow: 'bite' }, seraph_husk: { hover: 0.1 }, unlit: { blow: 'burst' }, goblin_hexer: { blow: 'magic', look: 'venom' }, skeleton_archer: { blow: 'shoot' }, goblin_slinger: { blow: 'shoot' }, bandit_marksman: { blow: 'shoot' },
  corsair: { blow: 'blade' }, tide_siren: { blow: 'magic', look: 'tide' }, choir_siren: { blow: 'magic', look: 'tide' }, barrow_skeleton: { blow: 'blade' }, drowned_sailor: { blow: 'blade' }, headless_rider: { blow: 'blade', size: 1.3 }, captain_morrow: { blow: 'blade' }, barrow_lich: { blow: 'magic', look: 'void' }, lamplighter: { blow: 'magic', look: 'ember' }, lost_clerk: { blow: 'burst', look: 'ink', bits: 'ink' }, lamp_thrall: { look: 'ember' }, imp: {}, cinder_imp: { size: 0.8 }, hellhound: { blow: 'bite' },
  tin_soldier: { blow: 'blade', size: 0.94 }, brass_knight: { blow: 'blade' }, hollow_guard: { blow: 'blade' }, clockwork_sentinel: { blow: 'blade' }, rust_hound: { blow: 'bite' }, cog_spider: { blow: 'bite' }, sphinx_guard: { blow: 'claw' }, snap_purse: { size: 0.7 }, grand_mimic: { size: 1.2 }, star_stag: { blow: 'bite' }, dusk_stag: { blow: 'bite' }, gander: { blow: 'peck', size: 0.8, bits: 'wool' }, starbound_sentinel: { blow: 'blade' }, lost_warden: { blow: 'blade' }, unwoven_knight: { blow: 'blade' }, canopy_stalker: { blow: 'blade' },
  storm_elemental: { look: 'storm' }, frost_elemental: { look: 'frost' }, frost_wolf: { look: 'frost' }, ice_troll: { look: 'frost', bits: 'frost' }, ice_drake: { look: 'frost', bits: 'frost' }, rime_revenant: { look: 'frost', bits: 'frost' }, hush_dragon: { bits: 'void' }, void_drake: { bits: 'void' }, emerald_drake: { bits: 'leaf' }, sky_wyvern: { bits: 'gale' }, ash_comet: { look: 'ember', hover: 0.16 },
  sekhara: { blow: 'magic', look: 'sand' }, ymirra: { look: 'frost', bits: 'frost' }, hollow_empress: { blow: 'magic', look: 'star' }, rotmother: { look: 'venom' }, scrap_king: { blow: 'blade' }, hangman: { blow: 'blade' }, foreman: { blow: 'slam' }, ringmaster: { blow: 'blade' }, old_fathom: { blow: 'bite' }, astraeon: { blow: 'shoot', look: 'star' }, small_print: { blow: 'burst', look: 'ink', bits: 'ink' },
  shush: { blow: 'burst', look: 'ink', bits: 'ink' }, lady_pane: { blow: 'magic', look: 'star', bits: 'frost' }, old_kettle: { blow: 'burst', look: 'ember', bits: 'brass' }, pop: { bits: 'wool' }, eyepiece: { blow: 'magic', look: 'star', bits: 'brass' }, latchkey: { blow: 'blade', bits: 'brass' }, last_waltz: { blow: 'blade' }, first_climber: { blow: 'blade', bits: 'dust' }, your_reflection: { blow: 'blade', bits: 'frost', size: 1 }, long_draught: { bits: 'wool' },
}
const of = new Map<string, Cast>()
export function casting(m: Monster): Cast {
  let c = of.get(m.id); if (c) return c
  const [size, blow, bits, hover = 0] = KIN[m.family] ?? [1.05, 'claw', 'dust']
  const look = (m.element ?? (m.style === 'magic' ? 'void' : m.style === 'ranged' ? 'steel' : 'steel')) as LookId
  c = { size: m.boss ? Math.max(1.42, size * 1.3) : size, hover, blow: m.style === 'magic' ? 'magic' : m.style === 'ranged' ? 'shoot' : blow, look, bits: bits === 'star' && m.element ? (m.element as LookId) : bits, ...ALSO[m.id] }
  if (m.boss && ALSO[m.id]?.size) c.size = ALSO[m.id].size!
  of.set(m.id, c)
  return c
}
/** words that settle how a trick is done, whatever else it does. Whole words, or a bat’s Drain would come down as rain */
const BREATH = /\b(breath|spit|flare|ray|cloud|vent|hellfire|wail|lullaby|dirge|hex|curse|descant|radiance|hush|whistle|pour|dust|peal|sunfire|fanfare|seventh wave|glare)\b/
const RAIN = /\b(starfall|starburst|meteor|volley|masonry|falls|dying star|eruption|lightning|broadside|hatchlings|fork)\b/
const SLAM = /\b(earth\w*|slam\w*|maul|toll|roots|cleave|meltdown|hour|zero|big press|refused|one foot|audit|lid|shut)\b/
const TOUCH = /\b(bite|\w*fangs?|\w*bite|venom|rend|tear|claws?|pounce|edge|gore|pinch|swallow|siphon|drain|mine|wing|goes right)\b/
const LOOSE = ['weaken', 'curse', 'blind', 'chill', 'stun', 'slow']
/** how one of its own tricks looks, from what it is called and what it does to you */
export function trick(m: Monster, id: string): { a: Ability; look: LookId; way: 'breath' | 'rush' | 'rain' | 'slam' | 'self' | 'wave' | 'many'; /** it does itself some good as well */ also: boolean } | null {
  const a = m.abilities?.find((x) => x.id === id); if (!a) return null
  const t = a.name.toLowerCase(), s = a.status?.[0], c = casting(m), plain = c.look !== 'steel' ? c.look : ['dust', 'wool', 'steel', 'bone'].includes(c.bits) ? 'honey' : c.bits
  const look: LookId = /roots|tangle|briar/.test(t) ? 'leaf' : /radiance|fanfare|first light/.test(t) ? 'star' : s === 'burn' ? 'ember' : s === 'chill' ? 'frost' : s === 'poison' ? 'venom' : s === 'bleed' ? 'blood' : s === 'curse' || s === 'weaken' ? 'void' : s === 'blind' ? 'dark' : /jolt|lightning|fork/.test(t) ? 'storm' : plain
  const also = !!(a.heal || a.shield || a.enrage || a.ward)
  if (also && a.hit === 0) return { a, look: a.heal ? 'life' : look, way: 'self', also }
  const way = BREATH.test(t) ? 'breath' : RAIN.test(t) ? 'rain' : (a.hits ?? 1) > 1 ? 'many' : SLAM.test(t) ? 'slam' : s && LOOSE.includes(s) && !a.windup && (a.hit ?? 1) <= 1.2 && !TOUCH.test(t) ? 'wave' : 'rush'
  return { a, look, way, also }
}

const AIR: Record<string, Air[]> = {
  hearthmere: ['motes', 'petals'], whisperwood: ['leaves', 'motes'], copperfang: ['sand', 'motes'], coast: ['mist', 'motes'], barrows: ['rain', 'mist'], gallowmoor: ['mist', 'ash'], pennyfall: ['paper', 'motes'], highlands: ['snow', 'mist'], brasswork: ['embers', 'mist'], sunscar: ['sand'], frostveil: ['snow'], verdant: ['leaves', 'spores'], sunkenreach: ['bubbles'], gloomdeep: ['spores'], cinderforge: ['embers', 'ash'], shattered: ['ash', 'motes'], skyreach: ['stars', 'mist'], rift: ['void', 'stars'], lowdark: ['void', 'motes'], farfall: ['stars', 'petals'],
  warrens: ['mist', 'motes'], spiderhollow: ['spores', 'mist'], crypt: ['bubbles', 'mist'], keep: ['ash', 'motes'], nightshift: ['embers', 'mist'], drawer: ['paper'], sunkings: ['sand', 'motes'], frozenvault: ['snow'], belltower: ['bubbles', 'motes'], forgeheart: ['embers'], palace: ['stars', 'motes'], lastdark: ['void'], laststep: ['stars', 'void'], endless: ['motes', 'void'],
  cloakroom: ['motes'], glasshouse: ['petals', 'motes'], mirrors: ['stars'], library: ['paper', 'motes'], boiler: ['embers', 'mist'], ballroom: ['petals', 'stars'], nursery: ['motes', 'paper'], observatory: ['stars'], roof: ['mist', 'stars'], stairs: ['motes'],
}
export const airOf = (bg: string): Air[] => AIR[bg.split('/')[1]] ?? ['motes']
/** the colour of the floor, for the dust that is kicked up from it */
export const floorOf = (bg: string): [number, number, number] => (/frost|highlands|frozen|roof/.test(bg) ? [0.86, 0.92, 1] : /sunscar|sunkings|copperfang/.test(bg) ? [0.94, 0.78, 0.52] : /rift|lastdark|lowdark|gloom/.test(bg) ? [0.5, 0.42, 0.66] : /cinder|forge|boiler|brass/.test(bg) ? [0.5, 0.42, 0.4] : [0.74, 0.68, 0.6])
void MONSTER
