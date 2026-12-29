# Hi Scores

Every player who picks a name gets a place on every board: overall, this week, each of the 37 skills, and nine boards for deeds such as bosses beaten and quests finished. Friends can follow each other and race.

The scores live in a small online database. In this repository they are switched on: the address and public key are in `src/data/online.ts`. Take those out and there is no Hi Scores page, and nothing is ever sent to anybody.

## Setting it up (about ten minutes, works on a phone)

1. Go to **supabase.com**, press **Start your project** and sign up. The free plan is enough.
2. Press **New project**. Call it `starmend`. Let it make a strong database password and keep that password somewhere safe. Pick the region nearest your players. Press **Create** and wait a minute or two.
3. Open **SQL Editor** in the menu on the left. Open [`server/hiscores.sql`](../server/hiscores.sql) in this repository, copy all of it, paste it in, and press **Run**. It should say *Success*.
4. Press **Connect** at the top of the page. It shows the **Project URL** (it looks like `https://abcdefgh.supabase.co`) and the **publishable key** (it starts `sb_publishable_`). The key is also under **Settings**, **API Keys**; if there is not one yet, make one there.
5. Put both in [`src/data/online.ts`](../src/data/online.ts) and build the game.

The publishable key and the address are made to be public. **Never share the secret key (`sb_secret_`) or the database password with anybody**, and never put them in this repository.

A free project goes to sleep after about a week with no players. Supabase sends an email first, and one press wakes it up. While it sleeps the game carries on as normal and the page says the scorekeeper is not answering.

## What keeps it fair

- Nobody can read or write the tables. The game can only call seven functions, and each one checks what it is given.
- A hero proves who they are with a long random key kept in their save. The database keeps only a fingerprint of it.
- Nobody can gain more experience than there was time for: the limit is about twice what the best hero in the game can learn in an hour, measured by the database's own clock.
- A score never goes down, and on equal scores the first to get there stays ahead.
- This is a game that runs on the player's own device, so a determined cheat could still send a score that is only *slightly* too good. To take somebody off the boards, open **Table Editor**, `hs_heroes`, and set `hidden` to true.

## Names

Names are 3 to 16 letters and numbers. Rude ones are refused, and so are copies that only swap letters for look-alikes. If five established players report a name it is hidden until somebody looks at it: set `hidden` back to false, and `trusted` to true to ignore further reports.

## What is kept about a player

The name they chose, their hero's look and title, their scores, and when they joined and last played. No email address, no real name, nothing about their device. Leaving, from the Hi Scores page, deletes all of it at once.

## Testing it

`npm run test:hiscores` runs the script in a Postgres on this machine and tries everything in it, cheats included. `npm run test:scores` plays through the page in a real browser against the same database. Neither touches the internet.
