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
| `apps/page.json` | every word for the App Store page |
| `.github/workflows/iphone.yml` | builds it on a Mac at GitHub on every change, and can send it to Apple |

```
npm run test:phone      plays the phone version in a browser with a pretend App Store
npm run ios             builds the game and puts it into the Xcode project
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

5. **You:** in App Store Connect, press **+**, New App: iOS, the name from `apps/page.json`, English (UK), the bundle `com.starmendgame.app`, and any short code for SKU.
6. In the app's page, add the three purchases and the words, prices and answers from `apps/page.json`, and the pictures.
7. For adverts, **you:** make an [AdMob](https://admob.google.com) account, add the app and one *rewarded* advert, and turn on the European consent message under Privacy and messaging. The two numbers go in `apps/store.json`. They are not secret. With both left empty there are no adverts, and the oil is simply free.
8. At GitHub: Actions, iPhone app, Run workflow, *for testing*. About half an hour later it is in TestFlight. Play it. Purchases made there cost nothing.
9. Run it again, *for the App Store*. It refuses if the adverts are still Google's practice ones or a link is broken. Then, in App Store Connect, choose the build and press **Submit for Review**.

A new version is steps 8 and 9 again, with a higher number in `apps/store.json`.
