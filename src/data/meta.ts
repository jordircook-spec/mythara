/** Pets, the house, talents, achievements, daily tasks and the season. */
import { SKY_STARS } from './sky'
import type { Achievement, Mods, Pet, Qty, Room, SkillId, Talent } from '../engine/types'
import { SKILLS } from './skills'
import { DAWNS } from './road'
import { BOSSES, MONSTERS } from './monsters'
import { CROPS } from './activities'
import { DUNGEONS, REGIONS } from './world'
import { RELICS, UNIQUE_IDS } from './items'
import { VOYAGES } from './harbour'
import { GAMES } from './fair'
import { NOTE_TOTAL } from './beasts'
import { QUESTS } from './quests'

// ---------------------------------------------------------------- pets
const pet = (id: string, name: string, rarity: Pet['rarity'], art: string, from: Pet['from'], source: string, mods: Mods, desc: string, forms: Pet['forms'], odds?: number): Pet => ({ id, name, rarity, icon: `pets/${art}`, from, source, mods, desc, forms, odds })
const sk = (skill: SkillId) => ({ skill })
export const PETS: Pet[] = [
  pet('biscuit', 'Biscuit', 'common', 'pet_piglet', { quest: 'side_pig' }, 'Quest: The Pig Who Would Not', { 'xp.farming': 2, 'farm.yield': 2 }, 'He found you. He is very clear about that.', [['Piglet', 1], ['Truffler', 20], ['Prize Boar', 40]]),
  pet('twig', 'Twig', 'rare', 'pet_sapling', sk('woodcutting'), 'Rare from Woodcutting', { 'speed.woodcutting': 1 }, 'It fell on your head and decided to stay.', [['Sprout', 1], ['Sapling', 20], ['Young Oak', 40]]),
  pet('pebble', 'Pebble', 'rare', 'pet_golem', sk('mining'), 'Rare from Mining', { 'speed.mining': 1 }, 'You thought it was ore. It thought you were ore.', [['Pebble', 1], ['Cobble', 20], ['Boulder', 40]]),
  pet('nipper', 'Nipper', 'rare', 'pet_crab', sk('fishing'), 'Rare from Fishing', { 'double.fishing': 1.5 }, 'He was holding the bait. He is still holding it.', [['Nipper', 1], ['Snapper', 20], ['Reef Lord', 40]]),
  pet('puffcap', 'Puffcap', 'rare', 'pet_myconid', sk('foraging'), 'Rare from Foraging', { 'double.foraging': 1.5 }, 'Do not squeeze.', [['Button', 1], ['Puffcap', 20], ['Grand Toadstool', 40]]),
  pet('ash', 'Ash', 'rare', 'pet_wolf_pup', sk('hunter'), 'Rare from Hunter', { 'success.hunter': 1.2 }, 'She was hunting the same rabbit.', [['Pup', 1], ['Grey Wolf', 20], ['Packleader', 40]]),
  pet('tock', 'Tock', 'rare', 'pet_owl', sk('archaeology'), 'Rare from Archaeology', { rare: 1 }, 'She sat on the relic until you agreed to take both.', [['Owlet', 1], ['Archivist', 20], ['Oracle', 40]]),
  pet('slip', 'Slip', 'rare', 'pet_shadow_cat', sk('thieving'), 'Rare from Thieving', { 'success.thieving': 1 }, 'You have never seen her arrive.', [['Slip', 1], ['Shadow', 20], ['Nightmare', 40]]),
  pet('wick', 'Wick', 'rare', 'pet_lantern', sk('cartography'), 'Rare from Cartography', { maps: 5, 'speed.cartography': 1 }, 'It lights whatever you were about to trip over.', [['Wick', 1], ['Lantern', 20], ['Beacon', 40]]),
  pet('cinder', 'Cinder', 'rare', 'pet_ember_fox', sk('firemaking'), 'Rare from Firemaking', { hearth: 0.4 }, 'She sleeps in the grate and is offended by water.', [['Kit', 1], ['Ember Fox', 20], ['Nine Tails', 40]]),
  pet('smudge', 'Smudge', 'rare', 'pet_salamander', sk('smithing'), 'Rare from Smithing', { 'save.smithing': 1 }, 'He lives in the forge. He thinks you live in the forge.', [['Newt', 1], ['Salamander', 20], ['Fire Drake', 40]]),
  pet('spindle', 'Spindle', 'rare', 'pet_spiderling', sk('crafting'), 'Rare from Crafting', { 'save.crafting': 1 }, 'She fixed your hem and presented a bill.', [['Spiderling', 1], ['Weaver', 20], ['Silk Matron', 40]]),
  pet('blot', 'Blot', 'rare', 'pet_slimeling', sk('herblore'), 'Rare from Herblore', { 'save.herblore': 1 }, 'You spilled something. It introduced itself.', [['Blot', 1], ['Ooze', 20], ['Elixir Slime', 40]]),
  pet('mote', 'Mote', 'rare', 'pet_wisp', sk('runecrafting'), 'Rare from Runecrafting', { 'rune.save': 1.2 }, 'A rune that did not want to be a rune.', [['Mote', 1], ['Wisp', 20], ['Will', 40]]),
  pet('grubling', 'Grubling', 'epic', 'pet_goblin', { monster: 'scrap_king' }, 'Rare from Snaggletine', { 'gold.monster': 3 }, 'He has declared you king. There is paperwork.', [['Grubling', 1], ['Squire', 20], ['Scrap Prince', 40]], 120),
  pet('bramble', 'Bramble', 'epic', 'pet_bear_cub', { monster: 'broodmother' }, 'Rare from Vesska', { 'hp.pct': 0.8 }, 'He was wrapped in silk. He has not stopped hugging you since.', [['Cub', 1], ['Bear', 20], ['Dire Bear', 40]], 130),
  pet('morrow', 'Little Morrow', 'epic', 'pet_ghost', { monster: 'barrow_lich' }, 'Rare from Othric', { 'prayer.cost': -1.5 }, 'He says boo. He is working on it.', [['Shade', 1], ['Spirit', 20], ['Phantom', 40]], 140),
  pet('khepri', 'Khepri', 'epic', 'pet_scarab', { monster: 'sekhara' }, 'Rare from Sekhara', { 'gold.all': 1.5 }, 'Rolls coins along the floor. Always towards you.', [['Scarab', 1], ['Gilded Scarab', 20], ['Sunbearer', 40]], 150),
  pet('pip', 'Pip', 'legendary', 'pet_frost_hatchling', { monster: 'ymirra' }, 'Rare from Ymirra', { dr: 0.6 }, 'She sneezes snow.', [['Hatchling', 1], ['Drakeling', 20], ['Pale Wyrm', 40]], 170),
  pet('scorch', 'Scorch', 'legendary', 'pet_imp', { monster: 'ignarok' }, 'Rare from Smoulderhorn', { 'dmg.all': 0.8 }, 'Signs everything in triplicate.', [['Imp', 1], ['Fiend', 20], ['Archfiend', 40]], 180),
  pet('orchid', 'Orchid', 'legendary', 'pet_hatchling', { monster: 'rotmother' }, 'Rare from the Rotmother', { lifesteal: 0.4 }, 'She labels your plants.', [['Hatchling', 1], ['Drakeling', 20], ['Emerald Drake', 40]], 180),
  pet('iris', 'Iris', 'epic', 'pet_eye', { monster: 'deep_gazer' }, 'Very rare from Deep Gazers', { crit: 0.6 }, 'It is only looking.', [['Gazer', 1], ['Watcher', 20], ['All-Seer', 40]], 900),
  pet('starling', 'Starling', 'legendary', 'pet_star_fawn', { monster: 'astraeon' }, 'Rare from Astraeon', { 'xp.all': 0.6 }, 'It follows whichever star you are.', [['Fawn', 1], ['Star Hind', 20], ['Constellation', 40]], 190),
  pet('null', 'Null', 'mythic', 'pet_void_hatchling', { monster: 'nulvareth' }, 'Rare from Nul’Vareth', { 'dmg.all': 1, rare: 1 }, 'It is not there. It would like a fish.', [['Absence', 1], ['Void Drakeling', 20], ['Unwyrm', 40]], 200),
  pet('bumble', 'Bumble', 'rare', 'pet_bee', sk('beekeeping'), 'Rare from Beekeeping', { 'double.beekeeping': 1.5 }, 'Too round to fly. Nobody has had the heart to mention it.', [['Bumble', 1], ['Drone Royal', 20], ['Her Majesty', 40]]),
  pet('mabel', 'Mabel', 'rare', 'pet_lamb', sk('ranching'), 'Rare from Ranching', { 'double.ranching': 1.5 }, 'She counts you, to get to sleep.', [['Lamb', 1], ['Bellwether', 20], ['Golden Fleece', 40]]),
  pet('button', 'Button', 'rare', 'pet_seal', sk('diving'), 'Rare from Diving', { 'success.diving': 1.2 }, 'He thinks you are a very bad seal and is trying to help.', [['Pup', 1], ['Harbour Seal', 20], ['Old Man of the Sea', 40]]),
  pet('luna', 'Luna', 'rare', 'pet_moth', sk('stargazing'), 'Rare from Stargazing', { 'star.find': 3 }, 'She has been trying to reach it for years. She got as far as your hat.', [['Moth', 1], ['Moon Moth', 20], ['Eclipse', 40]]),
  pet('gullible', 'Gullible', 'rare', 'pet_gull', sk('sailing'), 'Rare from Sailing', { 'voyage.speed': 1.5 }, 'He will believe anything about chips.', [['Chick', 1], ['Herring Gull', 20], ['Admiral', 40]]),
  pet('patches', 'Patches', 'rare', 'pet_ragrabbit', sk('tailoring'), 'Rare from Tailoring', { 'save.tailoring': 1 }, 'You made him out of scraps. You do not remember making the heart.', [['Scrap', 1], ['Rag Rabbit', 20], ['Velveteen', 40]]),
  pet('dregs', 'Dregs', 'rare', 'pet_toad', sk('brewing'), 'Rare from Brewing', { 'save.brewing': 1 }, 'He was at the bottom of the barrel. It is a very good barrel now.', [['Dregs', 1], ['Cellar Toad', 20], ['Vintage', 40]]),
  pet('chime', 'Chime', 'rare', 'pet_glassbird', sk('glassblowing'), 'Rare from Glassblowing', { 'double.glassblowing': 1.5 }, 'Do not let him near a mirror. He sings at it, and then there is sweeping.', [['Bubble', 1], ['Glass Wren', 20], ['Cathedral', 40]]),
  pet('earl', 'Earl', 'rare', 'pet_teapot', sk('enchanting'), 'Rare from Enchanting', { 'save.enchanting': 1 }, 'You only meant to keep the tea warm.', [['Teapot', 1], ['Earl', 20], ['High Tea', 40]]),
  pet('sprocket', 'Sprocket', 'rare', 'pet_clockmouse', sk('tinkering'), 'Rare from Tinkering', { 'save.tinkering': 1 }, 'He winds himself. You find this restful and he finds it exhausting.', [['Wind-Up', 1], ['Clockmouse', 20], ['Perpetual', 40]]),
  pet('footnote', 'Footnote', 'rare', 'pet_book', sk('inscription'), 'Rare from Inscription', { 'double.inscription': 1.5 }, 'Bites, but only to make a point.', [['Pamphlet', 1], ['Volume', 20], ['Encyclopaedia', 40]]),
  pet('quaver', 'Quaver', 'rare', 'pet_songbird', sk('minstrelsy'), 'Rare from Minstrelsy', { 'gold.minstrelsy': 5 }, 'He joins in on the chorus. He does not know when the chorus is.', [['Fledgling', 1], ['Songbird', 20], ['Whole Choir', 40]]),
  pet('pincushion', 'Pincushion', 'rare', 'pet_hedgehog', sk('taming'), 'Rare from Taming', { 'success.taming': 1.2 }, 'She would like a hug. Everybody would like her to have a hug. Nobody has worked out how.', [['Hoglet', 1], ['Hedgehog', 20], ['Mother of Needles', 40]]),
  pet('fetch', 'Fetch', 'rare', 'pet_fetch', sk('summoning'), 'Rare from Summoning', { 'spirit.time': 2 }, 'You called for a wolf. He heard. He has brought the stick. He has been bringing it for two hundred years.', [['Pup', 1], ['Good Boy', 20], ['The Best Boy', 40]]),
  pet('goldie', 'Goldie', 'epic', 'pet_goose', { monster: 'gander' }, 'Very rare from the Gander', { 'gold.all': 1 }, 'The Gander’s daughter. She has his temper and better manners.', [['Gosling', 1], ['Goose', 20], ['The Golden One', 40]], 700),
  pet('dapple', 'Dapple', 'epic', 'pet_dapple_fawn', { monster: 'crooked_hind' }, 'Rare from the Crooked Hind', { 'double.foraging': 1, evade: 0.4 }, 'She walks in a perfectly straight line, to annoy her mother.', [['Fawn', 1], ['Hind', 20], ['Queen of the Wood', 40]], 120),
  pet('bunbury', 'Bunbury', 'epic', 'pet_white_rabbit', { monster: 'ringmaster' }, 'Rare from the Pale Ringmaster', { rare: 1.2 }, 'He was in the hat. He would like to go back in the hat.', [['Kit', 1], ['Assistant', 20], ['The Real Magician', 40]], 140),
  pet('rivet', 'Rivet', 'epic', 'pet_tin_robin', { monster: 'foreman' }, 'Rare from the Foreman', { 'speed.artisan': 0.8 }, 'A tin robin. He was meant to sing at the end of the shift. He is getting to do it at last.', [['Rivet', 1], ['Tin Robin', 20], ['Knocking-Off Time', 40]], 150),
  pet('inkling', 'Inkling', 'legendary', 'pet_squid', { monster: 'old_fathom' }, 'Rare from Old Fathom', { 'double.diving': 1.5, 'hp.pct': 0.5 }, 'He has a feeling about you.', [['Inkling', 1], ['Squid', 20], ['Something Large', 40]], 175),
  pet('soot', 'Soot', 'legendary', 'pet_ash_hatchling', { monster: 'ashmother' }, 'Rare from the Ashmother', { 'dmg.all': 0.6, 'dmg.boss': 0.6 }, 'One of them hatched after all.', [['Egg, Mostly', 1], ['Ashling', 20], ['Mountain’s Daughter', 40]], 185),
  pet('someone', 'Someone', 'mythic', 'pet_someone', { monster: 'uncounted' }, 'Rare from the Uncounted', { 'xp.all': 0.6, 'star.find': 3 }, 'It has not decided on a name. It likes being asked.', [['Someone', 1], ['Someone You Know', 20], ['Counted', 40]], 200),
  pet('second_prize', 'Second Prize', 'legendary', 'pet_bear_plush', { fair: true }, 'Win gold at every game in the fair', { 'gold.all': 1, 'xp.all': 0.4 }, 'He has been on the top shelf for nineteen years. He had started to think nobody was coming.', [['Second Prize', 1], ['First Prize', 20], ['Best in Show', 40]]),
  pet('noctua', 'Noctua', 'legendary', 'pet_star_owl', { dungeon: 'endless' }, 'Reach floor 50 of the Endless Stair', { 'xp.combat': 1.2 }, 'She has been waiting on that step for some time.', [['Owlet', 1], ['Star Owl', 20], ['Night Herself', 40]]),
  pet('sol', 'Sol', 'mythic', 'pet_phoenix', { season: true }, 'Tier 30 of the season track', { 'xp.all': 0.7, 'speed.all': 0.3 }, 'Went out once. Did not care for it.', [['Cinderling', 1], ['Firebird', 20], ['Phoenix', 40]]),
]
export const PET = Object.fromEntries(PETS.map((p) => [p.id, p])) as Record<string, Pet>
export const PET_MAX = 50
/** a pet's bonus is worth this many times its level 1 value */
export const petScale = (level: number) => 1 + (level - 1) * (4 / 49)

// ---------------------------------------------------------------- house
const room = (id: string, name: string, icon: string, level: number, desc: string, tiers: [string, number, number, Qty[], Mods, string][]): Room => ({ id, name, icon: `rooms/${icon}`, level, desc, tiers: tiers.map(([n, lv, gold, cost, mods, text]) => ({ name: n, level: lv, gold, cost, mods, text })) })
const pl = (w: string, n: number): Qty => [`${w}_plank`, n]
export const ROOMS: Room[] = [
  room('hearth', 'Hearth Hall', 'hearth', 5, 'The first room of any house, and the last one anyone leaves.', [
    ['Bare Hearth', 5, 400, [pl('pine', 15), ['nails', 20]], { 'xp.all': 1 }, '+1% experience'], ['Warm Hearth', 22, 4500, [pl('oak', 30), ['steel_bar', 6]], { 'xp.all': 2 }, '+2% experience'], ['Great Hearth', 45, 45000, [pl('maple', 45), ['gold_bar', 10]], { 'xp.all': 3 }, '+3% experience'], ['Guild Hearth', 68, 380000, [pl('magic', 60), ['ember_core', 8]], { 'xp.all': 4 }, '+4% experience'], ['Eternal Hearth', 90, 2800000, [pl('magic', 140), ['star_fragment', 15]], { 'xp.all': 6 }, '+6% experience']]),
  room('bedroom', 'Bedroom', 'bedroom', 10, 'You make progress while you sleep. This is where.', [
    ['Straw Bed', 10, 900, [pl('pine', 25), ['linen', 4]], { 'offline.hours': 1 }, '+1 hour offline'], ['Feather Bed', 28, 8000, [pl('oak', 35), ['feather', 200]], { 'offline.hours': 2 }, '+2 hours offline'], ['Four-Poster', 50, 70000, [pl('maple', 50), ['silk', 15]], { 'offline.hours': 3 }, '+3 hours offline'], ['Moonlit Chamber', 72, 520000, [pl('magic', 60), ['moonpetal', 20]], { 'offline.hours': 4 }, '+4 hours offline'], ['Chamber of Hours', 93, 3400000, [pl('magic', 150), ['ancient_cog', 25]], { 'offline.hours': 6 }, '+6 hours offline']]),
  room('kitchen', 'Kitchen', 'kitchen', 12, 'Copper pans in order of size and regret.', [
    ['Cook Fire', 12, 1200, [pl('pine', 30), ['iron_bar', 8]], { 'success.cooking': 3 }, '+3% cooking success'], ['Bread Oven', 30, 9500, [pl('oak', 40), ['steel_bar', 10]], { 'success.cooking': 6, 'food.heal': 3 }, '+6% cooking success, food heals 3% more'], ['Range', 52, 80000, [pl('maple', 50), ['adamantite_bar', 10]], { 'success.cooking': 9, 'food.heal': 6 }, '+9% cooking success, food heals 6% more'], ['Banquet Kitchen', 74, 560000, [pl('magic', 60), ['runic_bar', 15]], { 'success.cooking': 12, 'food.heal': 9 }, '+12% cooking success, food heals 9% more'], ['Kitchen of Plenty', 92, 3200000, [pl('magic', 140), ['starfruit', 20]], { 'success.cooking': 15, 'food.heal': 15, 'double.cooking': 5 }, '+15% cooking success, food heals 15% more, +5% double dishes']]),
  room('workshop', 'Workshop', 'workshop', 16, 'Every tool on its hook, except the one you need.', [
    ['Bench', 16, 1800, [pl('oak', 20), ['iron_bar', 12]], { 'speed.artisan': 1 }, 'Artisan skills 1% faster'], ['Anvil and Bench', 34, 14000, [pl('oak', 50), ['steel_bar', 20]], { 'speed.artisan': 2 }, 'Artisan skills 2% faster'], ['Full Workshop', 56, 110000, [pl('maple', 60), ['adamantite_bar', 15]], { 'speed.artisan': 3, 'save.smithing': 2 }, 'Artisan skills 3% faster, 2% to keep smithing materials'], ['Master Workshop', 77, 720000, [pl('magic', 70), ['dragon_bar', 15]], { 'speed.artisan': 4, 'save.smithing': 3 }, 'Artisan skills 4% faster, 3% to keep smithing materials'], ['The Perfect Bench', 95, 3900000, [pl('magic', 160), ['celestial_bar', 15]], { 'speed.artisan': 6, 'double.all': 2 }, 'Artisan skills 6% faster, +2% double yields']]),
  room('vault', 'Vault', 'vault', 18, 'It is not hoarding if there is a door on it.', [
    ['Cellar', 18, 2200, [pl('oak', 25), ['iron_bar', 15]], { 'bank.slots': 10 }, '+10 bank slots'], ['Strongroom', 38, 19000, [pl('oak', 60), ['steel_bar', 25]], { 'bank.slots': 20 }, '+20 bank slots'], ['Vault', 58, 140000, [pl('maple', 65), ['adamantite_bar', 20]], { 'bank.slots': 35, 'gold.all': 1 }, '+35 bank slots, +1% gold'], ['Deep Vault', 78, 860000, [pl('magic', 75), ['ancient_bar', 12]], { 'bank.slots': 50, 'gold.all': 2 }, '+50 bank slots, +2% gold'], ['Dragon’s Vault', 96, 4400000, [pl('magic', 170), ['dragon_scale', 30]], { 'bank.slots': 75, 'gold.all': 5 }, '+75 bank slots, +5% gold']]),
  room('garden', 'Garden', 'garden', 14, 'Two rows of carrots and a gate that sticks.', [
    ['Kitchen Garden', 14, 1500, [pl('pine', 35), ['compost', 20]], { 'farm.yield': 3 }, '+3% harvests'], ['Herb Garden', 32, 12000, [pl('oak', 40), ['rich_compost', 10]], { 'farm.yield': 6 }, '+6% harvests'], ['Walled Garden', 54, 95000, [pl('maple', 45), ['rich_compost', 25]], { 'farm.yield': 9, 'xp.farming': 3 }, '+9% harvests, +3% Farming experience'], ['Glasshouse', 75, 620000, [pl('magic', 50), ['diamond', 6]], { 'farm.yield': 13, 'xp.farming': 5 }, '+13% harvests, +5% Farming experience'], ['Garden of the First Empress', 94, 3300000, [pl('magic', 130), ['voidlotus', 12]], { 'farm.yield': 20, 'xp.farming': 8 }, '+20% harvests, +8% Farming experience']]),
  room('library', 'Library', 'library', 24, 'Nine hundred books and one very good chair.', [
    ['Bookshelf', 24, 4000, [pl('oak', 35), ['linen', 10]], { 'mastery.all': 2 }, '+2% mastery experience'], ['Study', 42, 32000, [pl('maple', 35), ['silk', 10]], { 'mastery.all': 4 }, '+4% mastery experience'], ['Library', 60, 190000, [pl('maple', 80), ['relic_4', 1]], { 'mastery.all': 6 }, '+6% mastery experience'], ['Great Library', 80, 980000, [pl('magic', 80), ['relic_7', 1]], { 'mastery.all': 9 }, '+9% mastery experience'], ['Library of the Court', 97, 4900000, [pl('magic', 180), ['relic_15', 1]], { 'mastery.all': 14 }, '+14% mastery experience']]),
  room('shrine', 'Shrine', 'shrine', 26, 'Quiet enough to hear the candles.', [
    ['Alcove', 26, 5000, [pl('oak', 35), ['silver_bar', 10]], { 'xp.prayer': 5 }, '+5% Prayer experience'], ['Chapel', 44, 38000, [pl('maple', 40), ['gold_bar', 15]], { 'xp.prayer': 10, 'prayer.cost': -3 }, '+10% Prayer experience, prayers cost 3% less'], ['Shrine', 62, 210000, [pl('maple', 85), ['ancient_bones', 30]], { 'xp.prayer': 15, 'prayer.cost': -6 }, '+15% Prayer experience, prayers cost 6% less'], ['Sanctum', 82, 1100000, [pl('magic', 85), ['spirit_rune', 200]], { 'xp.prayer': 20, 'prayer.cost': -9 }, '+20% Prayer experience, prayers cost 9% less'], ['Sanctum of the Ninth', 98, 5200000, [pl('magic', 180), ['star_fragment', 25]], { 'xp.prayer': 30, 'prayer.cost': -14, 'hp.pct': 3 }, '+30% Prayer experience, prayers cost 14% less, +3% health']]),
  room('trophy', 'Trophy Hall', 'trophy', 30, 'Put your rarest finds on show. Each one on display gives +0.5% rare find.', [
    ['Mantelpiece', 30, 7000, [pl('oak', 45), ['beast_fang', 10]], { 'trophy.slots': 2 }, '2 display stands'], ['Gallery', 47, 48000, [pl('maple', 45), ['gold_bar', 15]], { 'trophy.slots': 4 }, '4 display stands'], ['Trophy Hall', 65, 260000, [pl('maple', 90), ['dragon_scale', 5]], { 'trophy.slots': 6, 'dmg.boss': 2 }, '6 display stands, +2% damage to bosses'], ['Hall of Heroes', 84, 1300000, [pl('magic', 90), ['ancient_bar', 20]], { 'trophy.slots': 8, 'dmg.boss': 4 }, '8 display stands, +4% damage to bosses'], ['Hall of Legends', 99, 6000000, [pl('magic', 200), ['voidstone', 3]], { 'trophy.slots': 12, 'dmg.boss': 7 }, '12 display stands, +7% damage to bosses']]),
  room('menagerie', 'Menagerie', 'menagerie', 20, 'Everyone gets a bed. Nobody uses them.', [
    ['Basket by the Fire', 20, 3000, [pl('oak', 30), ['wheat', 60]], { 'pet.xp': 10 }, 'Pets learn 10% faster'], ['Kennels', 40, 26000, [pl('oak', 65), ['pelt_boarhide', 8]], { 'pet.xp': 20, 'pet.chance': 5 }, 'Pets learn 20% faster, +5% chance to find them'], ['Menagerie', 59, 160000, [pl('maple', 70), ['pelt_direhide', 8]], { 'pet.xp': 35, 'pet.chance': 10, 'pet.slots': 1 }, 'Pets learn 35% faster, +10% chance to find them, and a second pet can follow you'], ['Grand Menagerie', 79, 900000, [pl('magic', 75), ['pelt_wyrmhide', 12]], { 'pet.xp': 50, 'pet.chance': 15, 'pet.slots': 1 }, 'Pets learn 50% faster, +15% chance to find them'], ['Ark', 97, 4600000, [pl('magic', 175), ['pelt_voidhide', 6]], { 'pet.xp': 80, 'pet.chance': 25, 'pet.slots': 2 }, 'Pets learn 80% faster, +25% chance to find them, and a third pet can follow you']]),
]
export const ROOM = Object.fromEntries(ROOMS.map((r) => [r.id, r])) as Record<string, Room>

// ---------------------------------------------------------------- talents: one point every 10 combat+skill milestones, see engine
const t = (id: string, name: string, path: Talent['path'], at: [number, number], max: number, mods: Mods, text: string, needs?: string, keystone = false): Talent => ({ id, name, path, at, max, mods, text, needs, keystone, icon: `talents/${id}` })
export const TALENTS: Talent[] = [
  t('steady', 'Steady Hands', 'artisan', [1, 0], 5, { 'speed.artisan': 1 }, 'Artisan skills are 1% faster', undefined),
  t('thrift', 'Thrift', 'artisan', [2, -1], 5, { 'save.all': 0.8 }, '+0.8% chance to keep your materials', 'steady'),
  t('green', 'Green Fingers', 'artisan', [2, 1], 5, { 'speed.gathering': 1 }, 'Gathering is 1% faster', 'steady'),
  t('abundance', 'Abundance', 'artisan', [3, 1], 5, { 'double.all': 0.8 }, '+0.8% double yields', 'green'),
  t('scholar', 'Scholar', 'artisan', [3, -1], 5, { 'xp.all': 0.8 }, '+0.8% experience', 'thrift'),
  t('mastermind', 'Mastermind', 'artisan', [4, 0], 5, { 'mastery.all': 3 }, '+3% mastery experience', 'scholar'),
  t('perpetual', 'Perpetual Motion', 'artisan', [5, 0], 1, { 'speed.all': 4, 'offline.hours': 4 }, 'Everything is 4% faster and you gain 4 hours of offline progress', 'mastermind', true),
  t('edge', 'Keen Edge', 'warlord', [1, 0], 5, { 'dmg.all': 1 }, '+1% damage', undefined),
  t('focus', 'Focus', 'warlord', [2, -1], 5, { 'acc.all': 1.5 }, '+1.5% accuracy', 'edge'),
  t('savage', 'Savagery', 'warlord', [2, 1], 5, { crit: 1 }, '+1% critical chance', 'edge'),
  t('tempo', 'Tempo', 'warlord', [3, 1], 5, { atkspeed: 0.8 }, '+0.8% attack speed', 'savage'),
  t('hunter', 'Lantern Oath', 'warlord', [3, -1], 5, { 'dmg.slayer': 2, 'slayer.marks': 3 }, '+2% damage on contracts, +3% Slayer Marks', 'focus'),
  t('giant', 'Giant-Killer', 'warlord', [4, 0], 5, { 'dmg.boss': 2 }, '+2% damage to bosses', 'tempo'),
  t('ruin', 'Ruin', 'warlord', [5, 0], 1, { 'dmg.all': 5, crit: 5 }, '+5% damage and +5% critical chance', 'giant', true),
  t('hide', 'Thick Hide', 'warden', [1, 0], 5, { 'def.all': 2 }, '+2% defence', undefined),
  t('vigour', 'Vigour', 'warden', [2, -1], 5, { 'hp.pct': 1.2 }, '+1.2% health', 'hide'),
  t('mend', 'Mending', 'warden', [2, 1], 5, { regen: 8, 'food.heal': 1.5 }, '+8% regeneration, food heals 1.5% more', 'hide'),
  t('stalwart', 'Stalwart', 'warden', [3, -1], 5, { dr: 0.6 }, '0.6% damage reduction', 'vigour'),
  t('fortune', 'Fortune', 'warden', [3, 1], 5, { rare: 1.2, 'gold.all': 1 }, '+1.2% rare find, +1% gold', 'mend'),
  t('faithful', 'Faithful', 'warden', [4, 0], 5, { 'prayer.cost': -3, 'faith.max': 10 }, 'Prayers cost 3% less, +10 faith', 'stalwart'),
  t('unbroken', 'Unbroken', 'warden', [5, 0], 1, { 'second.wind': 1, dr: 3 }, 'Once per battle, a killing blow leaves you at 30% health instead. 3% damage reduction', 'faithful', true),
]
export const TALENT = Object.fromEntries(TALENTS.map((x) => [x.id, x])) as Record<string, Talent>

// ---------------------------------------------------------------- achievements
export const ACHIEVEMENTS: Achievement[] = []
type G = Achievement['group']
const a = (id: string, name: string, text: string, group: G, icon: string, stat: string, goal: number, points: number, title?: string, hidden = false) => ACHIEVEMENTS.push({ id, name, text, group, icon, stat, goal, points, title, hidden })
const ladder = (id: string, stat: string, group: G, icon: string, text: (n: string) => string, rungs: [number, string, number, string?][]) => rungs.forEach(([goal, name, pts, title], i) => a(`${id}_${i + 1}`, name, text(goal.toLocaleString('en-GB')), group, icon, stat, goal, pts, title))
ladder('total', 'total', 'Skilling', 'items/tome_of_wards', (n) => `Reach total level ${n}`, [[50, 'Finding Your Feet', 5], [150, 'Local Hero', 10], [400, 'Journeyman', 15, 'the Journeyman'], [800, 'Adept', 25, 'the Adept'], [1300, 'Expert', 40, 'the Expert'], [1900, 'Master of Many', 60, 'the Many-Skilled'], [SKILLS.length * 99, 'Eternal', 150, 'the Eternal'], [5400, 'Past the Horizon', 200], [7400, 'There Is No More Map', 500, 'the Unending']])
ladder('max99', 'nines', 'Skilling', 'items/talent_star', (n) => `Reach level 99 in ${n} skill${n === '1' ? '' : 's'}`, [[1, 'Ninety-Nine', 40, 'the Accomplished'], [5, 'Five Capes', 80], [15, 'Wardrobe Problem', 120, 'the Renowned'], [25, 'A Cape for Every Occasion', 180], [SKILLS.length, 'Everything, Mastered', 300, 'of Eternity']])
ladder('max200', 'peaks', 'Skilling', 'items/firstlight', (n) => `Reach level 200 in ${n} skill${n === '1' ? '' : 's'}`, [[1, 'Two Hundred', 100, 'the Legendary'], [5, 'Armed for Every Occasion', 200], [SKILLS.length, 'Nothing Left to Prove', 1000, 'the Last Word']])
ladder('sky', 'lit', 'Exploration', 'items/star_fragment', (n) => `Put ${n} star${n === '1' ? '' : 's'} back in the sky`, [[1, 'First Light', 5], [18, 'Three Shapes You Know', 15], [50, 'Navigator', 40, 'the Navigator'], [SKY_STARS, 'The Sky, Mended', 150, 'the Skymender']])
ladder('lett', 'letters', 'Exploration', 'items/scroll', (n) => `Find ${n} of the eight letters`, [[1, 'You Have Post', 10], [4, 'Familiar Handwriting', 30], [8, 'Yours, Always', 80, 'the Ninth']])
ladder('voy', 'voyages', 'Exploration', 'items/sea_chart', (n) => `Finish ${n} voyage${n === '1' ? '' : 's'}`, [[1, 'She Floats', 10], [25, 'Salt in Everything', 30, 'the Salted'], [120, 'The Sea Knows Your Name', 80, 'the Old Salt']])
ladder('curio', 'curios', 'Exploration', 'items/spyglass', (n) => `Bring home ${n} keepsake${n === '1' ? '' : 's'}`, [[1, 'Something for the Mantelpiece', 10], [5, 'The Shelf Is Getting Full', 40], [VOYAGES.length, 'One of Everything', 150, 'of the Seven Shelves']])
ladder('fair', 'medalsNow', 'Legacy', 'items/fair_ticket', (n) => `Hold medals worth ${n} at the fair: one for bronze, two for silver, three for gold`, [[1, 'Roll Up', 5], [8, 'Regular at the Fair', 20], [16, 'They Have Moved the Prizes Up a Shelf', 50, 'the Showstopper'], [GAMES.length * 3, 'Banned from the Coconuts', 150, 'Best in Show']])
ladder('job', 'jobs', 'Legacy', 'items/guild_seal', (n) => `Finish ${n} guild request${n === '1' ? '' : 's'}`, [[1, 'Paid-Up Member', 5], [50, 'On the Committee', 25], [400, 'Portrait in the Hallway', 100, 'of Good Standing']])
ladder('rank', 'guildranks', 'Legacy', 'items/guild_seal', (n) => `Earn ${n} promotions across the four guilds`, [[4, 'Moving Up', 10], [16, 'Four Different Hats', 60], [36, 'All of the Hats', 250, 'of the Four Guilds']])
ladder('work', 'works', 'Legacy', 'items/nails', (n) => `Finish ${n} work${n === '1' ? '' : 's'} in the nine kingdoms`, [[1, 'One Good Nail', 5], [9, 'Handy', 20], [27, 'Scaffolding', 60, 'the Builder'], [54, 'It Is Starting to Look Like Something', 150], [81, 'Four Hundred Years of Tidying', 600, 'of the Nine Kingdoms']])
ladder('realm', 'kingdoms', 'Legacy', 'items/crown_of_scrap', (n) => `Restore ${n} kingdom${n === '1' ? '' : 's'}`, [[1, 'The Lights Are On', 30], [3, 'Good Neighbours', 80], [6, 'A Map Worth Folding', 180], [9, 'Nine for Nine', 500]])
ladder('page', 'pages', 'Legacy', 'items/sea_chart', (n) => `Fill ${n} page${n === '1' ? '' : 's'} of the almanac`, [[1, 'A Date to Remember', 15], [4, 'Four Seasons', 50], [12, 'Every Month There Is', 150], [24, 'Twice Round the Sun', 300], [60, 'You Are Still Here. So Am I', 800, 'Five Years Running']])
ladder('beast', 'huntbest', 'Combat', 'items/slayers_ring', (n) => `Win the Great Hunt at rank ${n}`, [[1, 'The Size of the Footprint', 10], [10, 'It Has Started Avoiding You', 40], [25, 'Bring a Bigger Wall', 100], [50, 'Something Older', 250], [100, 'There Is Always Another One', 800]])
ladder('troph', 'trophies', 'Combat', 'items/slayer_mark', (n) => `Take ${n} trophies on the Great Hunt`, [[25, 'Needs Another Shelf', 20], [250, 'Needs Another House', 100], [2500, 'Needs Another Hobby', 500]])
ladder('laurel', 'laurels', 'Skilling', 'items/talent_star', (n) => `Earn ${n} laurel${n === '1' ? '' : 's'} past level 200`, [[1, 'And Then Some', 80], [10, 'Resting on Them', 200], [37, 'A Hedge, at This Point', 500], [200, 'An Orchard', 1500, 'the Evergreen']])
ladder('dawn', 'dawns', 'Skilling', 'items/last_lantern', (n) => `Start a level 99 skill again ${n === '1' ? 'for the first time' : `${n} times in all`}`, [[1, 'Once More, from the Top', 80, 'the Twice-Begun'], [5, 'Early Riser', 150], [20, 'The Sun Does It Every Day', 300, 'the Dawnbringer'], [60, 'Again, Again', 600], [SKILLS.length * DAWNS, 'What Was the First Time Like?', 2500, 'Who Began Again']])
ladder('sig', 'pressed', 'Skilling', 'items/glass_orb', (n) => `Press sigils into the Enchanter’s Table ${n} time${n === '1' ? '' : 's'}`, [[1, 'A Good Impression', 5], [20, 'It Is Starting to Hum', 30], [60, 'Do Not Lean on the Table', 120, 'the Runebound']])
ladder('note', 'notes', 'Combat', 'monsters/meadow_rat', (n) => `Write ${n} field notes`, [[10, 'Dear Diary', 5], [100, 'A Second Notebook', 30], [250, 'They Know You by Sight', 90, 'the Beast-Friend'], [NOTE_TOTAL, 'The Whole Book', 400, 'Who Wrote the Book']])
ladder('plan', 'plans', 'Skilling', 'items/treasure_map_1', (n) => `Finish ${n} plan${n === '1' ? '' : 's'}`, [[1, 'It Came Together', 5], [50, 'Master Planner', 30, 'the Planner']])
for (const s of SKILLS) a(`sk_${s.id}`, `${s.name} 99`, `Reach level 99 ${s.name}`, 'Skilling', `skills/${s.id}`, `level:${s.id}`, 99, 30)
ladder('actions', 'actions', 'Skilling', 'items/steel_pickaxe', (n) => `Finish ${n} actions`, [[100, 'Busy Hands', 5], [5000, 'Creature of Habit', 10], [50000, 'Clockwork', 25], [500000, 'Tireless', 60, 'the Tireless']])
ladder('crops', 'harvests', 'Skilling', 'items/pumpkin', (n) => `Harvest ${n} crops`, [[1, 'First Fruits', 5], [50, 'Green Thumb', 15], [500, 'Lord of the Land', 40, 'the Green']])
ladder('mast', 'mastery99', 'Mastery', 'items/talent_star', (n) => `Reach mastery 99 in ${n} ${n === '1' ? 'activity' : 'activities'}`, [[1, 'Gilded', 20], [10, 'Ten Times Gilded', 40, 'the Gilded'], [50, 'Midas', 100], [150, 'No Rough Edges', 250, 'the Perfect']])
ladder('mlev', 'masteryTotal', 'Mastery', 'items/tome_of_curses', (n) => `Earn ${n} mastery levels in all`, [[50, 'Practice', 5], [500, 'Repetition', 15], [3000, 'Muscle Memory', 40], [12000, 'Second Nature', 100]])
ladder('pool', 'pools', 'Mastery', 'items/healing_draught', (n) => `Fill ${n} mastery pool${n === '1' ? '' : 's'} to 95%`, [[1, 'Full Measure', 25], [10, 'Overflowing', 90]])
ladder('kills', 'kills', 'Combat', 'items/steel_scimitar', (n) => `Defeat ${n} monsters`, [[10, 'First Blood', 5], [500, 'Monster Hunter', 10], [5000, 'Scourge', 25, 'the Scourge'], [50000, 'Extinction Event', 80, 'the Reaper']])
ladder('best', 'bestiary', 'Combat', 'monsters/goblin_scrapper', (n) => `Defeat ${n} different kinds of monster`, [[10, 'Bestiary Begun', 10], [35, 'Field Naturalist', 25], [MONSTERS.length - BOSSES.length, 'Complete Bestiary', 80, 'the Naturalist']])
ladder('boss', 'bossKinds', 'Combat', 'monsters/scrap_king', (n) => `Defeat ${n} different boss${n === '1' ? '' : 'es'}`, [[1, 'Regicide', 10], [5, 'Trophy Hunter', 25], [10, 'Giantslayer', 50, 'the Giantslayer'], [BOSSES.length, 'Nothing Left to Fear', 150, 'the Fearless']])
for (const b of BOSSES) a(`b_${b.id}`, b.boss!.secret ? 'A Secret Meeting' : `${b.name} Defeated`, `Defeat ${b.name}, ${b.boss!.title}`, 'Combat', `monsters/${b.id}`, `kill:${b.id}`, 1, 10 + Math.round(b.level / 4), undefined, b.boss!.secret)
for (const b of BOSSES) a(`bm_${b.id}`, `${b.name}, Again`, `Defeat ${b.name} 50 times`, 'Combat', `monsters/${b.id}`, `kill:${b.id}`, 50, 25, undefined, b.boss!.secret)
ladder('slay', 'contracts', 'Combat', 'items/slayers_ring', (n) => `Finish ${n} slayer contract${n === '1' ? '' : 's'}`, [[1, 'Under Contract', 5], [25, 'Reliable', 15], [150, 'The Order’s Best', 50, 'of the Lantern']])
ladder('dun', 'dungeons', 'Combat', 'dungeons/warrens', (n) => `Clear ${n} dungeon${n === '1' ? '' : 's'}`, [[1, 'Going Down', 10], [25, 'Delver', 25], [100, 'Deep Delver', 60, 'the Delver']])
ladder('stair', 'endless', 'Combat', 'dungeons/endless', (n) => `Reach floor ${n} of the Endless Stair`, [[10, 'Out of Breath', 10], [25, 'Head for Heights', 25], [50, 'Thin Air', 60], [100, 'No Last Step', 150, 'the Ascendant']])
a('deathless', 'Deathless', 'Defeat a boss without eating', 'Combat', 'items/aegis_of_dawn', 'noeat', 1, 40, 'the Unfed', true)
ladder('reg', 'regions', 'Exploration', 'items/treasure_map_1', (n) => `Unlock ${n} regions`, [[2, 'Over the Hill', 5], [6, 'Wayfarer', 15, 'the Wayfarer'], [10, 'Far Traveller', 30], [REGIONS.length, 'Every Corner', 80, 'the Worldwalker']])
ladder('sec', 'secrets', 'Exploration', 'items/hour_key', (n) => `Discover ${n} hidden place${n === '1' ? '' : 's'}`, [[1, 'What Is This?', 5], [15, 'Off the Map', 25], [REGIONS.length * 3, 'Nothing Hidden', 100, 'the Cartographer']])
for (const r of REGIONS) a(`sv_${r.id}`, `${r.name}, Charted`, `Survey all of ${r.name}`, 'Exploration', `regions/${r.id}`, `survey:${r.id}`, 100, 8 + r.no * 2)
ladder('maps', 'caskets', 'Exploration', 'items/casket_3', (n) => `Open ${n} casket${n === '1' ? '' : 's'}`, [[1, 'X Marks It', 5], [25, 'Treasure Hunter', 20], [200, 'Dragon’s Share', 60, 'the Fortunate']])
ladder('exp', 'expeditions', 'Exploration', 'items/drowned_compass', (n) => `Complete ${n} expedition${n === '1' ? '' : 's'}`, [[1, 'They Came Back', 5], [30, 'Expedition Leader', 25], [150, 'The World Is Small', 60]])
ladder('log', 'log', 'Collection', 'items/tome_of_storms', (n) => `Discover ${n} different items`, [[50, 'Magpie', 5], [150, 'Collector', 15], [300, 'Curator', 40, 'the Curator'], [480, 'Museum Piece', 80], [750, 'There Is a Waiting List for the Museum', 150]])
ladder('uniq', 'uniques', 'Collection', 'items/winterfang', (n) => `Find ${n} unique${n === '1' ? '' : 's'}`, [[1, 'One of a Kind', 10], [10, 'Ten of a Kind', 30], [25, 'Armoury of Legends', 70, 'the Legendary'], [UNIQUE_IDS.length, 'Every Last One', 300, 'the Completionist']])
ladder('relic', 'relics', 'Collection', 'items/relic_17', (n) => `Unearth ${n} different relics`, [[1, 'Older Than You', 5], [9, 'Half a Museum', 30], [RELICS.length, 'The Whole Story', 100, 'the Antiquarian']])
ladder('pet', 'pets', 'Collection', 'pets/pet_ember_fox', (n) => `Befriend ${n} pet${n === '1' ? '' : 's'}`, [[1, 'New Friend', 10], [8, 'Full House', 30], [PETS.length, 'Noah', 200, 'the Beloved']])
ladder('gold', 'goldEarned', 'Legacy', 'items/gold', (n) => `Earn ${n} gold in all`, [[1000, 'Pocket Money', 5], [100000, 'Comfortable', 10], [5000000, 'Wealthy', 30, 'the Wealthy'], [250000000, 'The Fourth Jarl', 100, 'the Opulent']])
ladder('quest', 'quests', 'Legacy', 'items/tome_of_ancients', (n) => `Complete ${n} quest${n === '1' ? '' : 's'}`, [[1, 'A Favour', 5], [10, 'Known to Be Helpful', 20], [25, 'Pillar of the Realm', 60, 'the Helpful'], [60, 'Everybody’s Friend', 100, 'Everybody’s Friend'], [120, 'They Named a Bench After You', 180, 'Who Has a Bench'], [QUESTS.length, 'Nothing Left to Ask', 400, 'Who Helped Everyone']])
a('act2', 'The Uncounted', 'Finish the second story', 'Legacy', 'items/star_fragment', 'quest:act2_10', 1, 200, 'the Counted')
a('main', 'The Meridian', 'Finish the main story', 'Legacy', 'items/meridian_shard', 'quest:main_12', 1, 150, 'the Echo')
ladder('house', 'rooms', 'Legacy', 'rooms/hearth', (n) => `Build or improve rooms ${n} times`, [[1, 'A Roof', 5], [15, 'Home Improvement', 25], [50, 'Finished, Finally', 120, 'the Settled']])
ladder('daily', 'dailies', 'Legacy', 'items/season_token', (n) => `Finish ${n} daily tasks`, [[1, 'Today’s Work', 5], [30, 'Regular', 15], [200, 'Dependable', 50, 'the Dependable']])
a('burn', 'Crispy', 'Burn 100 meals', 'Legacy', 'items/ash', 'burnt', 100, 10, 'the Smoky', true)
a('caught', 'Not Very Sneaky', 'Be caught stealing 100 times', 'Legacy', 'monsters/moor_bandit', 'caught', 100, 10, 'the Obvious', true)
a('died', 'It Happens', 'Be defeated 10 times', 'Legacy', 'monsters/barrow_skeleton', 'deaths', 10, 5, 'the Persistent', true)
export const ACHIEVEMENT = Object.fromEntries(ACHIEVEMENTS.map((x) => [x.id, x])) as Record<string, Achievement>
void CROPS
export const DUNGEONS_META = DUNGEONS.length

// ---------------------------------------------------------------- season: free, cosmetic first, and nothing ever resets your account
export interface SeasonTier { tier: number; name: string; icon: string; items?: Qty[]; gold?: number; tokens?: number; title?: string; frame?: string; banner?: string; pet?: string; star?: number }
export const SEASON = { id: 'embers', name: 'Season of Embers', tag: 'The old fires are being lit again, one hearth at a time.', perTier: 1000, tiers: 30 }
const sN = (tier: number, name: string, icon: string, more: Partial<SeasonTier>): SeasonTier => ({ tier, name, icon, ...more })
export const TRACK: SeasonTier[] = [
  sN(1, '20 Ember Tokens', 'items/season_token', { tokens: 20 }), sN(2, 'Gatherer’s Tonics', 'items/gatherers_tonic', { items: [['gatherers_tonic', 5]] }), sN(3, 'Purse of 2,500 gold', 'items/gold', { gold: 2500 }), sN(4, 'Weathered Caskets', 'items/casket_1', { items: [['casket_1', 3]] }), sN(5, 'Title: the Kindled', 'season/title', { title: 'the Kindled' }),
  sN(6, '30 Ember Tokens', 'items/season_token', { tokens: 30 }), sN(7, 'Honey Cakes', 'items/honey_cake', { items: [['honey_cake', 15]] }), sN(8, 'Ember Frame', 'season/frame_ember', { frame: 'ember' }), sN(9, 'Saplings', 'items/maple_sapling', { items: [['maple_sapling', 3], ['apple_sapling', 3]] }), sN(10, 'Talent Star', 'items/talent_star', { star: 1 }),
  sN(11, 'Purse of 25,000 gold', 'items/gold', { gold: 25000 }), sN(12, 'Scholar’s Elixirs', 'items/scholars_elixir', { items: [['scholars_elixir', 5]] }), sN(13, 'Gilded Caskets', 'items/casket_2', { items: [['casket_2', 3]] }), sN(14, '40 Ember Tokens', 'items/season_token', { tokens: 40 }), sN(15, 'Hearthlight Banner', 'season/banner_hearth', { banner: 'hearth' }),
  sN(16, 'Prayer Draughts', 'items/prayer_potion', { items: [['prayer_potion', 10]] }), sN(17, 'Bloodstained Map', 'items/treasure_map_3', { items: [['treasure_map_3', 2]] }), sN(18, 'Purse of 80,000 gold', 'items/gold', { gold: 80000 }), sN(19, 'Bottled Luck', 'items/luck_potion', { items: [['luck_potion', 4]] }), sN(20, 'Title: the Ashwalker', 'season/title', { title: 'the Ashwalker' }),
  sN(21, '50 Ember Tokens', 'items/season_token', { tokens: 50 }), sN(22, 'Bloodstained Caskets', 'items/casket_3', { items: [['casket_3', 2]] }), sN(23, 'Heroes’ Feasts', 'items/heroes_feast', { items: [['heroes_feast', 8]] }), sN(24, 'Phoenix Frame', 'season/frame_phoenix', { frame: 'phoenix' }), sN(25, 'Talent Star', 'items/talent_star', { star: 1 }),
  sN(26, 'Purse of 250,000 gold', 'items/gold', { gold: 250000 }), sN(27, 'Impossible Casket', 'items/casket_4', { items: [['casket_4', 1]] }), sN(28, '80 Ember Tokens', 'items/season_token', { tokens: 80 }), sN(29, 'Title: Ember-Eternal', 'season/title', { title: 'the Ember-Eternal' }), sN(30, 'Sol, the Phoenix', 'pets/pet_phoenix', { pet: 'sol' }),
]
/** Cosmetics bought with Ember Tokens. No power is sold here. */
export interface Cosmetic { id: string; kind: 'frame' | 'banner' | 'title'; name: string; icon: string; price: number }
export const COSMETICS: Cosmetic[] = [
  { id: 'iron', kind: 'frame', name: 'Iron Frame', icon: 'season/frame_iron', price: 20 }, { id: 'verdant', kind: 'frame', name: 'Verdant Frame', icon: 'season/frame_verdant', price: 40 }, { id: 'frost', kind: 'frame', name: 'Frost Frame', icon: 'season/frame_frost', price: 60 }, { id: 'void', kind: 'frame', name: 'Void Frame', icon: 'season/frame_void', price: 90 },
  { id: 'coast', kind: 'banner', name: 'Saltmarrow Banner', icon: 'regions/coast', price: 25 }, { id: 'frostveil', kind: 'banner', name: 'Northern Lights Banner', icon: 'regions/frostveil', price: 45 }, { id: 'cinderforge', kind: 'banner', name: 'Caldera Banner', icon: 'regions/cinderforge', price: 45 }, { id: 'skyreach', kind: 'banner', name: 'Skyreach Banner', icon: 'regions/skyreach', price: 70 },
  { id: 'the Wanderer', kind: 'title', name: 'Title: the Wanderer', icon: 'season/title', price: 15 }, { id: 'the Unlikely', kind: 'title', name: 'Title: the Unlikely', icon: 'season/title', price: 30 }, { id: 'Friend of Pigs', kind: 'title', name: 'Title: Friend of Pigs', icon: 'season/title', price: 40 },
]
export const FRAMES: Record<string, { name: string; colours: [string, string, string] }> = {
  plain: { name: 'Traveller’s Frame', colours: ['#8a6a3a', '#d8b878', '#4a3418'] }, iron: { name: 'Iron Frame', colours: ['#6a7078', '#c8d0d8', '#30343a'] }, verdant: { name: 'Verdant Frame', colours: ['#3f7a3a', '#a8e070', '#1c3a1c'] }, frost: { name: 'Frost Frame', colours: ['#4a8ac0', '#d0f0ff', '#1c3a5a'] }, void: { name: 'Void Frame', colours: ['#5a28a0', '#d090ff', '#200c3a'] },
  starlit: { name: 'Starlit Frame', colours: ['#3f62c8', '#eaf4ff', '#142050'] }, cinder: { name: 'Cinder Frame', colours: ['#a01c10', '#ff9a40', '#2a0806'] }, rime: { name: 'Rime Frame', colours: ['#86b8dc', '#ffffff', '#2c4c70'] }, lamplit: { name: 'Lamplit Frame', colours: ['#c8842a', '#ffe7a0', '#4a2808'] },
  ember: { name: 'Ember Frame', colours: ['#b0481c', '#ffc060', '#4a1808'] }, phoenix: { name: 'Phoenix Frame', colours: ['#d06a18', '#fff0a0', '#7a1808'] },
}
