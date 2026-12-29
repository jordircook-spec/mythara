# The Steam version

The same game in its own window. Saves are files in a folder of their own, the lamp is always lit, and all twelve heroes are included, because it is paid for once. No adverts and nothing more to buy.

| | |
|---|---|
| `apps/steam/main.cjs` | the window, the saves, and nothing else. The game page can ask the computer for four things only |
| `apps/steam/page.json` | every word for the Steam page, the cloud save settings and the answer about AI |
| `src/shell/desktop.ts` | what the game can do in its own window |
| `.github/workflows/steam.yml` | builds it on Windows at GitHub on every change, plays the finished app, and keeps the folder that goes to Steam |

```
npm run test:desktop                       builds it, then plays it: saves, closing and opening, a damaged save, twelve heroes
cd apps/steam && npm install && npm start  opens it (run "npm run build:desktop" first)
```

## Putting it on Steam

What only the owner can do is marked **you**.

1. **You:** join at [partner.steamgames.com/steamdirect](https://partner.steamgames.com/steamdirect): name, address, bank and tax details, and 100 US dollars for the game. Steam gives the money back once the game has earned 1,000 dollars.
2. Thirty days have to pass between paying and coming out. In that time the page is made, from `apps/steam/page.json`, the trailer and the pictures.
3. The page has to be up as *Coming Soon* for at least two weeks. Steam looks at it first, which takes a few working days.
4. The finished folder from the last green **Steam app** run at GitHub is uploaded as the game. Steam looks at that too.
5. **You:** press *Release*.
