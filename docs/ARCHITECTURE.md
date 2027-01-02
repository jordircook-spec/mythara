# How it is built

```
src/data/      the game's databases: plain, typed tables
src/engine/    the rules: no screen, no browser, no clock of its own
src/ui/        what you see: Preact components that read the engine
src/shell/     what only the phone app has: device saves, reminders, vibration, the shop
src/audio/     sounds, synthesised when they are needed
art/           the forge that renders every picture (Blender + numpy)
apps/          the iPhone project, its small Swift plug-in, and the App Store page's words
server/        the online database, in three SQL files
tools/         validation, balance simulation, sample characters, the trailers
tests/         rules (vitest), and buttons, screen sizes and Hi Scores (Playwright)
```

## The engine

`Game` wraps one `Save`, which is plain JSON. Everything that changes the game is a method that checks its own requirements and returns `{ ok: true }` or `{ ok: false, why }`. The interface shows `why`; it never decides whether something is allowed.

`advance(ms)` is the only way time passes. Watching for an hour and being away for an hour run the same code over the same steps, and a test holds them equal. `away(ms)` calls it with a tally switched on and applies the offline limit.

Randomness comes from one seeded generator stored in the save, so a result can be replayed and reloading does not reroll it.

### Time that can be trusted

Growing crops, expeditions and offline work are measured against `save.clock`, which only counts credited time. `credit()` compares the device clock with the web server's `Date` header when it can be reached. Moving the device clock forward earns nothing beyond what really passed; moving it back never removes progress. This stops casual clock changes. A determined player can still edit their own save, which is fine for a single-player game. The Hi Scores do not take the game's word for it: the database has its own clock and limits. Trading would need a server that owns the save.

### Saves

`Saver` writes a packed save with a checksum, keeps three rolling backups, repairs missing or impossible fields, and falls back to the newest readable backup. `SaveStore` is an interface with one implementation today, `LocalStore`. An account server is another implementation of the same four methods.

When the game is hosted as a Claude artifact, `store.ts` also copies the save to the signed-in player's private storage about once a minute and takes the newer of the two when it starts.

## Adding content

Add a row; no other code changes.

| To add | Edit |
| --- | --- |
| an item | `src/data/items.ts` |
| something to do in a skill | `src/data/activities.ts` |
| a monster or boss and its drops | `src/data/monsters.ts` |
| a quest | `src/data/quests.ts` and the files beside it |
| a region, shop, dungeon, expedition | `src/data/world.ts` |
| a kingdom, a festival, a hunt prize | `src/data/road.ts` |
| a fairground prize, a voyage, a guild | `src/data/fair.ts`, `harbour.ts`, `guilds.ts` |
| a level 200 weapon | `src/data/legends.ts` |
| an achievement, pet, room, talent | `src/data/meta.ts` |

`npm run validate` then checks every reference, that every item can be obtained and has a use, that nothing is locked behind itself, and that every picture exists. The "where to find it" lists in the game are derived from the same tables (`registry.ts`), so they cannot go out of date.

An `id` is permanent and never shown: saves and picture files are filed under it. A `name` can be changed at any time, which is why some of the two no longer match (`hearthmere` is Winnow Vale, `ignarok` is Smoulderhorn).

## Pictures

`art/forge` models every item, creature and place in code and renders it with Blender; `emblems.py` and `map.py` paint the rest. `pack.py` puts small pictures on shared sheets and writes `src/ui/art.json`, the manifest the interface looks pictures up in. To replace one with a painting, drop a PNG of the same name in the cache and pack again.

## Phone and browser

`src/ui/shell.ts` says what this copy of the game can do. In a browser it can do nothing extra. A build with `--mode phone` loads `src/shell/phone.tsx` before the game starts, which fills in the rest. The browser build has none of that code, so it has nothing for sale and nothing that could show an advert. See [the iPhone app](IPHONE.md).

## Hi Scores

`server/hiscores.sql` is the scoreboard: three tables nobody can touch, and seven functions the game may call. They check names, give each hero a secret key of their own, and refuse more experience than there was time for. `src/engine/online.ts` decides when to send and what to do when nobody answers; the game never waits for it. [Setting it up and what is kept](HISCORES.md).

## Clans, races and world events

`server/clans.sql` adds these beside the Hi Scores. The game sends its lifetime counters with its scores (`counters` in `src/engine/clan.ts`); the database works out what has been done since last time, caps it by the time that has passed, and shares it out to the hero's clan tasks, giant, races and the event of the week. It answers with everything the pages show, chests included, and the save remembers which chests were opened. `src/ui/together.ts` holds the last answer and asks again every few minutes. `src/data/clans.ts` has the words, rooms, giants and events, and `tests/clans.mjs` fails if the two lists ever differ.

## Raids

`src/data/choices.ts` is what quests ask and what came of each answer: one entry for each flag, with who decides, a lasting bonus, and what people say about it later. Lines, steps and endings in `src/data/quests/` carry a `when`, a few flag or quest names that must all hold, and `src/engine/choices.ts` reads them. `choiceTrouble()` there finds a flag nobody sets, an ending nobody can reach, or a choice filed under the wrong quest, and is part of `npm run validate`. `src/data/post.ts` is the letters, each with the choice that sends it.

`src/data/raids.ts` is the raids: bosses, what each of their moves does and what answers it, and the villagers. `src/engine/raid.ts` plays a fight out of a setup and a list of rounds and nothing else: no clock and no random numbers but those that come from the setup's seed. So a fight is saved as its choices, and four phones that hold the same choices hold the same fight. `RAID_RULES` is a number that goes with every setup: raise it when a change would make an old fight come out differently. `src/engine/muster.ts` puts a party together, pays out, and keeps the raid in the save. `server/raids.sql` is only a room that passes the choices round, and `src/ui/raidroom.ts` asks it for news while a page is looking.

## Clan wars

`server/wars.sql` hooks into two places in `clans.sql`: `cl_count`, which hands it the work it has just counted, and `cl_state`, which asks it what to show. Nothing runs on a timer: a war that is over is closed by whoever asks next. `src/ui/pages/war.tsx` draws it.

## A hero kept online

`server/backups.sql` is one table and three functions: keep, read, drop. `src/engine/vault.ts` turns the code into two things with PBKDF2: where to look, and an AES-GCM key. The save is squeezed, locked and sent; the database stores it under a hash of the address. Every copy has a number, and one is only replaced by somebody who names the number they last saw, so a device that is behind cannot write over one that is ahead. `src/ui/keeper.ts` decides when to send, and what to do when another device has played on.

## Somebody new

`src/data/guide.ts` holds what Elder Ottoline says, how each step is finished, what to light up, and the total level each page and skill appears at. `src/engine/guide.ts` moves it along. `guide` in the save is made only by `begin` in `src/ui/store.ts`; a save without one has every page.

## Hero paths and outfits

`src/data/paths.ts` is the six paths: what a level gives, and three moves each, as plain numbers. `src/engine/paths.ts` keeps the levels, and `useMove` in `src/engine/combat.ts` is the one place that a move happens, whether a finger or the hero chose it, so time away is the same fight. `src/data/outfits.ts` is every way to look: 12 heroes to begin with, then outfits, numbered in one list because the online boards already store that number. `src/engine/outfits.ts` hands them out.

## Towards multiplayer

The engine runs unchanged in Node, which the tests and the balance tool already do. A server can hold the save, call the same methods and be the only one to advance time. What is missing is accounts and a server that owns each save; none of that is built.
