# The iPhone app

The same game as the browser version, wrapped in a real app with [Capacitor](https://capacitorjs.com). It saves in the phone's own storage, taps you on the hand for big moments, can remind you when something is ready, shares through the phone, and has one page, **The Lamp**, where a player can support the game.

## What is where

| | |
|---|---|
| `src/ui/shell.ts` | what a copy of the game can do because of where it runs. In a browser: nothing extra |
| `src/shell/` | the phone's side of it. Built only with `--mode phone`, so none of it reaches the browser version |
| `apps/native/` | our own small plug-in, in Swift: the App Store, and adverts the player asks for |
| `apps/ios/` | the Xcode project |
| `apps/store.json` | the app's name, version, product names, advert numbers and links |
| `apps/page.json` | every word, price and answer for the App Store page |
| `promo/app-store/` | the App Store pictures, made by `tools/store-shots.mjs` |
| `apps/page.mjs` | puts all of that on the App Store page |
| `apps/play.sh`, `apps/test.sh` | play the app on a pretend iPhone and iPad, buy things from a practice App Store, and watch a practice advert |
| `.github/workflows/iphone.yml` | does all of it on a Mac at GitHub on every change, and can send the app to Apple |

```
npm run test:phone      plays the phone version in a browser with a pretend App Store
npm run ios             builds the game and puts it into the Xcode project
node apps/page.mjs look says what would go on the App Store page
```

Nobody working on it needs a Mac. The build at GitHub makes the app for a real phone, then plays it on a pretend iPhone and iPad and keeps the pictures.

## Fair money

- **Lamp oil.** Press the button, watch one advert, and everything teaches 10% more for two hours. The lamp holds eight. Adverts never play by themselves.
- **Lantern Keeper**, paid once: no adverts, the lamp always lit, one new look.
- **Three more heroes**, paid once: three looks and frames. No stronger than anybody else.
- **A tip.**

Weapons, armour, pets, gold and time are not for sale and never will be. The phone checks purchases with Apple itself, so there is no server and nothing about the player leaves the device.

## Sending it to Apple

What only the owner can do is marked **you**. It is done once, except for the last part.

1. **You:** join the Apple Developer Program, in the Apple Developer app: Account, Enroll, Individual.
2. **You:** at [appstoreconnect.apple.com](https://appstoreconnect.apple.com), under Business, agree to the Paid Apps agreement and fill in the bank and tax forms. Ask for the [Small Business Program](https://developer.apple.com/app-store/small-business-program/) too: Apple then keeps 15% and not 30%.
3. **You:** make a key: Users and Access, Integrations, App Store Connect API, **+**, with the Admin role. Download the file. Apple gives it out once.
4. **You:** at GitHub, open Settings, Secrets and variables, Actions, and add four secrets. Never put them anywhere else.

   | secret | what goes in it |
   |---|---|
   | `APPLE_KEY` | everything inside the file Apple gave you |
   | `APPLE_KEY_ID` | the Key ID shown beside the key |
   | `APPLE_ISSUER_ID` | the Issuer ID shown above the keys |
   | `APPLE_TEAM_ID` | the Team ID, on developer.apple.com under Membership details |

5. At GitHub: Actions, iPhone app, Run workflow, *fill in the store page*. The first time, it tells Apple the app's ID, and then says what to type in the next step.
6. **You:** in App Store Connect, under Apps, press **+**, New App, and type that in. Apple only lets a person do this one. Then run step 5 again. It puts in the words, the pictures, the prices, the three purchases and the age answers, and adds you as the first tester. It is safe to run again whenever `apps/page.json` changes. It never submits anything.
7. For adverts, **you:** make an [AdMob](https://admob.google.com) account, add the app and one *rewarded* advert, and turn on the European consent message under Privacy and messaging. The two numbers go in `apps/store.json`. They are not secret. With both left empty there are no adverts, and the oil is simply free.
8. Run it again, *send it for testing*. About half an hour later it is in the TestFlight app. Play it. Purchases made there cost nothing. If you have an iPad, open it there as well, straight after putting it on: the pretend iPad was sometimes very slow to show the first page, and a real one should show it at once.
9. Run it again, *send it for the App Store*. It refuses if the adverts are still Google's practice ones or a link is broken. When Apple says that the build has arrived, *fill in the store page* once more: it picks the newest build.
10. **You:** on the app's page, answer App Privacy (the answers are in `apps/page.json`), put in the copyright line and your contact details for the person who checks it, tick the three purchases, and press **Submit for Review**. When it is approved, press **Release**.

A new version is steps 8 to 10 again, with a higher number in `apps/store.json`.
