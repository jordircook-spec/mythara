/** What has been added lately, told once on the home page to somebody who was playing before it was there. Newest first. */
export interface News { id: string; title: string; /** only once there is a clan database */ together?: true; /** only once it has raids and wars in it */ rooms?: true; things: { icon: string; name: string; text: string; go: [string, string?] }[] }
export const NEWS: News[] = [
  { id: 'glims', title: 'New: glims', things: [
    { icon: 'glims/candle_4', name: 'Lights for your gear', text: 'Small lights to set in what you wear. Each does one thing in a weapon, and another in anything else', go: ['glims'] },
    { icon: 'glims/storm_3', name: 'Bosses have the best', text: 'Anything you fight may have one about it. Bosses and dungeon chests have brighter ones', go: ['combat', 'bosses'] },
    { icon: 'people/sconce', name: 'Ask Sconce', text: 'A moth in the Whisperwood, with a jar. There are twelve patterns to find, and somebody wrote the clues on receipts', go: ['quests'] },
  ] },
  { id: 'fights', title: 'New: fights worth watching', things: [
    { icon: 'items/dragon_greatsword', name: 'Everybody fights', text: 'Your hero swings what they are really holding, and everything you meet fights back in its own way', go: ['combat'] },
    { icon: 'skills/berserking', name: 'Berserking', text: 'Every blow makes you crosser, until you stop being careful. Dulcie, who knits on the green, will show you how', go: ['skill', 'berserking'] },
    { icon: 'skills/assassination', name: 'Assassination', text: 'The first blow, before they have seen you, and the last. Ask for Lull. They are probably behind you', go: ['skill', 'assassination'] },
    { icon: 'nav/builds', name: 'The Skill Tree', text: 'Four branches, twenty-eight talents, and callings that change how you play. Changing your mind is free', go: ['builds'] },
    { icon: 'skills/mining', name: 'Specialise', text: 'At level 50 every skill has three ways to go. Mining has Deep Mining, Gem Prospecting and Crystal Extraction', go: ['builds', 'specs'] },
    { icon: 'nav/almanac', name: 'Builds', text: 'Keep up to five, one for bosses and one for the mine, and change between them with a tap', go: ['builds', 'saved'] },
  ] },
  { id: 'trials', title: 'New: the Eternal Trials', things: [
    { icon: 'nav/trials', name: 'A hundred floors', text: 'Every one harder than the last, and a Keeper on every tenth. It opens at combat level 45', go: ['trials'] },
    { icon: 'items/breakage', name: 'Ten prizes', text: 'One from each Keeper, and there is nowhere else to get them', go: ['trials'] },
    { icon: 'season/cup_1', name: 'The week’s climb', text: 'Everybody in the world starts again on Monday. Whoever gets highest gets a name for it', go: ['trials', 'week'] },
    { icon: 'season/frame_pane', name: 'Lost Property', text: 'Frames, banners and titles, for the pegs you pick up on the stairs', go: ['trials', 'lost'] },
  ] },
  { id: 'look', title: 'New: a whole new look', things: [
    { icon: 'nav/skills', name: 'Easier to get about', text: 'Pages that belong together now sit in a row along the top, one tap apart', go: ['combat'] },
    { icon: 'nav/world', name: 'A new map', text: 'The kingdoms hang in the evening sky. Drag it about, or press Whole to see all of it', go: ['world'] },
    { icon: 'nav/equipment', name: 'Your hero', text: 'Standing beside everything they are wearing', go: ['equipment'] },
  ] },
  { id: 'below', title: 'New: down the Old Well', things: [
    { icon: 'items/wishpenny', name: 'The Wishing Well', text: 'Nine quests, two new lands, and a town where it has rained pennies for two hundred years', go: ['quests'] },
    { icon: 'people/wilf', name: 'They remember', text: 'What you choose in a quest now matters, and people will talk to you about it afterwards', go: ['quests', 'people'] },
    { icon: 'items/unposted_wish', name: 'Letters', text: 'Help somebody, and one day there may be a letter. There is usually something in it', go: ['quests', 'post'] },
  ] },
  { id: 'wars', title: 'New: with your friends', rooms: true, things: [
    { icon: 'raids/horn', name: 'Raids with friends', text: 'Blow the horn, give your friends four letters, and go together', go: ['raids', 'friends'] },
    { icon: 'wars/cup_2', name: 'Clan wars', text: 'Your clan against another for a week. There is a shelf for the trophies', go: ['clan', 'war'] },
  ] },
  { id: 'raids', title: 'New in the game', things: [
    { icon: 'raids/horn', name: 'Raids', text: 'Four of you, one enormous thing, and a job for each. The village lends you three', go: ['raids'] },
    { icon: 'items/crowscarer', name: '24 new pieces', text: 'Every one of them came off something that did not want to give it up', go: ['raids', 'cart'] },
  ] },
  { id: 'paths', title: 'New in the game', things: [
    { icon: 'paths/striker', name: 'Hero paths', text: 'Knight, Ranger, Mage, or something odder. Each has its own three moves', go: ['path'] },
    { icon: 'people/hero_26', name: 'Outfits', text: '25 new ways to look, all earned by playing. You may have some already', go: ['character', 'outfits'] },
  ] },
  { id: 'callers', title: 'New in the game', things: [
    { icon: 'people/v_pedlar', name: 'Visitors at the door', text: 'Now and then somebody knocks while you play. Answer, and see what they want', go: ['door'] },
    { icon: 'arena/ribbon', name: 'The Pet Ring', text: 'Three of your pets against three of somebody else’s. Six cups to win', go: ['arena'] },
    { icon: 'rules/one', name: 'Hard modes', text: 'Start a second hero with one life, no shops, or a fierce world', go: ['heroes'] },
  ] },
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
