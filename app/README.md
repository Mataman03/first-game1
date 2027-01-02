# Sole Driver: Android and iOS app

The game itself is `../last-driver/index.html`. This folder wraps it as a real app with [Capacitor](https://capacitorjs.com).
In the app, the "Second chance" button shows a real AdMob rewarded video ad. The web version keeps the placeholder.

## What you need
- [Node.js](https://nodejs.org) 22 or newer
- **Android:** [Android Studio](https://developer.android.com/studio)
- **iPhone:** a Mac with Xcode and CocoaPods

## First run
```bash
cd app
npm install
npm run android
```
`npm run android` builds the game into `www/`, copies it into the Android project and opens it in Android Studio.
Plug in your phone (with USB debugging on) or start an emulator, then press **Run ▶**.
Tapping "Watch ad · Revive" should show Google's **test** ad.

On a Mac: `npm run ios` opens the project in Xcode.

## After changing the game
Every time `last-driver/index.html` changes, run `npm run sync` again (or `npm run android` / `npm run ios`).

## Ads (AdMob)
The IDs are in `ads.config.json` (`appId` contains `~`, `rewarded` contains `/`). `npm run sync` writes them into the page, `AndroidManifest.xml` and `Info.plist`.
Android uses the real IDs. Debug builds (Run in Android Studio, test APKs) always show Google's test ads; only a signed release build shows real ones. Don't tap real ads in your own app: AdMob can ban the account.
iOS still has test IDs. Before releasing it, create an iOS app and a **Rewarded** unit in AdMob and put the IDs there.

## Google sign-in, online save and leaderboard (Firebase)
The app has a **Sign in with Google** button on the home screen. Signing in saves coins, cars, maps and medals to the player's Google account and puts their times on a global leaderboard (per map). The button only appears once Firebase is set up:

1. Go to https://console.firebase.google.com, **Add project** (Google Analytics is optional).
2. **Build → Authentication → Get started → Sign-in method → Google → Enable**, pick a support email, Save.
3. **Build → Firestore Database → Create database** (production mode, a region near your players). Open the **Rules** tab, paste `firestore.rules` from this folder, **Publish**.
4. **Project settings → Your apps → Android**: package name `com.soledriver.game` (the `appId` in `capacitor.config.json`).
   Add this **SHA-1**, the key of all test builds (`android/app/debug.keystore`):
   `06:BC:B7:E3:F3:DA:F0:B2:9E:FC:0D:B5:A7:CD:3C:80:C8:DE:C1:71`
   Later, add the SHA-1 that Google Play shows under *App integrity* too.
5. Download **google-services.json** and put it in `android/app/`.
6. `npm run sync`. The build prints `Google sign-in on (android)`. Run the app: the Google button is at the top of the home screen.

iPhone: add an iOS app in the same project, download **GoogleService-Info.plist** into `ios/App/App/` (and add it to the App target in Xcode), and add its `REVERSED_CLIENT_ID` as a URL scheme (Xcode → App target → Info → URL Types). **Without that plist the iOS app crashes on launch**, because the Firebase plugins start Firebase at startup.

Without `google-services.json` the Android app works as before (offline, no button).

## Before uploading to the stores
- `appId` in `capacitor.config.json` (`com.soledriver.game`) is the app's permanent ID in the stores. Change it now if you want a different one (for example `com.yourname.soledriver`); after the first upload it can't be changed.
- Icon and splash screen are in the native projects. Store texts, images and form answers are in `store/`.
- Privacy policy, account deletion page and `app-ads.txt` are in `site/`. With `google-services.json` in place, run `npm run site`: it signs you in to Firebase and puts them online at `https://<project id>.web.app`. The app links to that address by itself.
- Store file from the command line: `./gradlew bundleRelease -PkeyProps=<path to key.properties>` (raise `versionCode` in `android/app/build.gradle` for every upload). Key files never go in git.
- Android: build a signed **App Bundle (.aab)** in Android Studio (Build → Generate Signed App Bundle) and keep the signing key safe.
- iOS: in Xcode, Product → Archive, then upload to App Store Connect.

## What's different from the web version
- three.js and the fonts are packed into the app, so the game works offline.
- The leaderboard and online save use Claude's database on the web, and Firebase (Google sign-in) in the app. Without Firebase set up, the app keeps everything on the phone.
- The status bar is hidden, and the Android back button pauses and resumes the game, goes back to the menu, and exits from the main menu.
- If no ad is available (offline, or no ad to show), the player is revived anyway.
