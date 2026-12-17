# UI review: plan for the "Yes, do it" changes

Branch `ui-review-changes`, made from `meaning-readings-cleanup` (PR #19) on 2026-12-16. The
numbers are the suggestion numbers in docs/ui-review.md, where the owner's answers are recorded.

## Commits

1. **Easy changes** (one commit): the "Yes, do it" items that need no design choices.
2. **Larger "Yes" changes**: one commit per group below, each planned here first.
3. **Changes to see first**, one revertible commit each, as the owner asked:
   - second commit: #1 crease line, #2 corner gap triangle, #4 bigger Missed and Gotten,
     #18 scroll to top, #34 badge tiles, #36 add-words descriptions, #63 section spacing;
   - third commit: #17 chip-row side menus, #21 pinned selection bar;
   - fifth commit: #65 ButtonRow and buttons that don't stretch.
     These come after the "Yes" items and aren't started yet.

Not doing: #16 (Save set leaves the session screen), #24 (being rethought, see below), #28
(owner said no), #29 (#17 and #18 cover it), #37 (already done), #11 as written (replaced by a
celebration, below).

## Easy changes

- #3 progress bar under "12 / 40 done" (new `ProgressBar`).
- #5 a 150ms fade when the answer is revealed, skipped with reduce motion.
- #7 "Save set" leaves the session screen (it stays on the summary). Pause and End stay.
- #8 bottom padding under the card's scroll content, so "More ▾" can scroll clear of the text.
- #9 the learning level as an outlined tag.
- #12 the whole Practice settings row opens the popup.
- #13 Reorder hidden when a section has fewer than two lists.
- #14 the chosen practice list turns cerulean with white text, like the side menu.
- #15 "Choose a list to practice." above the footer while Start is greyed out.
- #19 "+ New list".
- #20 reorder hint line and a filled "Done".
- #22 DeleteButton for Delete word, Remove list, Remove pack, delete selected and Clear stats.
- #23 meanings numbered and left-aligned on the word page (with #45 below).
- #25 Save and Cancel pinned in Edit meanings.
- #26 drag handle 48dp.
- #27 a whole dictionary-meaning row adds it.
- #30 chips: cerulean outline and text, 48dp, `checked`.
- #31 the "i" doesn't scale with font size.
- #33 with #64: a `TextField` with a visible label used by every text field.
- #35 Start pinned at the bottom of the Challenges tab.
- #38 Android ripple on buttons, chips, rows and the side menu.
- #40 InfoModal gets a `primaryAction` beside the close button ("End set" / "Keep going").
- #41 "Another set" on the summary (Done stays the main button).
- #43 search on its own row in All words.
- #44 All words uses WordSelectionBar, outlined actions and a DeleteButton.
- #46 "Look up" button in Enter a word.
- #47 long Settings hints move behind info buttons (`TitleWithInfo` gets its own file).
- #48 profile badge touch area 48dp; "Edit profile" in its menu.
- #51 prominent race timer.
- #52 the next player's badge on the handoff screen.
- #54 recent challenges as white rows.
- #56 an info button in the CSV import popup explaining the columns.
- #57 "Installing…" buttons disabled; the packs hint shortened, the rest behind an info button.
- #58 the install screen says clearly whether it worked.
- #59 one `LoadingView` (accentStrong spinner); the word pages say when the word is gone.
- #61 popup and end-screen titles marked as headers (`PopupTitle`). Screen names stay in the
  header bar, which already says them, so no extra 28sp heading was added.
- #66 checkbox rows 48dp.
- #67 error titles "Couldn't …", then what happened and what to do.
- #68 the back gesture steps back inside "Add topic word sets".
  - Owner's question: does this change what's kept? No. Sets already added stay added (shown
    ticked and greyed). Ticks not yet added are cleared when going back to the topics, as the
    "Back to topics" button already does, and closing already starts fresh next time. The
    gesture now does what the on-screen "Back to…" buttons do, and closes only from the topics.

## Larger changes

### A. Empty practice screens (#39 with #60)

- New presentational `EmptyState` (title with header role, a hint, up to two buttons, centered).
- Practice session with no cards:
  - When the list has no words at all (can't normally happen from the Practice tab, but can from
    a saved or resumed set): "No words to practice", hint "Add words to this list to practice
    it.", buttons "Add words" and "Back".
  - "Reinforcement only" with no Reinforcement words: "No Reinforcement words in this list",
    hint suggesting practicing all levels, buttons "Practice all levels" (replaces the route with
    `levels` set to all) and "Back".
- The same `EmptyState` on: the Practice tab's empty state, an empty list (Add words, Import
  CSV), All words with no words (Add words), a search with no matches (Clear search), Challenges
  with no other profile (Add a new user), no recent challenges.

### B. Shared paper card (#10, then #32 and #49)

- Pull the shadow, white card, top rule and fold into `PaperCard` (children, `isCompact`). The fold
  is a drag handle only inside a SwipeableCard, as before. Flashcard and GameCard both use it,
  with the scroll area and "More ▾" hint in `CardScrollArea` and text sizes in `cardTextStyles`.
- GameCard gets `useCardTextFit` so long meanings shrink then scroll, with the More hint.
- #32: Accessibility settings shows a small, decorative `CardPreview` (the language's sample
  word: 學 or 学, the reading in the user's pinyin/zhuyin setting, "to study") at the chosen
  card text size.
- #49: first run shows a small still paper card with 學, "xué" and the app's name. The name comes
  from one constant, since the owner plans to rename the app.

### C. Swipe preview (#6)

- SwipeableCard tracks which answer the current drag would give (`swipeAnswerFor`, updated only
  when it changes, so it doesn't re-render on every move).
- A label on the card, like "→ Gotten ✓", bordered in that answer's color, white background,
  dark text. A disabled answer shows "Can't mark Learned". Hidden from screen readers. Practice
  passes its labels; the speed race passes only Missed and Gotten.

### D. Round summaries (#42, #53, and the celebration in place of #11)

- New `RoundSummary` (centered block: title with header role, label/value rows, optional
  celebration, buttons). PracticeSummaryView and GameResultsView both use it.
- #53 game results: one row per player (badge emoji, name, score), "★ Winner" in text on the
  winner's row, keys by index. Below the rows, the winner's badge extra-large with stars either
  side. A tie shows both badges. Buttons: "Play again" (replaces the route with the same
  options) and "Done".
- Celebration in place of #11: no counts of Missed. A small burst of drawn stars and dots around
  the title (React Native `Animated`, no library, no images, nothing to license), played once
  when the summary opens, and shown still with reduce motion on. Used on "Set complete" and on
  the game winner.

### E. Meaning match feedback (#50)

- The four answer buttons show the result: the right answer filled teal with "✓", a wrong pick
  outlined with "✗", the others greyed.
- "Right!" or "Not quite.", the answer and Next go in a footer pinned under the scroll area,
  and the result is announced to screen readers.

### F. Word rows open the word page (#45 with #23)

- Tapping a word in any list opens the word page, passing the list's id.
- Opened from a list, the word page shows "Meanings for <list name>" with the meanings the list
  uses (its own ones, or the word's), numbered, and "Edit meanings for this list". That opens the
  list-meanings editor popup that's on the list page today (moved to the word page).
- Opened elsewhere, it shows "Meanings", numbered, with "Edit meanings" as now.
- The list page's mismatch note changes to "tap the word to check its meanings".

### G. Find words in text (#55)

- Scroll to the results when they arrive (the screen has its own ScrollView and a scroll hook).
- "Add N words" in a pinned footer while there are results; "Finding words…" while it works.
- The text box: a persistent scrollbar, a fixed max height, and a "More text below ▾" line under
  it when the text is taller than the box, so it's clear the box scrolls.

### H. Shared text styles (#62)

- `textStyles` in src/ui/theme.ts (body 16, hint 16 secondary, note 14 secondary, plus the
  heading levels from #61), used by the files that have their own hint style. Mechanical.

### #24 (to rethink)

Not built. Ideas for the owner: since how much fits depends on text size and meaning length,
measure it instead of counting rows. The editor could show a small card-shaped preview of what
the front shows (using #32's preview card), so the user sees where scrolling starts.

## Phone test results (2026-12-17, Pixel, temporary profile TEMPA)

Passed:
- "Another set" really restarts (0 / 40, timer reset, new first card); Back from it returns to
  the Practice tab, not the old summary. "Practice all levels" from the empty Reinforcement state
  starts a set; its Back works (#39/#60).
- Practice tab: whole settings row opens the popup (#12); chosen list filled cerulean (#14);
  Start greyed with "Choose a list to practice." (#15).
- Session: progress bar fills (#3); no "Save set" (#7); level tag top-left (#9).
- Swipe preview: "→ Gotten ✓", "↑ Partly correct", "↓ Learned" show while dragging and clear on
  release or cancel (#6).
- End of deck popup, "End set" beside "Keep going" (#40). Summary centered, star burst, Done main,
  "Another set" and "Save this set" below, no Missed count (#41, #42, #11).
- Lists tab "+ New list" (#19); Reorder: filled Done, hint, dragging ☰ reorders (#20). Empty
  list shows "Import CSV" / "Add words"; New words list doesn't (#39).
- Word page from a list: "Meanings for General vocabulary", numbered, edit and save updates the
  list row (#45, #23). Clear stats / Delete word / Remove list use DeleteButton (#22).
- Import CSV "i" popup text (#56). Oversized CSV: "Couldn’t import the file" (#67).
- Enter a word: "Chinese characters" + "Look up" (#46). Visible labels on list name, meaning,
  find-in-text fields (#33/#64).
- All words: search row, Options left, Select right (#43); selection bar with Add to lists,
  Change level, Delete (#44); "No matching words" + Clear search.
- Settings: Accessibility preview card grows with Card text size (#32); chips 48dp, cerulean
  outline (#30); "i" buttons on Card text size and Long cards (#47). Language packs: short hint
  with "i", Remove is a DeleteButton (#57). Profile badge menu: name header, Edit profile opens
  Edit profile (#48).
- Challenges (TEMPA vs TEMPB): Start pinned (#35); recent challenges as white rows (#54);
  speed race heading + progress row, big timer, paper card, answer after tap; swipe labels only
  Missed / Gotten and only after reveal (#51, #10); results with "★ Winner" and stars (#53);
  "Play again" restarts with the same options; meaning match teal ✓ / rose ✗ / grey, "Not
  quite." and Next pinned (#50).

Problems found, and what became of them (owner's answers of 2026-12-17; fixes phone-tested the
same day with a second temporary profile, deleted after):
1. **Popups and the keyboard (#45, New list):** the keyboard covered "Add a meaning", Save and
   the New list popup's Cancel. Fixed: InfoModal pads its bottom by the keyboard's height
   (useKeyboardHeight), so every popup sits above the keyboard. The grey card after the keyboard
   closed came from adb key presses (Android's focus outline outside touch mode), not the app.
2. **List meanings popup had no Cancel:** fixed. Cancel (outlined) and Save (filled); tapping
   outside or Back cancels.
3. **"More text below ▾":** fixed. The hint follows the scroll position: "below" at the top,
   "above ▴" at the bottom, "above and below" in between (services/textOverflowHint.ts).
4. Checklist wording only: #22 buttons are cerulean with a trash icon by the color rule.
5. Swipe labels covering the level tag: fine as is (owner).
6. All words showing a word's meanings from every list it's in: intended (owner).
7. Data: 五 showing "5" and 家's long meaning are fine; kids can ask a parent (owner).
8. **Profile badge touch area (#48):** fixed, raised to 56dp by owner's choice (measured 126px
   = 56dp). The badge's spoken label moved onto the button.
9. Language packs shows version 18 while the code says 19: the debug APK's built-in pack is
   older; needs a native rebuild, not a code change.

New card motion (owner's requests of 2026-12-17), phone-tested:
- Both bottom corners fold up and are drag handles, so a right swipe can start at the left
  corner. Checked clear of Previous card and Skip.
- An answered swipe flies the card off the screen (180ms) with a blank card underneath until
  the next card appears. A button answer during the flight doesn't answer the next card twice.
- Revealing turns the card over (rotateY, two 140ms halves); the answer side shows from the
  edge-on point. It replaces the 150ms fade (#5), so FadeIn was removed.
- Reduce motion (all animation scales 0): reveal and swipe happen at once.
- "Can't mark Learned" shows on a Retention card's long down-drag; letting go springs back.

Found at the largest system font (2.0), fixed and phone-checked at 2.0 and 1.15:
- List rows cut off their word count: rows now wrap, putting the count under the name.
- The level tag crossed the card's orange rule: PaperCard has a header slot (level tag left,
  variant button right) and the rule sits below it, so it moves down only when the text needs
  it. At 1.15 the rule stays put on every card, also with the variant button (drawn shorter,
  48dp touch area by hit slop).
- "Accessi / bility" in the Settings side menu: above font scale 1.15 the menu widens with the
  font (up to 1.4 times), then hyphenates. The Word lists heading no longer squeezes beside
  "+ New list"; the button wraps under it.
- The checkbox tick is hidden from screen readers; the row reads "Allow smaller font…, checked".

TalkBack: on this phone its spoken text can't be read back, so the screen-reader items were
checked in the accessibility tree instead. Chips report checked or not checked (#30); the 學
preview card is hidden (#32); checkbox rows are 62dp (#66). Headings (#61), the Start hint (#15) and announcements
(#50, #55) still need a listen with TalkBack by the owner.

Not checked yet: long-card "More ▾" (#8), variant button vs level tag (#9, needs simplified
shown), ripples, Reorder handle size (#26), topic word sets Back (#68), "word is gone" state
(#59), first run (#49), .mfpack install and bad pack (#58, #67), handoff badge emoji (#52), "No
one to challenge yet". One tap on "Add 50 common words" didn't register (a retry worked).

## To test on the phone next time

Everything below is untested on a phone: only `npm run check` has run (tsc, lint and 900 Jest
tests all pass). Use temporary profiles (TEMPA, TEMPB) for anything that changes data, and delete
them after. Check each screen at the default font size and at the phone's largest font size, and
with TalkBack where marked.

### Risks to look at first

- [ ] "Another set" (practice summary) and "Play again" (games) use `router.replace` to the same
      route. Check the screen really restarts (new cards, timer and scores reset), not the old
      state.
- [ ] "Practice all levels" in the empty Reinforcement state also uses `router.replace`: check
      it starts a set with all levels.
- [ ] Pinned footers with the keyboard open: Edit meanings (Cancel / Save meanings) and Find
      words in text ("Add N words"). Nothing hidden behind the keyboard, nothing jumping.
- [ ] Find words in text: the "More text below ▾" line shows only when the text box really has
      hidden text, and goes away once it fits or scrolled to the bottom.
- [ ] Celebration: the star burst stays inside the screen on a small phone and at the largest
      font, and doesn't cover the buttons. With reduce motion on: still stars, no movement.
- [ ] Swipe preview label: it doesn't stutter while dragging (state changes only when the answer
      changes). It goes away after letting go or cancelling.
- [ ] Ripples: every button, chip, row and side-menu item shows the ripple clipped to its rounded
      corners (no square ripple poking out).

### Practice

- [ ] Practice tab: tapping anywhere on the "Practice settings" row opens the popup (#12).
- [ ] The chosen list is filled cerulean with white text; others white (#14).
- [ ] With no list chosen: Start greyed out, "Choose a list to practice." shown above it, and
      TalkBack reads the hint on Start (#15).
- [ ] New profile with no words: the Practice tab shows the "Add words" empty state (#39).
- [ ] Session: progress bar under "12 / 40 done" fills as cards are answered (#3).
- [ ] Session: no "Save set" button on the session screen; Pause and End still there (#7).
- [ ] Tapping to reveal: the answer fades in (about 150ms); instant with reduce motion on (#5).
- [ ] A long card that scrolls: the last line can scroll clear of the "More ▾" pill (#8).
- [ ] The learning level shows as a small grey outlined tag top-left; it doesn't collide with the
      variant button top-right, even at the largest card text size (#9).
- [ ] Card look unchanged otherwise: shadow, orange rule, folded corner, and dragging from the
      corner still swipes a scrolling card (#10 refactor).
- [ ] Dragging the card shows "→ Gotten ✓" etc. in the answer's colour border; dragging up when
      Learned isn't allowed shows "Can’t mark Learned"; TalkBack doesn't read the label (#6).
- [ ] End of deck popup: "End set" sits beside "Keep going", title read as a header (#40).
- [ ] Summary: centered, star burst once, Done is the main button, "Another set" and "Save this
      set" below; no Missed count (#41, #42, #11).
- [ ] Reinforcement only on a list with no Reinforcement words: "No Reinforcement words…",
      "Practice all levels" works, Back works (#39/#60).

### Challenges (games)

- [ ] Only one profile: "No one to challenge yet" empty state with its button (#39).
- [ ] No games played: "No challenges yet" empty state; after games, recent challenges show as
      white rows (#54).
- [ ] Start pinned at the bottom of the tab while the options scroll; the not-enough-words
      warning still shows (#35).
- [ ] Handoff screen shows the next player's badge emoji large (#52).
- [ ] Speed race: heading and progress on one row, the timer big under it (#51). The game card
      now has the paper look, fades in its answer, shrinks/scrolls long meanings with "More ▾"
      (#10). Swipe preview shows only Missed and Gotten, and only after reveal.
- [ ] Meaning match: after answering, the right option is teal with ✓, a wrong pick outlined in
      rose with ✗, others grey; "Right!"/"Not quite." and Next pinned at the bottom; TalkBack
      announces the result (#50). Rose vs teal also differ by ✓/✗ and fill (protanopia rule).
- [ ] Results: one row per player with badge, name and score, "★ Winner" in text; the winner's
      badge extra-large with stars on both sides; a tie shows both (#53). Speed race shows
      per-round lines only with more than one round. "Play again" restarts with the same options.

### Lists and words

- [ ] Lists tab: "+ New list" (#19). Reorder hidden with fewer than two lists in a section (#13).
      While reordering: filled "Done" and the hint "Drag ☰ to reorder…" (#20). Handle is 48dp
      (#26).
- [ ] Empty list: "Add words" and "Import CSV" buttons; a list that fills itself (New words)
      doesn't show them (#39).
- [ ] Tapping a word in a list opens the word page, with "Meanings for <list name>", numbered
      meanings and "Edit meanings for this list"; edit in the popup, save, check the list and a
      practice card use the new meanings (#45, #23). From New words and All words: "Meanings" and
      "Edit meanings".
- [ ] Word page: Clear stats and Delete word are red DeleteButtons, set apart at the bottom (#22).
      Deleting the word, then going back to a stale word page shows the "word is gone" state
      with Back (#59).
- [ ] List tools menu: "Remove list" is a red button set apart from the others (#22).
- [ ] Edit meanings: Cancel and Save meanings pinned at the bottom; tapping anywhere on a
      dictionary meaning row (with "+") adds it (#25, #27). "Add a meaning" field has a visible
      label.
- [ ] All words: search on its own row with Options left and Select right under it (#43);
      selecting shows the selection bar with "Add to lists", "Change level" and red "Delete"
      (#44); empty: "No words yet" with Add words; no matches: "No matching words" with Clear
      search.
- [ ] Enter a word: "Chinese characters" field with a "Look up" button beside it, then
      "Pinyin" (#46). Labels visible on every text field (#33/#64): profile name, new profile
      name, list name, meanings, find in text, search (hidden label, read by TalkBack).
- [ ] Add words → Import CSV: the "Import into which lists?" popup has an "i" button; its text
      lists the columns (character, meaning, pinyin, added, level) and says Export CSV uses the
      same format (#56).
- [ ] Add words → topic word sets: Android back from a set's preview goes to the set list, from
      the set list to the topics, and only closes from the topics. Sets already added stay
      added; unadded ticks clear when going back to topics (#68).
- [ ] Find words in text (#55): results scroll into view and TalkBack announces them; "Finding
      words…" while working; "Add N words" pinned at the bottom; the text box scrolls inside
      (min/max height) with the "More text below ▾" hint.

### Settings, packs, profiles, first run

- [ ] Settings hints moved behind "i" buttons: New words (both sections), Default words to
      practice, Card text size, Long cards (#47). The "i" stays the same size at the largest
      font (#31).
- [ ] Accessibility: the small preview card (學 / 学, reading in the chosen pinyin/zhuyin, "to
      study") grows and shrinks with Card text size; TalkBack skips it (#32).
- [ ] Chips (Card text size, practice options, etc.): cerulean outline and text, 48dp tall,
      TalkBack says checked/not checked (#30). Checkbox rows 48dp (#66).
- [ ] Language packs: short hint plus an "i" button "Getting language packs"; install buttons
      disabled while installing; Remove is a red button (#57, #22).
- [ ] Opening a .mfpack file: the install screen shows a spinner, then "✓ Pack installed" or
      "! Couldn’t install the pack" with "Open "Language packs"" and Done (#58).
- [ ] Error popups read "Couldn’t …" with what to do next: try a bad CSV file and a bad pack
      file to see two of them (#67).
- [ ] Profile badge: easier to tap (48dp); its menu shows the name as a header and an "Edit
      profile" button that opens Edit profile (#48).
- [ ] First run (needs a fresh install or a new device profile; don't clear data without asking):
      the paper card with 學, xué and "Mandarin Flash", then "Welcome to Mandarin Flash!" (#49).
      The name comes from `APP_NAME` in src/services/appName.ts for the rename.
- [ ] Loading spinners everywhere are the same orange spinner (#59).
- [ ] Popup titles are read as headers by TalkBack: level picker, list picker, list name,
      character parts, In a sentence, word sets, sort, options (#61).
