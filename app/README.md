# Low Tide for the App Store and Google Play

The game itself lives in `dev/` and is built into `app/www` by `npm run www`. This folder wraps it with Capacitor 8 (iPhone and Android), and `codemagic.yaml` at the top of the repository builds both apps on Codemagic's free plan.

- iPhone only (no iPad), upright or sideways, status bar hidden, no encryption declared.
- Android targets API 36, upright or sideways.
- The purchase: one non-consumable, id `low_tide_full`, through `cordova-plugin-purchase`. No server and no purchase service.
- Icons and splash screens: `python3 tools/assets.py`.

## One-time setup (Tanner)
1. Google Play Console: create the app "Low Tide", package `io.github.tstro56.lowtide`, and the in-app product `low_tide_full` at $6.99.
2. App Store Connect: create the app with bundle id `io.github.tstro56.lowtide`, the in-app purchase `low_tide_full` (non-consumable, $6.99), and an App Store Connect API key (Users and Access, Integrations, role App Manager).
3. Codemagic (free, no card): sign in with GitHub, add this repository, then in Team settings add:
   - the App Store Connect API key as an integration named `low_tide_asc`
   - an Android upload keystore named `low_tide_upload` (Codemagic can create one; keep a copy somewhere safe)
   - a Google Play service account key in a variable group `google_play`, as `GCLOUD_SERVICE_ACCOUNT_CREDENTIALS`
4. Start the `ios` workflow to send a build to TestFlight, and the `android` workflow to send one to the closed test.

The first Android upload must be done by hand in the Play Console; after that Codemagic can publish.

## Building by hand
`npm ci && npm run sync`, then open `ios/App/App.xcodeproj` in Xcode or `android/` in Android Studio.
