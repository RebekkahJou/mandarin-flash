# Multi-language and add-ons plan

Status: approved 2026-11-05. **Phases 1–3 done** and merged. **Phase 4, 4b and 4c done** and
merged into main. **Phase 5 (store-hosted packs) done for Android** and merged into main
(2026-11-17; see "Phase 5 decisions" below). Its iOS half waits for the iOS port; the real Play
download and the Play Console declaration wait for the account (docs/RELEASE.md). **Phase 4d done** (2026-11-20). **Phase 4e done** (phone-checked
2026-11-22; see "Practice and word list improvements"). **Phase 6 challenges built** (2026-11-24,
phone-checked; see "Games (Phase 6)"). **Phase 7b built** (2026-11-24, phone-checked; see "All
words sorting"). **Phase 7 (OCR) done** and merged (2026-12-05): PaddleOCR on ncnn, see "Photo
text recognition (Phase 7)". **Phase 7c (fixes from phone testing) done** and merged
(2026-12-06). **Third round of phone-testing notes done** (2026-12-10, phone-checked, on branch
`manual-testing-round-3`; see "Third round of notes, 2026-12-09"). **Next, in an order the user
is choosing:** the iOS port (docs/ios-port-plan.md)
and German (docs/german-plan.md).
Update this file as work lands or decisions change.

Phase 5 decisions (2026-11-16):
- **Play Asset Delivery is built now**, before any non-Mandarin pack exists, with a test pack only
  (Mandarin version 3 made from the built-in pack, `dist/store-packs/mandarin-v3.mfpack`, development
  builds only). Real packs join the catalog as each language is built.
- **Permissions accepted:** Google's `asset-delivery` 2.3.0 library adds FOREGROUND_SERVICE,
  FOREGROUND_SERVICE_DATA_SYNC, WAKE_LOCK, ACCESS_NETWORK_STATE and RECEIVE_BOOT_COMPLETED (none is a
  runtime prompt). INTERNET stays blocked: the Play Store app downloads the pack. CLAUDE.md's
  privacy section now allows store-managed pack downloads. Its dataSync foreground service needs a
  Play Console declaration with a video (docs/RELEASE.md).
- **No Play Console account yet** (decided to get one at beta time). Phase 5 is tested with
  bundletool's local-testing mode; the real Play download and the declaration wait for the
  account and are listed in docs/RELEASE.md.
- **How it fits together:** `src/domain/storePackCatalog.json` lists store packs (asset pack name,
  signed file, pack id and version, languages, test flag). `plugins/withPlayAssetPacks.ts` makes
  one on-demand asset pack per entry at prebuild (bundles only; APKs ignore them).
  `modules/play-asset-delivery` is a small local Expo module (Kotlin) around AssetPackManager.
  `src/services/packs/storePackDelivery.ts` asks Play for a pack, follows its progress, asks for
  the user's OK when Play holds the download, and hands the finished file to the existing pack
  installer (same signature check), then deletes Play's copy.
- **Language packs screen:** an "Available from Google Play" section lists store packs that aren't
  installed (same or newer version), with Get, progress ("Downloading… 40%") and Install. It is
  hidden when Play can't deliver (APK installs, phones without Play), where route B still works.
- Play Asset Delivery is not open source (Play Core SDK Terms of Service); it is code, not bundled
  data or fonts, and is credited in docs/THIRD_PARTY.md and on the About screen.
- iOS (Apple-hosted asset packs) waits for the iOS port.

Phase 5 phone test (2026-11-17, Pixel 8 Pro, bundletool local testing, debug bundle):
- Passed: Language packs shows "Available from Google Play" with "Mandarin (test update), 16 MB
  from Google Play" (the size comes from Play). Get → Installing… → "The Mandarin pack (version 3)
  is installed"; the section disappears; Play's unpacked copy is deleted (`files/assetpacks` is
  empty) and the pack lives at `files/SQLite/pack-mandarin-v3.db`. Version 3 survives a restart.
  Remove brings the store pack back, and Get works again after Play's copy was deleted.
- Passed: an APK install (`assembleDebug`, as `expo run:android` and sideloading use) contains no
  test pack and hides the Google Play section, showing the route B hint instead.
- The user's words and lists were kept through the bundle install (signed with the project's
  debug key). The test pack was removed afterwards; the phone uses the built-in pack again.
- Release check (2026-11-17, `RELEASE_BUILD=1`, arm64 bundle): INTERNET and ACCESS_LOCAL_NETWORK are
  stripped; the only new permissions are the five accepted ones; the test pack is left out. The
  download is 30.7–30.8 MB (29.3 MiB), at the 30 MB budget; Phase 5 adds about 0.15 MB, so the
  size was already there (mostly the built-in pack and fonts). SYSTEM_ALERT_WINDOW and VIBRATE come
  from Expo's app template, not Phase 5.
- **Found and fixed:** the release build crashed on launch because R8 renamed WorkManager's Room
  database (WorkManager comes with Play Asset Delivery). `modules/play-asset-delivery` now ships
  keep rules (`proguard-rules.pro`). The fixed release build opens on the phone and Settings →
  Language packs works (no Google Play section, since release builds have no test pack).
- Not testable without Play: real downloads, progress over a slow network, the Wi-Fi/mobile data
  confirmation and network errors (unit tests cover their handling).

Phase 4 decisions (2026-11-10):
- **Starter vocabulary:** 500 words in 10 sets of 50, hand-picked (the pack has no frequency
  data; entry rank only orders readings) in scripts/data/mandarin-starter-words.tsv, each with a
  curated word type (a part of speech, "phrase" or "time word"). Every set mixes word types.
  Words used in only one region (腳踏車, 計程車) were avoided so both Mandarin languages share them.
  Every word must match a pack entry by headword and reading.
- **The built-in Mandarin pack is version 2, schema 2** (starter words and components; the
  dictionary is unchanged). `npm run update:mandarin-curated-data` writes both curated files
  into it; `npm run build:mandarin-pack` includes them too. Test packs must now be version 3+.
- **Starter sets are offered on the Lists tab** ("Starter vocabulary" card) rather than during
  profile setup, because a new profile isn't active yet when it is created. The next set unlocks
  when 90% of the latest set is at Memory reinforcement or Retention. Words already in the
  profile count toward the set (`words.starter_set`) and aren't added again. Each new word goes
  into General Vocabulary and the list for its word type (created if missing), with that
  list's suggested meanings.
- **Splitting compounds:** offered for multi-character nouns (by dictionary word type, or the
  curated type for starter words). Add Word shows checkboxes; CSV import and starter sets ask
  once. Chosen characters get their first dictionary meanings in General Vocabulary. Every
  character the profile has is linked in `word_parts` (compound, position, part). Component
  cards don't count as already having a character.
- **Components:** 59 curated components in scripts/data/mandarin-components.tsv, shipped in the
  pack's new `components` table (pack schema 2; schema 1 packs stay valid and have none). Names
  are stored in Traditional and converted for Simplified; components with a Simplified form
  (言/讠, 門/门) carry it as a variant. Each component is a word in a Components list (a new list
  kind, no word-type checks): reading = the name's pinyin, meanings = [meaning, name]. The list
  is a Mandarin default, filled once from the pack (`word_lists.filled_at`) the first time lists
  load; older profiles add it from "+". A pack without components leaves it waiting.
- **Zhuyin study cards:** a "Learn zhuyin" checkbox in Settings when pronunciation is Pinyin or
  Both. It adds a Zhuyin list (list kind script_study) of the 37 symbols and 5 tone marks, kept
  in code. Each card's reading is an example character's and its meanings are the sound and
  "as in 八 bā". Turning it off, or choosing zhuyin-only display, hides the list
  (`word_lists.is_hidden`) and keeps progress. Hidden lists' words still show in All words.
- No Unihan data was needed: the Components list only uses the curated names and meanings.

Phase 4 phone test (2026-11-10, Pixel 8 Pro, temporary profiles, deleted afterwards):
- Passed (Simplified profile): adding starter set 1 adds 50 words in Simplified with mainland
  readings, creates the missing lists, asks once to add 10 characters and shows "Set 1 of 10:
  0 of 50 learned". The Add Word split dialog for 杂货店 works (checked by the user).
- Passed (Traditional profile): the Components list fills with 59 cards (田: tián zì páng,
  field, 田字旁). Learn zhuyin adds a 42-card Zhuyin list (ㄚ: ā, a, as in 啊 ā); choosing
  zhuyin-only display hides the list and the checkbox, and Pinyin brings both back.
- Development note: a reload that copies the built-in pack while the update script is still
  writing it leaves an old copy (fixed by deleting files/SQLite/dictionary-v6.db with run-as).
  Released builds can't hit this.

Phase 4 follow-up phone test (checks the first test didn't cover; use temporary profiles):
1. Traditional profile → Lists → Starter vocabulary → add set 1: 50 words in Traditional (謝謝,
   對不起, 老師, 學生, 書, 錢) with Taiwan readings; "Set 1 of 10: 0 of 50 learned".
2. Fresh Traditional profile: import `dist/test-packs/already-have.csv` (老師, 喜歡) first, then
   add set 1. Only 48 new words are added; neither word is duplicated in General Vocabulary or All words,
   and the set still shows "0 of 50 learned".
3. Settings → turn on "Learn zhuyin", then turn it off: the Zhuyin list disappears from Lists, its
   cards still show in All words, and turning it back on restores the list with the same cards.
4. Import `dist/test-packs/compounds.csv` (書包, 火車站, 喜歡) with CSV import: one dialog asks about
   splitting the two nouns' characters; the verb isn't offered.
5. Simplified profile → Components list: 言 shows as 讠 and 門 as 门, with Simplified names
   (門字框 → 门字框).
6. Older profile: delete its Components list, then add Components back from "+": it fills with 59
   cards.

Phase 4 follow-up phone test results (2026-11-13, Pixel 8 Pro, profiles TEMP1-3, deleted after):
- All six passed. Notes: (2) a word the profile already had stays only in its existing lists (老師
  wasn't added to Nouns), and its characters aren't offered for splitting; (3) progress was checked
  by marking ㄈ learned, which still showed Reinforcement after the list was hidden and restored;
  (4) the split dialog left out 書, which the profile already had.
- Fixed (2026-11-13, phone-checked): with many lists, the CSV import dialog's "Choose CSV file"
  button sat below the dialog, half under the navigation bar, and a tap just above it closed the
  dialog. `InfoModal` now scrolls long content so its button stays inside the card.
- Found: a hidden list's words show "Not in any list" in All words (ㄈ while Zhuyin was hidden).
  (Fixed in Phase 4c: they say "In hidden list: Zhuyin".)
- Found: right after a new profile is opened, All words shows 0 words until the tab is revisited,
  although the Components list has already filled. (2026-11-13: no longer happens; see below.)

Phase 4 notes for later phases:
- Starter words use the dictionary's first meanings for their list type, which can include odd
  ones (不客气: "impolite"). Curated meanings could be added to starter_words later.
- `word_parts` isn't shown on cards yet ("a card can later show its breakdown").
- A Simplified font pack still needs Simplified font subsets.

Phase 3 decisions (2026-11-08):
- **Pack file (.mfpack):** an 8-byte magic ("MFPACK", 0, format version 1), a 64-byte Ed25519
  signature, then the pack's SQLite database. The signature covers a context string plus the
  database's SHA-512, so the phone hashes the file natively instead of loading it into JavaScript.
- **Signature library:** `@noble/ed25519` (MIT, audited, one file, no dependencies, no network
  use), smaller than `@noble/curves`. Its hashing uses expo-crypto on the phone.
- **Signing key:** created with `npm run pack:generate-key`; the private key is at
  `~/.mandarin-flash/pack-signing-key.hex` on the development PC, never in the repository. Its
  public key is in `src/services/packs/trustedPackKeys.ts`. Back it up offline (docs/RELEASE.md).
  If you'd rather make a fresh key before the first published pack, do it before any pack ships.
- **One Mandarin pack serves Traditional and Simplified.** Entries are headword (Traditional),
  variant (Simplified), reading (Taiwan pinyin) and variant_reading (mainland pinyin); Simplified
  reads the pack through its variants (`DictionaryForm.readsVariants`). Sentences are stored once,
  in Taiwan Traditional, and converted for Simplified.
- **The built-in Mandarin pack** (`assets/data/mandarin-pack.db`, version 1) was converted from the
  Phase 2 dictionary without re-downloading sources, so its data is unchanged. The build script is
  now `npm run build:mandarin-pack`.
- **An installed pack replaces the built-in one** for its languages when its version is higher
  (e.g. a Mandarin data update without an app update). The same or an older version is refused.
- **Reliable word types and data licenses come from the pack** (pack metadata), not the language
  definition. The About screen lists every open pack's licenses, then the app's fonts and code.
- **Installed packs** are listed in the encrypted user database (`installed_packs`); the pack
  files live in app storage (databases next to the built-in copy, fonts in `packs/<name>/`). A
  replaced or removed pack's files are deleted at the next start, once nothing reads them.
- **Removing a pack** is refused while profiles learn a language no other pack serves. The
  built-in pack can't be removed.
- **Pack fonts** are used by languages without bundled fonts (Simplified now; future languages).
  Traditional keeps the three bundled Traditional fonts. Pack fonts are assumed to cover their
  language; Android fills any missing glyph from system fonts.
- **Route B** registers the app for downloaded files (`application/octet-stream`, and `.mfpack`
  paths) through `OpenedFileActivity`, a windowless activity added by
  `plugins/withOpenedFileActivity.ts`. It forwards the file to MainActivity in the app's own task;
  `src/app/+native-intent.tsx` sends an opened file to the install screen. Route C ("Install
  a pack file" on Settings → Language packs) uses the system file picker. iOS document types wait
  for the iOS port.
- **Default lists:** every profile also gets Adverbs; Mandarin profiles get Measure words. The
  Components list waits for Phase 4 (it needs its own list kind). Profiles made before Phase 3 can
  add Adverbs and Measure words from the "+" dialog, which also offers the suggested lists
  (Pronouns, Prepositions, Conjunctions, Numbers, Question words, Particles, Time words).
- **Mismatch warnings only judge reliable word types**, so Adverbs or Measure words never warn
  until a pack tags those reliably.
- The pack schema has no `search_key` column yet: Mandarin looks words up by exact headword or
  variant. Add it (schema 2) with the first language that needs folded lookups (German case,
  Russian stress marks).

Phase 3 phone test results (2026-11-08, Pixel 8 Pro, Android 17):
- Passed: suggested lists in "+" (an older profile is offered Adverbs and Measure words); Language
  packs screen; the tampered pack and a non-pack file are refused with the right messages;
  installing the signed version 2 writes its database and font; version 2 survives a restart;
  Remove works and the files are deleted at the next start; word-type checks still read the pack.
- Passed, real route B: Chrome downloaded the pack (served from the PC over adb reverse) and
  "Open" → Mandarin Flash showed the install screen and installed it; Done returns to the app.
- Fixed: About listed CC-CEDICT and Tatoeba twice when an update was installed.
- **Fixed (2026-11-10, retested in the wrap-up below):** opening a pack from Files by Google starts
  a second copy of the app's activity inside the Files task (Android 17 ignores `singleTask` there), so the app shows Practice with a
  "multiple navigation containers" warning instead of the install screen. Chrome's "Open" is
  unaffected. **Decided 2026-11-08: fix it with a small separate activity for opened files**,
  added through a config plugin (no hand edits to android/). It receives the file and hands it to
  MainActivity (singleTask), so only one copy of the app runs.
- Not checked: pack fonts on Simplified cards (needs a Simplified profile).

Phase 3 wrap-up (2026-11-10, phone-tested):
- Passed: opening a pack from Files by Google ("Open with" → Mandarin Flash) now shows the install
  screen in the app's own task; only one MainActivity runs and there is no "multiple navigation
  containers" warning.
- Passed, Simplified test profile with a Mandarin pack version 3 (with the jf open-huninn font)
  installed: cards alternate between the system font and the pack font, right after installing;
  practice and example sentences show Simplified. The test font is a Traditional subset, so
  Simplified-only characters (气, 书) fall back to the system font inside a card. A real Simplified
  font pack needs Simplified subsets.
- Fixed: the Language packs list repeated a key when an installed pack and the built-in pack had
  the same id and version.

Phase 3 is done; Phase 4 started on branch lang-compatibility-p4.

Phase 3 notes for later phases:
- `starter_words` exists in the pack schema but is empty; Phase 4 fills it for Mandarin. Since the
  built-in pack is version 1 on every phone, a starter-words update can ship either in the app or
  as a Mandarin pack version 2.
- `npm run pack:derive -- <pack.db> <out.db> --version <n> --font <file>` makes a new pack version
  (optionally with fonts); `npm run pack:sign -- <pack.db> <out>.mfpack` validates and signs it.
- Packs aren't hosted anywhere yet. A Simplified font pack needs SC font subsets (fonttools isn't
  installed on the development PC).
- Opening a pack from the browser's download notification (real route B) can only be checked once
  a pack is hosted, e.g. on a GitHub release.

Phase 3 phone test (needs `npx expo prebuild --platform android` first, because app.json gained
intent filters; then `npx expo run:android`). Test packs are in `dist/test-packs/` (git-ignored);
copy them with `adb push dist/test-packs/<file> /sdcard/Download/`:
1. Lists tab → "+": the suggested lists show; adding Pronouns makes a part-of-speech list. A new
   profile has Adverbs and Measure words.
2. Settings → Language packs: the built-in Mandarin pack, version 1. About shows CC-CEDICT and
   Tatoeba under "Language data" and noble-ed25519 under "Fonts and code".
3. Install `mandarin-v2-with-font.mfpack` with "Install a pack file": installed message; the list
   shows version 2; a Simplified profile's cards sometimes use the pack's font (jf open-huninn).
   Restart the app: version 2 is still in use. Remove it: the built-in pack is used again.
4. Open `mandarin-v2-with-font.mfpack` from the Files app ("Open with Mandarin Flash"): the install
   screen shows and installs it (route B, as far as it can be tested without hosting).
5. `mandarin-v2-tampered.mfpack` is refused as not signed; `not-a-pack.mfpack` as not a pack.
6. Practice, Add Word and example sentences still work in Traditional and Simplified.

Phase 2 decisions (2026-11-06):
- The welcome screen shows on launch only when there are two or more profiles; with one, the app
  opens straight into it. Settings shows "Switch profile" with several profiles and "Add a new
  user" with one.
- First run asks Traditional or Simplified and a name (default "Me").
- Mandarin (Simplified) follows mainland conventions: mainland readings (垃圾 lā jī) and word forms
  (软件, with 軟件 as its Traditional variant).
- Simplified cards use the system font for now; Simplified fonts come with packs, outside the base
  app's size budget.
- All words lists every meaning a word has in any of its lists (e.g. 車's verb meaning from Verbs).
- Profiles can be renamed and deleted (Settings → Edit profile). The original (first-created)
  profile can't be deleted, so there is always at least one. Deleting the active profile opens the
  only remaining one, or the welcome screen when several remain.
- A new profile counts as never used until someone picks it, so adding a user doesn't change which
  language the welcome screen opens on.
- The word-type tagger no longer defaults small grammatical words to "noun" (應 "should", 可 "but",
  謝謝 "thanks"), and the dictionary was rebuilt from current CC-CEDICT and Tatoeba exports.

Phase 2 notes for later phases:
- The bundled dictionary now stores mainland pinyin and has a Simplified index (15.6 MB).
  (Phase 3 turned it into the built-in Mandarin pack.)
- Adding a new user returns to the welcome screen so the new person can pick themselves.
- Screens are grouped with `Stack.Protected` in `src/app/_layout.tsx` (first run, welcome, app).
  `ProfileSessionContext` holds the session; `AppServicesProvider` gives each profile its own
  language bundle, dictionary lookup and settings.
- Not yet checked on the phone: first run on a fresh install, and adding a Chinese word as a
  Simplified user (adb can't type Chinese); automated tests cover both.

Phase 1 notes for later phases:
- (Done in Phase 3: the dictionary is now a pack with headword, variant and reading columns.)
- CSV export headers are still `character, meaning, pinyin` (from the language bundle); import also
  accepts the generic `word`/`headword` and `reading` headers.
- `PhoneticText`, `ChineseText` and the zhuyin conversion are still Mandarin-only components.
- On-screen text still says "Chinese characters" and "pinyin" in a few places (Add Word, CSV import
  summary); generalize it when a non-Mandarin language arrives.

## Goals

1. Learn languages other than Mandarin, getting only the chosen languages' data.
2. Add more languages later; each language's data arrives only when the user adds it.
3. A welcome screen. With one language: its profiles plus "Add profile". With several: one tab
   per language, the most recently used language selected, that language's profiles below. Only
   the default profile is created automatically; when adding a language the user may copy
   existing profile names to it.
4. Mandarin can be learned as Traditional or as Simplified.
5. Optional add-ons: photo text recognition (OCR) to add words from a photo, and self-challenges
   / between-profile games on shared vocabulary.
6. Optional starter vocabulary per language: 10 sets of 50 common words (500 total), sorted into
   word-type lists automatically, the next set unlocking at 90% learned.
7. More default word-type lists where they help.
8. Getting a language should be a smooth, low-effort flow for the user.
9. Splitting multi-character words: offer to add each character of a compound separately.
10. Mandarin extras: a built-in Components list and optional zhuyin study cards.

## Target languages

| Language | Script | Reading shown | Notes |
|---|---|---|---|
| Mandarin (Traditional, Simplified) | Han | pinyin / zhuyin | **Built in.** One pack serves both; Simplified needs SC fonts and a Simplified search index |
| Japanese | kanji, hiragana, katakana | kana reading (furigana), optional romaji | JMdict (CC BY-SA) has readings and word types. Same Han code points render in Chinese shapes unless a Japanese font is used, so the pack carries a Japanese font subset. Normalize half-width/full-width kana |
| Korean | Hangul (optional Hanja) | optional romanization | System fonts suffice. Normalize Hangul to composed form |
| German | Latin | none | Nouns carry gender (der/die/das) |
| Finnish | Latin | none | Long inflected words; lookup needs base-form handling |
| Irish (Gaeilge) | Latin with fada | none | Initial mutations (bhean → bean, t-uisce → uisce) must be undone for lookup. Open data is thin |
| Scottish Gaelic (Gàidhlig) | Latin with grave accents | none | Same mutation handling. Open data thinnest of all; starter list likely hand-built |
| Ukrainian (Cyrillic) | Cyrillic | word with stress mark | Comes before Russian. Good open data (Wiktionary, FrequencyWords, Tatoeba). Search ignores stress marks; distinct letters і ї є ґ |
| Russian (Cyrillic) | Cyrillic | word with stress mark | Rich open data (Wiktionary, OpenRussian, Tatoeba). Search ignores stress marks and treats ё as е. Shares most code with Ukrainian |
| Arabic | Arabic | optional transliteration | Right-to-left per text element (English UI stays left-to-right); search ignores vowel marks; Arabic fonts |

## Decisions made

- **Base (native) language is English only.** Meanings and app text stay in English.
- **The welcome screen opens on the most recently used language.**
- **Platforms:** Android on Google Play first, iOS and other stores later. Nothing may depend on
  one store without a fallback.
- **Mandarin stays built in**, so the app works at first launch. Other languages are added later.
- **Packs are signed.** A private key kept off the device signs each pack; the app verifies with
  the built-in public key and rejects unsigned or altered packs. Needs one small audited
  pure-JavaScript signature library (e.g. `@noble/curves`, no network use), justified when added.
- **Starter words come from open frequency lists** (e.g. FrequencyWords, CC BY-SA 4.0), curated by
  hand. The resulting packs are CC BY-SA; record them in docs/THIRD_PARTY.md and on the About
  screen.
- **Starter set unlock:** set n+1 can be added once at least 90% of set n's words still in the
  profile have moved down to **Reinforcement or lower** (at least one "Learned").
- **OCR uses PaddleOCR models on ncnn, fully offline, on Android and iOS** (decided
  2026-11-24; ML Kit was dropped because it sends usage data to Google; ONNX Runtime was replaced
  by ncnn on 2026-12-03 because of its telemetry). The models come in a
  signed OCR pack when the user turns the add-on on. See "Photo text recognition (Phase 7)".
- **Pack delivery: store-hosted packs where available, smoother file import everywhere else**
  (routes A + B below).
- **Language order:** German, Japanese, Korean, Scottish Gaelic, Irish, Ukrainian, Russian,
  Finnish, Arabic. Scottish Gaelic moved up because a beta tester can test it.
- **Every language's example sentences are audited before its pack is finished** (decided
  2026-12-15), the way the Mandarin sentences were (docs/sentence-cleanup-plan.md). Sentences are
  only examples of use, so the audit errs on the too-careful side: removing an example never stops
  a learner from adding, saying or studying the word itself, and the app has no duty to offer every
  sentence. Anything doubtful is removed or limited to its theme word, and only real questions go
  to a native-speaker reviewer.
- **Adjectives and Adverbs are default lists in every language.** Words like "favorite", "good",
  "bad", "hot" and "tired" are needed early in common speech.
- **Size targets:** base app a standard size; medium sizes (roughly 50–100 MB) with several
  packs; up to roughly 150–250 MB with 5+ packs. Each pack about 25 MB or less.

## Getting a language pack (decided: A + B)

No server to run. Packs are always signed, and the same pack file works for every
route, so routes can be combined and changed later.

| Route | User steps | Who hosts | App network access | Stores |
|---|---|---|---|---|
| **A. Store-hosted packs** (Play Asset Delivery on Android; Apple-hosted asset packs on iOS) | Tap "Add Japanese", wait, done | Google / Apple, as part of the app listing | None by the app; the store app downloads. Verify for both platforms | Play and App Store only |
| **B. Smoother file import** | Tap "Add Japanese" → browser opens the pack page → tap Download → tap **Open** on the download → imported | Static files, e.g. GitHub Releases (no server to run) | None; opening the browser isn't a network call by the app | All |
| C. Plain file import | Download in browser, then find the file through the app's file picker | Static files | None | All |
| D. In-app download from a static host | Tap "Add Japanese", wait, done | Static files, e.g. GitHub Releases | **Yes**, so it changes the "Privacy first" rule; reveals IP address and chosen language | All |

B works by registering the app to open `.mfpack` files (an Android intent filter and iOS document
type, set through app config). Tapping **Open** on the finished download hands the file straight
to the app, which verifies and installs it.

Decision: **A where available, B everywhere else** (other Android stores, sideloading, and
development builds). That gives a one-tap flow for nearly all users, keeps the app itself
network-free, and needs no server. A still needs: a native module or config plugin per platform,
store-side testing (Play internal test track; TestFlight), and a CLAUDE.md wording change to allow
store-managed downloads.

## Constraint: add-on *code* can't be downloaded or imported

Google Play forbids downloading executable code from anywhere but Play; Apple's guideline 2.5.2
forbids downloaded code that changes an app's features; CLAUDE.md forbids evaluating imported
files. So an add-on is **code that ships inside the app, switched off until the user turns it
on** in an Add-ons screen, plus optional data when it needs large data. Game and challenge code is
small (well under 1 MB).

## Pack format

One file per pack (e.g. `japanese.mfpack`), which is a SQLite database. No new dependency is
needed to read it.

| Table | Contents |
|---|---|
| `pack_metadata` | pack type, language id, version, schema version, size, licenses and sources, word types the pack tags reliably |
| `entries`, `sentences` | dictionary in a language-neutral layout: `headword`, `variant`, `reading`, glosses with word-type flags, `rank`, search key |
| `starter_words` | set number (1–10), position, headword, reading, curated word type |
| `pack_files` | fonts and other files as blobs; written to app storage on install, then loaded from there |

The signature covers the whole file. Import checks (packs are untrusted): signature, size limit,
required tables and columns, schema version, row counts, text length limits, all read through
parameterized SQL. Packs stay read-only and separate from the encrypted user database.

## Word-type lists

Today's tagging is a heuristic on CC-CEDICT's English glosses, so only noun / verb / adjective are
reliable. Starter words have hand-curated word types, so their lists are always accurate.
Mismatch warnings only use word types a pack lists as reliable. JMdict (Japanese) and Wiktionary
data (kaikki.org) tag word types properly.

Default lists created for each profile:

| Language | Default lists |
|---|---|
| All | General Vocabulary, Focus Vocabulary, Nouns, Verbs, Adjectives, Adverbs, Phrases |
| Mandarin | + Measure words (量詞), Components |
| Japanese | + Particles (助詞), Counters |
| Korean | + Particles (조사) |
| German | + Prepositions |
| Russian | + Prepositions |
| Irish, Scottish Gaelic | + Prepositions (they combine with pronouns: agam, agat…) |
| Arabic | + Prepositions & particles |
| Finnish | (none extra) |

Suggested lists (offered in the "+" dialog): Pronouns, Prepositions (Mandarin coverbs such as
在 從 給), Conjunctions, Numbers, Question words, Particles, Time words. A starter word whose list
doesn't exist yet creates that list.

Extend `PartOfSpeech` and the dictionary's word-type flags (adverb, pronoun, preposition,
conjunction, measure word / counter, particle, numeral, question word); bump the pack schema.

## Starter vocabulary

- Lives inside each language pack (about 10–50 KB), so no separate download.
- Curation guideline: every set mixes word types (nouns, verbs, adjectives, adverbs, question
  words and everyday phrases) in rough proportion to how often they're needed, so describing
  words like "good", "hot" and "tired" arrive in the first sets rather than after hundreds of
  nouns.
- Offered during language setup (optional), then from an "Add next 50 starter words" button on the
  Word lists tab once unlocked, with progress such as "Starter set 2: 38 of 50 learned".
- Each word goes into General Vocabulary and the list for its curated word type. Words the user
  already has aren't duplicated but count toward the set. `words.starter_set` records the set.
- **Languages without usable frequency data** (likely Scottish Gaelic and Irish): build the sets
  from the most-used **English** words instead. Users learn from English and will first reach for
  the words and ideas they already use most.
  - Source: an open English frequency list (e.g. FrequencyWords English, CC BY-SA 4.0), keeping
    content words and everyday phrases.
  - Each English word is matched to a target-language entry through a reverse (English meaning →
    word) index built by the pack script. Matching is ambiguous ("get", "set"), so every match is
    reviewed by hand; the Scottish Gaelic beta tester can check that pack.
  - The same curation guideline applies: each set mixes word types.

## Health-related word sets

Optional sets of health vocabulary a learner can add when they need them, such as a short-term
traveler with diabetes adding only First aid and Diabetes, a woman with a broken leg adding Going
to the doctor, Injuries and Women's health, or a student adding Cold/Flu because they feel ill
today. Planned 2026-11-10 at the user's request; part of the MVP.

- **Sets (Mandarin, first draft):** Going to the doctor, Cold/Flu, Diabetes, Women's health,
  Wound infection, Chronic ailments, Medicine (including forgotten medication, refills and
  urgent refills during travel delays), First aid, Dental issues (including orthodontics) and
  Injuries. The user's draft lists are in `src/domain/healthRelatedWordLists.ts` (not yet
  committed); they became scripts/data/mandarin-word-sets.tsv and mandarin-word-set-entries.tsv
  (done 2026-11-13).
- **Where they live:** inside each language pack, like starter vocabulary, so "downloading" a
  set needs no network. The app stays offline; adding a set copies its words from the pack into
  the profile. On-screen text says "Add", not "download". A pack with no health sets hides the
  option. Each language's pack brings its own sets, curated for that language.
- **Curated meanings:** each entry carries its own English meaning(s), so health words don't
  depend on the dictionary's first glosses. Phrases that aren't dictionary words ("我的藥吃完了")
  are allowed.
- **Pack schema 3:** `word_sets` (set id, title, position) and `word_set_entries` (set id,
  position, headword, variant, reading, variant reading, meanings, languages). Entries are
  written like headwords (Traditional, Taiwan readings); Simplified reads them through the
  variants, like dictionary entries. An entry can be limited to one of the pack's languages,
  because some health terms differ by region (健保卡 is Taiwan's insurance card; mainland terms
  differ for some clinics and medicine brands such as 普拿疼). The tables are generic word sets,
  so later topics (travel, food) can reuse them.
- **In Settings:** "Add common health-related word sets" in each profile's Settings (each
  language). It opens a modal listing the sets with checkboxes and word counts. Sets the profile
  already added are greyed out, marked "Added" and listed at the bottom. Users can come back and
  add more sets later from the same place.
- **Target lists:** added words always go into **Health-related words** and General Vocabulary,
  and into the word-type list matching each entry's curated word type (Nouns, Verbs…), created if
  missing, as starter words do. The modal also lets the user pick other lists (Focus Vocabulary
  or their own lists), unticked by default. (Decided 2026-11-10.)
- **Health-related words list:** a default list that appears only when the profile adds its first
  set; it is created again if it was deleted. Profiles that never add a set don't get an empty
  list. (Decided 2026-11-10.)
- **Repeats are skipped:** some words appear in more than one set (醫生, 藥局) or are already in
  the profile (from starter sets, CSV or Add Word). A word is stored once, matched by headword
  and reading, as with starter sets. A word the profile already has keeps its meanings but is
  still added to the Health-related words list (if not there yet), so that list holds every word
  of the chosen sets. The add summary says how many were new and how many the profile already
  had. (Decided 2026-11-10.)
- **Remembering added sets:** a user-database table records which sets each profile added
  (profile, pack id, set id, time), so the modal can grey them out even if words are later
  removed from lists.
- **Compound splitting:** health words are mostly compounds, so after adding sets the app asks
  once whether to add their characters, as for starter sets (nouns only).
- **Word types:** every entry carries a curated word type (a part of speech, "phrase" or "time
  word", as for starter words). The Health-related words list is a general list, so it never
  shows word-type warnings.
- **Simplified:** obvious mainland equivalents (医保卡, 药店) are written now as Simplified-only
  entries; uncertain ones are marked for a mainland reviewer. (Decided 2026-11-10.)
- **Later, not in the MVP:** when a pack update adds words to a set a profile already added,
  offer "N new words in sets you added". (Decided 2026-11-10.)

## More topic word sets (Phase 4d)

Requested 2026-11-17. More health sets and new targeted-use topics that users can add if they
want them. They use the same `word_sets` tables, with one topic per group. **Audience:** at
first, mostly adults with children, and their children. The sets should still help any age and
life stage, so no set assumes the learner is a parent.

**Decided 2026-11-17:**
- **New topics:** Travel & transport, Food & dining, Daily errands, Work, School (separate from
  Work), Caregiving (for adults) and Parenting (babies through grade school). Health gets new sets
  (below).
- **Settings:** one entry, "Add topic word sets", replaces the Health vocabulary section. It opens a
  modal grouped by topic. With about 70 sets, the modal shows the topics first and opens one
  topic's sets with checkboxes (assumption; a single long list would be hard to scan). Everything
  else works as for health today: sets already added are greyed out, repeated words are skipped,
  extra lists can be chosen, and splitting is asked once.
- **Each topic has its own list**, made when the profile adds its first set from that topic,
  like Health-related words: Travel words, Food and dining words, Errand words, Work words,
  School words, Caregiving words, Parenting words (names to review).
- **Claude drafts the entries; the user reviews each topic before it is built.** Entries follow the
  existing rules: Taiwan readings, curated meanings, a curated word type, phrases allowed, and
  Simplified-only entries where mainland terms differ. Uncertain mainland terms are marked for a
  reviewer.

**Draft sets (titles and scope to review):**

| Topic | Sets |
|---|---|
| Health (existing, filled out) | Bring Chronic ailments, Wound infection, Diabetes, Women's health, First aid and Cold/Flu up to about 30 words each |
| Health (new) | Body parts & symptoms (the base the other sets build on: "my ___ hurts"), Pregnancy, Hospital & emergency (hospital stays and visits first; trimmed of clinical tests), Mental health, Allergies, Eyes & vision. Pharmacy and insurance words are added to Medicine and Going to the doctor instead of a new set |
| Parenting | Babies (feeding, diapers, sleep), Toddlers (potty, play, tantrums), Children's health (fever, vaccines, pediatrician), Kindergarten (幼兒園), Grade school for parents (聯絡簿, homework, teacher meetings), Playground & activities, Everyday phrases with kids (小心, 不可以, 好棒) |
| Caregiving | Daily care (bathing, dressing, meals), Mobility & safety (wheelchair, falls), Memory & aging (dementia), Care services & paperwork (長照, home care workers), Talking with care staff, Comfort & feelings |
| School | Classroom, Subjects, Homework & exams, School life (lunch, clubs, after-school classes 補習班) |
| Work | Office, Meetings, Email & phone phrases, Job hunting & interviews, Leave & pay |
| Travel & transport | Airport, MRT & trains (HSR, 悠遊卡), Bus, taxi & scooter, Hotel, Directions, Travel problems (lost items, delays) |
| Food & dining | Ordering, Night markets & street food, Drinks (sugar and ice levels), Dietary needs & allergies (include food intolerance, 食物不耐症, and "just an intolerance, not an allergy"), Tastes & cooking, Paying & splitting the bill |
| Daily errands | Convenience store, Bank & ATM, Post office & deliveries, Phone & SIM, Renting & home repairs, Bills & utilities, Government offices (ARC, 戶政事務所) |

**A set can belong to several topics** (decided 2026-11-17): Children's health shows under both
Health and Parenting. `word_sets` stays one topic per row. In the sets TSV, the `entries_from`
column names an earlier set whose entries a set shares (`parenting-children-health` →
`children-health`), and the build script writes a copy of the entries under the sharing set's id.
No schema change is needed. Adding one copy puts its words in that topic's list, and the other copy
stays available, so its list can get the words too (repeats are skipped as usual).

**Phone test (2026-11-17, Pixel 8 Pro, temporary profile TEMP4, deleted afterwards):** Passed. The
topics step lists Health (17 sets) and Parenting (1 set). Back to topics works. Adding Going to
the doctor and Children's health added 72 words (37 + 36, with 小兒科 in both), asked once about
104 characters, and filled Health-related words (72), General Vocabulary (72) and Nouns, Verbs
and Phrases (55 + 10 + 7). Then adding Children's health under Parenting added no new words and
put the 36 existing ones in Parenting words. Afterwards the topics read "Health (17 sets, 2
added)" and "Parenting (1 set, 1 added)". Fixed after the test: reopening the modal kept the last
selection (the topics step said "Add 2 sets"), and adding only words the profile already had now
says "You already had all 36 words. They were added to Parenting words."

**Steps 1 and 2 done (2026-11-17):** Settings has one "Add topic word sets"
entry. Its modal lists the topics that have sets for the profile's language ("Health (17 sets, 2
added)"), and choosing one shows its sets, with "Back to topics". `WordSetTopic` has all eight
topics with titles and list names. The health data is in the built-in pack, version 5 (copy
version 10). It has 18 sets: 17 health sets plus the Parenting copy of Children's health. The pack
database grew by 32 KB (uncompressed).

**Health data (2026-11-17, reviewed by the user):** 17 sets and 590 entries (was 10 and 241) in
scripts/data/mandarin-word-sets.tsv and mandarin-word-set-entries.tsv.
Curated content must suit children, since kids are expected to use the app. Users add their own
words for sensitive topics (decided 2026-11-17; a self-harm phrase and the condom entries were
dropped for this reason; plain medical terms such as birth control stay).
Readings follow the dictionary's Taiwan readings (剖腹產 pǒu, 便秘 biàn bì, 骨頭 gú tou, 流鼻血
liú bí xiě). Open reading question: 度數 is written dù shù (Taiwan), but the dictionary has a
neutral tone and the Taiwan readings file comes from Wiktionary, so hand fixes need an overrides
file.

**Parenting and Caregiving data (step 3, done 2026-11-19, reviewed by the user):**
12 sets and 369 entries in the word set TSVs. Parenting: Babies, Toddlers, Kindergarten, Grade
school for parents, Playground & activities, Everyday phrases with kids (plus the shared
Children's health). Caregiving: Daily care, Mobility & safety, Memory & aging, Care services &
paperwork, Talking with care staff, Comfort & feelings. All characters are already in the font
subset. Two Taiwan readings differ from the dictionary's neutral tones (好不好 hǎo bù hǎo, 站起來
zhàn qǐ lái) and are kept. Built into the pack with the Teaching set: version 6, copy version
11, 32 sets and 1,012 entries; the pack database grew by 36 KB.

**Teaching set (requested 2026-11-19, same review batch):** one set, "For teachers", for
foreign language teachers and foreign teachers of other subjects: co-teaching and bilingual
programs (外師, 中師, 雙語課程), school staff and offices, lesson preparation, language-skill words,
classroom phrases and job paperwork (53 entries). It belongs to Work and is shared into School
(`school-teaching` → `teaching`), so Work and School each show one set before their own batches.

**Phone test (2026-11-19, Pixel 8 Pro, temporary profile TEMP5, deleted afterwards):** Passed. The
topics read Health (17), Parenting (7), Caregiving (6), School (1) and Work (1). Set counts leave
out Simplified-only entries (Babies 32). Babies and Everyday phrases with kids added 62 words;
Comfort & feelings added 28 and put the 2 shared phrases (慢慢來, 沒關係) in Caregiving words;
For teachers added 51 to Work words. General Vocabulary held 141 and the word-type lists 56 + 29
+ 8 + 48. The set was first titled "Teaching (for teachers)", which showed as "Teaching (for
teachers) (51 words)", so it was renamed. Lesson: when the pack and its copy version change
together, Fast Refresh can copy the old pack under the new version on the dev phone; delete
`files/SQLite/dictionary-v<N>.db` with `run-as` and restart.

**Travel, Food and Errands data (step 4, done 2026-11-19, reviewed by the user):**
19 sets and 582 entries in the word set TSVs, about 30 per set, matching the draft table above.
All characters are already in the font subset. Taiwan readings kept where the dictionary differs:
航廈 háng xià and 微波 wéi bō (微糖 and 微冰 follow). 炸 is zhà, as Taiwan reads it for frying too.
Proper nouns the dictionary capitalizes (悠遊卡, 台幣, 關東煮) are written lowercase, like 健保.

**ARC and ID numbers (requested 2026-11-19, same batch):** services in Taiwan ask for an ID
number, so Going to the doctor, Bank & ATM, MRT & trains (booking) and Hotel get Taiwan-only
entries for the ARC (居留證, 居留證號碼, 統一證號), the national ID number (身分證字號) and phrases
such as 可以用居留證號碼嗎 and 我沒有身分證, plus 證件號碼, 請出示證件 and 護照號碼 for every
language and 身份證號碼 for Simplified (39 entries). Going to the doctor was already built, so profiles
that added it before won't get these until the planned "new words in sets you added" feature.

Built 2026-11-19: pack version 7, copy version 12, 51 sets and 1,633 entries; the pack database
grew by 48 KB (16.55 MB). **Phone test (Pixel 8 Pro, temporary profile TEMP6, deleted
afterwards):** Passed. All eight topics are listed (Travel 6, Food 6, Errands 7 sets). MRT & trains
and Hotel added 65 words (35 + 35 with 5 shared ID words); Bank & ATM then added 28 and put the 8
words the profile already had in Errand words. General Vocabulary held 93, the word-type lists
63 + 18 + 12, Travel words 65 and Errand words 36. Adding 2 sets took a few seconds before the
characters question appeared.

**School and Work data (step 5, drafted 2026-11-19, approved 2026-11-20):** 9 sets and
280 entries. School (from the student's side): Classroom, Subjects, Homework & exams, School life.
Work: Office, Meetings, Email & phone phrases, Job hunting & interviews, Leave & pay. For teachers
moved to the end of both topics so each opens with its general sets. All characters are in the
font subset. 應聘 (Simplified only) keeps the mainland pìn; proper nouns stay lowercase. Not built
into the pack yet.

**Tech sets (requested 2026-11-19, same batch):** tech workers are a large group of learners.
Software engineering (Work, 57 entries: 前端, 後端, 程式碼, 伺服器, 部署, 上線, 除錯) and Computers
& phones (Daily errands, shared into School, 62 entries: apps, browser, social media, online games,
logging in, 當機). Taiwan and mainland tech words differ a lot (軟體/软件, 程式/程序, 伺服器/服务器), so
most nouns come in pairs. 下載 keeps the Taiwan xià zài (the dictionary has zǎi).

**Remote work and Gold Card sets (requested 2026-11-19, same batch):** Remote work (Work, 34
entries: 在家工作, 混合辦公, 數位遊牧, 接案, 時差, 分享螢幕, 斷線了) and Gold Card & work visas (Work,
shared into Daily errands next to Government offices, 29 entries: 就業金卡, 金卡持有人, 攬才專法, 國發會,
效期, 依親, 不需要雇主, 可以自由換工作). Gold Card entries are Taiwan-only except general visa words.

**Step 5 approved and built (2026-11-20):** the user approved all 13 sets. Pack version 8,
built-in pack copy version 13; `npm run check` passes (512 tests).

Step 5 phone test (2026-11-20, Pixel 8 Pro, temporary profile, deleted afterwards): passed. The
topics read School (6 sets), Work (9 sets) and Daily errands (9 sets); For teachers is last in
School and Work; Computers & phones shows in School and Daily errands (44 words on a Traditional
profile, since Simplified-only entries aren't counted); Gold Card & work visas shows in Work and
in Daily errands after Government offices. Classroom plus School's Computers & phones added 74
words; Software engineering added 39 with no repeats (the two share no words); Office added 26
and put 電腦, already added from Computers & phones, into Work words. Added sets showed as
"2 added" and "1 added" on the topic rows. A shared set added from one topic isn't marked added
under the other (separate set ids); adding it again only adds repeats to that topic's list.

**Size:** the health batch added 32 KB to the pack database (349 entries), so all topics
(roughly 1,500–2,000 entries) should add about 150 KB, less after compression. The Phase 5 release
check measured the download at 30.7–30.8 MB, already at the 30 MB budget. The 2026-11-30 release
build (Phase 7 steps 1–2) came to an estimated 31.0–31.3 MB for arm64 (each file compressed, the
method that reproduced the 30.7 MB figure; bundletool wasn't available), so the budget was raised
to 35 MB on 2026-12-01 instead of trimming.

**Order:** (1) generalize the Settings entry and modal and add the topic ids and list names; (2)
Health additions; (3) Parenting and Caregiving (the first audience); (4) Travel, Food and Errands;
(5) School and Work. The user reviews each batch's TSV before it is built. Each merged batch
raises `MANDARIN_PACK_VERSION` (the built-in pack is version 7 now) and the built-in pack copy
version. The test store pack (`storePackCatalog.json`, version 3) is older than the built-in pack
and must be rebuilt with a higher version before Play Asset Delivery is tested again.

## Practice and word list improvements (Phase 4e)

Requested 2026-11-20 after the user tested the app in general. Comes after Phase 4d and before
Phase 6 (games), since games will use the time added, the New Words list and saved sets.

**1. Delete words from All words.** Today a word can only be taken out of one list at a time
(✕ on the list screen); it stays in All words.
- A word's screen gets **Delete word**: "Delete 黃疸? It's removed from every list and its practice
  history is deleted." Deleting cascades to list entries, `review_events` and `word_parts`
  (the schema already does this).
- All words gets a **Select** mode (checkbox per row, "Delete 5 words") for clearing several at
  once, e.g. after adding a set.
- A deleted word that belongs to an added topic set doesn't come back by itself. Adding the set's
  skipped words later (item 2) can bring it back if the user wants.

**2. Preview a topic set and choose its words.** In "Add topic word sets", each set row gets a
**Preview** button that opens a second modal listing the set's words (headword, reading, meaning),
all checked. The user unchecks words they don't want (newborn jaundice in Children's health) and
taps Done.
- The first modal keeps its state while the preview is open: which sets are checked, and the
  words unchecked in each set. The user can preview several sets before adding.
- A set row shows "18 of 20 words" once words are unchecked. Unchecking every word unchecks the
  set; checking a set's box from the first modal after a preview keeps the preview's choices.
- Only the checked words are added. The set still counts as added (`added_word_sets`).
- Assumption: an added set can still be previewed, with its words already in the profile shown as
  added and the skipped ones unchecked, so the user can add skipped words later.
- The preview reads the set's entries from the pack, so it doesn't need a schema change.

**3. Suggest at most 2 sets at a time.** A short note at the top of "Add topic word sets" (and the
starter set card): "Tip: add one or two sets at a time. Smaller batches are easier to learn." The
user can still check more; nothing blocks it.

**4. Pinyin over zhuyin on practice cards.** With the display set to Pinyin + Zhuyin, the flashcard
shows pinyin on one line and zhuyin on the line below. `PhoneticText` gets a stacked layout used by
the flashcard; word rows elsewhere keep the single line (assumption, to keep lists compact).

**5. Time added on every word.** Already stored: `words.created_at` is set when a word is added
(by hand, CSV import, starter set or topic set), and every existing word has one. What's new:
- CSV export gains an optional **added** column (ISO date and time); import reads it when present.
- An imported word without a time gets an old fixed time (`UNKNOWN_ADDED_AT`, 2000-01-01), so it
  never pushes newer words out of New Words.
- Words added together (one set, one import) share the same time, which item 6 relies on.

**6. New Words default list.** A new default list for every profile holding the most recently
added **High practice** words that have never been marked Learned. It gives a small focus set
instead of a whole 50-word batch.
- Size: a setting "New Words list size", chips 10 / 20 / 30 / 40 (default 10), saved per profile.
- A computed list (new list kind `NewWords`): its words are worked out each time it opens or a
  practice set starts, never stored, so there's nothing to keep in sync.
- Rule: High practice words with no `Learned` review event, newest `created_at` first. Marking a
  word Learned for the first time moves it out (Learned already moves it to Reinforcement) and the
  next newest High practice word moves in. Newly added words push the oldest ones out.
- Ties (words added at the same time): ordered by a hash of the word id, so the pick looks random
  but stays the same each time the list opens.
- Fewer qualifying words than the size: the list is just smaller (9 words if only 9 qualify).
- Words can't be added to or removed from it by hand (no ✕, not offered in list pickers);
  deleting a word or changing its learning level changes it.
- Existing profiles get it in a migration, placed first in their lists.

**7. Pause a practice set.** A **Pause** button next to End saves the set and returns to the
Practice tab.
- One paused set per list. Choosing that list on the Practice tab shows "Resume paused set (12 of
  20 left)" above Start practice.
- Saved in the encrypted database (new `paused_practice_sets` table: profile, list, the card
  queue, completed, learned and missed counts, elapsed time), so it survives the app closing.
- The timer stops while paused and continues on resume. `SessionTimer` gains pause and resume, and
  the deck-completed time excludes paused time.
- Starting a new set on a list that has a paused one asks: "Discard the paused set?"
- Words deleted while a set is paused are dropped from it on resume.

**8. Save one practice set per list.** **Save set** (on the practice screen and the summary) keeps
the set's words so the user can practice the same set again.
- One saved set per list (new `saved_practice_sets` table: profile, list, word ids, saved time).
  Choosing that list on the Practice tab offers "Practice saved set" next to Start practice.
- Each run of the saved set that reaches every card gotten records its **time to all words
  gotten** (the existing deck-completed time, not the time until End) in `saved_set_times`. The
  Practice tab shows the list of times, newest first, for self-monitoring.
- Ending a run before every word is gotten records no time.
- Saving a new set replaces the old one and clears its times (with a confirmation).
- A saved set keeps its words even after they're marked Learned; deleted words are dropped.
- Pause works for saved sets too; the paused time isn't counted.

**9. Where topic word sets live.** Recommended: a **Word sets** button at the top of the Word
lists tab (next to the starter set card), opening the "Add topic word sets" modal, and remove the
section from Settings. A fourth tab would fit on Android (3–5 is normal), but adding sets is an
occasional action, and the tab slot is better kept for Phase 6 games.

**Progress:** items 3, 4 and 9 done 2026-11-20 and checked on the phone (temporary profile): the
"Add topic word sets" button sits under Add a word and Import CSV on Word lists and is gone from
Settings (the topic modal's hint now says where words go); the sets page shows the one-or-two tip;
with Both selected, the revealed card shows qián above ㄑㄧㄢˊ.
Item 1 done 2026-11-20 and checked on the phone: Delete word on 個's screen asked "Delete 個?"
and All words went from 109 to 108; Select mode ticked 的 and 嗎, showed "Delete 2 words", and
deleting left 106 and ended Select mode.
Item 2 done 2026-11-20 and checked on the phone: the preview is a third page in the same modal
(topics, sets, one set's words), which keeps every choice and avoids stacking modals on Android.
Children's health with 嬰兒 and 退燒貼 unchecked read "34 of 36 words"; Babies with 新生兒
unchecked read "31 of 32 words"; reopening Children's health still showed 34 checked; adding both
added 65 words, as expected. Not done yet: previewing an already added set to add its skipped
words later (added sets have no Preview button for now).

**Follow-ups (2026-11-20, pack version 9, schema 4, copy version 14):**
- A set shown under two topics now counts as added under both. Pack schema 4 adds
  `word_sets.entries_from`; the app treats sets with the same source as one set (older packs
  still load, each set its own source).
- CC-CEDICT cross-references are made readable: 兩|两[liang3] shows as 兩 (liǎng) on Traditional
  profiles and 两 (liǎng) on Simplified ones, and "also pr. [pou1]" as "also pr. pōu". Applied
  when meanings are read from the pack and, once per pack version, to saved words and list
  meanings. 3 unusual pack meanings (with γ or ∼) stay as they are.
- Item 5 done (2026-11-20): `Word.addedAtMs` comes from `words.created_at`; CSV export adds an
  "added" column (ISO date and time, UTC); import reads it (any date JavaScript parses) and gives
  rows without one 2000-01-01 (`UNKNOWN_ADDED_AT_MS`). Old 3-column files still import.
- Item 6 done (2026-11-20): `WordListKind.NewWords` (`new_words`), first for every profile (new
  profiles by default, existing ones by migration). Its words are worked out on load:
  High practice, no `learned` review event, not in Components or a script study list, newest
  first with a hashed word-id tie-break, up to the "New Words list size" setting (10/20/30/40,
  default 10). It can't be renamed, deleted, imported into or picked when adding words; its rows
  open the word's screen.
- Item 7 done (2026-11-20): Pause (next to End) saves the session and timer snapshots to
  `paused_practice_sets` (one row per list, JSON state) and returns to the Practice tab, which
  shows "Resume paused set (12 of 20 cards left)" for the chosen list. Starting a new set there
  asks "Discard the paused set?". The timer stops while paused. Resuming drops deleted words and
  still practices words that left the list since (New Words) with their own meanings. Ending
  the set deletes the paused row; leaving with Back keeps the last paused point.
- Item 8 done (2026-11-20): Save set (practice screen) and "Save this set" (summary) keep the
  set's word ids in `saved_practice_sets`, asking before replacing another set; replacing clears
  its `saved_set_times`. The Practice tab shows "Practice saved set (20 words)" and "Times to get
  every word, newest first: 3:12, 2:58" for the chosen list. A run of the saved set records its
  deck-completed time (paused time left out) only when every word was gotten; saving from the
  summary counts the run just finished. Saved sets play in a fresh order each time; pausing
  remembers it's the saved set. Loading lives in `services/practiceSetLoading.ts`.
- Phone check passed (2026-11-22, temporary profile): Computers & phones added under School shows
  as Added under Daily errands; New Words is first on both tabs with 10 words, marking one Learned
  swaps in the next and the size setting changes the count; Pause returns to the Practice tab and
  Resume carries on with the same card and time, leaving out the pause; a saved set records its
  time and plays the same 10 words in a new order, with times listed newest first.
- **Phone check still to do:** the 錢 card reads "one tenth of a tael 兩 (liǎng)" (needs Chinese
  input, so the user checks it).

**Order (suggested):** (4) stacked readings and (3) the tip, both small; (9) moving the entry; (1)
deleting words; (2) set preview; (5) the CSV time column, then (6) New Words; (7) pause, then (8)
saved sets, which reuses the paused-set storage.

## Games (Phase 6)

Decided with the user on 2026-11-22. Two profiles play on one phone, passing it between turns.

**Named "Challenges" in the app** (user, 2026-11-24): the tab, the Settings switch and all text say
Challenges; code and the `game_results` table keep "game" internally.

**Add-on switch.** Settings gets an Add-ons section with "Challenges", off by default. Each
profile turns it on for itself (decided). While it is on, a Challenges tab (賽) shows between Word
lists and Settings. Challenges need a second profile; with only one, the tab says so and offers
Add a new user.

**Shared words.** A game uses words both profiles have in All words, leaving out Components and
script study cards (zhuyin). Words match by meaning:
- Profiles whose languages share a match scheme (Traditional and Simplified Mandarin) match by
  characters: both headwords converted to Taiwan Traditional (老師 = 老师). Readings may differ
  (Taiwan and mainland), so they are not compared.
- Other pairs (later languages) match by English meaning: each meaning lowercased, with brackets,
  a leading "to", "a", "an" or "the" and outer punctuation removed; a pair matches when any
  meaning is the same. "scam; fraud" counts as two meanings.
- Each word is used once. The language adapter supplies the match scheme, so callers never
  branch on language.

**Speed race.** Options: words per set (20, 40 or 60), rounds (1 to 5) and which side shows first
(English meaning, or the word in the player's own language). Each round draws a random set of
shared words, not repeating words across rounds while enough remain. Profile 1 plays the set,
then profile 2 plays the same words, each seeing their own language. A card is revealed by tap,
then Missed (comes back in a few cards) or Gotten, as in practice, without Learned. A player's
time stops when every card is gotten. Fewer shared words than the set size makes a smaller set
(at least 10 shared words are needed). The lower total time wins; each round's times show too.

**Meaning match.** Options: rounds (5 to 20). Each round both players take one turn at
answering, swapping roles: the picker sees 20 shared words in their own language and picks one;
the answerer sees its English meanings and picks the word in their own language from 4 options
(3 others drawn from their shared words). The most correct answers win; equal scores tie. At
least 4 shared words are needed.

**Separate from learning.** Games never change learning levels, New Words or practice history.
They keep their own results (`game_results`: game, players, options, scores or times, winner,
when), and the Games tab lists recent results.

**Built (2026-11-24).** Settings → Add-ons → Challenges shows the Challenges tab (賽). Each
player's cards follow their own pinyin or zhuyin setting, and challenge screens leave out the
header's profile badge (the screen says whose turn it is). Answers need the card revealed first; Missed and Gotten
carry ✗ and ✓. Checked on the emulator with a Traditional and a Simplified profile: 50 shared
starter words, a full speed race and a full meaning match, results listed on the Games tab.
- Phone check passed (2026-11-24, temporary Traditional and Simplified profiles): word-first and
  meaning-first races, swipes and buttons, zhuyin cards for the zhuyin profile, the hand-off and
  results; a full meaning match; the phone's Back button asks "Leave this challenge?" and Leave
  saves nothing; Recent challenges lists both finished challenges.
- Leaving a challenge before it ends asks "Leave this challenge?" (Leave / Keep playing); its
  scores aren't saved. Meaning match options stay characters only for now, and "Me's turn" is
  fine for now (user, 2026-11-24).

## Splitting multi-character words

When the user adds a noun made of several distinct characters, such as 雜貨店 (zá huò diàn,
grocery store), the app asks whether to also add the individual characters for separate study:

- A checkbox per distinct character (雜 zá, 貨 huò, 店 diàn), each with its dictionary meaning.
  Repeated characters appear once (媽媽 offers only 媽); characters the user already has are shown
  as already added.
- Chosen characters go to General Vocabulary (assumption), get their own dictionary meanings, and
  are linked to the compound in a small `word_parts` table so a card can later show its breakdown.
- **Bulk adds** (CSV import, starter sets) ask once in the summary ("Also add 34 individual
  characters?") instead of once per word.
- Applies to languages whose characters carry meaning on their own: Mandarin, and Japanese kanji
  (雑貨店 splits the same way). Not kana, Hangul syllables or alphabetic languages. A flag in the
  language definition turns it on.
- Starts with nouns, as requested; it could later be offered for verbs and adjectives too (喜歡,
  漂亮).

## Mandarin extras

**Components list.** A default list for Mandarin profiles holding common character components
(radicals), such as 氵 (water), 亻 (person), 口 (mouth), 木 (tree) and 艹 (grass).

- Pre-filled with about 50 of the most common components (assumption), each with its meaning and
  usual name, e.g. 氵 "sān diǎn shuǐ".
- Data: radical assignments from Unicode's Unihan database (Unicode license, permissive) plus a
  hand-curated list of names and meanings, shipped in the Mandarin pack. Avoid CHISE-derived
  decomposition data, which is GPL.
- A special list kind: no word-type checks, and a component may have no pinyin of its own.
- Japanese kanji share most components, so the same data can serve a Japanese Components list
  later.

**Zhuyin study cards.** When phonetic display is set to Pinyin or to Pinyin + Zhuyin, Settings
offers "Learn zhuyin". Turning it on adds a Zhuyin list of the 37 symbols (ㄅ ㄆ ㄇ ㄈ …) plus the tone
marks. Each card shows a symbol; revealing it shows the pinyin it stands for and an example
character (ㄅ: b, as in 八 bā). The option is hidden when the display is Zhuyin only, since that
user already reads zhuyin. Turning it off hides the list but keeps its progress. The symbol table
is small, so it lives in code, not in the pack.

**Generalizing (recommended):** the same mechanism gives every language optional "script study"
cards: hiragana and katakana for Japanese, Hangul letters for Korean, the Cyrillic alphabet for
Ukrainian and Russian, and Arabic letters. Zhuyin becomes the first of these, defined in the
language definition.

## Learning levels and All words options (Phase 4c)

Requested 2026-11-13.

**Rename the tiers.** "High incidence" reads as how common a word is in everyday life, so the
tiers are renamed to how often they come up in practice:

- High incidence → **High practice**; Memory reinforcement → **Reinforcement**; Retention stays.
  (Only the labels change; the stored values `high_incidence` etc. stay, so no migration.)
- On a word's screen, the "Frequency" section becomes **"Learning level"**, with an info note built
  from `PRACTICE_SET_TIER_RATIOS`: "High practice words make up 60% of each practice set,
  Reinforcement words 30% and Retention words 10%."
- Use "learning level" everywhere the tier is shown or sorted (All words, the starter set text,
  docs/spec.md).

**Downgrade when a study list is hidden.** Turning off "Learn zhuyin" asks: "Move all zhuyin cards
to Retention? They'll come up rarely in practice and can be hidden from All words." Hiding the
Components list asks the same about components. A profile that never turned on Learn zhuyin has no
zhuyin cards, so nothing is asked.

- A word has one learning level, stored on the word, so every list it is in shows Retention too
  (decided 2026-11-13).
- Turning the list back on doesn't restore the old levels (they aren't stored). For the MVP the
  user changes them by hand on each word's screen. The dialog says so.

**Hide the Components list.** Components can be hidden like the Zhuyin list (`word_lists.is_hidden`,
progress kept), from the list's screen ("Hide list") with the downgrade question above, and shown
again from "+" (the suggested list brings the hidden one back instead of making a new one).
Hidden lists' words say "In hidden list: Components" in All words instead of "Not in any list".

**All words view options.** An options menu on All words, saved per profile in the encrypted
database:

- Filters: "Show zhuyin cards" (only offered when the profile has any), "Show components" (only
  when it has any) and "Show Retention words".
- "Show learning level" checkbox: shows or hides each word's level label.

## All words sorting (later phase)

Requested 2026-11-13; not needed in Phase 4 (decided 2026-11-13).

- Sort (one choice, in a pop-up menu on All words): the language's sorts (below), plus **English,
  A-Z** (by the first listed meaning) and **Learning level** (High practice first). Learning level
  takes an optional sub-sort within each level: any of the language's sorts or English. With no
  sub-sort, words keep today's order (newest first).

**Sorts depend on the language.** Each language definition lists its word sorts, so later
languages add their own without changing the screen (stroke and radical sorts never appear for
German, for example):

| Language | Sorts |
|---|---|
| Mandarin (Traditional) | Pinyin A-Z; Character (radical, then remaining strokes, as Taiwan dictionaries such as the MOE 國語辭典 do); Zhuyin (ㄅㄆㄇㄈ order, only when the display uses zhuyin or Learn zhuyin is on) |
| Mandarin (Simplified) | Pinyin A-Z (mainland dictionaries such as 现代汉语词典 are ordered by pinyin, so no separate character sort); Zhuyin under the same rule |
| Later (examples) | German: alphabetical with German collation (ä with a); Japanese: gojūon order of the reading, and kanji by radical; Korean: Hangul order |

- Pinyin sorts by letters, then tone (ma1 before ma2), syllable by syllable. Multi-character words
  sort by their first character, then the next.
- The radical sort needs each character's Kangxi radical and remaining stroke count. Take them
  from Unihan (`kRSUnicode`, `kTotalStrokes`; Unicode license, record in docs/THIRD_PARTY.md) and
  ship them in the Mandarin pack as a small characters table, only for characters the pack uses
  (a new pack schema version).
- Size, measured 2026-11-13 (Unihan 2026-07-31 on a copy of pack version 2): the pack uses 12,987
  distinct characters, and all but 22 have radical data (the 22 are punctuation, zhuyin and
  symbols such as 々 and 〇). A `characters` table (WITHOUT ROWID) of radical and remaining strokes
  adds 164 KB to the database, 47 KB compressed. Adding Simplified and Traditional total stroke
  counts makes it 212 KB, 52 KB compressed. Either is small against the 30 MB budget.
- Alphabetical sorts use `Intl.Collator` with the language's locale (verify Hermes on Android
  supports the needed locales).

**Profile badge icons (same phase).** With several profiles, every header shows the active
profile's name in a badge (built 2026-11-22). Each profile can choose one of a set of simple,
colorful icons to show in its badge, so users tell each other apart at a glance. Icons must be
open-licensed, small, and meet the color rules (no meaning by color alone).

**Built (2026-11-24, branch `all-words-sorting`).**
- All words → Options → Sort by: Newest first (default), the language's sorts, English A-Z and
  Learning level, which shows "Within each level" with the other sorts. Saved per profile; a
  saved sort that no longer applies (zhuyin turned off) falls back to newest first.
- English sorts by the first meaning ignoring brackets and a leading "to"/"a"/"the", so verbs
  don't all land under T. Pinyin puts ü after u (lu, luan, lü) and the neutral tone last.
- Word lists sort too (Sort button on each list, user 2026-11-24): every list shares one saved
  sort, separate from All words, so All words can stay newest first. Phone-checked.
- Radical data: `scripts/data/mandarin-radical-strokes.tsv` (12,969 of the pack's 12,984
  characters; the rest are symbols) from Unihan kRSUnicode via `npm run extract:radical-strokes`,
  written into pack schema 5's `characters` table (+164 KB). Mandarin pack version 12.
- Badge icons: 16 emoji (animals, flowers, fruit, objects) picked on Edit profile, stored in
  `profiles.icon`. Emoji come from the phone's own color emoji font, so they add no size and
  need no license; each differs in shape. Checked on the emulator (badge "🐼 Me", radical order
  一 三 不 不客氣 之).
- Phone check passed (2026-11-24, temporary profile): 🦊 badge on cream and blue headers; sort
  menu without zhuyin for a pinyin-only profile (offered for Me, which shows zhuyin); pinyin,
  radical (一 三 不 不客氣 也) and English order; Learning level with pinyin within each level
  puts a Retention word last. Fixed on the phone: a meaning wholly in brackets ("(classifier
  used before a noun…)") sorted first in English order; it now sorts by the words inside.

## Progress data (start early)

Add a `review_events` table (profile, word, answer, time) in Phase 1, since history can't be
reconstructed later. About 2 MB a year at 100 reviews a day, in the encrypted database. Profiles of
the same language compare on shared words via (language, headword, reading).

## Add-ons

| Add-on | In app | Extra download | Notes |
|---|---|---|---|
| Self-challenges and between-profile games | small, off by default | none | local only; uses `review_events` and starter sets |
| Photo text recognition (OCR) | ncnn and a small native module, off by default | a signed OCR pack with the PaddleOCR models | Fully offline; see "Photo text recognition (Phase 7)". Use the system photo picker and camera app so no camera permission is needed (verify) |

## Photo text recognition (Phase 7)

Decided with the user on 2026-11-24, replacing the earlier ML Kit choice.

**Why not ML Kit.** Google's ML Kit data-disclosure page and terms (checked 2026-11-24) say
photos and recognised text stay on the phone, but every ML Kit library, bundled or through Play
services, sends device and app details, a per-install identifier and usage metrics to Google,
with no documented way to turn it off. That breaks the no-telemetry rule. It also can't read
Cyrillic or Arabic and needs Play services.

**Engine: PaddleOCR PP-OCRv5 mobile models on ncnn.**
- Fully offline: nothing is sent anywhere. PaddleOCR is Apache 2.0 and ncnn is BSD-3; both
  are free and need only credit in docs/THIRD_PARTY.md and on the About screen (confirm each model
  file's license when it is added).
- Models cover every planned language: the main model reads Traditional, Simplified, Japanese,
  English and pinyin; a Korean model; a Latin model (German, Finnish, Irish; Scottish Gaelic isn't
  named but its à è ì ò ù are in the dictionary, so the beta tester checks it); an East Slavic
  model (Russian, Ukrainian with і ї є ґ); an Arabic model. Irish in the old Gaelic typeface
  (dotted consonants) won't be read.
- An add-on: the code ships switched off, and turning OCR on fetches a signed **OCR pack** with
  the models the user's languages need (store-hosted or file import, like language packs), so the
  models don't count against the 35 MB app budget. ncnn itself is in the app (about 2.7 MB
  compressed for arm64, less with a trimmed build).
- iOS uses the same models and pack through ncnn's iOS build (instead of Apple Vision, so
  results match on both platforms). The native part (image preparation, text detection and
  decoding) is C++ shared by both platforms, with thin Kotlin and Swift wrappers; the rest is
  shared TypeScript.
- Expected use: road signs, shop signs, menus and night markets. PaddleOCR's own Chinese
  benchmarks (whole-line accuracy) for the mobile model: everyday scenes 77%, vertical text 81%,
  handwriting 42% (the large server model: 84%, 93%, 58%). Printed signs and menus should read
  well; handwritten boards, neon, low light and decorative fonts are the weak cases. So the user
  crops or taps the part of the photo they want, and always picks and checks the words before
  anything is added.

**Order (each step ships on its own):**
1. **Find words in text.** Add words → "Find words in text": the user pastes or types text, the
   app splits it into dictionary words (longest match against the pack, since Chinese has no
   spaces) and lists them with reading and meaning, checked, except words the profile already
   has. The checked words go into the chosen lists (General Vocabulary by default) the same way
   CSV import adds words, with suggested meanings and counted as new words. Useful without OCR
   too: text from a website, a message or a teacher. Text is capped in length (untrusted input).
2. **Share text into the app (Android).** The app appears in the Share sheet for plain text and
   opens step 1's screen with it (app config; no new permission). Users can already read photo
   text with Android's text selection or Google Lens, or Live Text on iPhone (paste works there;
   an iOS share extension waits for the iOS port). That is the user's own tool choice, outside
   the app.
3. **Measuring step**, once the user has taken test photos of Taiwan signs and menus: add ncnn,
   run the mobile models, and report download size, speed on the Pixel 8 Pro and
   accuracy before building the add-on.
4. **The OCR add-on:** Settings → Add-ons switch, the OCR pack, the photo picker or camera
   feeding step 1's screen.

**Step 1 built (2026-11-25).** Settings or Word lists → Add words → Find words in text. The text
is converted like a typed headword (Simplified to Taiwan Traditional, phrase by phrase), split by
longest match (up to 8 characters) against the pack, and each word gets its most common reading
and first meaning. Found words go through CSV import's planning, so the "Add words?" summary,
part-of-speech warnings and the character-splitting question are the same. Phone check passed
(temporary profile): splitting, unchecking, adding to General Vocabulary and Nouns, New Words, and
"Already added" on a second search; the user pasted text from a website. 滷肉飯 isn't in the
dictionary, so it splits into 滷肉 + 飯 (common Taiwan food names may be worth adding to the
curated data).

**Step 2 built (2026-11-25).** `plugins/withSharedTextActivity.ts` adds a windowless
SharedTextActivity for ACTION_SEND text/plain. It trims the text, keeps the first 1,000
characters and forwards it to MainActivity (new task) as `mandarinflash://shared-text?text=…`.
`+native-intent` leaves the text in an in-memory inbox (`src/services/sharedText.ts`, never
saved) and opens Find words in text, which searches it at once; text shared while that screen
is open replaces its text. If the welcome or first-run screen shows first, the text waits and
the screen opens once someone is in the app. No permission or dependency added. Phone check
passed (Pixel, shares sent with adb): app running, screen already open (no second copy of the
screen), and app closed (one task, one copy of the app); `&` and `%` arrive intact. Back from a
share that started the app closes it, returning to the app that shared, as share targets do.
A real share of text selected in Google Lens also arrived correctly. The welcome-screen case
first failed: choosing a profile remounts the root stack, which still shows the welcome screen
until its redirect resets the stack, so the hook now waits for that redirect. Checked after the
fix with the app running and closed. A share that arrives while the welcome screen is open
stacks a second welcome screen (Back shows the first); harmless, left as is.

**Fresh-install checks (2026-11-30 and 2026-12-01).** Debug build, Traditional: first run, share
during first run (opens Find words in text once the profile exists), adding found words and a
CSV import all passed. Release build (`RELEASE_BUILD=1`), Simplified: no INTERNET permission,
starts without Metro, share during first run, Find words in text and a CSV import (Traditional
rows converted to Simplified) passed. Found and fixed: Simplified showed Taiwan-only meanings
first (出租车 "(Tw) rental car"; 841 words), now after the mainland ones; CSV imports ended
without a message, now "Verbs: 8 words imported." Not checkable on a release build: the
database-encryption check needs `run-as`, which release builds refuse.

**Engine change (2026-12-03).** The official ONNX Runtime Android library (1.32.0, Maven Central)
bundles Microsoft's 1DS telemetry client: a `TelemetryInitializer` content provider starts it
when the app opens, and its manifest adds INTERNET and ACCESS_NETWORK_STATE. It is also 13.6 MB
compressed for arm64 alone, which would take the app (31.3 MB on 2026-12-02) to about 45 MB. The
user chose ncnn (Tencent, BSD-3): about 2.7 MB compressed, no network code found in the library,
and an iOS build. MNN (Apache 2.0, about 1.4 MB) was the runner-up. The models are converted at
build time from the official PaddlePaddle files (Paddle → ONNX with paddle2onnx → ncnn with pnnx).

**Step 3 progress (2026-12-03).** Converted on the PC (portable Python 3.12 in
`~/.mandarin-flash/tools`, since paddle2onnx has no Python 3.14 wheels; paddle2onnx 2.1.0 needs
paddlepaddle 3.1.1, as 3.2+ fails to load). The ncnn models (fp16) are 2.4 MB (detection) and
8.2 MB (recognition), so the Chinese OCR pack is about 10.6 MB. A PC check on the user's 27
photos of Hsinchu and Zhubei signs read the main sign text well (濕巾, 康是美藥局, 公道五交流道,
通學步道優化); misses were small, distant or decorative text. The model sometimes gives a
Simplified form on a Traditional sign (喷, 国, 监); Find words in text already converts Simplified
to Taiwan Traditional, so these still match. Lines under about 0.5 confidence were mostly noise
and can be dropped.

Phone speed (2026-12-03, Pixel 8 Pro, 4 threads, a command-line ncnn benchmark run over adb in
/data/local/tmp, removed afterwards): loading each model 20–70 ms; detection 37 ms for a portrait
photo scaled to 544×960 (59 ms at 960×960; 47 ms with 2 threads); recognition 15 ms per line up
to 320 px wide, 26 ms at 640 and 40 ms at 1280. A sign photo with about 10 lines takes roughly a
quarter of a second of model time, plus decoding and resizing the photo. The first run of each
model is 2–4 times slower (warm-up). Next: the native module (C++ shared with iOS) so the app can
run it. The photos stay local (`assets/testPhotosOCRChineseCharacters/`, git-ignored) and are
deleted before release.

**Step 4 decisions (2026-12-03).** Read text goes into Find words in text's text box (low-confidence
lines dropped), where the user edits it before searching; a screen for tapping lines on the photo
comes later. The OCR pack comes from Google Play (on-demand asset pack) and from a pack file, like
language packs. Slices: (1) `modules/ocr-engine`, C++ detection and recognition on ncnn with a thin
Kotlin wrapper, ncnn downloaded at build time from a pinned release and checked by SHA-256; (2) the
signed OCR pack and `scripts/build-ocr-pack.ts`; (3) Settings → Add-ons switch; (4) photo picker
and camera through system intents (no permission); (5) phone check and a release size check.

**Step 4 progress (2026-12-03).** Slices 1 and 2 are done. On the Pixel 8 Pro the module read the
5 test photos in 0.2–0.7 s each, photo decoding included; clear signs read almost perfectly. The
library is built for 16 KB memory pages (`ANDROID_SUPPORT_FLEXIBLE_PAGE_SIZES`), which Play
requires. The model sometimes gives a Simplified character on a Traditional sign (喷 for 噴, 资
for 資), so slice 4 converts read text to Traditional for Traditional profiles. Most misreads score
under 0.5 confidence. The signed OCR pack is 10.2 MB.
Slices 3 and 4 are built and phone-checked: the Settings → Add-ons switch installs the pack from
a file, and Find words in text's "Choose a photo" (system photo picker) and "Take a photo" (the
camera app, through a FileProvider in the app's cache) need no permission. A taken photo is
deleted once read.

**Slice 5, release check (2026-12-03).** The release bundle downloads 33.2–33.3 MB on arm64 phones
(31.3 MB before ncnn and the license lists) and 30.5 MB on 32-bit ARM, within the 35 MB budget;
x86 and x86_64 (emulators, some Chromebooks) come to 39.2–39.3 MB, since ncnn's x86 code is
larger; the user confirmed the budget is for phones, so x86 is fine as is (2026-12-04). The OCR pack is an on-demand asset pack, not part of that. Permissions are unchanged: no
INTERNET, no CAMERA (the camera app takes the photo), nothing new from the OCR module. All 25
native libraries are 16 KB aligned (`zipalign -c -P 16`, and each LOAD segment 0x4000). Still to
do on a phone: the release build starts and reads a photo.

**Field testing (2026-12-04, release build).** Reading photos works well and quickly out and
about. Known misreads, which the user fixes in the text box: decorative fonts (酸酸李 on a snack bag
read as 酸酸艺, shown as 酸酸藝 after conversion to Traditional; line confidence 0.72), and in
handwriting a stylized 重點 (read 重卖) and 號 (read 城). Neat handwriting otherwise reads well,
Simplified shorthand included (对, 户号 become 對, 戶號). The user pushed `ocr-measure` after the
camera test. Measured with bundletool 1.18.3
(`~/.mandarin-flash/tools/bundletool`).

Languages that write words with spaces (Phase 8) will split text on spaces and punctuation
instead of longest match; the language definition says which.

## Fixes from phone testing (Phase 7c)

From the user's docs/testing-notes.md, to finish before new languages. Decided 2026-12-03:

- **Practice tab:** Start practice (with Resume and Practice saved set) is pinned at the bottom;
  the lists scroll above it. Zhuyin and Components get their own "Special practice" section.
- **Practice set:** Save set moves to the top bar; In a sentence goes on the card; Pause and End
  stay below it. The header names the list being practiced. The summary gets space between Done
  and Save this set. The card shows the word's learning level, so a Reinforcement word isn't
  marked Learned by accident.
- **Partly correct** answer, one label for every language (a wrong tone now; later a noun gender,
  a verb ending or 2 of 3 meanings). Stored as its own review answer. The card comes back, later
  than a missed one.
- **Word stats** on the word's details (All words): times shown, gotten, partly correct and missed
  at its current level, and the percentage correct or partly correct. Counted from review events
  since the level last changed or the user cleared them (a per-word start time; events are kept).
- **Special practice cards.** Components: front is the component; it reveals a short meaning
  ("grass"), its own pinyin and zhuyin (cǎo, ㄘㄠˇ), its name as a description with pinyin
  (草字頭, cǎo zì tóu) and 2–3 example characters. Zhuyin: reveals the pinyin and 2–3 everyday
  example words. Short meanings, sounds and examples are curated files the user reviews.
- **Example sentences:** never show a sentence with profanity (Chinese or English, from the list
  in src/services/sentenceProfanity.ts, reviewed 2026-12-04, mild words such as 笨蛋, 屁股, crap
  and naked included since children use the app), except the word's own: a profane word the user
  adds still gets sentences with that word, but none with other profanity. So the pack keeps every
  sentence and the app filters. Also skip sentences that are little more than the word itself,
  and never show one word the same sentence twice (same Chinese apart from punctuation, or a
  second translation). Default sets hold no listed word: 屁股 left the body-symptoms health set
  (pack version 13, edited in place since the pack's sources aren't on hand).
- **Profanity notice** (the user's text) as a message with OK when adding another profile and
  when turning on Read text in photos.
- **Read text in photos** stays per profile; a profile copied into a new language keeps the
  original's setting.
- The photo text "ready" hint quotes 'Find words in text'.

Second round of notes, 2026-12-04:

- **Leaving New Words:** a word seen in practice a set number of times (Settings: 10, 20, 30, 50
  or Until learned; default 30) drops out of New Words, so newer words take its place. It stays
  High practice; only the user moves it to another level. "Seen" counts Gotten, Partly correct
  and Missed answers, all time.
- **Add words:** "Add a word" becomes "Enter a word", outlined like the other ways to add.
- **Word Basics:** Components and Zhuyin sit in their own section above Your lists, on both the
  Word lists and Practice tabs; the section is left out when a profile has neither.
- **Answer buttons as a compass,** each on the side its swipe goes: Partly correct centered on
  top, Missed left and Gotten right (16 px apart), Learned centered below.
- **Profile badge:** tapping it opens a small menu with Switch profile.
- **Find words in a photo** is its own Add words button (shown once photo reading is ready),
  separate from Find words in text, which is for pasted or typed text. Both use the same screen.
- **All words multi-select:** selected words can be added to lists together, as well as deleted.
  Each keeps its own meanings (no part-of-speech check, unlike adding one word).
- **Fewer automatic lists:** starter and topic sets no longer create Time words, Measure words,
  Particles or Pronouns lists (too few early words); those words go to General Vocabulary, and to
  the matching list only if the user made it. Measure words is no longer a Mandarin default list,
  just a suggestion. Existing profiles keep the lists they have.
- **Starter sets (pack version 14):** set 1 holds the numbers 0–10, 100 and 1000 and the basic
  question words (什麼, 誰, 哪裡, 幾, 怎麼, 為什麼, 多少, 哪, 嗎, 呢; 嗎 and 呢 now count as
  question words); set 2 holds the rest of the question words. Each set passed its least basic
  words to the next, so every set still has 50.
- **Practice tab:** Cards per set moves to the top; empty lists aren't offered; with no words at
  all, the tab shows "No words to practice yet" and an Add words button.
- **Components list setting** (Settings → Word Basics), on by default. It mirrors whether the
  Components list is shown, so hiding the list from its screen turns it off; turning it on shows
  the list again or makes one.
- **The phone's owner** is the first profile made, and its copies in other languages (same
  name). Only the owner sees Language packs and Read text in photos, unless the owner's Settings
  → Other profiles allow them (both off by default). The permissions are stored with the owner's
  settings and other profiles read them from there. A pack file opened from outside installs
  only for a profile allowed to get language packs. Photo text that another profile turned on
  stops working if the owner takes the permission away.
- **Profanity notice:** About shows it in full. Other profiles turning on Read text in photos get
  a simpler version (the user's text); adding a profile keeps the full one.
- **Clothing set** (Daily errands, pack version 15), reviewed by the user: clothes, shoes
  (including dress shoes and safety shoes), bags, formal clothes (正式服裝 and 禮服), jewelry
  (with 首飾) and wearing verbs (穿, 戴, 脫, 試穿). Taiwan words with mainland ones for
  Simplified profiles: 洋裝/連衣裙, 太陽眼鏡/墨鏡, 公事包/公文包, 手環/手鏈, 項鍊/項鏈 (Taiwan's
  spelling; the dictionary has 項鏈). 戒指 keeps the dictionary's jie4 zhi5 until checked.
- **Who's practicing? screen:** a tab for every language (even just one), oldest language first,
  up to 3 per row. Tabs take cerulean, orange, teal and smoky rose in turn (repeating): a pale
  fill with dark text and an edge in the strong color (dark orange for orange, as it is a line).
  The selected tab has a thicker edge and a bold label; the chosen language's profiles, oldest
  first and with their icons, sit centered on a panel in that tab's pale color. The most
  recently used language is still chosen when the screen opens.
- **Get started** opens once for a newly made profile (first run or Add a new user): the new
  profile opens, so its own words and settings are the ones changed. It offers Add 50 starter
  words, Add words from a topic list (the topic sets dialog), Word Basics checkboxes (Learn
  zhuyin, Components list) and More settings (the Settings screen as a modal, coming back to Get
  started). Done goes to the welcome screen when there are several people, so the new person can
  pick themselves. Copying several profiles at once opens Get started for the first one only.
- **Flashcard layout:** the character gets a fixed line height (1.2 × its size, no extra font
  padding), so fonts no longer leave a large gap below it and the character and answer sit
  centred together. The card's content scrolls when it doesn't fit; scrolling is only on then,
  so short cards keep all four swipes (on a scrolling card, up/down drags scroll and left/right
  still answer).
- **Transactions run one at a time** (src/data/transactionQueue.ts): opening a new profile's
  Get started while its lists were being filled ran two at once and failed on the phone.

Third round of notes, 2026-12-09:

- **Tab icons:** Practice is 練習 and Settings 設定 (the icon slot is widened for two
  characters); Word lists and Challenges keep one character.
- **Simplified in the corner** shows the Simplified form alone, without 简.
- **Leaving New Words** defaults to 20 times seen (was 30); profiles that chose a number keep it.
- **Remove list** replaces Delete list: the list goes from Word lists and Practice, and its words
  stay in All words.
- **List tools:** a menu that opens and closes (Import CSV, Export CSV, Rename, Remove list, Hide
  list, Select); Sort stays visible beside it.
- **Selecting words:** Select or a long press on a word starts it, in word lists and All words.
  Selected words can move to another learning level together (which restarts their practice
  stats, as for one word); lists can also remove them, and All words can still add them to lists
  or delete them.
- **Practice screen:** Save set, Pause and End sit together at the top; the answer buttons are a
  normal size instead of the large one.
- **CSV level column:** export adds a "level" column (e.g. High practice). Import reads it in any
  capitals; files without it, or with an unreadable level, give High practice. A word the
  profile already has keeps its own level.
- **Who's practicing? screen:** underlined language tabs, the selected one bold in its color with
  a thick underline and the others faded. The most recently used language comes first; each
  language keeps the color of its first-used place. Up to three tabs share the width, names
  wrapping as "Mandarin" over "(Traditional)"; more languages scroll sideways (the user chose
  this, Material Design's scrollable tabs, over a "+" menu or a second row). The chosen
  language's profiles are one centered list of equal width on its pale color, with Add a new user
  last.
- **Settings → Accessibility:** card text size (Smaller, Default, Larger, Largest: 0.85, 1, 1.25
  and 1.5 times) for the character, pronunciation and meanings on practice cards only (the user's
  choice; the rest of the app follows the phone's font size). Meanings on cards are a little
  smaller by default (18 instead of 20).
- **Shrinking long cards** ("Allow smaller font for longer text on cards", on by default): a card
  whose content is taller than the card shrinks its text in steps, Latin text closing up slightly,
  until it fits or each text reaches its minimum (character 40, pinyin 20, meanings 16, all
  multiplied by the card text size, so someone who chose large text keeps it); then it scrolls.
  With the setting off, cards keep the chosen size and scroll.
- **Tap targets** are at least 48dp (Material Design), including the ✕ remove buttons.

Phone checks and practice additions, 2026-12-10:

- **200% font size check:** screens reflow. The tab bar has a fixed height, so its 練習/詞/設定
  icons keep their size (like other apps' icons) and its labels grow to 1.3 times at most; the
  checkbox tick keeps its size inside its fixed box. Screens themselves have no limit.
- **Screen readers:** Chinese shown without its reading beside it (the Simplified popup, the list
  meanings editor) is read with its pinyin after it. Card fronts are left alone, so the answer
  isn't given away. Example sentences have no stored pinyin.
- **Reduce motion:** with Android's Remove animations on, a card let go too early jumps back
  instead of springing back.
- **Previous card and Skip** sit in the card's bottom row: Previous card, In a sentence, Skip
  (the user's layout). Both are greyed out rather than hidden when they can't be used, so In a
  sentence never moves; the row wraps at large text.
- **Previous card** undoes the newest answer or skip and shows that card again, revealed; it can
  step back several times. The saved answer is deleted (so stats and the New Words count come
  out right), and undoing Learned puts back the level and its stats start time. Undo history
  isn't kept through a pause.
- **Skip** is offered the first time a card comes up in a set (also after its first answer is
  undone). Nothing is saved, and the card comes back after 8 to 12 other cards, like Partly
  correct; it isn't done until it's answered. Which cards have come up is kept through a pause.

Fourth round of notes, 2026-12-11 (branch `manual-testing-round-4`):

- **Meaning fixes:** src/services/languages/mandarinMeaningRemovals.ts lists meanings a native
  speaker found wrong (家 "(polite) my (sister, uncle etc)", 小 "few"). Both pack scripts drop them
  from the pack and write out CC-CEDICT's "sb" and "sth" as "somebody" and "something" (whole
  words only, so "asthma" and "Sb" stay as they are). Pack v17, built-in copy 23. Saved words get
  the same fixes through the once-per-pack-version saved-meanings update (the user's choice), in
  their own meanings and in list-specific ones; a word whose every meaning was removed keeps them.
- **Learned is greyed out for Retention words**, since they can't move further down; swiping down
  on one springs back.
- **Meaning match:** words a player has already chosen don't come up in that player's pick list
  again (until every shared word has been chosen), so the other player isn't asked the same word
  twice.
- **Practice settings:** a button on the Practice tab (with a summary such as "20 cards, character
  first") opens a modal with Cards per set and Card front. Both start from Settings (Default cards
  per set, Default card front) and change for the next sets only.
- **Meanings first:** with "Show English meanings first", a card shows the meanings and a tap
  reveals the character and its pinyin/zhuyin (following the profile's Pronunciation setting).
  The Simplified form in the corner stays hidden until the card is revealed. Components and Zhuyin
  cards always show their symbol first. The language definition's `headwordName` ("character")
  names the word side, so other languages read "Show German word first".
- **Same meanings:** when revealed, a meanings-first card lists under "Also:" the other words in
  the list being practised whose meanings all match (compared loosely, "to rest" = "rest"). Only a
  full match counts, the user's choice: when some meanings differ, they tell the words apart.
- **In a sentence** is invisible and disabled on a meanings-first card until it is revealed (the
  sentences show the word); it keeps its space so the bottom row doesn't move.
- **The word hidden in its own meanings:** some meanings quote the word itself (他: "other (as in
  他日 (tā rì) and 他人 (tā rén))"), which answered a meanings-first card before the tap. Until the
  reveal, each character of the word (either form) and its syllable in a quoted reading show as
  ＿: "＿日 (＿ rì)". Meaning match clues hide both players' forms the same way.

Phone check of round 4 (release build, 2026-12-11, temporary profile, deleted after):

- Passed: the Practice settings modal and its summary; the Default card front setting; a
  meanings-first card hides the Simplified form and In a sentence (the bottom row stays put) and
  reveals the character and reading; Learned is greyed out for Retention cards, and both the
  button and a downward swipe do nothing; the pack (v17) drops 家 "(polite) my…" and 小 "few"; an
  existing profile's saved words were updated on first open (somebody/something written out, no
  sb/sth left, 家 and 小 corrected).
- Found and fixed: the word quoted in its own meanings (above).
- Checked on the next debug build (2026-12-16, temporary profiles, deleted after) and passed: the
  hidden word on meanings-first cards (他 "＿日 (＿ rì) and ＿人 (＿ rén)", 企 "＿業 (＿ yè)") and in
  a meaning match clue (他); over seven meaning match turns, no player was offered a word they
  had already picked; "Also:" both ways on a list with 爸 and 爸爸 (both "dad"); list-specific
  meanings corrected by the update (below).
- Found: meanings quoted other words with CC-CEDICT's mainland readings (企 qì, but "abbr. for
  企業 (qǐ yè)"), and kept shorthand such as "usu." and "esp." Fixed below.

Meanings cleanup, 2026-12-16 (branch `meaning-readings-cleanup`, stacked on
`sample-sentence-cleanup`):

- **Taiwan readings in quoted words:** a reading quoted in a meaning that the pack replaced (its
  entry's variant_reading) is swapped for the current one at display time:
  "abbreviation for 企業 (qì yè)", "erhua variant of 使勁 (shǐ jìng)". It uses the same rule as
  saved words' readings (src/domain/savedReadingUpdates.ts): swapped only when the quoted reading
  is no longer one of the word's readings and exactly one reading replaced it. The dictionary
  lookup reads the replaced readings once and keeps them; Simplified has none, so it keeps the
  mainland readings. Done in the app rather than the pack so installed packs, which aren't
  rebuilt, are fixed too. About 117 quoted readings in 116 entries change.
- **More shorthand written out:** besides sb and sth, the dotted CC-CEDICT shorthand: a.k.a.,
  abbr., approx., arch., cf., coll., derog., e.g., esp., expr., fig., i.e., incl., interj., lit.,
  math., med., onom., pr., punct., usu. ("also known as", "abbreviation", … "usually"). "c." is
  "century" after an ordinal ("9th c. BC") and "around" before a year. Whole words only, lower
  case; rare or ambiguous ones (var., trad., spp.) stay. Pack v19, built-in copy 25.
- **Saved meanings:** the saved-meanings update applies both fixes to saved words and
  list-specific meanings. Its key now includes a rules version (savedDataUpdateKey), bumped when
  the app's correction rules change, so profiles on an unchanged pack are updated once more too.
- Phone check (debug build, 2026-12-16, temporary profile made before the change, deleted
  after): passed. List-specific meanings "company (abbr. for 企業 (qǐ yè))", "to help sb, usu.
  kindly" and "to go with sb" became "company (abbreviation for 企業 (qì yè))", "to help
  somebody, usually kindly" and "to go with somebody"; the word's own meanings were fixed the
  same way; a newly added 使勁兒 shows "erhua variant of 使勁 (shǐ jìng)".
- Not yet checked: Android's Remove animations (reduce motion) on cards, which is a phone-wide
  setting.

## Phases

Each phase ships on its own with tests and `npm run check` passing.

1. **Language-neutral core (no visible change).** `LanguageId` and language definitions
   (including the character-splitting flag and script study sets);
   `LanguageAdapter` interface with Chinese first; generic word fields via a column-renaming
   migration; `profiles.language_id`; `review_events`; extended `PartOfSpeech`; CSV import keeps
   old headers.
2. **Profiles and welcome screen, Mandarin only.** First-run flow, language tabs, app-level session,
   copy profile names, Mandarin Traditional and Simplified as two languages.
3. **Pack format, signing and install.** Mandarin rebuilt as a (built-in) pack; route B
   (open-with import); signature check; font extraction; licenses on the About screen; default and
   suggested lists per language.
4. **Starter vocabulary and Mandarin extras.** Curated Mandarin sets, set-by-set adding, unlock
   rule, progress display; splitting compounds into characters (`word_parts`); the Components
   list; zhuyin study cards.
4b. **Health-related word sets (MVP).** Curated Mandarin health sets in the pack (schema 3), the
   Settings modal for adding sets, the Health-related words default list, skipped repeats,
   remembering added sets, and the bulk character-splitting question.
4c. **Learning levels and All words options.** Tier labels renamed (High practice) with the
   practice-share note; the Retention downgrade question when Zhuyin or Components is hidden;
   hiding the Components list; All words filters and the level label checkbox.
4d. **More topic word sets.** Health additions and new topics (Parenting, Caregiving, Travel, Food,
   Errands, School, Work) behind one "Add topic word sets" entry in Settings. See "More topic word
   sets (Phase 4d)".
4e. **Practice and word list improvements.** Deleting words, previewing topic sets and choosing
   their words, the 2-set tip, pinyin over zhuyin, time added in CSV, the New Words list, pausing
   and saving practice sets, and a Word sets button on Word lists. See "Practice and word list
   improvements (Phase 4e)".
5. **Store-hosted packs (route A):** Play Asset Delivery, then Apple-hosted packs with the iOS
   port.
6. **Add-ons framework and games.**
7. **OCR add-on,** in four steps: Find words in text, sharing text into the app, a measuring
   step, then the add-on itself. See "Photo text recognition (Phase 7)".
7b. **All words sorting and profile badge icons** (built 2026-11-24). Per-language sorts from the language
   definition, English and learning level sorts, and radical data in the Mandarin pack. Before the
   new languages, since each brings its own sorts.
7d. **iOS port** (proposed 2026-12-06; the user chose on 2026-12-11 to do German first, then
   iOS). See docs/ios-port-plan.md.
8. **New languages,** in this order (German's steps: docs/german-plan.md): German (simplest, proves the pipeline), Japanese (best open
   data; reuses the Chinese groundwork), Korean, Scottish Gaelic (beta tester available), Irish
   (shares the mutation handling), Ukrainian, Russian (shares the Cyrillic work), Finnish,
   Arabic.

## Open questions

None at the moment (the health word set questions were answered 2026-11-10). Items marked "verify" above are checks to do during the relevant phase.
