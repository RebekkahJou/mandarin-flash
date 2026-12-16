# Plan for the testing notes of 2026-12-16

Branch `testing-notes-dec-16`, stacked on `meaning-readings-cleanup` (PR #19). The notes are in
docs/testing-notes.md. Questions were answered on 2026-12-16 (below).

## Decisions

- **Blacked-out Chinese:** on a meanings-first card before the reveal, every Chinese character
  in the meanings, and each syllable of the reading quoted after it, shows as a solid block ■.
  Meaning match clues keep hiding only the players' words (the note was about flashcards).
- **Reinforcement only:** Practice settings gets "Words to practice": All levels (the 60/30/10
  mix) or Reinforcement only, starting from a new Settings default, like Card front. New Words
  always uses all levels.
- **Editing meanings:** the word keeps the meanings it shows (no migration). The word page gets
  Edit meanings: the word's meanings (drag to reorder, ✕ to remove), then the dictionary's other
  meanings to add with a tap (or Add all), then a box for the user's own. More than three
  meanings warns that the card may need scrolling. List-specific meanings are unchanged.
- **Sections:** the Word lists and Practice tabs both get a left-hand section nav, showing only
  the sections the profile has: Your lists (New Words, General, Focus and the user's lists),
  Parts of speech, Word basics (Components, Zhuyin), Topic words (Phrases, Time words, Question
  words, Numbers and one list per added topic set). Finishing a practice set returns to the
  section it started from.
- **里 "inside":** Traditional writes "inside" as 裡 (裡面, 這裡); 里 is the distance unit and the
  borough (公里, 里長). Only Simplified merged them, so Traditional 里 stays as it is.

## Small changes

1. **Pinyin centered over zhuyin** when both are stacked (cards, game cards). Done.
2. **Blacked-out Chinese** in src/domain/hiddenWordMeanings.ts (`blackOutChinese`), used by
   Flashcard for the meanings-first front; tests.
3. **Reinforcement only:** a `PracticeLevels` domain type and `wordsForPracticeLevels` filter
   (New Words exempt) used by practiceSetLoading; a `defaultPracticeLevels` setting; the modal
   choice and summary text ("40 cards, meanings first, Reinforcement only"); the route param.
   A list with no Reinforcement words says so instead of starting an empty set.

## Meanings and cards

4. **Edit meanings** on the word page: a MeaningsOrderEditor component (reuses
   DraggableReorderList and the MeaningsEditor input), a hook that loads the dictionary's
   meanings (`otherDictionaryMeanings` in domain: dictionary meanings not already shown) and
   saves through wordRepository.setWordMeanings. Domain tests for the merge and the "won't fit"
   rule (more than DEFAULT_MEANING_COUNT).
5. **Scroll indicator:** when a card's content is taller than the card, a fade and a "More ▾"
   hint at the bottom until the end is reached (useCardTextFit already knows both heights; add
   the scroll position).
6. **Paper card:** Flashcard becomes an index card: raised (elevation and a small shadow), a thin
   accent rule under the top badges, and the bottom-right corner folded up as a tab. The tab is
   a drag handle owned by SwipeableCard (claims the touch at once), so the card can be swiped
   from it even while the inside scrolls. Colors from theme tokens; the fold uses a darker paper
   tone, no text on orange.

## Sections

7. **Data:** a `section` column on word_lists (migration with backfill: by kind, part of speech,
   and the Phrases / Time words names), set when lists are created; topic sets create their own
   list (kind general, section topic) when added, remembered with the added set.
8. **Domain:** `ListSection` and `sectionsWithLists(summaries)` (order, only non-empty sections).
9. **UI:** a SectionNav component (vertical, left, 48dp targets, wraps at large text) on both
   tabs; the chosen section is kept per tab for the session, so returning from practice lands on
   the same section. All words, Add words, the starter card and paused/saved sets stay above.

Each step keeps `npm run check` passing and gets a phone check at the end of its group.

## Built (2026-12-16)

All nine steps are built; `npm run check` passes (893 tests). Phone-checked on the debug build
with a temporary profile (deleted after): stacked pinyin centered over zhuyin; a meanings-first
企 card showing "abbreviation for ■■ (■ ■)" and the Chinese after the reveal; Reinforcement only
in Settings, the modal and the summary, drawing a one-card set, and the empty-list message once
none were left; Edit meanings adding "to visit", dragging "to run" to the top, the scrolling note
and saving; the paper card, its folded corner answering a swipe even on a card that scrolls, and
the "More ▾" hint that goes away at the end; both tabs' section menus, with the Practice tab back
on Word Basics after a set.

- **Topic lists:** adding sets already filled one list per topic (e.g. "Health-related words").
  Those lists, Phrases and Time words became the new `topic` list kind (a migration converts
  existing ones by name), and Topic words shows them with Question words and Numbers. The user
  then asked for one list per set too: each chosen set's words now also go into a topic list
  named after the set ("Bank & ATM"), including words the profile already had. Sets added
  before this change don't get one until they are added again.
- **Reorder** works within the shown section; "+" stays on every section (a new suggested list
  goes to its own section).
- The section menu only shows when a profile has lists in more than one section.

Follow-up, same day:

- **Practice settings:** "Card front" is now "Language shown first" (also "Default language shown
  first" in Settings). The modal's hints moved behind info buttons (a circled "i", InfoButton)
  that open them in a popup; the defaults note joined the Cards per set popup.
- Phone check of the modal's new layout passed (seen on the owner's profile, nothing changed);
  the info popups themselves and a per-set list on the phone are still to check.

