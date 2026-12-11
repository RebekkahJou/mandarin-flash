# iOS port plan

Status: **draft for the user's decision** (2026-12-06). The user is choosing between this and
German (docs/german-plan.md) based on which Apple access they can get. Nothing here is built yet.

## The main constraint: Apple's Simulator only runs on a Mac

There is no iOS emulator for Windows. Expo's docs: "the iOS Simulator can only be installed on
macOS. If you are developing an iOS app from a Windows or a Linux machine, you need a physical iOS
device or Expo Simulators."

Building the app does not need a Mac: Expo's cloud build service (EAS Build) builds on Expo's own
Macs. A **simulator build** needs no paid Apple account ("without needing to deploy to TestFlight
or even having an Apple Developer account"), set with `"ios": { "simulator": true }` in an
eas.json build profile. Running and testing it still needs a Mac or a device.

## Ways to test

| Option                                                     | Cost                                               | Needs                                                            | Good for                                              | Can't check                                                        |
| ---------------------------------------------------------- | -------------------------------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------ |
| **1. A friend's Mac + Simulator** (recommended first)      | Free                                               | Mac that runs the current Xcode (see specs below)                | Fast fix-and-retest; most of the port                 | Camera, real speed, the real Files app on a phone                  |
| **2. A friend's iPhone via TestFlight** (recommended last) | Apple Developer Program, $99/year                  | The friend installs Apple's TestFlight app; we send them a build | Camera/photo text, real speed, real sharing and Files | Quick iteration (each build is a cloud build + upload)             |
| 3. Expo Simulators (remote)                                | Not checked yet                                    | Expo account                                                     | Testing without any Mac                               | Not checked yet; read docs.expo.dev/eas/simulators before choosing |
| 4. Rented cloud Mac (MacinCloud, AWS EC2 Mac)              | Paid by the hour/day (AWS bills a 24-hour minimum) | Remote desktop                                                   | Same as option 1 when no friend's Mac is free         | Same as option 1                                                   |
| 5. Appetize.io (simulator streamed to the browser)         | Free tier, then paid                               | Uploading our build to their service                             | Quick looks                                           | Same as option 1                                                   |

Recommendation: **do 1 then 2.** The Mac round finds most problems cheaply; the iPhone round is the
final check, and the developer account is needed for the App Store anyway. Internal TestFlight
testers (people added to your App Store Connect team) get builds without Apple's beta review.

### Minimum Mac for option 1

- **macOS Tahoe 26.6 or later.** Apple's Xcode requirements page (checked 2026-12-06) lists that
  for Xcode 27.2, the current stable version (27.1 and 27 need the same).
- **Which Macs:** any Apple silicon Mac (M1 or newer) runs Tahoe; only a few 2019–2020 Intel Macs
  do, and Tahoe is the last macOS for Intel _(from general knowledge, not Apple's page; check
  Apple menu → About This Mac)_. Prefer M1 or newer: the Simulator is slow on Intel.
- **Memory:** 8 GB works; 16 GB is comfortable.
- **Free disk:** about 40–50 GB (Xcode about 15–20 GB, one iOS simulator about 8–10 GB, plus room)
  _(estimate; Apple doesn't publish it)_.
- **Setup before the visit** (the downloads are large): install Xcode from the Mac App Store, open it
  once, then add an iOS simulator in Xcode → Settings → Components.
- With EAS building in the cloud, the friend's Mac needs **only Xcode**: no Node, no copy of our
  project. The simulator build is a `.app` that we drag onto the running Simulator (or install with
  `xcrun simctl install booted <app>`).

### App Store requirements to keep in mind (Apple's upcoming-requirements page, 2026-12-06)

- Since 2026-04-28 uploads must be built with Xcode 26 or later and an iOS 26 SDK. EAS's current
  image for SDK 58 uses Xcode 27.1, so this is met.
- Since 2026-09-09 iOS apps must target iOS 13 or later (Expo SDK 58's own minimum is higher).

## Using Expo's cloud builds (EAS): what Expo gets

From expo.dev/terms and expo.dev/privacy (read 2026-12-06):

- **You keep ownership:** "You retain your ownership rights to any User Content", which includes
  software code.
- **The license Expo gets:** non-exclusive, "solely for the purposes of providing, developing, and
  improving the Services for you."
- **Source code:** "After the build, Expo deletes the project archive… Expo does not keep another
  copy of your source code."
- **Build logs and finished builds:** no retention period is stated. Deleting the Expo account
  erases everything ("irreversible").
- **AI training:** neither page mentions it. Expo keeps aggregated or de-identified usage data to
  improve its products.
- "Other users may be able to access and view your User Content… depending on your account
  settings": keep the project private.
- What leaves this machine: the project source and the built app. **No user data** (it lives only
  in each phone's encrypted database). The app itself still makes no network calls.

**Needs the user's OK before the first upload** (CLAUDE.md: ask before sending anything out).

## What has to change in the app

Already fine on iOS: expo-sqlite with SQLCipher ("supports SQLCipher for Android, iOS, and
macOS"), expo-secure-store, fonts, expo-sharing (CSV export), expo-document-picker (CSV import,
"Install a pack file"), the router, and all of src/domain and src/data.

Steps, each with `npm run check` passing:

1. **Project setup.** iOS bundle id and settings in `app.config.ts` (SQLCipher on for iOS too);
   `eas.json` with a simulator profile and, later, a device profile. A startup check that
   `PRAGMA cipher_version` returns a row: on iOS a missing SQLCipher fails silently ("`PRAGMA key`
   has no effect and does not throw an error"), which would leave the database unencrypted.
   Privacy: no network entitlements to strip on iOS, but check the built app's Info.plist and
   privacy manifest (PrivacyInfo.xcprivacy, which Apple requires) list nothing unexpected.
2. **First simulator run.** Fix whatever breaks: safe areas (notch and home indicator), keyboard
   covering text fields, swipe-back gestures, any `Platform`-specific styling, font names. Repeat
   the Android accessibility checks of 2026-12-10 with iOS's own settings: VoiceOver (pinyin read
   after lone Chinese), Larger Text at its biggest (tab bar, checkbox tick, shrinking cards) and
   Reduce Motion (cards jump back instead of springing).
3. **Saving files (`modules/save-file`).** Android-only now ("Save as" screen). Add an iOS side
   that opens the Files export screen (UIDocumentPickerViewController for exporting).
4. **Opening `.mfpack` files (route B).** Declare the file type in the app config
   (CFBundleDocumentTypes and an exported type for `.mfpack`) so Files and Safari offer "Open in
   Mandarin Flash"; check the file arrives at the install screen through `+native-intent.tsx`.
5. **Photo text (`modules/ocr-engine`).** Its C++ core was written to share with iOS. Add an iOS
   wrapper around ncnn's iOS build, the photo/camera picker, and the permission texts Apple
   requires. Largest step; camera only testable on a real iPhone.
6. **Store-downloaded packs.** Play Asset Delivery is Android-only. Apple's counterpart
   (Apple-hosted asset packs) needs App Store Connect, so for now **hide "Download" on iOS** and
   keep "Install a pack file". Revisit with the developer account.
7. **Sharing text into the app.** Android uses a share target; iOS needs a share extension (a
   separate small app target). **Leave for later**; "Find words in text" with paste still works.
8. **Release checks for iOS.** Size check (the 35 MB budget applies to the iOS download too),
   About screen and docs/THIRD_PARTY.md for any new iOS libraries, docs/RELEASE.md iOS section.

## Decisions for the user

1. Which Apple access: a friend's Mac, a friend's iPhone (with the $99/year account), or both?
2. OK to use EAS cloud builds (an Expo account; source uploaded per build, then deleted)?
3. Agree to leave store-downloaded packs (step 6) and the share extension (step 7) for later?
