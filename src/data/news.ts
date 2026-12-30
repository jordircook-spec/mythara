/** What has been added lately, told once on the home page to somebody who was playing before it was there. Newest first. */
export interface News { id: string; title: string; /** only once there is a clan database */ together?: true; things: { icon: string; name: string; text: string; go: [string, string?] }[] }
export const NEWS: News[] = [
  { id: 'clans', title: 'New: play together', together: true, things: [
    { icon: 'items/steel_shield', name: 'Clans', text: 'Start one, give your friends the code, and do three tasks a day together', go: ['clan'] },
    { icon: 'items/horn_whistle', name: 'Friend races', text: 'One skill, one day, and whoever learns the most', go: ['races'] },
    { icon: 'items/meridian_shard', name: 'World events', text: 'One giant goal a week, for everybody who plays', go: ['event'] },
  ] },
  { id: 'beasts', title: 'New in the game', things: [
    { icon: 'skills/taming', name: 'Taming', text: 'Make friends with the wild things, and take home what they give you', go: ['skill', 'taming'] },
    { icon: 'skills/summoning', name: 'Summoning', text: 'Call a spirit, and it fights at your side', go: ['skill', 'summoning'] },
    { icon: 'season/cup_1', name: 'Start a skill again', text: 'Reach 99, begin that skill again, and be better at it for good', go: ['skills'] },
  ] },
]
