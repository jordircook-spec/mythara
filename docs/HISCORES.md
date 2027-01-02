# Hi Scores, clans, races, world events and private codes

Every player who picks a name gets a place on every board: overall, this week, each of the 41 skills, ten boards for deeds such as bosses beaten and quests finished, and a board for each of the hard ways to play. The Eternal Trials have a board of their own that starts again every Monday, and keeps last week's so that places can be paid for. Friends can follow each other.

With the second file in place there is also:

- **Clans.** Up to twenty heroes under one name, badge and code. Three tasks every 24 hours (they change at midnight, UTC), a giant every week, a hall that is built out of things from everybody's banks, and a table of clans. Everybody who did a tenth of an equal share or more gets the chest.
- **Friend races.** One skill, 24 hours, and whoever learns the most.
- **World events.** One goal a week for everybody, with a chest at every quarter.

With [`server/wars.sql`](../server/wars.sql) there are **clan wars**: two clans for seven days, on three fronts, from the same work the clan's tasks count. With [`server/raids.sql`](../server/raids.sql) there are **raids with friends**: a room with a code of four letters, what each hero chose in each round, and nothing else. The room is thrown away soon after the raid is over.

With `server/backups.sql` there are **private codes**: a copy of a hero kept online, which one word and twelve letters bring back on any device. The game locks the copy with the code before sending it, and sends only a fingerprint of the code, so nobody can read a copy in the database or tell whose it is. A code that is lost cannot be looked up.

The scores live in a small online database. In this repository they are switched on: the address and public key are in `src/data/online.ts`. Take those out and there is no Hi Scores page, and nothing is ever sent to anybody.

## Setting it up (about ten minutes, works on a phone)

1. Go to **supabase.com**, press **Start your project** and sign up. The free plan is enough.
2. Press **New project**. Call it `starmend`. Let it make a strong database password and keep that password somewhere safe. Pick the region nearest your players. Press **Create** and wait a minute or two.
3. Open **SQL Editor** in the menu on the left. Open [`server/hiscores.sql`](../server/hiscores.sql) in this repository, copy all of it, paste it in, and press **Run**. It should say *Success*. Then do the same with `clans.sql`, `wars.sql`, `raids.sql` and [`backups.sql`](../server/backups.sql), in that order. All five can be run again at any time, to update them, and nothing is lost.
4. Press **Connect** at the top of the page. It shows the **Project URL** (it looks like `https://abcdefgh.supabase.co`) and the **publishable key** (it starts `sb_publishable_`). The key is also under **Settings**, **API Keys**; if there is not one yet, make one there.
5. Put both in [`src/data/online.ts`](../src/data/online.ts) and build the game.

The build also makes a page at `setup/` that has all the files behind one **Copy** button, a link to the right place in Supabase, and a button that says whether it worked. The game asks the database what it can do: without `clans.sql` there is no clan, race or event page, without `wars.sql` no war on it, without `raids.sql` raids are with villagers only, without `backups.sql` nothing is said about private codes, and they appear by themselves once they are there.

The publishable key and the address are made to be public. **Never share the secret key (`sb_secret_`) or the database password with anybody**, and never put them in this repository.

A free project goes to sleep after about a week with no players. Supabase sends an email first, and one press wakes it up. While it sleeps the game carries on as normal and the page says the scorekeeper is not answering.

## What keeps it fair

- A hero's hard rules can be lost but never gained: whatever was first sent is the most there will ever be.
- A pet team is three names, levels and collars and nothing else, and the game checks it again before letting it into the ring.
- Nobody can read or write the tables. The game can only call a short list of functions, and each one checks what it is given.
- A hero proves who they are with a long random key kept in their save. The database keeps only a fingerprint of it.
- Nobody can gain more experience than there was time for: the limit is about twice what the best hero in the game can learn in an hour, measured by the database's own clock.
- The work done for a clan, a race or an event is what the database sees change between two visits, and no more than there was time for. What was done before joining does not count.
- A floor of the Eternal Trials only counts for the week it was climbed in, is never past the hundredth, and needs about as many fights won as there are floors under it.
- A score never goes down, and on equal scores the first to get there stays ahead.
- This is a game that runs on the player's own device, so a determined cheat could still send a score that is only *slightly* too good. To take somebody off the boards, open **Table Editor**, `hs_heroes`, and set `hidden` to true.

## Names

Names are 3 to 16 letters and numbers. Rude ones are refused, and so are copies that only swap letters for look-alikes. If five established players report a name it is hidden until somebody looks at it: set `hidden` back to false, and `trusted` to true to ignore further reports. Clan names work in the same way, in `cl_clans`.

## What is kept about a player

The name they chose, their hero's look and title, their scores, the hard rules they play by, their team of three pets, when they joined and last played, and if they use them their clan, what they did for it and its wars, and their races. While they are raiding, their hero's path, strength and look, and what they chose. No email address, no real name, nothing about their device. Leaving, from the Hi Scores page, deletes all of it at once.

## Testing it

`npm run test:hiscores` runs the script in a Postgres on this machine and tries everything in it, cheats included. `npm run test:scores` plays through the page in a real browser against the same database. `npm run test:clans` and `npm run test:together` do the same for clans, races and events, `test:wars` and `test:warpage` for clan wars, and `test:raidrooms` and `test:raidfriends` for raids. None of them touch the internet.
