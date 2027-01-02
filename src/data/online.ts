/**
 * Where the Hi Scores live: the address of a Supabase project that has had server/hiscores.sql run in it, and its publishable key.
 * Both are meant to be seen; the key only lets somebody call the functions in that file, which check everything they are given.
 * While either is empty there is no Hi Scores page and nothing is ever sent anywhere.
 */
export const HISCORES = { url: 'https://pcogllsgqunzhyeafifl.supabase.co', key: 'sb_publishable_MbK1vZw0BKl8YyZsCugEqA_Mw3FyRjg' }

/** the boards besides the skills: what is counted, and what it is counted in */
export interface Deed { id: string; name: string; unit: string; icon: string; blurb: string }
export const DEEDS: Deed[] = [
  { id: 'bosses', name: 'Bosses beaten', unit: 'bosses', icon: 'items/crown_of_scrap', blurb: 'Every one of them, every time.' },
  { id: 'hunt', name: 'Great Hunt', unit: 'rank', icon: 'items/slayers_ring', blurb: 'The best rank ever won. There is no last one.' },
  { id: 'trials', name: 'Eternal Trials', unit: 'floor', icon: 'nav/trials', blurb: 'The highest floor ever cleared, out of a hundred.' },
  { id: 'quests', name: 'Quests', unit: 'quests', icon: 'items/scroll', blurb: 'People helped, one way or another.' },
  { id: 'works', name: 'Kingdom works', unit: 'works', icon: 'items/meridian_shard', blurb: 'What has been put back where it stood.' },
  { id: 'points', name: 'Achievements', unit: 'points', icon: 'items/talent_star', blurb: 'Points for doing things on purpose, and some by accident.' },
  { id: 'log', name: 'Collection', unit: 'things', icon: 'items/tome_of_storms', blurb: 'Different things found, made or fallen over.' },
  { id: 'kills', name: 'Creatures beaten', unit: 'creatures', icon: 'items/steel_sword', blurb: 'Mostly rats. It is always mostly rats.' },
  { id: 'laurels', name: 'Laurels', unit: 'laurels', icon: 'season/cup_1', blurb: 'For carrying on after level 200.' },
  { id: 'dawns', name: 'Dawns', unit: 'dawns', icon: 'items/last_lantern', blurb: 'Finished a skill, and began it again.' },
  { id: 'arena', name: 'Pet Ring', unit: 'level', icon: 'arena/ribbon', blurb: 'The best side from the village that their pets have beaten.' },
  { id: 'medals', name: 'Fair medals', unit: 'medals', icon: 'items/fair_ticket', blurb: 'Won at the Fairground, with their own hands.' },
]
