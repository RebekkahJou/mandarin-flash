# German plan (Phase 8, first new language)

Status: **chosen 2026-12-11: German comes before the iOS port** (docs/ios-port-plan.md follows
it). Work starts once the questions under "Decisions for the user" are answered. Background
decisions live in docs/multi-language-plan.md ("Target languages", "Word-type lists", "Pack
format").

## Why German first

It proves the "add a language" pipeline with the fewest surprises: Latin script, words written
with spaces, good open data, no reading system. Everything built here (a second pack, lookups that
ignore case and accents, splitting text on spaces, alphabetical sorting, a language without a
reading) is reused by the languages after it.

## What already exists

- `LanguageDefinition` (src/domain/language.ts) and `LanguageAdapter`
  (src/services/languages/languageAdapter.ts): "callers never branch on language". German gets one
  definition and one adapter.
- Packs: signed `.mfpack` files, install from a file (routes B and C), store download on Android
  (Play Asset Delivery), `storePackCatalog.json`, pack install rules, About-screen licenses.
- Profiles per language, the language tabs on "Who's practicing?", copying profiles to a new
  language, games matching words across languages by English meaning.

## What the Mandarin code assumes (found 2026-12-11)

Places step 1 to 3 must make language-neutral, so German doesn't inherit Mandarin behaviour:

- **Readings are required.** `reading` is `NOT NULL` in the pack schema (src/data/packSchema.ts)
  and on saved words. German stores an empty reading, and every place that shows one hides it:
  `PhoneticText` is used in 8 files (Flashcard, WordRow, CheckableWordRows, GameCard,
  StudyCardAnswer, word details, Enter a word), and `reading` appears in 17 screen and component
  files.
- **CC-CEDICT-only meaning handling.** `formatCrossReferences` (src/services/meaningCrossReferences.ts)
  and the "sb"/"sth" expansion (src/domain/meaningCorrections.ts) are written for CC-CEDICT. They
  already run through the language bundle's `formatMeaning`, so German supplies its own (likely
  none at first; Wiktionary writes "someone" and "something" in full). Meaning removals work the
  same way: a `germanMeaningRemovals.ts` list when needed.
- **Hiding the word in its own meanings** (src/domain/hiddenWordMeanings.ts, added for
  meanings-first cards and meaning match) matches Han characters only. German meanings also quote
  the word ("see Hund", "plural of Haus"), so German needs a whole-word, case-insensitive version
  that also hides inflected forms. Move the choice behind the language adapter.
- **Han script checks** in chineseConverter.ts, meaningCrossReferences.ts and packValidation.ts
  are Mandarin-only paths; check each is reached only through the Mandarin adapter or pack.
- **Already language-neutral:** the card front setting reads "Show German word first" from the
  definition's `headwordName`; "Also:" same-meaning words compare English meanings; games pair
  words across languages by English meaning.

## Data sources (all open-licensed; record each in docs/THIRD_PARTY.md and on About)

| Need                                                                     | Source                                                       | License      | Notes                                                                    |
| ------------------------------------------------------------------------ | ------------------------------------------------------------ | ------------ | ------------------------------------------------------------------------ |
| Dictionary (meanings, word types, noun gender, plurals, inflected forms) | English Wiktionary's German entries, extracted by kaikki.org | CC BY-SA 4.0 | Same extractor family already used for Taiwan readings                   |
| Word frequency (which words to keep, starter-set choices)                | FrequencyWords (OpenSubtitles) German list                   | CC BY-SA 4.0 | Already named in the plan for starter words                              |
| Example sentences                                                        | Tatoeba German–English pairs                                 | CC BY 2.0 FR | Same source as Mandarin; same profanity and "more than the word" filters |

Pack size target: about 25 MB or less (plan rule). Keep the top roughly 30,000–50,000 words by
frequency plus every starter and topic-set word; measure, then adjust. The pack is downloaded
separately, so **the app's own download size doesn't grow** (only the German definition and adapter
code ship in the app).

## Steps (each with `npm run check` passing; phone-checked with temporary profiles)

1. **A language without a reading.** German shows no pronunciation guide. Wherever the app shows
   or asks for a reading (cards, word details, Enter a word, CSV, sorting, games), hide it when the
   language has none, instead of showing an empty space. Pinyin/zhuyin settings appear only for
   languages that use them. Do this first: it touches the most screens.
2. **`LanguageId.German` ('de') and its definition.** Default lists: the shared ones plus
   Prepositions. No script study sets, no character splitting, no variant form. Sorts:
   alphabetical in German order (ä sorts with a, ß with ss). _Verify Hermes supports
   `Intl.Collator('de')`; otherwise a small folding sort._
3. **German adapter.** Headword normalizing (Unicode NFC, trimming; keep capital letters, since
   nouns are capitalized), a search key that ignores case and treats ä/ae, ö/oe, ü/ue, ß/ss alike
   (the plan's pack schema 2 `search_key`), CSV headers ("word", "meaning"), `containsLanguageScript`
   for Latin letters, and `wordMatchScheme` by English meaning for games.
4. **Noun gender and plural** (see decisions below): how they are stored and shown on cards, word
   details and in Enter a word.
5. **Finding words in text by spaces.** "Find words in text" splits on spaces and punctuation
   (the plan's per-language flag) and looks inflected forms up by their dictionary form
   (_ging_ → _gehen_, _Häuser_ → _Haus_) using Wiktionary's form tables. Splitting compound nouns
   (_Kühlschrank_ → _kühl_ + _Schrank_) is left for later.
6. **German pack builder** (`scripts/build-german-pack.ts`), sharing what it can with the Mandarin
   builder: extract, filter by frequency, add sentences, add starter words and topic sets, write
   metadata and licenses, sign. Pack schema 2 (`search_key`, and gender/plural if stored in the
   pack). Test packs signed with the development key.
7. **Starter vocabulary: 10 sets of 50 words,** hand-curated from the frequency list, child-
   appropriate, with articles and plurals. Goes to the user as a review file in
   C:\Users\Owner\Documents with English meanings (the same workflow as Mandarin).
8. **Topic word sets.** Mandarin has 67. For German's first release, start with a smaller group
   (for example Food, Family, School, Clothing, Body/health basics), reviewed the same way, and add
   the rest later.
9. **German profanity list and sentence audit.** The profanity list for example sentences
   (English list reused for meanings), reviewed with the user like the Chinese one; then a full
   read-through of every German example sentence before the pack is finished, using the same
   rules and themes as the Mandarin audit (docs/sentence-cleanup-plan.md). Err on the careful
   side: removing an example never stops a learner from studying the word. Doubtful sentences go
   to the German-reading tester (question 8).
10. **Delivery and listing.** Add German to `storePackCatalog.json` (Play download) and the pack
    file route; About and THIRD_PARTY entries; the spec (docs/spec.md) updated for multiple
    languages where it still says Mandarin.
11. **Phone test** on Android: install the pack from a file, add a German profile, the Get started
    screen, practice, Find words in text, CSV round trip, games between a German and a Mandarin
    profile.

Later, not in the first German release: photo text for German (PaddleOCR's Latin model as its own
OCR pack), compound splitting, audio (none planned; the app has no speech).

## Decisions for the user

1. **Noun gender display.** Options: article in front of the noun on the card (_der Hund_), a
   separate gender label, or both. If genders get colors (a common learning aid), they must also
   differ by label (CLAUDE.md color rules: never color alone, and never smoky rose vs deep teal).
2. **Plurals:** show on the card's answer side, in word details only, or not at all for now?
3. **Pronunciation guide:** none (the current plan), or IPA from Wiktionary as an optional line?
4. **Which German:** standard German as used in Germany (_Brötchen_, _Januar_), noting Austrian and
   Swiss words only in meanings? Same idea as "Traditional uses Taiwan's words".
5. **ß or ss:** keep ß as written in Germany (search treats them alike either way).
6. **Fonts:** the bundled fonts are Chinese subsets. Use the phone's own font for German, or bundle
   one small open-licensed Latin font (well under 1 MB) so cards look the same on every phone?
7. **First release's topic sets:** which 5 or so topics to curate first.

Questions 8 to 13, answered 2026-12-15:

8. **Who checks the German content:** the user doesn't read German, so the starter sets, topic
   sets, profanity list and any meaning removals wait for a German-reading tester from the beta
   testers. A friend of the user who is learning German will be a beta user. _Open: find a tester
   who can review the curated content before step 7; a learner can test the app but may not
   catch wrong meanings._
9. **Nouns are stored with their gender:** the headword is the bare noun (_Hund_), with gender
   (and plural, see question 2) in their own fields, so search, sorting and Find words in text
   match "Hund". How the card shows it is question 1.
10. **Separable verbs in Find words in text** (_ich rufe dich an_ → _anrufen_): **to discuss
    more later.** Until then, each word is looked up on its own (_rufe_ → _rufen_).
11. **Old spellings** (_daß_, _Photographie_): **the user is researching this.** Don't build
    anything for them until then.
12. **A der/die/das practice mode** (shown a noun, choose its article): **post-MVP, a nice to
    have.** Store gender as a fixed set of values (not free text) so the mode can use it later.
13. **Testing route: yes.** Test the German pack by installing it from a file signed with the
    development key; add the Play download only for release.

## Before releasing the German pack

Make the new pack signing key and update `src/services/packs/trustedPackKeys.ts` (see
docs/RELEASE.md); test packs use the development key.
