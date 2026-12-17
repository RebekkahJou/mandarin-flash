# UI review

## 2026-12-16 (branch meaning-readings-cleanup)

Reviewed by reading the code only (no phone, no screenshots), against CLAUDE.md, the theme tokens
in src/ui/theme.ts and the decisions in docs/notes-2026-12-16-plan.md. Anything that depends on
how a screen really looks is marked **Question**.

### Summary

The app already has a clear identity: a cream desk, a white index card with an orange rule, and
cerulean for everything tappable. The paper card is the one memorable element, and these
suggestions keep the boldness there and make everything around it quieter and more consistent.
The main themes:

- **Large text and small phones.** The new side menus take 112dp of a 360dp screen. At 200% font
  size, words like "Accessibility" can't fit in the menu and the page beside it shrinks to about
  200dp. The menus need a fallback layout.
- **Controls that don't look tappable.** Unselected choice chips have a 1.3:1 outline, and the
  card's folded corner (now a drag handle) is 1.3:1 against the card. Both are below the 3:1
  minimum for controls.
- **State shown by color alone.** The chosen list on the Practice tab is marked only by an orange
  border.
- **Consistency.** Destructive buttons, text field labels, the paper look on game cards and
  pressed feedback are each handled differently from screen to screen.

None of the suggestions needs a new dependency, font or image. All use existing tokens, apart from
one optional new token (suggestion 4).

### Top 10 to do first

1. **Choice chips look like buttons** (#30): cerulean outline and label, 48dp tall, and the
   right `checked` state for screen readers.
2. **Side menus fall back to a chip row at large text** (#17): stops "Accessibility" from breaking
   mid-word and gives pages their full width back.
3. **Scroll to the top when a section or Settings page is picked** (#18). Otherwise the new page
   can open out of view.
4. **A crease line on the folded corner** (#1), so the drag handle reaches 3:1 and the paper look
   is easier to read.
5. **A check mark on the chosen practice list** (#14), so color isn't the only sign.
6. **Say why "Start practice" is greyed out** (#15), or choose a list to start with.
7. **Show which answer a swipe will give** (#6) while the card is being dragged.
8. **A "cards show these" line after the third meaning** (#24) in Edit meanings, updating live
   while dragging.
9. **One DeleteButton for every destructive action** (#22): Delete word, Remove list, Remove pack.
10. **Labels on every text field for screen readers** (#33). None of the 7 text fields has one
    now.

Total: 38 suggestions.

---

### Practice and flashcards

#### 1. A crease line on the folded corner
Files: src/ui/components/CardCornerTab.tsx, src/ui/theme.ts
- **What and why:** The fold is `cardFold` (#EADFC9) on a white card next to the cream screen,
  about 1.3:1 against both. It's now a real control (the drag handle that works while the card
  scrolls), but most users won't see it, especially in bright light. Drawing a thin diagonal
  crease along the fold (a 1.5dp View, rotated 45°, the same width as the top rule) in
  `colors.cardRule` (accentStrong) would make the corner readable and echo the orange rule at the
  top. The card would then be "bracketed" by its two orange lines, which is what makes it look like
  an index card.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** accentStrong on white is about 5.4:1, more than the 3:1 a
  control needs. It's a thin line, which is where accentStrong is meant to be used, with no text
  on orange. The handle already has its hint ("Drag to answer the card"), and the answer buttons
  stay as the accessible way to answer.

#### 2. The corner's "gap" triangle is painted, not cut out
Files: src/ui/components/CardCornerTab.tsx, CardShadow.tsx
- **What and why:** The part where the corner is folded away is painted with
  `colors.background` to look see-through. While the card is being dragged over the answer
  buttons or the header, a cream triangle will probably show on top of them.
  **Question:** is this visible on the phone during a swipe? If so, one fix is to hide the
  triangle while `position` isn't zero (SwipeableCard could share an `isDragging` flag through the
  same context the handle uses).
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** no change.

#### 3. A thin progress bar under "12 / 40 done"
Files: src/app/practice/session.tsx (maybe a new presentational `ProgressBar` component)
- **What and why:** Progress is only shown as text. A 4dp bar across the header (cerulean fill on
  a `border` track) shows at a glance how much of the set is left, which helps children most.
  Keep the text, since it's what screen readers read.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** cerulean on cream is 4.5:1. Mark the bar
  `accessibilityRole="progressbar"` with `accessibilityValue={{ min, max, now }}`. It doesn't use
  color to mean anything.

#### 4. Bigger Missed and Gotten buttons
Files: src/app/practice/session.tsx
- **What and why:** The four answer buttons are pressed once per card, and they're the most-used
  controls in the app, but they use the standard 48dp height. Games already use `isProminent`
  for their main answers. Making the middle row (Missed / Gotten) prominent, at 72dp and 20sp,
  would fit the thumb better and match the games.
  **Question:** the card is `flex: 1`, so it would lose about 24dp of height. Is that acceptable
  on a small phone? An in-between option is a new `answerButtonHeight` of 56dp.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** the colors stay the same. The labels keep their arrows and
  ✗ / ✓, so Missed (smoky rose) and Gotten (teal) never rely on color.

#### 5. A short fade when the answer is revealed
Files: src/ui/components/Flashcard.tsx
- **What and why:** Tapping the card swaps "Tap to reveal" for the answer instantly. A 150ms
  fade-in of the answer block (`Animated.timing`, native driver) gives one clear "something
  changed" moment. This is motion that responds to the user, which is the kind worth having. Skip
  the fade when `useIsReduceMotionEnabled()` is true, as SwipeableCard already does.
- **Effort:** small. **Size impact:** none (built into React Native).
- **Accessibility and color check:** respects reduce motion. No color change.

#### 6. Show which answer a swipe will give
Files: src/ui/components/SwipeableCard.tsx, src/domain/practiceSwipe.ts (already has
`swipeAnswerFor`)
- **What and why:** While dragging, nothing says which answer will be given until the card is
  released. Once the drag passes the threshold, show a small label on the card ("Gotten ✓",
  "← Missed ✗", etc., from the same `ANSWER_BUTTON_LABELS`), bordered in that answer's color. If
  that answer is disabled (Learned on Retention), show "Can't mark Learned" instead. This stops
  wrong answers on diagonal swipes.
- **Effort:** medium. **Size impact:** none.
- **Accessibility and color check:** the label text says the answer, and the border color is only
  extra. The label sits on a white surface with dark text, never text on orange. Screen-reader
  users answer with the buttons, so the label can be `importantForAccessibility="no"`.

#### 7. Fewer buttons around the card
Files: src/app/practice/session.tsx, src/ui/components/Flashcard.tsx
- **What and why:** A practice screen shows up to 10 buttons: Save set / Pause / End, then
  Previous card / In a sentence / Skip on the card, then 4 answers. Save set and End are used
  rarely and away from the card. One option is to move them into a "Set ▾" button (like "List
  tools ▾"), leaving Pause visible.
  **Question:** does the owner want Save set visible all the time? It's also offered on the
  summary.
- **Effort:** medium. **Size impact:** none.
- **Accessibility and color check:** reuses CompactButton with `isExpanded`, and the 48dp targets
  stay.

#### 8. Keep "More ▾" from covering the last line
Files: src/ui/components/Flashcard.tsx
- **What and why:** The "More ▾" pill floats over the bottom of the scroll area. Half-way through a
  long card, it covers part of a meaning. Adding bottom padding to `scrollContent` equal to the
  pill's height (only while `hasMoreBelow` is true, or always) lets the last line scroll clear.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** no change. The pill is already `pointerEvents="none"`. Screen
  readers could use an `accessibilityHint` such as "Scroll for more" on the card.

#### 9. Learning level badge as a quiet tag
Files: src/ui/components/Flashcard.tsx
- **What and why:** The level ("Reinforcement") sits top-left as plain grey text above the orange
  rule, so it looks like a heading. A small outlined tag (`radii.small`, 1dp `controlBorder`,
  `fontSizes.small`) would make it read as information about the card and balance the variant
  button in the top-right corner, which is already outlined.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** textSecondary on white is about 7:1. It isn't tappable, so it
  must not use cerulean.

#### 10. One paper surface for flashcards and game cards
Files: src/ui/components/GameCard.tsx, Flashcard.tsx, CardShadow.tsx, CardCornerTab.tsx
- **What and why:** Game cards are still flat white rectangles, and they don't shrink or scroll
  long meanings (no `useCardTextFit`), so a long meaning at Largest card text can overflow. Pull
  the paper (shadow, top rule, fold) into a presentational `PaperCard` that both use. On a game
  card the fold is only decoration, since `useSwipeHandle()` is already null outside a
  SwipeableCard.
- **Effort:** medium. **Size impact:** none.
- **Accessibility and color check:** same tokens as the flashcard. Adding text fitting to game
  cards also helps at 200% font size.

#### 11. A fuller "Set complete" screen
Files: src/ui/components/PracticeSummaryView.tsx, src/ui/hooks/usePracticeSession.ts
- **What and why:** The summary lists total time, cards and "Marked learned". For children, the
  most motivating line is how many cards they got. Add counts for Gotten ✓, Partly correct and
  Missed ✗ (labels with symbols, not color), and keep Done as the main button.
  **Question:** does the session state keep per-answer counts? `PracticeSummary` currently only
  has `learnedCount`.
- **Effort:** small if the counts exist, medium if not. **Size impact:** none.
- **Accessibility and color check:** text only, using textPrimary and textSecondary. The symbols
  repeat the labels, so nothing depends on color.

### Practice tab

#### 12. Make the whole "Practice settings" row tappable
Files: src/app/(tabs)/index.tsx
- **What and why:** Only the small outlined button opens the modal. The summary beside it ("40
  cards, meanings first") looks like it describes the button but doesn't respond. Wrapping both
  in one Pressable (role button, label "Practice settings: 40 cards, meanings first") makes the
  target bigger and is read out in one go.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** the cerulean outlined button stays as the visible sign that
  it's tappable. The target grows, and nothing new is colored.

#### 13. Hide "Reorder" when a section has fewer than two lists
Files: src/app/(tabs)/lists.tsx
- **What and why:** Word basics or a new Topic words section may have a single list, and a Reorder
  button that can't do anything is noise. (This doesn't change where it sits, which the owner
  chose.)
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** no change.

#### 14. A check mark on the chosen practice list
Files: src/ui/components/WordListRow.tsx, src/app/(tabs)/index.tsx
- **What and why:** The chosen list is shown only by a 2dp orange border. That's color plus a
  slight width change, and hard to spot at a glance or with low vision. Show a filled radio dot
  (or the existing CheckboxMark) at the start of the row when it's selected, and use
  `accessibilityRole="radio"` with `checked`, inside a `radiogroup`, on the Practice tab.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** the mark is cerulean (the tappable color, 4.75:1 against
  white) and has a shape, so it no longer depends on color. Keep the orange border as a highlight
  if wanted, since accentStrong is fine for lines.

#### 15. Say why "Start practice" is greyed out
Files: src/app/(tabs)/index.tsx
- **What and why:** On first visit no list is chosen and Start practice is disabled without
  explanation. Children especially will tap it and wonder. Either choose a list to start with
  (the list last practiced, or the first in the section) or show a line above the footer: "Choose
  a list to practice."
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** hint in textSecondary (7:1). Add
  `accessibilityHint="Choose a list first"` to the disabled button.

#### 16. Keep the footer short at large text
Files: src/app/(tabs)/index.tsx
- **What and why:** The pinned footer can hold Resume, Start practice and Practice saved set. At
  200% text these are 3 rows of 48dp+ plus labels that shrink (PrimaryButton shrinks text to
  0.8), leaving little room for the lists. **Question:** check on the phone at 200%. If it's
  crowded, the saved-set button could move up into the scrolling "Saved set" section.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** keeps targets at 48dp and avoids shrinking labels.

### Word lists

#### 17. Side menus become a chip row at large text and on narrow screens
Files: src/ui/components/SectionNav.tsx, used by src/app/(tabs)/index.tsx, lists.tsx, settings.tsx
- **What and why:** The menu is a fixed 112dp column with about 96dp for text. At 200% font, one
  long word like "Accessibility" (about 13 letters at 32sp) can't fit and Android breaks it
  mid-word. The page beside the menu also shrinks to about 200dp on a 360dp phone, so Settings
  hints become narrow columns of 2 to 3 words per line. Suggest a `layout` that SectionNav picks
  itself from `useWindowDimensions()`: the side column normally, and a wrapping row of the same
  cerulean chips above the content when `fontScale` is over about 1.3 or the width is under about
  400dp. This keeps the owner's side menu where it fits, and the same component, items and
  selection work both ways.
- **Effort:** medium. **Size impact:** none.
- **Accessibility and color check:** same colors as now (cerulean outline, filled cerulean with
  white text when selected, 4.75:1), and 48dp targets. The selected item is filled, which differs
  in more than hue. The `tablist` / `tab` roles still fit.

#### 18. Scroll to the top when a section or page is picked
Files: src/app/(tabs)/settings.tsx, lists.tsx, index.tsx, src/ui/components/ScreenContainer.tsx
- **What and why:** Settings has 10 menu items (about 550dp tall). After scrolling down to tap
  "Privacy" or "About & licenses", the new page starts at the top of the screen, which may be out
  of view, so it looks like nothing happened. Word lists has the same problem below "Add words"
  and "All words". Give ScreenContainer an optional scroll ref (or a `scrollToTopKey` prop) and
  scroll to the page title when the selection changes. Honor reduce motion by skipping the
  animated scroll.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** also move screen-reader focus to the new SectionTitle
  (`AccessibilityInfo.setAccessibilityFocus`), so TalkBack users hear the page change.

#### 19. Label the "+" button
Files: src/app/(tabs)/lists.tsx
- **What and why:** A lone "+" next to the section title is clear to adults but less so to
  children, and there's room for "+ New list". **Question:** did the owner pick "+" alone on
  purpose to keep the header short?
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** already labelled "New word list" for screen readers, and
  stays cerulean.

#### 20. Mark the reorder mode clearly
Files: src/app/(tabs)/lists.tsx, src/ui/components/DraggableReorderList.tsx
- **What and why:** In reorder mode, the only change is that rows get a ☰ and the button says
  "Done". A one-line hint ("Drag ☰ to reorder lists in this section") and a filled (not outlined)
  "Done" would show that the screen is in a mode.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** a filled cerulean button with white text, 4.75:1.

#### 21. Selection bar stays in reach
Files: src/app/lists/[listId].tsx, src/app/words/index.tsx, src/ui/components/WordSelectionBar.tsx
- **What and why:** When words are selected, the actions (Change level, Remove…) show at the top of
  the screen, far from the thumb, and scroll away with nothing pinned. Pinning WordSelectionBar
  at the bottom, like the Practice tab footer, fits one-handed use. **Question:** check how it
  sits at the top on the phone first.
- **Effort:** medium. **Size impact:** none.
- **Accessibility and color check:** no color change. Keep it inside the bottom safe area.

#### 22. Use DeleteButton for every destructive action
Files: src/app/words/[wordId].tsx ("Delete word"), src/app/lists/[listId].tsx ("Remove list"),
src/app/packs/index.tsx ("Remove"), src/app/words/index.tsx (delete selected)
- **What and why:** Edit profile now has a square, trash-icon DeleteButton set apart from Save.
  Other destructive actions are still ordinary rounded outlined buttons that look like their
  neighbours ("Delete word" sits right under the list checkboxes). Using DeleteButton everywhere
  teaches one shape meaning "this removes something". It stays cerulean, as the owner chose.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** cerulean on white, 4.75:1. The icon is hidden from screen
  readers and the label says the action. Add `spacing.extraLarge` above it where it follows other
  buttons, as Edit profile does.

### Words and meanings

#### 23. Number the meanings on the word page
Files: src/app/words/[wordId].tsx
- **What and why:** Meanings are joined with "; " in one centered line, but their order now matters
  (cards show them in order, and Edit meanings exists to reorder them). Showing them as a short
  numbered list (1. 2. 3.), left-aligned, makes the order visible. This is a real sequence, so
  numbers make sense here.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** textPrimary on cream. Left-aligned text reads better at large
  font sizes than centered text.

#### 24. A "cards show these" line after the third meaning
Files: src/app/words/meanings.tsx, src/ui/components/MeaningsEditor.tsx, DraggableReorderList.tsx
- **What and why:** The scrolling note appears below the list as a sentence. A dashed `border` line
  drawn after row 3 (DEFAULT_MEANING_COUNT) in the reorder list, with a small label "Below this,
  cards may need scrolling", shows the cutoff where the user is working and moves as they drag. It
  could replace the note.
- **Effort:** medium. **Size impact:** none.
- **Accessibility and color check:** the label is textSecondary (7:1 on cream). The line is a
  divider, not a control. For screen readers, add "(may need scrolling)" to the accessibility
  label of rows 4 and up.

#### 25. Pin Save and Cancel in Edit meanings
Files: src/app/words/meanings.tsx
- **What and why:** After "Add all", the list can be long and Save is at the very bottom. A pinned
  footer (like the Practice tab's) keeps Save in reach, and the screen's ScrollView only holds the
  meanings.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** same buttons and colors. Keep the footer above the keyboard
  (`KeyboardAvoidingView` or the existing pattern used on Add word, if any).

#### 26. Drag handle at full touch size
Files: src/ui/components/DraggableRow.tsx
- **What and why:** `HANDLE_TOUCH_SIZE` is 44, below the app's own 48dp minimum. Use
  `MINIMUM_TOUCH_SIZE`.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** meets 48dp.

#### 27. Tap anywhere on a dictionary meaning to add it
Files: src/app/words/meanings.tsx
- **What and why:** In "More from the dictionary", only the small "+" adds a meaning. Making the
  whole row the button (label "Show 'to visit' on cards"), with the "+" kept as its visible sign,
  gives a full-width target. This is easier for children and one-handed use.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** the "+" stays cerulean. Give the row a cerulean 1dp border so
  it reads as tappable (border on white, 4.75:1).

#### 28. Show the headword in a card font on word pages
Files: src/app/words/[wordId].tsx, src/app/words/meanings.tsx
- **What and why:** The big character on the word page and the Edit meanings page uses the system
  font, while cards rotate through Noto Serif TC, LXGW WenKai TC and jf open-huninn. Showing the
  headword in one fixed card font, such as LXGW WenKai, ties these pages to the cards. It falls
  back to the system font through `fontForText` when a character isn't in the subset. Pass
  `spokenReading` so screen readers say it.
- **Effort:** small. **Size impact:** none (fonts already bundled).
- **Accessibility and color check:** no color change.

### Settings

#### 29. Settings as a list that opens pages
Files: src/app/(tabs)/settings.tsx, src/domain/settingsPages.ts
- **What and why:** **Question for the owner**, since the side menu was asked for on 2026-12-16.
  With 10 pages, every Settings page has to share the screen with the menu. Android's own
  Settings app uses a full-width list that opens each page full width, and the back gesture
  returns. If the side menu stays, #17 and #18 cover most of the problem. This is only here in
  case the narrow pages still feel cramped on the phone.
- **Effort:** medium. **Size impact:** none.
- **Accessibility and color check:** full-width pages work best at 200% font size.

#### 30. Choice chips that look like buttons
Files: src/ui/components/ChoiceChips.tsx (used across Settings, Practice settings, Challenges,
word page, Edit profile)
- **What and why:** Unselected chips have a `border` (#EADFC9) outline, about 1.3:1 against white,
  with black text, so they look like plain words rather than choices. CLAUDE.md says tappable
  things are cerulean. Suggest: unselected chips get a 1dp cerulean border with cerulean text,
  and selected chips stay filled cerulean with white text, matching SectionNav, which already
  works this way. Also:
  - Set `minHeight: MINIMUM_TOUCH_SIZE`. The chips are about 37dp tall now (8 + 8 padding plus a
    16sp line).
  - Use `accessibilityState={{ checked }}` for `radio` (TalkBack reads `checked` for radios, not
    `selected`).
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** cerulean border on white is 4.75:1 (control minimum 3:1).
  Cerulean text on white is 4.75:1 (AA). The selected chip is filled, not just a different hue.

#### 31. Keep the "i" inside its circle at large text
Files: src/ui/components/InfoButton.tsx
- **What and why:** The circle is a fixed 24dp, but the "i" grows with the phone's font size, so at
  200% it's 28sp and spills out of the circle. Like the tab icons and CheckboxMark tick, it's a
  drawing, so set `allowFontScaling={false}`, or scale `ICON_SIZE` with
  `PixelRatio.getFontScale()`.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** the touch area stays 48dp and the label "About Cards per set"
  stays the same.

#### 32. Preview the card text size
Files: src/ui/components/settings/AccessibilitySettings.tsx
- **What and why:** "Smaller / Default / Larger / Largest" is hard to judge without seeing it. A
  small card preview below the chips (a character, its pinyin and one meaning, at the chosen size
  on a white paper surface) shows the result at once. It could reuse PaperCard from #10.
- **Effort:** medium. **Size impact:** none.
- **Accessibility and color check:** decorative preview, `accessibilityElementsHidden`. The chips
  stay the control.

### Profiles

#### 33. Label every text field for screen readers
Files: src/app/profiles/edit.tsx, src/app/words/add.tsx, src/app/words/find-in-text.tsx,
src/app/words/index.tsx, src/ui/components/ListNameModal.tsx, MeaningsEditor.tsx,
NewProfileFields.tsx
- **What and why:** None of the 7 TextInputs has an `accessibilityLabel`. Some rely on a
  placeholder ("Search characters, pinyin or meaning"), which disappears once typing starts, and
  others on a SectionTitle above that TalkBack doesn't connect to the field. Add
  `accessibilityLabel` (e.g. "Display name", "Search words", "Add a meaning") to each.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** a screen-reader fix only. Placeholders use textSecondary
  (7:1).

#### 34. Badge icons as a grid of square tiles
Files: src/app/profiles/edit.tsx, src/ui/components/NewProfileFields.tsx
- **What and why:** Emoji badge icons are shown as text chips that wrap unevenly. A grid of 48dp
  square tiles with each emoji at title size is easier for children to aim at, and looks like
  picking a sticker. Selected tile: cerulean border 2dp plus a check in the corner.
- **Effort:** small. **Size impact:** none (system emoji font).
- **Accessibility and color check:** each tile needs an `accessibilityLabel` naming the icon (the
  profileIcons domain may already have names). Selection shows a check, not only a border color.

### Challenges

#### 35. Pin the Start button on the Challenges tab
Files: src/app/(tabs)/games.tsx
- **What and why:** Start sits mid-page between the options and "Recent challenges", so on a small
  phone it can be below the fold after picking options. A pinned footer like the Practice tab's
  keeps it in reach and separates setup from history.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** no color change. Show the "not enough words" warning (amber
  text, 5.9:1 on white, about 5.6:1 on cream) right above the pinned button.

### Add words

#### 36. Describe each way of adding words
Files: src/app/words/add-words.tsx
- **What and why:** Five full-width outlined buttons look identical (Enter a word, Import CSV, Find
  words in text, Find words in a photo, Add topic word sets), and "Import CSV" means little to a
  child or a non-technical parent. Give each a row with a title and a one-line description in
  textSecondary, e.g. "Import CSV" / "Add a spreadsheet of words saved as a CSV file". Put the
  most common, "Enter a word", first and filled.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** the row is one Pressable, labelled with title and
  description. The title is cerulean (tappable). The description is textSecondary, 7:1.

### About and packs

#### 37. Group each license entry
Files: src/ui/components/LicenseNotices.tsx, src/app/about.tsx
- **What and why:** **Question:** I couldn't tell how dense the license list looks. If each entry
  is several plain lines, giving each a white surface row (like LanguagePackRow), with the name
  in textPrimary 600 and the license and source in textSecondary, makes the long list easier to
  scan.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** text only, existing pairs.

### App-wide

#### 38. Android ripple for pressed feedback
Files: src/ui/components/PrimaryButton.tsx, CompactButton.tsx, WordListRow.tsx, SectionNav.tsx,
ChoiceChips.tsx, DeleteButton.tsx
- **What and why:** Every button dims to 0.6–0.7 opacity when pressed. Android users expect the
  ripple, which React Native's Pressable supports with `android_ripple` and no dependency. Add a
  `pressedRipple` token: white at 30% on filled cerulean, cerulean at 20% on white. Keep the
  opacity change for SectionNav items, if wanted.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** feedback only. Not related to motion, so reduce motion
  doesn't apply. Two new rgba tokens in theme.ts, with no text on them.

#### Also considered, not suggested

- Tab icons (練習 詞 賽 設定) in a bundled card font for more character: it would add identity at
  no size cost if the glyphs are in the subset, but the system font reads more crisply at 20dp
  in a tab bar. Left out unless the owner wants it.
- Changing the cerulean or cream palette, the teal "All words" row or DeleteButton's cerulean
  color: these are the owner's choices.
