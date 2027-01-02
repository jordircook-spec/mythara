# Where things stand

Release 1. Counts come from `npm run validate`.

| | In the game | The full plan |
| --- | --- | --- |
| Skills | 41, each to level 200 | 42 |
| Activities | 737 | |
| Items | 1,006 | |
| Monsters | 99 | 150 |
| Bosses | 23, 4 clan giants and 10 Keepers | 20 |
| Quests | 200, 19 of them down the well | 100 |
| Spells | 38 | 60 |
| Prayers | 15 | |
| Regions | 20, two of them under the ground | 15 |
| Dungeons | 14, the Endless Stair and the Eternal Trials | |
| Expeditions | 15 | |
| Kingdoms to raise | 9, with 81 great works | |
| Fairground games | 8 | |
| Voyages | 10 | |
| Guilds | 4 | |
| Festivals | 12, one a month | |
| Shops | 30 | |
| Achievements | 358 | several hundred |
| Pets | 53, and 3 lent by the ring | |
| Visitors | 12, each with a keepsake | |
| Pet Ring | 24 rivals, 6 cups, 8 collars | |
| Hard rules | 3, to mix as you like | |
| Hero paths | 6, with 18 moves and 50 levels each | |
| Outfits | 27, beside the 12 heroes | |
| Raids | 4, with 24 pieces of gear and five stars of difficulty | |
| House rooms | 10 | |
| Constellations | 12, with 110 stars | |
| Letters | 8 to find, and 49 that come by post | |
| Choices people remember | 33, with 71 ways to go | |
| World events | 10, one a week | |
| Clan hall rooms | 8, five levels each | |

## Working

- **Skills.** Timers, queue, goals, mastery and mastery pools, milestones, capes at 99. Levels go on to 200: each one past 99 adds a permanent bonus, and 200 gives that skill's own weapon.
- **Time away.** The same rules as watching, a limit that can be raised, a report on return, and a clock that cannot be wound forward for profit.
- **Bank and gear.** Tabs, search, sort, locks, bulk selling, loadouts, 14 tiers of equipment, dismantling, sources and uses for every item.
- **Fights.** Acted out on a stage of their own (`src/ui/stage/`): 39 heroes with eight poses each and every monster with four, the weapon really being held, a look of its own for every sort of blow, spell and special ability, and still pictures for anybody who asks for less movement or has no signal.
- **Glims.** Twelve kinds of light in five strengths to set in equipment, one effect in a weapon and another in anything else. Every monster, boss and dungeon chest can give them. Three the same meld into a brighter one, and twelve patterns of three are left for players to find. They never use bank room and are never lost with the thing they were in. Four quests with Sconce.
- **Berserking and Assassination.** Two ways of fighting that are skills of their own, with six lessons each, a teacher, four quests, four weapons, a cape and a level 200 weapon.
- **The Skill Tree.** Four branches with 28 talents, twelve callings of which three can be followed, a specialisation with three ways to go for every skill at level 50, and five builds to keep and change between.
- **Fighting.** Three styles with stances, special attacks, status effects, bracing against wind-ups, automatic food, potions, spells, prayers, Slayer contracts, loot, boss times.
- **Making.** Smithing, cooking, crafting, fletching, herblore, runecrafting, firemaking, construction, tailoring, brewing, glassblowing, enchanting, tinkering, inscription.
- **The twelve newest skills.** Beekeeping, Ranching, Diving, Stargazing, Sailing, Tailoring, Brewing, Glassblowing, Enchanting, Tinkering, Inscription and Minstrelsy, each with its own things to find and make, mastery, cape, pet and level 200 weapon.
- **Taming and Summoning.** Beasts to befriend, who bring things home, and spirits who fight at your side. Both have their own cape, pet and level 200 weapon.
- **Starting again.** A skill at 99 can be begun again, up to five times, for a bonus that stays. Nothing it opened is taken away except harder work in that skill until it is relearned.
- **World.** Regions with surveys and hidden places, 200 quests with dialogue, choices and puzzles, shops with history, dungeons, expeditions, farming in real time, treasure maps.
- **Long term.** Collection log, rare drop log, boss log, relics, bestiary, achievements and titles, pets that grow, house, talents, daily and weekly tasks, seasons that reset nothing else.
- **Kingdoms.** Nine to raise, nine great works each. Each work asks for things from all over the game, and each kingdom finished gives a lasting bonus, a title and a view.
- **The Great Hunt.** One beast a week, with quirks of its own, and a rank that climbs for as long as you keep beating it. Trophies add up for good.
- **The Eternal Trials.** A hundred floors in ten galleries, from combat level 45. Each gallery has a house rule that changes the fight, and the roof has two at once. Every tenth floor has a Keeper met nowhere else, who gives one piece of equipment the first time, and gold, a casket and pegs once a week. Any gallery that has been reached can be begun again, falling costs nothing, and it carries on with the game closed. Measured with the real engine: a hero at combat 57 gets to about 35, somebody with every skill at 99 and the best gear to about 79, and only level 200 has reached the top. Each week has a favour that is the same for everybody, and a world ranking that starts empty on Monday and is kept by the database, which refuses floors nobody of that level could fight on. Pegs buy frames, banners and titles, and nothing that makes anybody stronger.
- **The Fairground.** Eight games played by hand, medals to win, and a stall that takes tickets. The first three goes a day at each tent pay.
- **The Harbour.** A ship with four parts to improve, ten voyages, and keepsakes to bring home.
- **Guilds, the Long Table, the Almanac.** Jobs that change, guests who come for supper, gear sockets with sigils, and a festival every month.
- **Laurels.** Every 20 million experience past level 200, in any skill, without end.
- **Hi Scores.** Every player who picks a name has a place overall, this week, in each skill and on ten boards for deeds, and one for each hard way to play. The rules are kept by the database, not by the game: see [docs/HISCORES.md](docs/HISCORES.md).
- **Clans.** Up to twenty friends, a name, a badge and a code. Three tasks every 24 hours, a giant every week, a hall with eight rooms, and a table of clans. The clan's work is counted by the database. There is no chat.
- **Friend races and world events.** One skill for one day against a friend, and one goal a week for everybody.
- **Visitors.** While somebody is playing there is sometimes a knock at the door. Twelve people, each with something to do together that takes under a minute. A good visit pays, a bad one costs nothing, and each friend made leaves a keepsake with a small lasting bonus. They never cover what is being done, and can be switched off.
- **The Pet Ring.** Teams of three, one turn at a time, six natures that are strong or weak against each other, two tricks for every pet. Pets are the same ones that help with skills, and their level is the same level. Ribbons are only won, and only buy collars and treats. Friends' teams are kept by the Hi Scores database.
- **More than one hero.** Up to four on a device, each with a save of their own. A new one can take on One Life, Self-Made and Fierce World, which have Hi Scores of their own. A One Life cannot be lost while the game is closed, and putting back an older save does not bring it back.
- **Hero paths.** Six, changed at any time but in a fight, and each remembers its own level. Fighting teaches them. A path gives three moves, used by themselves or by hand, a little of what it is good at with every level, and one of four parts to play: guard, striker, mender or helper. Measured at level 95 with the path finished, against ordinary creatures, a path adds between 8% and 41% to the damage done, and the ones that add least save the most food.
- **Outfits.** Twelve come from hero paths and fifteen from things done elsewhere: a hundred and twenty harvests, a lost One Life, a night's work with the game closed. They change the picture and no number.
- **Raids.** Four heroes, one giant, and rounds in which everybody chooses at once. The boss shows what is coming, and every blow has an answer that somebody in the four can give. Alone, three of eight villagers come along and choose for themselves. With friends, a room in the database has a code of four letters and keeps every choice; the fight itself is worked out by each phone from the same choices, so all of them see the same thing. A hero whose player has gone carries on by itself after 35 seconds, and any fight can be left to play itself.
- **Clan wars.** Two clans for seven days on three fronts. Points come from the work the database already counts for the clan's tasks, are averaged over the members who turned up, and count for a quarter past a thousand a day on one front, so neither size nor staying up all night decides it. A clan can be asked by name, or found by looking. After half a day of nobody, a house clan stands in, and says that it is one. There is a chest for everybody who did half an hour or more of work, whichever way it went.
- **One look, everywhere.** `src/ui/look.css` is the whole visual system: colours, lettering, and one cut-corner gold frame that every card, tab, button and sheet shares. Every page sits in a family, and its family is a row along the top, so any page is two taps away at most. 45 gold emblems, a castle banner, a gold logo, a plinth for the hero and a map of floating islands were made for it. Checked at six sizes, from the smallest iPhone to a desktop, and on a phone held sideways.
- **A guide for somebody new.** Elder Ottoline walks a new hero through the first ten minutes: ten small steps, each lighting up the thing to press, ending with the first quest done, a sword on, and work to come back to. Pages and skills then appear on the menus a few at a time, by total level. Nothing is locked: every link still works, and one button opens everything. Heroes from before this keep every page.
- **Down the Old Well.** Two lands under the ground, Pennyfall and the Low Dark, with their own town, shops, creatures, two bosses, two dungeons and 31 things to bring back. Nine quests go to the bottom of it, and ten wishes off the pile can be done in any order. The last one ends in one of four ways.
- **People remember.** Thirty-three quests ask what should be done. What is chosen gives a small lasting bonus, changes what happens next in later quests, and everybody it touched talks about it afterwards. The Journal keeps the people met, the choices made, and letters that come by post some hours later with something folded into them. No choice is a wrong one, and every one is balanced against the others.
- **The Sky.** A star falls for every half hour of work, watched or not. Stars finish constellations, and each constellation is a lasting bonus. Some fall across the screen and can be caught.
- **Letters.** One hidden in each of eight regions, found by surveying. They tell the story of the eight who came before.
- **Plans.** Any item that can be made has *Plan it*: the steps from raw materials, what must be bought, how long it takes, and one button that does them all.
- **Everyday help.** Find anything (`/`), sell on sight, "do this first" and "to the next level" in the queue, keys for fighting (E, S, B), rare drops that grow likelier when overdue (up to three times), boss entrances, and a picture of your hero to share.
- **No signal needed.** After the first visit the browser version is kept on the device and opens without a connection. A new version is picked up the next time there is one.
- **On the Home Screen.** In a phone's or tablet's browser the game shows how to put itself on the Home Screen, step by step for the device it is on. On iPhone and iPad it carries the hero across, because Safari and the Home Screen keep separate saves. Inside another app, such as Instagram, it says to open Safari or Chrome instead.
- **Saves.** Automatic, versioned, checksummed, three rolling backups, repair of damaged saves, export and import. On claude.ai the save also follows the player's account, and two devices never overwrite each other without asking.
- **A private code.** One word and twelve letters and numbers bring a hero back on any device. The copy is locked with the code on the device, so the database cannot read it or tell whose it is. It is renewed every five minutes and when the game is put away. A device that is behind catches up; if two have both moved on, the player chooses and the other is kept. Off until asked for.
- **Sound.** Synthesised effects, and quiet music composed as it plays in six moods, each with its own volume. Animation can be switched off.
- **Trailers.** Two 80 second films in `promo/`, one upright for iPhone and Android and one wide for PC. The places and creatures are the game's own models, filmed in three dimensions; the play is the real game; the music is a tune written for it, played by a sampled orchestra. `tools/trailer/make.sh` makes both again from nothing. `tools/publish-pages.sh` puts them on a page beside the game.

## How it is checked

- `npm test`: 202 tests of the rules. They run every activity, make every item that can be planned, clear every dungeon and finish every quest in order, using only what the quest page offers a player.
- `npm run test:buttons`: presses the buttons on every page and fails if one does nothing, breaks, or a page scrolls sideways. Long lists of the same thing are sampled.
- `npm run test:devices`: 13 checks of one account on two devices.
- `npm run test:offline`: the game opens again, hero and pictures included, with the connection gone.
- `npm run test:homescreen`: 25 checks of moving a hero to the Home Screen, as an iPhone, an iPad, an Android phone, a Mac and a page inside another app.
- `npm run test:moments`: the big cards (a kingdom raised, a chest opened, a constellation mended) can be seen on five sizes of screen.
- `npm run test:hiscores`: the Hi Scores database on this machine, cheats included. `npm run test:scores`: the Hi Scores pages in a real browser.
- `node tests/looks.mjs <folder> phone|ipad|wide|desk|side|small`: photographs all 64 pages and says if anything sticks out of the side. `tests/styles.test.ts` stops two style sheets giving one name two meanings.
- `node tools/readme-shots.mjs`: takes the GitHub page's phone pictures again.
- `npm run test:trials`: the tower climbed, its prizes bought and worn, and the week's ranking won, paid once and looked back at, in a real browser against a database on this machine.
- `npm run test:clans`: the rules for clans, races and world events in a database on this machine, cheats included. `npm run test:together`: two phones in one clan, in a real browser. `node tests/upgrade.mjs <older hiscores.sql>`: names and scores live through an update of the database.
- `npm run test:backups`: the online copies in a database on this machine: two devices at once, wrong codes, floods, and anybody who is nosy. `npm run test:vault`: the same in a real browser, with a phone that is wiped and a database that does not answer.
- `npm run test:guide`: a new hero, on a phone and a tablet, presses only what Elder Ottoline lights up, and finishes her quest.
- `npm run test:callers`: all twelve visits played through, bouts fought to the end, and heroes started, swapped, lost and deleted, on a phone and a tablet.
- `npm run test:path`: choosing a path, its moves in a real fight, wearing an outfit, and a save from before either existed, on a phone and a tablet.
- `npm run test:journal`: a quest that asks a question, what people say afterwards, a letter opened, the two lands down the well, and the last ending, on a phone and a tablet.
- `npm run test:raids`: a raid chosen, fought and looted, on a phone and a tablet. `npm run test:raidrooms`: the rules for raiding with friends in a database on this machine, cheats and late answers included. `npm run test:raidfriends`: two and three real browsers in one raid, one losing its signal, one leaving.
- `npm run test:wars`: clan wars in a database whose clock can be moved: a week at a time, ties, quarters, house clans, people changing sides. `npm run test:warpage`: the same from the players' side.
- `npm run test:phone`: 33 checks of the iPhone version with a pretend App Store: saves, lamp oil, adverts closed early, purchases cancelled, approved by a parent and refunded, and moving a hero across from the browser.
- `.github/workflows/iphone.yml`: on every change, a Mac at GitHub builds the real app, buys things and watches an advert in it, and takes pictures of eleven screens. What it saw is on the branches `seen-on-*`. GitHub's Macs are scarce, so it can take a few tries to get one.
- `npm run test:desktop`: 12 checks of the Steam version in its own window: saves as files, everything included, and nothing on sale.
- `npm run validate`: every reference, every item obtainable and useful, every picture present.

## Not built yet

- **The iPhone app is built, and plays on a simulated iPhone and iPad. It has not been on a real one, and it is not in the App Store.** On a Mac at GitHub it buys all three things from a practice App Store, gets a refund, waits for a parent's approval, restores, and watches one of Google's practice adverts to the end. Reminders, vibration and the share sheet need a real phone to try. What is left needs the owner's Apple account: see [docs/IPHONE.md](docs/IPHONE.md).
- **The Steam version is built, and plays itself through on Windows on every change.** It is not on Steam. That needs an account with Steam, its store page and a 30 day wait: see [docs/STEAM.md](docs/STEAM.md).
- **Android.** Not started. It will come from the same project as the iPhone app.
- Three more skills from the first plan (Necromancy, Divination, Tactics). They are not shown in the game.
- More monsters and spells, up to the numbers in the table.
- Trading between players and a market. These need a server that owns the save, and none of that exists. Clans and Hi Scores need much less, and are built.
- Pictures are rendered from models made in code. They are original and consistent, but they are not hand painted.

## Next

1. The iPhone app: on real phones with TestFlight, then the App Store.
2. The Steam page, then Steam.
3. Android, from the same project as the iPhone app.
4. More creatures, spells and quests, and the next long roads.
