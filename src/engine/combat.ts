/** Battle. Every timer is a countdown, so the simulation can jump from one event straight to the next. */
import { ITEMS } from '../data/items'
import { MONSTER, BOSSES, mobHit, mobHp } from '../data/monsters'
import { OPPOSES, PRAYER, SPELL, SPELLS } from '../data/magic'
import { DUNGEON } from '../data/world'
import { PETS } from '../data/meta'
import { FIERCE } from '../data/rules'
import { lose } from './rules'
import { beastPct } from './places'
import type { Ability, Equip, Monster, SkillId, Spell, StatusId, Style, WeaponKind, WeaponSpecial } from './types'
import { OMENS } from '../data/road'
import { GIANTS } from '../data/clans'
import { huntFoe, huntTop, huntWon } from './road'
import { giantFoe } from './clan'
import { climbed, hushed, SHRUG, startAt, trialFoe, twistNow } from './trials'
import { follows, warmOf } from './build'
import type { Boost, Move } from '../data/paths'
import { artOf, RAGE, SHADE } from '../data/arts'
import { movePower, movesKnown, moveWait, pathXp } from './paths'
import type { Game, Ok } from './game'
import { SLOTS } from './game'
import type { Foe, Fight, Stance, StatusMap } from './state'

const GIANT_IDS = Object.fromEntries(GIANTS.map((m) => [m.id, 1]))
export const STANCES: Record<Style, { id: Stance; name: string; text: string }[]> = {
  melee: [{ id: 'accurate', name: 'Accurate', text: 'Trains Attack. More accurate' }, { id: 'aggressive', name: 'Aggressive', text: 'Trains Strength. Hits harder' }, { id: 'defensive', name: 'Defensive', text: 'Trains Defence. Harder to hit' }, { id: 'balanced', name: 'Balanced', text: 'Trains all three equally' }, { id: 'berserk', name: 'Berserk', text: 'Trains Berserking. Rage builds as you fight' }, { id: 'shadow', name: 'Shadow', text: 'Trains Assassination. The first blow is the worst' }],
  ranged: [{ id: 'accurate', name: 'Accurate', text: 'Trains Ranged. More accurate' }, { id: 'rapid', name: 'Rapid', text: 'Trains Ranged. 12% faster' }, { id: 'longrange', name: 'Longrange', text: 'Trains Ranged and Defence. Harder to hit' }, { id: 'shadow', name: 'Shadow', text: 'Trains Assassination. The first shot is the worst' }],
  magic: [{ id: 'standard', name: 'Focused', text: 'Trains Magic' }, { id: 'warding', name: 'Warding', text: 'Trains Magic and Defence. Harder to hit' }],
}
export const SPECIALS: Record<WeaponKind, WeaponSpecial> = {
  dagger: { name: 'Flurry', text: 'Four stabs at 65% damage', mult: 0.65, hits: 4 }, sword: { name: 'Riposte', text: '190% damage that cannot miss', mult: 1.9, sure: true }, scimitar: { name: 'Crescent', text: '160% damage and a deep bleed', mult: 1.6, status: ['bleed', 35, 6] }, battleaxe: { name: 'Hew', text: '230% damage', mult: 2.3 },
  warhammer: { name: 'Shatter', text: '180% damage; the foe takes 20% more for 8 seconds', mult: 1.8, status: ['curse', 20, 8] }, greatsword: { name: 'Sweep', text: '240% damage, heals 10% of it', mult: 2.4, heal: 10 }, bow: { name: 'Volley', text: 'Three arrows at 80% damage', mult: 0.8, hits: 3 }, longbow: { name: 'Heartseeker', text: '230% damage that cannot miss', mult: 2.3, sure: true },
  staff: { name: 'Overload', text: '210% spell damage', mult: 2.1 },
  spear: { name: 'Lunge', text: '220% damage that cannot miss', mult: 2.2, sure: true }, mace: { name: 'Concuss', text: '170% damage, and the foe deals 25% less for 8 seconds', mult: 1.7, status: ['weaken', 25, 8] }, claws: { name: 'Rake', text: 'Five cuts at 55% damage', mult: 0.55, hits: 5 },
  halberd: { name: 'Clear the Room', text: 'Two sweeps at 125% damage', mult: 1.25, hits: 2 }, crossbow: { name: 'Pinning Bolt', text: '230% damage, and the foe is 25% slower for 8 seconds', mult: 2.3, status: ['chill', 25, 8] }, chakram: { name: 'Round Again', text: 'Four passes at 70% damage', mult: 0.7, hits: 4 },
  wand: { name: 'Quickcast', text: 'Three sparks at 80% spell damage', mult: 0.8, hits: 3 }, unarmed: { name: 'Haymaker', text: '180% damage', mult: 1.8 },
}
export const specialOf = (w?: Equip) => w?.special ?? SPECIALS[w?.kind ?? 'unarmed']
export const STATUS: Record<StatusId, { name: string; text: (p: number) => string; colour: string }> = {
  poison: { name: 'Poison', text: (p) => `${p} damage each second`, colour: '#6fbf3f' }, bleed: { name: 'Bleeding', text: (p) => `${p} damage each second`, colour: '#c0392b' }, burn: { name: 'Burning', text: (p) => `${p} damage each second`, colour: '#f0802a' }, stun: { name: 'Stunned', text: () => 'Cannot act', colour: '#e8d060' },
  chill: { name: 'Chilled', text: (p) => `Attacks ${p}% slower`, colour: '#7fd0f0' }, weaken: { name: 'Weakened', text: (p) => `Deals ${p}% less damage`, colour: '#a08060' }, curse: { name: 'Cursed', text: (p) => `Takes ${p}% more damage`, colour: '#a050d0' }, blind: { name: 'Blinded', text: (p) => `${p}% less accurate`, colour: '#9098a0' },
}

const isContract = (g: Game, id: string) => g.s.contract?.monster === id && g.s.contract.left > 0

export function chance(a: number, d: number) { return a > d ? 1 - (d + 2) / (2 * (a + 1)) : a / (2 * (d + 1)) }

/** the spell that will really be cast: the chosen one, or the best that level and runes allow */
export function affordable(g: Game, sp: Spell) {
  const el = g.weapon()?.element
  return sp.runes.every(([r, n]) => (el && r === `${el}_rune`) || g.has(r, n))
}
export function castable(g: Game): Spell | undefined {
  const lv = g.level('magic')
  const want = SPELL[g.s.spell]
  if (want && want.level <= lv && g.meets(want.req) && affordable(g, want)) return want
  return SPELLS.filter((s) => s.hit && s.level <= lv && g.meets(s.req) && affordable(g, s)).sort((a, b) => b.hit! - a.hit!)[0]
}

// ---------------------------------------------------------------- berserk, and unseen
export const art = (g: Game) => artOf(g.stance())
/** you have lost your temper, and have not found it yet */
export const raging = (g: Game) => (g.s.fight?.fury ?? 0) > 0 && art(g) === 'berserking'
export const furyLasts = (g: Game) => RAGE.lasts(g.level('berserking')) * (1 + g.mod('fury.time') / 100)
/** what being berserk does for you: percent harder, percent faster */
export const furyGives = (g: Game) => ({ hit: RAGE.hit(g.level('berserking')) + g.mod('fury.dmg'), speed: RAGE.speed(g.level('berserking')) })
/** what the shadows do: percent harder for a first blow, percent more criticals, and the share of its health at which a foe is as good as finished */
export const shadeGives = (g: Game) => { const L = g.level('assassination'); return { first: SHADE.first(L) + g.mod('unseen'), crit: SHADE.crit(L), finish: (SHADE.finish(L) + g.mod('finish')) * (L >= 80 ? 4 / 3 : 1) } }
function anger(g: Game, n: number) {
  const f = g.s.fight!
  if (art(g) !== 'berserking' || raging(g) || !f.foe) return
  const cornered = g.level('berserking') >= 20 && g.s.hp < g.maxHp() / 2
  f.rage = (f.rage ?? 0) + n * (1 + g.mod('rage') / 100) * (cornered ? 1.5 : 1)
  if (f.rage < 100) return
  f.rage = 0
  f.fury = furyLasts(g)
  f.spared = false
  if (g.level('berserking') >= 60) { delete f.status.stun; delete f.status.chill }
  g.stat('rages')
  g.emit({ type: 'art', id: 'fury' })
}

/** your numbers against a foe, or in general */
export function mine(g: Game, foe?: Foe | null) {
  const s = g.s, m = g.mods(), w = g.weapon(), style: Style = w?.style ?? 'melee', stance = s.stance[style]
  let acc = 0, str = 0
  const def = [0, 0, 0]
  for (const slot of SLOTS) {
    const id = s.equip[slot]
    if (!id) continue
    const e = ITEMS[id].equip!
    if (e.def) for (let i = 0; i < 3; i++) def[i] += e.def[i]
    if (slot === 'ammo' ? style === 'ranged' && s.ammo > 0 && !w?.noAmmo : slot === 'weapon' || !e.for || e.for === style) { acc += e.acc ?? 0; str += e.str ?? 0 }
  }
  const k = (x: string) => m[x] ?? 0
  const mon = foe ? MONSTER[foe.id] : undefined
  const task = foe ? isContract(g, foe.id) : false
  const accPct = k('acc.all') + k(`acc.${style}`) + (task ? k('acc.slayer') : 0)
  const dmgPct = k('dmg.all') + k(`dmg.${style}`) + (task ? k('dmg.slayer') : 0) + (mon?.boss ? k('dmg.boss') : 0) + (mon ? beastPct(g, mon.id) : 0)
  const accLevel = g.level(style === 'melee' ? 'attack' : style === 'ranged' ? 'ranged' : 'magic') + (stance === 'accurate' ? 3 : stance === 'balanced' ? 1 : 0)
  const st = s.fight?.status ?? {}
  const roll = (accLevel + 9) * (acc + 64) * (1 + accPct / 100) * (1 - (st.blind?.power ?? 0) / 100)
  let max: number, spell: Spell | undefined, weak = false
  if (style === 'magic') {
    spell = castable(g)
    max = (spell ? spell.hit! : 3) * 2.75 * (1 + g.level('magic') * 0.0045) * (1 + str / 100)
    if (spell?.element && w?.element === spell.element) max *= 1.1
    weak = !spell
  } else {
    const L = g.level(style === 'melee' ? 'strength' : 'ranged') + (stance === 'aggressive' ? 3 : stance === 'balanced' ? 1 : 0)
    max = 12 * (1 + L * 0.105) * (1 + str / 70)
    if (style === 'ranged' && !w?.noAmmo && s.ammo <= 0) { max *= 0.4; weak = true }
  }
  max *= (1 + dmgPct / 100) * (1 - (st.weaken?.power ?? 0) / 100)
  const mad = raging(g) ? furyGives(g) : null, hid = artOf(stance) === 'assassination' ? shadeGives(g) : null
  if (mad) max *= 1 + mad.hit / 100
  if (hid) max *= 1 - SHADE.light / 100
  if (foe && foe === s.fight?.foe) max *= 1 + (warmOf(g) + (s.fight.boost?.full?.n ?? 0)) / 100
  const tw = twistNow(g)
  if (tw) { max *= tw.mine * (tw.wind.style === style ? 1 + tw.wind.dmg! / 100 : 1) * (tw.shrug === style ? SHRUG : 1) }
  const up = (b: Boost) => s.fight?.boost?.[b]?.n ?? 0
  const speed = ((w?.speed ?? 2400) / (1 + (k('atkspeed') + up('haste') + (stance === 'rapid' ? 12 : 0) + (mad?.speed ?? 0)) / 100)) * (1 + (st.chill?.power ?? 0) / 100)
  const defLevel = g.level('defence') + (stance === 'defensive' || stance === 'longrange' || stance === 'warding' ? 3 : stance === 'balanced' ? 1 : 0)
  const defRoll = def.map((d) => (defLevel + 9) * (d + 64) * (1 + k('def.all') / 100)) as [number, number, number]
  const crit = 4 + k('crit') + up('focus') + (w?.passive?.[0] === 'crit' ? w.passive[1] : 0) + (tw?.wind.crit ?? 0) + (hid?.crit ?? 0)
  return { style, stance, acc, str, def: def as [number, number, number], roll, max: Math.max(1, Math.round(max)), speed, defRoll, crit, dr: Math.min(60, k('dr')), guard: up('guard'), evade: Math.min(40, k('evade')) + up('nimble'), spell, weak, weapon: w, accPct, dmgPct }
}
const IDX: Record<Style, 0 | 1 | 2> = { melee: 0, ranged: 1, magic: 2 }

const OMEN = Object.fromEntries(OMENS.map((x) => [x.id, x]))
/** the foe's numbers with its enrages, statuses and your curse applied */
export function theirs(g: Game, foe: Foe) {
  const was = MONSTER[foe.id], tw = twistNow(g)
  // a reflection fights the way that you do
  const m = foe.id === 'your_reflection' ? { ...was, style: g.style() } : was
  let dmg = 0, acc = 0, def = 0, spd = 0
  const o = foe.omen ? OMEN[foe.omen] : undefined
  for (const id of foe.enrage) { const e = m.abilities?.find((a) => a.id === id)?.enrage; if (e) { dmg += e['dmg.all'] ?? 0; spd += e.atkspeed ?? 0 } }
  const c = g.s.curse && g.s.fight && g.s.fight.curse > 0 ? SPELL[g.s.curse]?.foe : undefined
  if (c) { dmg += c['dmg.all'] ?? 0; acc += c['acc.all'] ?? 0; def += c['def.all'] ?? 0; spd += c.atkspeed ?? 0 }
  dmg -= foe.status.weaken?.power ?? 0
  acc -= foe.status.blind?.power ?? 0
  const L = foe.level
  return {
    m, max: Math.max(1, m.hit * foe.scale * (o?.hit ?? 1) * (tw?.theirs ?? 1) * (1 + dmg / 100)), roll: (L + 9) * (m.acc * foe.scale + 64) * (1 + acc / 100),
    defRoll: m.def.map((d) => (L + 9) * (d * foe.scale + 64) * (o?.def ?? 1) * (1 + def / 100)) as [number, number, number],
    speed: ((m.speed * (o?.speed ?? 1)) / (1 + spd / 100) / (tw?.speed ?? 1)) * (1 + (foe.status.chill?.power ?? 0) / 100),
  }
}
/** your chance to hit, and theirs, in percent */
export function odds(g: Game, foe: Foe) {
  const a = mine(g, foe), b = theirs(g, foe)
  const i = IDX[a.style]
  return { me: Math.round(chance(a.roll, b.defRoll[i] * (b.m.weak === a.style ? 0.7 : 1)) * 100), foe: Math.round(chance(b.roll, a.defRoll[IDX[b.m.style]]) * 100 * (1 - a.evade / 100)), a, b }
}
/** a preview of a monster you are not fighting */
export function ghost(id: string, fierce = false): Foe { const m = MONSTER[id], hp = Math.round(m.hp * (fierce ? FIERCE.hp : 1)); return { id, hp, max: hp, scale: fierce ? FIERCE.scale : 1, level: m.level, next: 0, n: 0, used: [], shield: 0, enrage: [], status: {} } }

// ---------------------------------------------------------------- starting and spawning
export function begin(g: Game) {
  const t = g.s.task!
  const d = t.kind === 'dungeon' ? DUNGEON[t.id] : undefined
  g.s.fight = { foe: null, wait: 600, waitTotal: 600, next: 600, n: 0, energy: 0, status: {}, kills: 0, noEat: true, wind: false, curse: 0, ward: 0, started: g.s.clock, loot: [], xp: 0, dealt: 0, taken: 0, ...(d ? (d.endless ? { dungeon: d.id, floor: d.trials ? startAt(g) : d.hunt ? Math.max(1, Math.min(g.s.hunt.from, huntTop(g))) : 1 } : { dungeon: d.id, wave: 0 }) : {}) }
  g.s.prayers = g.s.prayers.filter((p) => PRAYER[p].level <= g.level('prayer'))
}
/** whoever is next, and tougher for a hero who asked for a fierce world. The clan’s giant is already measured against whoever is fighting it */
export function foeFor(g: Game): { id: string; scale: number; level: number; hp: number; omen?: string; shield?: number } {
  const x = nextFoe(g), d = g.s.fight!.dungeon
  return g.s.rules.fierce && !(d && DUNGEON[d].giant) ? { ...x, hp: Math.round(x.hp * FIERCE.hp), scale: x.scale * FIERCE.scale } : x
}
function nextFoe(g: Game): { id: string; scale: number; level: number; hp: number; omen?: string; shield?: number } {
  const f = g.s.fight!, t = g.s.task!
  if (f.floor) {
    const d = DUNGEON[t.id]
    if (d.hunt) return huntFoe(g, f.floor)
    if (d.trials) return trialFoe(g, f.floor)
    const L = 8 + f.floor * 2
    const big = f.floor % 10 === 0
    const base = big ? BOSSES[Math.min(BOSSES.length - 1, Math.round(f.floor / 10) - 1)] : MONSTER[d.waves[Math.min(d.waves.length - 1, Math.floor((f.floor - 1) / 4) + (f.floor % 2))]]
    return { id: base.id, scale: mobHit(L) / mobHit(base.level), level: L, hp: Math.round(mobHp(L) * (big ? 3.4 : 1.15)) }
  }
  if (f.dungeon && DUNGEON[f.dungeon].giant) return giantFoe(g)
  const id = f.dungeon ? DUNGEON[f.dungeon].waves[f.wave!] : t.id
  const m = MONSTER[id]
  return { id, scale: 1, level: m.level, hp: m.hp }
}
function spawn(g: Game) {
  const f = g.s.fight!
  const x = foeFor(g)
  f.foe = { id: x.id, hp: x.hp, max: x.hp, scale: x.scale, level: x.level, next: MONSTER[x.id].speed * 0.8, n: 0, used: [], shield: x.shield ?? 0, enrage: [], status: {}, ...(x.omen && { omen: x.omen }) }
  f.next = Math.min(f.next, 500)
  if (f.dungeon && DUNGEON[f.dungeon].trials) {
    const steam = twistNow(g)!.steam
    // the boiler is always on. Washing it off helps until the next floor
    if (steam) f.status.burn = { power: Math.max(1, Math.round(g.maxHp() * steam)), left: 3_600_000, tick: 1000 }
    else if ((f.status.burn?.left ?? 0) > 120_000) delete f.status.burn
    g.dirty()
  }
  f.started = g.s.clock
  g.emit({ type: 'foe', id: x.id })
  f.noEat = true
  f.resting = false
  if (!f.dungeon) f.wind = false
}
const pause = (f: Fight, ms: number) => { f.foe = null; f.wait = f.waitTotal = ms }

// ---------------------------------------------------------------- the clock
export function untilNext(g: Game): number {
  const f = g.s.fight!
  let n = 60_000
  if (!f.foe) n = f.resting ? 1000 : f.wait
  else {
    n = Math.min(n, f.next, f.foe.wind ? f.foe.wind.left : f.foe.next)
    for (const st of [f.status, f.foe.status]) for (const k in st) { const x = st[k as StatusId]!; n = Math.min(n, x.tick, x.left) }
    if (f.curse > 0) n = Math.min(n, f.curse)
    if (f.boost) for (const k in f.boost) n = Math.min(n, f.boost[k as Boost]!.left)
    if (f.ally !== undefined) n = Math.min(n, Math.max(1, f.ally))
    if (f.fury) n = Math.min(n, f.fury)
    if (f.foe.slip) n = Math.min(n, f.foe.slip)
  }
  if (f.ward > 0) n = Math.min(n, f.ward)
  return n
}
export function tick(g: Game, ms: number) {
  const s = g.s, f = s.fight!
  const max = g.maxHp()
  s.hp = Math.min(max, s.hp + (max * 0.0011 * (f.resting ? 5 : 1) * (1 + g.mod('regen') / 100) * ms) / 1000)
  if (s.prayers.length && f.foe && !hushed(g)) {
    let cost = 0
    for (const p of s.prayers) cost += PRAYER[p].cost
    s.faith -= (cost * Math.max(0.3, 1 + g.mod('prayer.cost') / 100) * ms) / 60000
    if (s.faith <= 0) { s.faith = 0; s.prayers = []; g.toast('Your faith has run out.', 'bad'); g.dirty() }
  }
  if (f.ward > 0 && (f.ward -= ms) <= 0) g.dirty()
  if (!f.foe) {
    f.wait -= ms
    if (f.resting ? s.hp >= max * 0.9 : f.wait <= 0.5) spawn(g)
    return
  }
  if (f.curse > 0) f.curse -= ms
  const foe = f.foe
  foe.age = (foe.age ?? 0) + ms
  if (f.boost) for (const k in f.boost) {
    const b = f.boost[k as Boost]!
    if (k === 'warmth') s.hp = Math.min(max, s.hp + (max * b.n * Math.min(ms, b.left)) / 100000)
    if ((b.left -= ms) <= 0.5) delete f.boost[k as Boost]
  }
  if (f.fury && (f.fury -= ms) <= 0.5) { f.fury = 0; g.emit({ type: 'art', id: 'calm' }) }
  if (foe.slip && (foe.slip -= ms) <= 0.5) { foe.slip = 0; foe.seen = false }
  if (dots(g, f.status, ms, 'me')) return
  if (s.fight !== f || f.foe !== foe) return
  if (dots(g, foe.status, ms, 'foe')) return
  if (s.fight !== f || f.foe !== foe) return
  f.next -= ms
  if (foe.wind) foe.wind.left -= ms
  else foe.next -= ms
  if (f.next <= 0.5) { attack(g); if (s.fight !== f || f.foe !== foe) return }
  if (companion(g, ms) || s.fight !== f || f.foe !== foe) return
  if (foe.wind) { if (foe.wind.left <= 0.5) { const a = MONSTER[foe.id].abilities!.find((x) => x.id === foe.wind!.ability)!; const braced = foe.wind.braced; foe.wind = undefined; land(g, a, braced) } }
  else if (foe.next <= 0.5) foeAttack(g)
}
function dots(g: Game, st: StatusMap, ms: number, who: 'me' | 'foe'): boolean {
  for (const k in st) {
    const id = k as StatusId, x = st[id]!
    x.left -= ms
    x.tick -= ms
    if (x.tick <= 0.5) {
      x.tick += 1000
      if (id === 'poison' || id === 'bleed' || id === 'burn') {
        if (who === 'foe') { if (deal(g, x.power, 'dot')) return true }
        else if (hurt(g, id === 'burn' ? x.power * (1 - g.mod('ward.ember') / 100) : x.power, 'dot')) return true
      }
    }
    if (x.left <= 0.5) delete st[id]
  }
  return false
}
function afflict(st: StatusMap, id: StatusId, power: number, sec: number) {
  const cur = st[id]
  if (cur && cur.power > power) { cur.left = Math.max(cur.left, sec * 500); return }
  st[id] = { power: Math.round(power * 10) / 10, left: sec * 1000, tick: 1000 }
}

// ---------------------------------------------------------------- your side
function keepAuras(g: Game) {
  const s = g.s, f = s.fight!
  for (const k of ['curse', 'ward'] as const) {
    const id = s[k]
    if (!id || f[k] > 0) continue
    const sp = SPELL[id]
    if (sp.level > g.level('magic') || !g.meets(sp.req) || !affordable(g, sp)) continue
    pay(g, sp)
    f[k] = sp.seconds! * 1000
    g.addXp('magic', sp.xp)
    if (k === 'ward') g.dirty()
  }
}
function pay(g: Game, sp: Spell) {
  const w = g.weapon()
  if (g.rng.chance(g.mod('rune.save') + (w?.passive?.[0] === 'spark' ? w.passive[1] : 0))) return
  const el = g.weapon()?.element
  for (const [r, n] of sp.runes) if (!(el && r === `${el}_rune`)) g.take(r, n)
}
function attack(g: Game) {
  const s = g.s, f = s.fight!, foe = f.foe!
  keepAuras(g)
  if (s.auto.moves && ownMoves(g)) return
  const a = mine(g, foe), b = theirs(g, foe), i = IDX[a.style]
  f.next = a.speed
  f.n++
  if (a.style === 'magic') { if (a.spell) { pay(g, a.spell); g.addXp('magic', a.spell.xp * 0.4) } }
  else if (a.style === 'ranged' && !a.weapon?.noAmmo && s.ammo > 0 && !g.rng.chance(g.mod('ammo.save'))) {
    if (--s.ammo <= 0) {
      const id = s.equip.ammo!
      const more = g.count(id)
      if (more) { g.take(id, more); s.ammo = more } else { g.toast(`You are out of ${ITEMS[id].name}s.`, 'bad', ITEMS[id].icon) }
    }
  }
  const sp = specialOf(a.weapon)
  const special = f.energy >= 100 && (f.special || s.auto.special)
  if (special) { f.energy = 0; f.special = false } else f.energy = Math.min(100, f.energy + (a.speed / 230) * (1 + (twistNow(g)?.wind.energy ?? 0) / 100))
  const [pid, pw] = a.weapon?.passive ?? ['', 0]
  const weakTo = b.m.weak === a.style
  const pierce = pid === 'pierce' ? 1 - pw / 100 : 1
  const hitPct = chance(a.roll, b.defRoll[i] * (weakTo ? 0.7 : 1) * pierce)
  const mode = art(g), dark = mode === 'assassination' ? shadeGives(g) : null, aL = g.level('assassination')
  let unseen = !!dark && !foe.seen, angry = false
  let hits = special ? sp.hits ?? 1 : 1
  if (pid === 'twin' && g.rng.chance(pw)) hits++
  for (let h = 0; h < hits; h++) {
    if (foe.ward === a.style) { g.emit({ type: 'hit', on: 'foe', n: 0, kind: 'block' }); continue }
    const opening = pid === 'first' && !foe.struck
    if (!(special && sp.sure) && !opening && !unseen && g.rng.next() > hitPct) { f.combo = 0; g.emit({ type: 'hit', on: 'foe', n: 0, kind: 'miss' }); continue }
    let dmg = (0.12 + 0.88 * g.rng.next()) * a.max * (special ? sp.mult : 1)
    const crit = g.rng.chance(a.crit)
    if (crit) dmg *= dark && aL >= 40 ? 1.8 : 1.6
    if (weakTo) dmg *= 1.1
    if (a.spell?.element && b.m.element && OPPOSES[a.spell.element] === b.m.element) dmg *= 1.25
    if (pid === 'cleave' && foe.hp > foe.max / 2) dmg *= 1 + pw / 100
    if (pid === 'execute' && foe.hp < (foe.max * pw) / 100) dmg *= 2
    if (pid === 'starfall' && f.n % pw === 0) dmg *= 3
    if (pid === 'rupture' && f.n % pw === 0) dmg *= 2
    if (opening) dmg *= 1 + pw / 100
    const first = unseen
    if (first) {
      unseen = false
      dmg *= 1 + dark!.first / 100
      foe.seen = true
      if (aL >= 60) foe.slip = SHADE.again
      if (aL >= 20) afflict(foe.status, 'poison', a.max * 0.09, 8)
      g.stat('unseen')
      g.emit({ type: 'art', id: 'unseen' })
    }
    if (pid === 'combo') { dmg *= 1 + (Math.min(10, f.combo ?? 0) * pw) / 100; f.combo = (f.combo ?? 0) + 1 }
    foe.struck = true
    if (foe.status.curse) dmg *= 1 + foe.status.curse.power / 100
    if (foe.status.chill && s.equip.weapon === 'hoarfrost_blade') dmg *= 1.1
    if (dark && b.m.boss && aL >= 80 && foe.hp < (foe.max * dark.finish) / 100) dmg *= 1.5
    dmg = Math.max(1, Math.round(dmg))
    if (dark && !b.m.boss && dmg < foe.hp + foe.shield && foe.hp + foe.shield - dmg < (foe.max * dark.finish) / 100) { dmg = foe.hp + foe.shield; g.stat('tidied'); g.emit({ type: 'art', id: 'finish' }) }
    angry = true
    // weapon passives and spell effects
    if (pid === 'bleed' && g.rng.chance(pw)) afflict(foe.status, 'bleed', a.max * 0.1, 6)
    if (follows(g, 'cuts') && g.rng.chance(33)) afflict(foe.status, 'bleed', a.max * 0.07, 6)
    if (pid === 'poison' && g.rng.chance(pw)) afflict(foe.status, 'poison', a.max * 0.09, 8)
    if (pid === 'burn' && g.rng.chance(pw)) afflict(foe.status, 'burn', a.max * 0.11, 6)
    if (pid === 'chill' && g.rng.chance(pw)) afflict(foe.status, 'chill', 25, 6)
    if (pid === 'stun' && g.rng.chance(pw) && !b.m.boss) { afflict(foe.status, 'stun', 1, 2); foe.next += 2000 } else if (pid === 'stun' && b.m.boss && g.rng.chance(pw / 2)) foe.next += 1000
    if (pid === 'reach' && !foe.wind && g.rng.chance(pw)) foe.next += b.m.boss ? 600 : 1000
    if (a.spell?.status && g.rng.chance(a.spell.status[3])) afflict(foe.status, a.spell.status[0], a.spell.status[1], a.spell.status[2])
    if (special && sp.status) afflict(foe.status, sp.status[0], ['bleed', 'burn', 'poison'].includes(sp.status[0]) ? (a.max * sp.status[1]) / 100 / 2 : sp.status[1], sp.status[2])
    const heal = (pid === 'leech' ? pw : 0) + g.mod('lifesteal') + (a.spell?.leech ?? 0) + (special ? sp.heal ?? 0 : 0) + (raging(g) && g.level('berserking') >= 40 ? 5 : 0)
    if (heal) mend(g, (Math.min(dmg, foe.hp) * heal) / 100)
    if (deal(g, dmg, special ? 'special' : crit || first ? 'crit' : 'hit')) return
    if (pid === 'bounce' && g.rng.chance(pw) && deal(g, dmg * 0.5, 'hit')) return
    if (pid === 'wave' && f.n % 4 === 0 && deal(g, Math.round((dmg * pw) / 100), 'hit')) return
  }
  // slow weapons make you as cross as quick ones do
  if (mode === 'berserking') anger(g, RAGE.give * ((a.weapon?.speed ?? 2400) / 2400) * (angry ? 1 : 0.5))
}
/** one of the moves from the path you are on; true when that ends the fight */
function perform(g: Game, m: Move): boolean {
  const s = g.s, f = s.fight!, foe = f.foe!, a = mine(g, foe), b = theirs(g, foe), pow = movePower(g), max = g.maxHp()
  // a move always lands, but it lands better on somebody you can hit
  const top = a.max * pow * (0.1 + 0.9 * chance(a.roll, b.defRoll[IDX[a.style]] * (b.m.weak === a.style ? 0.7 : 1)))
  s.path.ready[m.id] = s.clock + m.every * 1000
  g.stat('moves')
  g.emit({ type: 'move', id: m.id })
  if (m.cleanse) f.status = {}
  if (m.heal) { const n = Math.min(max - s.hp, (max * m.heal * pow) / 100); mend(g, n); if (n >= 1) g.emit({ type: 'hit', on: 'me', n: Math.round(n), kind: 'heal' }) }
  if (m.barrier) f.barrier = Math.round((max * m.barrier * pow) / 100)
  for (const [k, n, sec] of m.boost ?? []) (f.boost ??= {})[k] = { n: k === 'warmth' ? n * pow : n, left: sec * 1000 }
  if (m.stagger && !foe.wind) foe.next += MONSTER[foe.id].boss ? m.stagger / 2 : m.stagger
  if (m.status) afflict(foe.status, ...m.status)
  if (m.harm) afflict(foe.status, m.harm[0], (top * m.harm[1]) / 100, m.harm[2])
  if (m.steal && !foe.robbed) {
    foe.robbed = true
    const [, hi] = MONSTER[foe.id].gold
    if (hi) { const n = g.earn(g.rng.int(...MONSTER[foe.id].gold) * m.steal, 'gold.monster'); g.stat('fingered'); if (n) g.emit({ type: 'purse', n }) }
  }
  for (let h = 0; h < (m.hit ? m.hits ?? 1 : 0); h++) {
    const crit = g.rng.chance(a.crit), dmg = (0.6 + 0.4 * g.rng.next()) * top * m.hit! * (crit ? 1.6 : 1)
    foe.struck = true
    const heal = g.mod('lifesteal')
    if (heal) mend(g, (Math.min(dmg, foe.hp) * heal) / 100)
    if (deal(g, dmg, crit ? 'crit' : 'special')) return true
  }
  return false
}
/** used when a move is left to itself: at a sensible moment, and no more than one with each swing */
function ownMoves(g: Game): boolean {
  const s = g.s, f = s.fight!, foe = f.foe!, share = s.hp / g.maxHp(), left = foe.hp / foe.max, big = !!MONSTER[foe.id].boss
  const sick = Object.keys(f.status).length > 0
  for (const m of movesKnown(g).slice().reverse()) {
    if (moveWait(g, m) > 0) continue
    const now = m.when === 'strike' ? left > 0.08 : m.when === 'long' ? left > (big ? 0.15 : 0.45) : m.when === 'purse' ? !foe.robbed && MONSTER[foe.id].gold[1] > 0
      : m.when === 'danger' ? !!foe.wind || share < 0.6 : share < (m.level > 1 ? 0.5 : 0.75) || (!!m.cleanse && sick && share < 0.7)
    if (now) return perform(g, m)
  }
  return false
}
/** a move, by hand */
export function useMove(g: Game, id: string): Ok {
  const f = g.s.fight, m = movesKnown(g).find((x) => x.id === id)
  if (!m) return { ok: false, why: 'You have not learned that yet' }
  if (!f?.foe) return { ok: false, why: 'There is nobody to use it on' }
  const w = moveWait(g, m)
  if (w > 0) return { ok: false, why: `${m.name} is ready again in ${Math.ceil(w / 1000)} seconds` }
  if (m.steal && f.foe.robbed && !m.hit) return { ok: false, why: 'Its pockets are empty' }
  perform(g, m)
  g.touch()
  return { ok: true }
}
/** the spirit beside you strikes on its own clock, and always hits; true when that ends the fight */
function companion(g: Game, ms: number): boolean {
  const f = g.s.fight!, a = g.spirit()?.ally
  if (!a) { delete f.ally; return false }
  f.ally = (f.ally ?? a.every * 500) - ms
  if (f.ally > 0.5) return false
  f.ally = a.every * 1000
  return deal(g, spiritHit(g, f.foe), 'ally')
}
/** what one strike from the spirit does */
export function spiritHit(g: Game, foe?: Foe | null): number {
  const a = g.spirit()?.ally
  return a ? Math.max(1, Math.round((mine(g, foe).max * a.hit * (1 + g.mod('spirit.power') / 100)) / 100)) : 0
}
function mend(g: Game, n: number) { const s = g.s, max = g.maxHp(); if (s.hp >= max) return; s.hp = Math.min(max, s.hp + n) }

/** damage to the foe; true when it dies */
function deal(g: Game, n: number, kind: 'hit' | 'crit' | 'dot' | 'special' | 'ally'): boolean {
  const s = g.s, f = s.fight!, foe = f.foe!
  n = Math.max(1, Math.round(n))
  g.emit({ type: 'hit', on: 'foe', n, kind })
  if (foe.shield > 0) { const x = Math.min(foe.shield, n); foe.shield -= x; n -= x; if (n <= 0) return false }
  const real = Math.min(n, foe.hp)
  foe.hp -= n
  f.dealt += real
  const style = g.style(), st = s.stance[style], xp = real * 0.4
  const give = (k: SkillId, share: number) => { f.xp += g.addXp(k, xp * share) }
  if (style === 'melee') { if (st === 'berserk') give('berserking', 1); else if (st === 'shadow') give('assassination', 1); else if (st === 'aggressive') give('strength', 1); else if (st === 'defensive') give('defence', 1); else if (st === 'balanced') { give('attack', 0.34); give('strength', 0.33); give('defence', 0.33) } else give('attack', 1) }
  else if (style === 'ranged') { if (st === 'shadow') give('assassination', 1); else if (st === 'longrange') { give('ranged', 0.5); give('defence', 0.5) } else give('ranged', 1) }
  else if (st === 'warding') { give('magic', 0.45); give('defence', 0.45) } else give('magic', 0.9)
  f.xp += g.addXp('hitpoints', real * 0.133)
  pathXp(g, xp)
  if (foe.hp <= 0) { slain(g); return true }
  return false
}

// ---------------------------------------------------------------- their side
function foeAttack(g: Game) {
  const f = g.s.fight!, foe = f.foe!, b = theirs(g, foe)
  foe.next = b.speed
  foe.n++
  const list = b.m.abilities ?? []
  const pct = (foe.hp / foe.max) * 100
  let a = list.find((x) => x.below && pct < x.below && !foe.used.includes(x.id))
  if (a) foe.used.push(a.id)
  a ??= list.filter((x) => x.every && foe.n % x.every === 0).sort((x, y) => y.every! - x.every!)[0]
  if (!a) { strike(g, 1, false); return }
  if (a.windup) { foe.wind = { ability: a.id, left: a.windup, total: a.windup }; return }
  land(g, a)
}
function land(g: Game, a: Ability, braced = false) {
  const s = g.s, f = s.fight!, foe = f.foe!
  foe.ward = undefined
  g.emit({ type: 'trick', id: a.id })
  if (a.heal) { foe.hp = Math.min(foe.max, foe.hp + foe.max * a.heal); g.emit({ type: 'hit', on: 'foe', n: Math.round(foe.max * a.heal), kind: 'heal' }) }
  if (a.shield) foe.shield = Math.max(foe.shield, Math.round(foe.max * a.shield))
  if (a.enrage && !foe.enrage.includes(a.id)) foe.enrage.push(a.id)
  if (a.ward) foe.ward = a.ward
  if (a.drainFaith) s.faith = Math.max(0, s.faith - a.drainFaith)
  let hit = false
  if (a.hit === undefined || a.hit > 0) for (let i = 0; i < (a.hits ?? 1); i++) { const r = strike(g, a.hit ?? 1, true, !!a.windup, braced); if (r === 'over') return; hit ||= r === 'hit' }
  else hit = true
  if (hit && a.status && !braced) {
    const [id, p, sec] = a.status
    if (g.mod(`immune.${id}`) || ((id === 'stun' || id === 'chill') && raging(g) && g.level('berserking') >= 60)) return
    if (id === 'stun') f.next += sec * 1000
    afflict(f.status, id, id === 'poison' || id === 'bleed' || id === 'burn' ? p * foe.scale * 0.7 : p, sec)
  }
}
function strike(g: Game, mult: number, ability: boolean, sure = false, braced = false): 'hit' | 'miss' | 'over' {
  const f = g.s.fight!, foe = f.foe!, b = theirs(g, foe), a = mine(g, foe)
  const w = a.weapon
  // nobody is there
  if (!sure && art(g) === 'assassination' && g.level('assassination') >= 99 && (foe.age ?? 0) < SHADE.unseen) { g.emit({ type: 'hit', on: 'me', n: 0, kind: 'miss' }); return 'miss' }
  if (g.rng.chance(a.evade)) { g.emit({ type: 'hit', on: 'me', n: 0, kind: 'miss' }); return 'miss' }
  if (!ability && w?.passive?.[0] === 'parry' && g.rng.chance(w.passive[1])) { g.emit({ type: 'hit', on: 'me', n: 0, kind: 'block' }); return 'miss' }
  if (!sure && g.rng.next() > chance(b.roll * (ability ? 1.25 : 1), a.defRoll[IDX[b.m.style]])) { g.emit({ type: 'hit', on: 'me', n: 0, kind: 'miss' }); return 'miss' }
  let dmg = (sure ? 0.55 + 0.45 * g.rng.next() : 0.12 + 0.88 * g.rng.next()) * b.max * mult * (1 - a.dr / 100) * (1 - a.guard / 100)
  if (f.status.curse) dmg *= 1 + f.status.curse.power / 100
  if (b.m.element === 'ember' && ability) dmg *= 1 - g.mod('ward.ember') / 200
  if (braced) dmg *= 0.35
  if (raging(g)) dmg *= 1 + RAGE.open / 100
  dmg = Math.max(1, Math.round(dmg))
  if (b.m.style === 'melee' && g.mod('thorns') && deal(g, (dmg * g.mod('thorns')) / 100, 'dot')) return 'over'
  return hurt(g, dmg, ability ? 'ability' : 'hit') ? 'over' : 'hit'
}
/** damage to you; true when the fight has ended or paused because of it */
function hurt(g: Game, n: number, kind: 'hit' | 'dot' | 'ability'): boolean {
  const s = g.s, f = s.fight!
  n = Math.max(1, Math.round(n))
  if (f.barrier) {
    const x = Math.min(f.barrier, n)
    f.barrier -= x
    n -= x
    if (n <= 0) { g.emit({ type: 'hit', on: 'me', n: 0, kind: 'block' }); return false }
  }
  s.hp -= n
  f.taken += n
  g.emit({ type: 'hit', on: 'me', n, kind })
  if (s.hp > 0) { g.autoEat(); if (kind !== 'dot') anger(g, RAGE.take) }
  if (s.hp <= 0) {
    if (raging(g) && !f.spared && g.level('berserking') >= 99) { f.spared = true; s.hp = 1; g.emit({ type: 'art', id: 'spared' }); g.autoEat(); return false }
    if (g.mod('second.wind') && !f.wind) { f.wind = true; s.hp = g.maxHp() * 0.3; g.toast('You refuse to fall.', 'gold', 'talents/unbroken'); return false }
    fall(g)
    return true
  }
  if (s.auto.retreat) {
    const share = s.hp / g.maxHp(), food = s.food.some((x) => x && x.n > 0)
    if (share < (food ? (g.mod('autoeat') ? 0 : g.tally ? 0.3 : 0.14) : 0.28)) {
      g.stat('retreats')
      if (f.dungeon) { endless(g); g.next(DUNGEON[f.dungeon].trials ? `You were hurt, and came down from floor ${f.floor}` : 'You were hurt and left the dungeon'); return true }
      f.status = {}
      delete f.boost
      f.resting = true
      pause(f, 1000)
      return true
    }
  }
  return false
}
function fall(g: Game) {
  const s = g.s, by = MONSTER[s.fight!.foe!.id].name
  endless(g)
  // nobody loses their One Life while they are not there to see it
  if (s.rules.one && g.tally) { s.hp = 1; g.stat('limped'); g.next(`${by} nearly had you. You got home with your life`); return }
  // the tower puts you out on the grass, with everything you came in with
  const tower = s.fight!.dungeon === 'trials' ? s.fight!.floor! : 0
  const lost = tower ? 0 : Math.min(Math.round(s.gold * 0.05), 250 + g.total() * 60)
  g.gold(-lost)
  g.stat('deaths')
  if (g.tally) g.tally.deaths++
  s.hp = Math.round(g.maxHp() * 0.5)
  g.emit({ type: 'defeat', by })
  lose(g, 'one', by)
  g.next(`Defeated by ${by}${tower ? ` on floor ${tower}` : ''}${lost ? `, and lost ${lost.toLocaleString('en-GB')} gold` : ''}`)
}
/** remembers how far up the Endless Stair you got */
function endless(g: Game) { const f = g.s.fight!; if (f.floor && f.dungeon === 'endless') g.s.stats.endless = Math.max(g.s.stats.endless ?? 0, f.floor - 1) }

// ---------------------------------------------------------------- victory
function slain(g: Game) {
  const s = g.s, f = s.fight!, t = s.task!, foe = f.foe!, m = MONSTER[foe.id]
  const again = twistNow(g)?.again
  if (again && !foe.again) { foe.again = true; foe.hp = Math.max(1, Math.round(foe.max * again)); foe.status = {}; foe.wind = undefined; foe.next = theirs(g, foe).speed; g.emit({ type: 'again' }); return }
  s.kills[m.id] = (s.kills[m.id] ?? 0) + 1
  g.stat('kills')
  if (g.tally) g.tally.kills[m.id] = (g.tally.kills[m.id] ?? 0) + 1
  f.kills++
  f.curse = 0
  if (raging(g)) { if (g.level('berserking') >= 80) f.fury = Math.min(furyLasts(g) * 2, f.fury! + 3000) }
  else if (art(g) === 'berserking') f.rage = Math.min(99, (f.rage ?? 0) + RAGE.give)
  const before = f.loot.length
  void before
  const got: { item: string; n: number }[] = []
  if (m.gold[1]) g.earn(g.rng.int(...m.gold) * (f.floor || foe.id in GIANT_IDS ? foe.scale : 1), 'gold.monster')
  g.rollDrops(m.drops, 0, got)
  for (const x of got) { const l = f.loot.find((y) => y.id === x.item); if (l) l.n += x.n; else f.loot.unshift({ id: x.item, n: x.n }) }
  if (f.loot.length > 30) f.loot.length = 30
  if (m.boss) {
    g.stat('bosskills')
    const ms = s.clock - f.started
    const best = !s.best[m.id] || ms < s.best[m.id]
    if (best) s.best[m.id] = ms
    if (f.noEat) g.stat('noeat')
    g.seasonXp(40)
    g.emit({ type: 'boss', id: m.id, ms, best })
  }
  const pet = PETS.find((p) => p.from.monster === m.id)
  if (pet && !(pet.id in s.pets) && g.rng.oneIn(pet.odds! / (1 + g.mod('pet.chance') / 100))) g.findPet(pet.id)
  if (isContract(g, m.id)) {
    const c = s.contract!
    c.left--
    f.xp += g.addXp('slayer', foe.max * 0.32)
    if (c.left <= 0) contractDone(g, m)
  }
  g.count_('kill', m.id, 1)
  if (s.fight !== f || s.task !== t) return
  if (f.floor && DUNGEON[f.dungeon!].hunt) { huntWon(g, f.floor); f.floor++; s.hunt.from = f.floor; pause(f, 2600); return }
  if (f.floor && f.dungeon === 'trials') {
    const top = climbed(g, f.floor)
    if (s.fight !== f || s.task !== t) return
    if (top) { g.next('You have stood on the roof'); return }
    f.floor++
    f.status.burn && f.status.burn.left > 120_000 && delete f.status.burn
    pause(f, m.boss ? 2600 : 1300)
    return
  }
  if (f.floor) {
    f.floor++
    s.stats.endless = Math.max(s.stats.endless ?? 0, f.floor - 1)
    if ((f.floor - 1) % 5 === 0) { const d = DUNGEON[t.id]; g.rollDrops(d.chest, f.floor * 2, got); g.gold(Math.round(f.floor * f.floor * 9)) }
    if (f.floor > 50) g.findPet('noctua')
    pause(f, 1500)
    return
  }
  if (f.dungeon) {
    const d = DUNGEON[f.dungeon]
    if (d.giant) { g.stat('blows'); if (!s.clan) { g.next('You are not in a clan any more'); return } pause(f, 2600); return }
    if (++f.wave! < d.waves.length) { pause(f, 1500); return }
    clearDungeon(g)
    return
  }
  t.done++
  if (t.goal && t.done >= t.goal) { g.next(`Defeated ${t.goal} ${m.name}`); return }
  if (t.id !== foe.id) { f.next = 600; f.loot = [] }
  pause(f, m.boss ? m.boss.respawn * 1000 : 1800)
}
function contractDone(g: Game, m: Monster) {
  const s = g.s
  s.contract = null
  s.contractsRow++
  g.stat('contracts')
  const marks = Math.round((4 + m.level / 7) * (s.contractsRow % 10 === 0 ? 4 : 1) * (1 + g.mod('slayer.marks') / 100))
  g.give('slayer_mark', marks)
  g.addXp('slayer', 60 + m.level * 14)
  g.seasonXp(60)
  g.toast(`Contract finished: ${marks} Slayer Marks`, 'gold', 'items/slayer_mark')
  if (s.auto.contract && s.task?.kind === 'fight' && s.task.id === m.id && !s.task.goal) { g.newContract(true); if (s.contract) s.task.id = (s.contract as { monster: string }).monster }
}
function clearDungeon(g: Game) {
  const s = g.s, f = s.fight!, t = s.task!, d = DUNGEON[f.dungeon!]
  const first = !s.stats[`dungeon:${d.id}`]
  g.stat('dungeons')
  const got: { item: string; n: number }[] = []
  g.rollDrops(d.chest, 0, got)
  let gold = g.earn(d.level * d.level * 5 + 150)
  if (first && d.first) { if (d.first.gold) { g.gold(d.first.gold); gold += d.first.gold } for (const [i, n] of d.first.items ?? []) { g.give(i, n, true); got.push({ item: i, n }) } }
  g.addXp('hitpoints', d.xp * 0.4)
  g.addXp(art(g) ?? (g.style() === 'melee' ? 'strength' : g.style() === 'ranged' ? 'ranged' : 'magic'), d.xp)
  g.seasonXp(90)
  g.emit({ type: 'opened', what: `dungeons/${d.id}`, gold, items: got.map((x) => ({ ...x, rare: d.chest.find((c) => c.item === x.item)?.rare })) })
  g.count_('dungeon', d.id, 1)
  if (s.fight !== f || s.task !== t) return
  t.done++
  const more = (t.goal ? t.done < t.goal : s.auto.repeat) && (!d.key || g.has(d.key))
  if (!more) { g.next(d.key && !g.has(d.key) ? `${d.name} cleared. No more keys` : `${d.name} cleared`); return }
  if (d.key) g.take(d.key, 1)
  f.wave = 0
  f.wind = false
  pause(f, 3000)
}

// ---------------------------------------------------------------- choices made during a fight
/** less damage from a blow you can see coming */
export function brace(g: Game) { const w = g.s.fight?.foe?.wind; if (!w || w.braced) return false; w.braced = true; g.stat('braced'); g.touch(); return true }
export function special(g: Game) { const f = g.s.fight; if (!f?.foe || f.energy < 100) return false; f.special = true; f.next = Math.min(f.next, 120); g.touch(); return true }
export function togglePrayer(g: Game, id: string): string | null {
  const s = g.s, p = PRAYER[id]
  if (s.prayers.includes(id)) { s.prayers = s.prayers.filter((x) => x !== id); g.dirty(); return null }
  if (g.level('prayer') < p.level) return `Needs Prayer ${p.level}`
  if (s.faith < 1) return 'You have no faith left. Lay bones to rest or drink a Draught of Devotion'
  let list = s.prayers.filter((x) => !p.group || PRAYER[x].group !== p.group)
  if (list.length >= 3) return 'Three prayers at a time is the limit'
  s.prayers = [...list, id]
  g.dirty()
  return null
}
