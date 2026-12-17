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
- Reviewer says: I need to see it first. Put in a second commit as part of revertible changes, so I can see it first.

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
- Reviewer says: I need to see it first. Second commit.

#### 3. A thin progress bar under "12 / 40 done"

Files: src/app/practice/session.tsx (maybe a new presentational `ProgressBar` component)

- **What and why:** Progress is only shown as text. A 4dp bar across the header (cerulean fill on
  a `border` track) shows at a glance how much of the set is left, which helps children most.
  Keep the text, since it's what screen readers read.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** cerulean on cream is 4.5:1. Mark the bar
  `accessibilityRole="progressbar"` with `accessibilityValue={{ min, max, now }}`. It doesn't use
  color to mean anything.
- Reviewer says: Yes, do it.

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
- Reviewer says: Need to see it first. Second commit.

#### 5. A short fade when the answer is revealed

Files: src/ui/components/Flashcard.tsx

- **What and why:** Tapping the card swaps "Tap to reveal" for the answer instantly. A 150ms
  fade-in of the answer block (`Animated.timing`, native driver) gives one clear "something
  changed" moment. This is motion that responds to the user, which is the kind worth having. Skip
  the fade when `useIsReduceMotionEnabled()` is true, as SwipeableCard already does.
- **Effort:** small. **Size impact:** none (built into React Native).
- **Accessibility and color check:** respects reduce motion. No color change.
- Reviewer says: Yes, do it.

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
- Reviewer says: Yes, do it.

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
- Reviewer says: Let's remove Save Set from cards and leave it only in the summary. I actually use End a lot when I'm interrupted, as well as pause, so that should stay easy to get to.

#### 8. Keep "More ▾" from covering the last line

Files: src/ui/components/Flashcard.tsx

- **What and why:** The "More ▾" pill floats over the bottom of the scroll area. Half-way through a
  long card, it covers part of a meaning. Adding bottom padding to `scrollContent` equal to the
  pill's height (only while `hasMoreBelow` is true, or always) lets the last line scroll clear.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** no change. The pill is already `pointerEvents="none"`. Screen
  readers could use an `accessibilityHint` such as "Scroll for more" on the card.
- Reveiwer says: Yes, do it.

#### 9. Learning level badge as a quiet tag

Files: src/ui/components/Flashcard.tsx

- **What and why:** The level ("Reinforcement") sits top-left as plain grey text above the orange
  rule, so it looks like a heading. A small outlined tag (`radii.small`, 1dp `controlBorder`,
  `fontSizes.small`) would make it read as information about the card and balance the variant
  button in the top-right corner, which is already outlined.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** textSecondary on white is about 7:1. It isn't tappable, so it
  must not use cerulean.
- Reviewer says: Yes, do it.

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
- Reviewer says: Yes, do it.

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
- Reviewer says: I don't think the session counts are kept. However, I expect users to have very large Missed counts while they are learning, which may be demotivating. I would avoid this suggestion. Better to look into an animation or confetti or something like that, which is small and free, if we can find one; else some kind of celebration happy state.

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
- Reviewer says: Yes, do it.

#### 13. Hide "Reorder" when a section has fewer than two lists

Files: src/app/(tabs)/lists.tsx

- **What and why:** Word basics or a new Topic words section may have a single list, and a Reorder
  button that can't do anything is noise. (This doesn't change where it sits, which the owner
  chose.)
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** no change.
- Reviewer says: Yes, do it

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
- Reviewer says: Let's instead highlight the selected choice as turning the button cerulean as we do for the side nav, with white text

#### 15. Say why "Start practice" is greyed out

Files: src/app/(tabs)/index.tsx

- **What and why:** On first visit no list is chosen and Start practice is disabled without
  explanation. Children especially will tap it and wonder. Either choose a list to start with
  (the list last practiced, or the first in the section) or show a line above the footer: "Choose
  a list to practice."
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** hint in textSecondary (7:1). Add
  `accessibilityHint="Choose a list first"` to the disabled button.
- Reviewer says: Let's add the suggested hint when button is greyed out.

#### 16. Keep the footer short at large text

Files: src/app/(tabs)/index.tsx

- **What and why:** The pinned footer can hold Resume, Start practice and Practice saved set. At
  200% text these are 3 rows of 48dp+ plus labels that shrink (PrimaryButton shrinks text to
  0.8), leaving little room for the lists. **Question:** check on the phone at 200%. If it's
  crowded, the saved-set button could move up into the scrolling "Saved set" section.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** keeps targets at 48dp and avoids shrinking labels.
- Reviewer says: Won't apply with Save Set button being removed.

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
- Reviewer says: I need to see it first. Third revertible commit so I can see it by itself.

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
- Reviewer says: I need to see it first. Second commit.

#### 19. Label the "+" button

Files: src/app/(tabs)/lists.tsx

- **What and why:** A lone "+" next to the section title is clear to adults but less so to
  children, and there's room for "+ New list". **Question:** did the owner pick "+" alone on
  purpose to keep the header short?
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** already labelled "New word list" for screen readers, and
  stays cerulean.
- Reviewer says: Yes, make it "+ New list"

#### 20. Mark the reorder mode clearly

Files: src/app/(tabs)/lists.tsx, src/ui/components/DraggableReorderList.tsx

- **What and why:** In reorder mode, the only change is that rows get a ☰ and the button says
  "Done". A one-line hint ("Drag ☰ to reorder lists in this section") and a filled (not outlined)
  "Done" would show that the screen is in a mode.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** a filled cerulean button with white text, 4.75:1.
- Reviewer says: Yes, do it.

#### 21. Selection bar stays in reach

Files: src/app/lists/[listId].tsx, src/app/words/index.tsx, src/ui/components/WordSelectionBar.tsx

- **What and why:** When words are selected, the actions (Change level, Remove…) show at the top of
  the screen, far from the thumb, and scroll away with nothing pinned. Pinning WordSelectionBar
  at the bottom, like the Practice tab footer, fits one-handed use. **Question:** check how it
  sits at the top on the phone first.
- **Effort:** medium. **Size impact:** none.
- **Accessibility and color check:** no color change. Keep it inside the bottom safe area.
- Reviewer says: I need to see it first. Third commit (it is a different page than the settings page so be be done with that one)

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
- Reviewer says: Yes, do it.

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
- Reviewer says: Yes, do it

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
- Reviewer says: For parts-of-speech related words, more meanings may show up. Also, there may still be scrolling for larger text, or for really long meanings. Rethink this one.

#### 25. Pin Save and Cancel in Edit meanings

Files: src/app/words/meanings.tsx

- **What and why:** After "Add all", the list can be long and Save is at the very bottom. A pinned
  footer (like the Practice tab's) keeps Save in reach, and the screen's ScrollView only holds the
  meanings.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** same buttons and colors. Keep the footer above the keyboard
  (`KeyboardAvoidingView` or the existing pattern used on Add word, if any).
- Reviewer says: yes, do it.

#### 26. Drag handle at full touch size

Files: src/ui/components/DraggableRow.tsx

- **What and why:** `HANDLE_TOUCH_SIZE` is 44, below the app's own 48dp minimum. Use
  `MINIMUM_TOUCH_SIZE`.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** meets 48dp.
- Reivewer says: Yes, do it

#### 27. Tap anywhere on a dictionary meaning to add it

Files: src/app/words/meanings.tsx

- **What and why:** In "More from the dictionary", only the small "+" adds a meaning. Making the
  whole row the button (label "Show 'to visit' on cards"), with the "+" kept as its visible sign,
  gives a full-width target. This is easier for children and one-handed use.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** the "+" stays cerulean. Give the row a cerulean 1dp border so
  it reads as tappable (border on white, 4.75:1).
- Reviewer says: Yes, do it

#### 28. Show the headword in a card font on word pages

Files: src/app/words/[wordId].tsx, src/app/words/meanings.tsx

- **What and why:** The big character on the word page and the Edit meanings page uses the system
  font, while cards rotate through Noto Serif TC, LXGW WenKai TC and jf open-huninn. Showing the
  headword in one fixed card font, such as LXGW WenKai, ties these pages to the cards. It falls
  back to the system font through `fontForText` when a character isn't in the subset. Pass
  `spokenReading` so screen readers say it.
- **Effort:** small. **Size impact:** none (fonts already bundled).
- **Accessibility and color check:** no color change.
- Reviewer says: No. I don't want this change.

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
- Reviewer says: Let the fixes for 17 and 18 handle this.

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
- Reviewer says: Yes, do it.

#### 31. Keep the "i" inside its circle at large text

Files: src/ui/components/InfoButton.tsx

- **What and why:** The circle is a fixed 24dp, but the "i" grows with the phone's font size, so at
  200% it's 28sp and spills out of the circle. Like the tab icons and CheckboxMark tick, it's a
  drawing, so set `allowFontScaling={false}`, or scale `ICON_SIZE` with
  `PixelRatio.getFontScale()`.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** the touch area stays 48dp and the label "About Cards per set"
  stays the same.
- Reviewer says: Yes, do it

#### 32. Preview the card text size

Files: src/ui/components/settings/AccessibilitySettings.tsx

- **What and why:** "Smaller / Default / Larger / Largest" is hard to judge without seeing it. A
  small card preview below the chips (a character, its pinyin and one meaning, at the chosen size
  on a white paper surface) shows the result at once. It could reuse PaperCard from #10.
- **Effort:** medium. **Size impact:** none.
- **Accessibility and color check:** decorative preview, `accessibilityElementsHidden`. The chips
  stay the control.
- Reviewer says: Yes, do it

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
- Reviewer says: Yes, do it.

#### 34. Badge icons as a grid of square tiles

Files: src/app/profiles/edit.tsx, src/ui/components/NewProfileFields.tsx

- **What and why:** Emoji badge icons are shown as text chips that wrap unevenly. A grid of 48dp
  square tiles with each emoji at title size is easier for children to aim at, and looks like
  picking a sticker. Selected tile: cerulean border 2dp plus a check in the corner.
- **Effort:** small. **Size impact:** none (system emoji font).
- **Accessibility and color check:** each tile needs an `accessibilityLabel` naming the icon (the
  profileIcons domain may already have names). Selection shows a check, not only a border color.
- Reviewer says: I want to see it first. Second commit.

### Challenges

#### 35. Pin the Start button on the Challenges tab

Files: src/app/(tabs)/games.tsx

- **What and why:** Start sits mid-page between the options and "Recent challenges", so on a small
  phone it can be below the fold after picking options. A pinned footer like the Practice tab's
  keeps it in reach and separates setup from history.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** no color change. Show the "not enough words" warning (amber
  text, 5.9:1 on white, about 5.6:1 on cream) right above the pinned button.
- Reviewer says: Yes, do it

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
- Reviewer says: I want to see it first. Second commit.

### About and packs

#### 37. Group each license entry

Files: src/ui/components/LicenseNotices.tsx, src/app/about.tsx

- **What and why:** **Question:** I couldn't tell how dense the license list looks. If each entry
  is several plain lines, giving each a white surface row (like LanguagePackRow), with the name
  in textPrimary 600 and the license and source in textSecondary, makes the long list easier to
  scan.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** text only, existing pairs.
- Reviewer says: Yes, do it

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
- Reviewer says: Yes, do it.

#### Also considered, not suggested

- Tab icons (練習 詞 賽 設定) in a bundled card font for more character: it would add identity at
  no size cost if the glyphs are in the subset, but the system font reads more crisply at 20dp
  in a tab bar. Left out unless the owner wants it.
- Changing the cerulean or cream palette, the teal "All words" row or DeleteButton's cerulean
  color: these are the owner's choices.

---

## Second pass, 2026-12-16

Also written by reading the code only (branch meaning-readings-cleanup, after the side menu was
widened to 124dp and the owner phone-checked the new screens). This pass looks mostly at the
screens the first pass covered lightly: Challenges, Add words, Find words in text, CSV import,
language packs, the welcome and first-run screens, a word list's page, All words and the practice
summary. It also looks at how consistent the app is overall: spacing, heading sizes, empty
screens, loading screens and error messages. Suggestions are numbered on from the first pass
(39 onwards). Anything that depends on how a screen really looks is marked **Question**.

### Summary

The first pass still holds. 36 of its 38 suggestions still apply, one is already done in the
code and one no longer applies (see the table below). The new findings fall into three groups:

- **Things children might miss in Challenges.** In Meaning match, the "right or wrong" result
  and the Next button appear under four tall answer buttons, so on a small phone they can be off
  the screen. The Speed race timer, the whole point of a race, is small grey text.
- **Building blocks that would make screens consistent.** Every screen sets its own hint
  style (16 copies, in two sizes), heading size, text field look and button row. Page titles,
  section titles and popup titles all use the same 20sp heading. Loading screens range from an
  orange spinner (about 3.0:1, right at the limit) to a blank cream screen. A few small shared
  components (a loading view, an empty state, a TextField, a ButtonRow, a Section wrapper)
  would fix most of this, and they match the reusable-components rule in CLAUDE.md (#59 to #65).
- **Touch targets and back behavior.** Checkbox rows are about 40dp tall, the profile badge in
  the header is about 27dp tall, and Android's back gesture closes the whole "Add topic word
  sets" popup instead of going back one step.

None of the new suggestions needs a dependency, font or image. One suggestion (#59) changes which
existing token the spinners use. No new tokens are needed.

### What happened to the first pass's suggestions

| #   | Suggestion                                      | Status            | Note                                                                                                                         |
| --- | ----------------------------------------------- | ----------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| 1   | A crease line on the folded corner              | still applies     | CardCornerTab unchanged.                                                                                                     |
| 2   | Corner's gap triangle is painted                | still applies     | Still a **Question** for the phone.                                                                                          |
| 3   | Progress bar under "12 / 40 done"               | still applies     |                                                                                                                              |
| 4   | Bigger Missed and Gotten buttons                | still applies     |                                                                                                                              |
| 5   | Short fade when the answer is revealed          | still applies     |                                                                                                                              |
| 6   | Show which answer a swipe will give             | still applies     |                                                                                                                              |
| 7   | Fewer buttons around the card                   | still applies     |                                                                                                                              |
| 8   | Keep "More ▾" off the last line                 | still applies     |                                                                                                                              |
| 9   | Learning level badge as a quiet tag             | still applies     |                                                                                                                              |
| 10  | One paper surface for flashcards and game cards | still applies     |                                                                                                                              |
| 11  | A fuller "Set complete" screen                  | still applies     | See also #41 and #42.                                                                                                        |
| 12  | Whole "Practice settings" row tappable          | still applies     |                                                                                                                              |
| 13  | Hide "Reorder" with fewer than two lists        | still applies     |                                                                                                                              |
| 14  | Check mark on the chosen practice list          | still applies     |                                                                                                                              |
| 15  | Say why "Start practice" is greyed out          | still applies     |                                                                                                                              |
| 16  | Short footer at large text                      | still applies     |                                                                                                                              |
| 17  | Side menus become a chip row at large text      | still applies     | At 124dp "Accessibility" now fits at default size. At 200% text it still can't, and the page beside it is still about 190dp. |
| 18  | Scroll to the top when a section is picked      | still applies     |                                                                                                                              |
| 19  | Label the "+" button                            | still applies     | The owner kept "+" on every section. Whether it gets a word is still a **Question**.                                         |
| 20  | Mark reorder mode clearly                       | still applies     |                                                                                                                              |
| 21  | Selection bar in thumb reach                    | still applies     |                                                                                                                              |
| 22  | DeleteButton for every destructive action       | still applies     | "Clear stats" on the word page is another candidate.                                                                         |
| 23  | Number the meanings on the word page            | still applies     |                                                                                                                              |
| 24  | "Cards show these" line after meaning 3         | still applies     |                                                                                                                              |
| 25  | Pin Save and Cancel in Edit meanings            | still applies     |                                                                                                                              |
| 26  | Drag handle at full touch size                  | still applies     | `HANDLE_TOUCH_SIZE` is still 44.                                                                                             |
| 27  | Tap anywhere on a dictionary meaning            | still applies     |                                                                                                                              |
| 28  | Headword in a card font on word pages           | still applies     |                                                                                                                              |
| 29  | Settings as a list that opens pages             | no longer applies | The owner phone-checked every Settings page with the side menu and kept it.                                                  |
| 30  | Choice chips that look like buttons             | still applies     |                                                                                                                              |
| 31  | Keep the "i" inside its circle                  | still applies     |                                                                                                                              |
| 32  | Preview the card text size                      | still applies     |                                                                                                                              |
| 33  | Labels on every text field                      | still applies     | None of the 8 TextInputs has one yet. See also #64.                                                                          |
| 34  | Badge icons as a grid of tiles                  | still applies     |                                                                                                                              |
| 35  | Pin Start on the Challenges tab                 | still applies     |                                                                                                                              |
| 36  | Describe each way of adding words               | still applies     |                                                                                                                              |
| 37  | Group each license entry                        | already fixed     | LicenseNotices already draws each entry as a white, bordered row with the name in bold.                                      |
| 38  | Android ripple for pressed feedback             | still applies     |                                                                                                                              |

### Top 10 to do first (both passes)

1. **Choice chips look like buttons** (#30): cerulean outline, 48dp tall, `checked` for screen
   readers. Chips are used on 6 or more screens, so this one fix reaches the most screens.
2. **Meaning match shows the result where the player is looking** (#50), so children see "right"
   or "wrong" without scrolling.
3. **A ButtonRow, and buttons that don't stretch** (#65, with #39). This may also fix a
   screen-tall "Back" button on the "nothing to practice" screen.
4. **Side menus fall back to a chip row at large text** (#17).
5. **48dp touch targets everywhere** (#66 checkbox rows, #26 drag handle, #48 profile badge).
6. **A check mark on the chosen practice list** (#14), so color isn't the only sign.
7. **Say why "Start practice" is greyed out** (#15).
8. **Text fields with visible labels that screen readers also hear** (#64 with #33).
9. **Empty screens and loading screens that say what's happening and what to do** (#60, #59).
10. **One look for destructive actions** (#22 with #44): DeleteButton everywhere, and Delete never
    the loudest button.

Next in line: #18 (scroll to top), #1 (crease line), #6 (swipe preview), #51 (race timer).

Total in this pass: 30 new suggestions (#39 to #68). With the 36 from the first pass that still
apply, 66 are open.

---

### Practice and flashcards

#### 39. A clear "nothing to practice" screen

Files: src/app/practice/session.tsx

- **What and why:** When "Reinforcement only" finds no words, the screen shows one sentence and
  a "Back" button. The button is a PrimaryButton placed straight in a fixed-height column, and
  PrimaryButton has `flex: 1`, so it probably stretches to fill the rest of the screen.
  **Question:** does it look like a very tall button on the phone? Either way, give the screen a
  title ("No Reinforcement words in this list"), the existing sentence as a hint, and two
  buttons in a row: "Back" (outlined) and, if the owner wants it, "Practice all levels" (filled),
  which starts the same list with `levels` set to all. #65 fixes the stretching for every screen.
- **Effort:** small (Back only) or medium (with "Practice all levels"). **Size impact:** none.
- **Accessibility and color check:** title textPrimary, hint textSecondary (6.9:1 on cream).
  Filled cerulean with white (4.75:1). Mark the title `accessibilityRole="header"`.
- Reviewer says: Yes, we should have a consistent empty state practice page, with the explanation text changing (for no words at all we use text saying to Add words to practice; for other empty states suggest adjusting settings to Practice all levels (and a button that makes that change when pressed)), plus a back button as another option. See number 60, same fix.

#### 40. Both "You got every word!" choices side by side

Files: src/app/practice/session.tsx, src/ui/components/InfoModal.tsx

- **What and why:** The prompt puts "End set" (filled) inside the popup's content and "Keep
  going" (outlined) in its footer, so the two answers to one question sit on different rows and
  look unrelated. Give InfoModal an optional `primaryAction` (label and handler) shown in the
  footer next to the close button. Both answers then sit in one row, and other popups (Rename,
  word sets) could use it too.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** existing button styles. Both stay 48dp. Filled and
  outlined differ in shape and fill, not only hue.
- Reviewer says: Yes, do it

#### 41. "Practice another set" on the summary

Files: src/ui/components/PracticeSummaryView.tsx, src/app/practice/session.tsx

- **What and why:** After a set, "Done" goes back to the Practice tab, where the child has to
  choose the list again and press Start. "Another set" is the most likely next step, so offer it
  on the summary: it replaces the session route with the same list, size, front and levels.
  Keep "Done" as the main button if the owner prefers that. **Question:** which should be
  filled?
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** a third button wraps onto its own row at large text. Use
  #65's ButtonRow so labels aren't squeezed.
- Reviewer says: Keep done as the main button, but do add 'Another set'

#### 42. One layout for the end of a set and the end of a challenge

Files: src/ui/components/PracticeSummaryView.tsx, GameResultsView.tsx

- **What and why:** "Set complete" is left-aligned at the top with label/value rows, while game
  results are centered in the middle of the screen. Both screens answer the same question ("how
  did it go?"). A shared presentational `RoundSummary` (title, a list of label/value lines,
  buttons) keeps them the same, and #11's counts and #53's winner line both slot into it. Center
  the block vertically, and keep the label/value rows left/right aligned, since they read
  better as a table than as centered lines.
- **Effort:** medium. **Size impact:** none.
- **Accessibility and color check:** text-only pairs already in use. The title gets the
  `header` role (neither title has it now).
- Reviewer says: Yes, do it

### Word lists

#### 43. Search on its own row in All words

Files: src/app/words/index.tsx

- **What and why:** The search box shares one row with "Select" and "Options". On a 360dp phone
  the box is about 150dp wide, so "Search characters, pinyin or meaning" is cut off, and at 200%
  text it's narrower still. Put the search box on a full-width row, with Select and Options in a
  row under it (Options on the left and Select on the right, so Select is near the thumb).
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** no color change. The field keeps its controlBorder outline
  (6.9:1).
- Reviewer says: Yes, do it

#### 44. All words uses the same selection bar, and Delete isn't the loudest button

Files: src/app/words/index.tsx, src/ui/components/WordSelectionBar.tsx, DeleteButton.tsx

- **What and why:** A word list's page uses WordSelectionBar ("3 words selected" plus Cancel),
  but All words shows three stretched PrimaryButtons in a wrapping row. Their one-line labels
  ("Add 12 words to lists", "Change level", "Delete 12 words") are shrunk and then cut off on a
  small phone. The only filled button is Delete, which makes the destructive action the most
  eye-catching one. Use WordSelectionBar here too, with "Add to lists" and "Change level"
  outlined and Delete as a DeleteButton. This goes with #22 and #21. The labels can drop the
  count, because the bar already shows it.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** DeleteButton is cerulean on white, 4.75:1, with a trash
  shape, so it differs by shape, not color. Shorter labels stop the 0.8 shrinking.
- Reviewer says: yes, do it

#### 45. The same tap result for a word row everywhere

Files: src/app/lists/[listId].tsx, src/app/words/index.tsx, src/ui/components/WordRow.tsx

- **What and why:** **Question for the owner.** Tapping a word in All words (or in New words)
  opens the word page. Tapping the same-looking row in any other list opens a popup to edit that
  list's own meanings. Children won't know which will happen. One option: a tap always opens the
  word page, and list-only meanings move to a small "Meanings in this list" button on the row or
  on the word page. If the owner wants to keep the current behavior, the row's hint could at
  least show a small "Edit meanings for this list" line.
- **Effort:** medium. **Size impact:** none.
- **Accessibility and color check:** the pressHint already differs, so TalkBack users are told.
  This is about sighted users.
- Reviewer says: I agree with same behavior, but I want list-only meanings emphasized when opening the Word page. So, instead of listing the meanings below the pronunciation, Add a clear header Meanings for (list name) and show all meanings, then' Edit meanings for this list' as the button text

### Words and meanings

#### 46. A visible "Look up" button in Enter a word

Files: src/app/words/add.tsx

- **What and why:** The word is only looked up when the keyboard's search key is pressed or the
  field loses focus. Nothing on the screen says so, and a child who types 學生 and waits sees
  nothing happen. Put a "Look up" CompactButton (filled) next to the field. It calls the same
  `lookUpInput`.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** filled cerulean with white text, 4.75:1, 48dp. Give the
  field the `accessibilityLabel` "Chinese characters" (see #33).
- Reviewer says: Yes, do it

### Settings

#### 47. Info buttons for the long Settings hints

Files: src/ui/components/settings/*.tsx (e.g. AccessibilitySettings), InfoButton.tsx

- **What and why:** **Question for the owner.** The Practice settings popup now keeps its
  explanations behind circled "i" buttons. The Settings pages still show long hints in full, in
  a column about 190dp wide next to the side menu, so the controls are spread far apart. Using
  the same TitleWithInfo pattern on Settings pages would make the app consistent and shorten
  every page. Keep short, one-line notes as they are.
- **Effort:** small (TitleWithInfo moves into its own component file). **Size impact:** none.
- **Accessibility and color check:** InfoButton is labelled "About <topic>", with a 48dp area.
  Fix #31 first so the "i" stays inside its circle at large text.
- Reviewer says: Yes, do it

### Profiles (including welcome and first run)

#### 48. A 48dp profile badge, with "Edit profile" in its menu

Files: src/ui/components/ProfileBadgeMenu.tsx, ProfileBadge.tsx

- **What and why:** The badge in every header is about 27dp tall (14sp text plus 4dp padding),
  and its Pressable adds no extra touch area. Give the Pressable `minHeight: MINIMUM_TOUCH_SIZE`
  and center the badge in it, or add `hitSlop`. Its menu offers only "Switch profile". Adding
  "Edit profile" (outlined) there gives a second, easy-to-find way to change the name and icon.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** the badge keeps the header's own text color (white on
  cerulean 4.75:1, or near-black on cream). The menu buttons are the existing styles.
- Reviewer says: Yes, do it

#### 49. A paper index card to welcome people

Files: src/app/first-run.tsx, src/app/welcome.tsx, src/ui/components/Flashcard.tsx (paper parts),
CardShadow.tsx, CardCornerTab.tsx

- **What and why:** The first screen anyone sees is a plain form under "Welcome", and the
  profile picker starts with "Who's practicing?". The app's one memorable element, the white
  index card with its orange rule and folded corner, appears only once practice starts. Put a
  small, still (not animated) version at the top of first run: a card about 120dp tall with 學
  in LXGW WenKai, "xué" in cerulean and "Mandarin Flash" under the rule. The welcome screen
  could show a slimmer one. This reuses the paper parts from #10 (`PaperCard`), so it needs no
  image. Keep everything else on these screens quiet.
- **Effort:** medium (small once #10's PaperCard exists). **Size impact:** none (fonts already
  bundled, and 學 is surely in the subset, but **Question:** check).
- **Accessibility and color check:** textPrimary on white, accentStrong rule (5.4:1 on white),
  cerulean pinyin (4.75:1 on white). Mark the card `accessibilityRole="header"` with the label
  "Mandarin Flash". There's no motion, so reduce motion doesn't apply. The pinyin is cerulean as
  on cards, and it isn't tappable here either.
- Reviewer says: Yes, do it. Note that I plan to change the app's name before publishing.

### Challenges

#### 50. Meaning match shows the result where the player is looking

Files: src/ui/components/MeaningQuestionView.tsx, src/app/games/meaning-match.tsx

- **What and why:** After a player picks one of the four 72dp answer buttons, the result
  ("Right!", the answer and Next) is added below them. The heading, prompt, clue, four buttons
  and gaps add up to about 500dp, so on a 640dp-tall phone the result is likely below the fold.
  The player sees nothing change apart from all four buttons turning grey. Suggest:
  - Show the result on the buttons themselves. Keep the right answer filled (teal `gotten`, white
    text, "✓"), the wrong pick outlined with "✗", and grey only the other two.
  - Show "Right!" or "Not quite" and the Next button in a pinned footer (like the Practice tab),
    or scroll to them when they appear.
    **Question:** check on the phone how far down the result is.
- **Effort:** medium. **Size impact:** none.
- **Accessibility and color check:** the right answer is filled and the wrong one is outlined,
  so they differ in fill and symbol as well as color. Smoky rose and teal are never the only
  difference. White on teal is about 4.9:1. Announce the result with
  `AccessibilityInfo.announceForAccessibility`.
- Reviewer says: Yes, do it

#### 51. A Speed race timer worth racing

Files: src/ui/components/SpeedRaceTurnView.tsx, TimerDisplay.tsx

- **What and why:** In a race, the timer is 16sp grey text in the corner, the same as "3 / 20
  done". Give TimerDisplay a `isProminent` option: `fontSizes.heading`, textPrimary, tabular
  numbers (already set), centered above the card. Progress stays small. That makes the timer the
  one bold thing on the screen, which suits a race.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** textPrimary on cream is about 16:1. Don't make the timer a
  live region, so TalkBack doesn't read every second.
- Reviewer says: Yes, do it

#### 52. The handoff screen shows who's next with their badge

Files: src/ui/components/GameHandoff.tsx, src/ui/hooks/useSpeedRaceText.ts,
useMeaningMatchView.ts

- **What and why:** "Pass the phone to Kid" is plain text. Showing the next player's badge icon
  (the emoji from their profile) large above their name lets a child who can't read well yet
  recognise their turn. Players without an icon just see their name.
  **Question:** are the players' icons loaded with `LoadedGamePlayers`?
- **Effort:** small. **Size impact:** none (system emoji font).
- **Accessibility and color check:** hide the emoji from screen readers. The name already says
  whose turn it is.
- Reviewer says: Yes, do it

#### 53. Results with the winner marked in words, and "Play again"

Files: src/ui/components/GameResultsView.tsx, src/app/games/*.tsx

- **What and why:** Results are centered 20sp lines, and the title says who won. Give each
  player a row (badge, name, time or score), mark the winner's row with "★ Winner" in text, and
  add "Play again", which replaces the route with the same options. Children almost always ask
  for a rematch. Also, the lines are keyed by their text, so two identical lines (e.g. a tie
  round) would clash. Key them by index or round instead.
- **Effort:** medium. **Size impact:** none.
- **Accessibility and color check:** the ★ can be `colors.accent` as an icon (about 3.1:1 on
  white, enough for a graphic), and the word "Winner" carries the meaning in textPrimary. No
  text sits on orange.
- Reviewer says: Yes, do it. Also show the winner's badge extra-large on the screen below the player names, with stars on either side, as a celebration state.

#### 54. Recent challenges as rows

Files: src/app/(tabs)/games.tsx, src/ui/hooks/useGamesTabText.ts

- **What and why:** Recent challenges are plain body-text lines straight on the cream
  background, so they run together. Show each one as a white row like LanguagePackRow (the
  result in bold, the game and date in textSecondary). The "no challenges yet" line becomes an
  empty state (#60).
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** existing pairs. Rows aren't tappable, so no cerulean.
- Reviewer says: Yes, do it.

### Add words

#### 55. Find words in text: bring the results into view, and pin "Add"

Files: src/app/words/find-in-text.tsx, src/ui/components/ScreenContainer.tsx

- **What and why:** After "Find words", the results appear under the intro, the photo buttons,
  the 120dp text box and the button, so on a phone they start below the fold. The "Add N words"
  button comes after a list that may be long. Scroll to the summary when results arrive (the
  same scroll ref as #18), and put "Add N words" in a pinned footer while there are results.
  Also, "Find words" only greys out while it works. Show "Finding words…" the way the photo
  reader shows "Reading the photo…".
- **Effort:** medium. **Size impact:** none.
- **Accessibility and color check:** move TalkBack focus to the summary. The footer stays above
  the keyboard and inside the bottom safe area.
- Reviewer says: Yes, do it. Also make the scroll more obvious in the input box: tester did not realize there were more words in the input box after taking words from a text-rich photo and was confused.

#### 56. Explain the CSV format before a file is picked

Files: src/app/words/add-words.tsx, src/app/lists/[listId].tsx, src/ui/components/ListPickerModal.tsx

- **What and why:** "Import CSV" opens "Import into which lists?" and then the file picker.
  Nothing says what the file should hold. A circled "i" next to the popup's title (InfoButton)
  could explain the columns, give a one-line example, and say that "Export CSV" makes a file in
  the same format. **Question:** which columns does the importer accept, and are they optional?
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** reuses InfoButton (48dp, labelled "About CSV files").
- Reviewer says: Yes, do it.

### About and packs

#### 57. "Installing…" buttons that can't be pressed twice, and a shorter packs hint

Files: src/app/packs/index.tsx, src/ui/components/PhotoTextPackStatus.tsx

- **What and why:** While a pack installs, the button reads "Installing…" but stays pressable,
  so a second tap can open the file picker again. Pass `isDisabled={isInstalling}`. The packs
  page also opens with a 3-line paragraph. Its first sentence is enough on screen, and the rest
  (where packs come from, that they're checked, that the app never goes online) can sit behind
  an InfoButton, like Practice settings.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** the disabled button is stone with textSecondary (about
  4.7:1). The privacy sentence stays one tap away, so it's still easy to find.
- Reviewer says: Yes, do it

#### 58. The install screen says clearly whether it worked

Files: src/app/packs/install.tsx

- **What and why:** Opening a .mfpack file shows a spinner, then one sentence and "Done".
  Success and failure look the same apart from the wording. Add a title ("Pack installed" or
  "Couldn't install the pack") with a ✓ or ! in front, and on failure a next step (e.g. "Open
  Language packs" for the owner). Center the block the way GameHandoff does, so the screen
  doesn't look half-empty.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** the symbols repeat the title's words. Title textPrimary
  with the `header` role. The spinner follows #59.
- Reviewer says: Yes, do it

### App-wide

#### 59. One loading view

Files: new src/ui/components/LoadingView.tsx; used by src/app/_layout.tsx,
practice/session.tsx, games/speed-race.tsx, games/meaning-match.tsx, packs/install.tsx,
words/[wordId].tsx, words/meanings.tsx

- **What and why:** Loading looks different on each screen. Some show an orange spinner at the
  top (session, games), the app start shows it centered, and the word page and Edit meanings
  show an empty cream screen (`<ScreenContainer>{null}</ScreenContainer>`). If a word is gone
  (e.g. deleted, then Back), that empty screen never changes. A `LoadingView` (centered spinner,
  optional line like "Loading the word…", `accessibilityLabel="Loading"`) makes this one
  pattern. The word pages could show "This word was deleted" with a Back button if the word
  isn't found.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** orange (`colors.accent`) on cream is only about 3.0:1,
  right at the 3:1 limit for graphics. Use `colors.accentStrong` (5.2:1 on cream) for the
  spinner. It's a thin line, which is what accentStrong is for. The system spinner already
  follows Android's animation settings.
- Reviewer says: Yes, do it

#### 60. Empty screens that offer the next step

Files: src/app/lists/[listId].tsx, words/index.tsx, (tabs)/games.tsx,
src/ui/components/ExampleSentencesModal.tsx; a new presentational `EmptyState`

- **What and why:** The Practice tab's empty state ("No words to practice yet" plus "Add words")
  is the good example. Other empty screens are a grey sentence with nothing to do: an empty list
  ("No words in this list yet.", while Import CSV is hidden in List tools), All words with no
  words, Challenges with no other profile (plain text, then "Add a new user") and no recent
  challenges. A shared `EmptyState` (title, one hint line, one or two buttons) used in all of
  these would make them consistent. Examples: an empty list offers "Add words" and "Import CSV".
  All words offers "Add words". Search with no matches offers "Clear search".
- **Effort:** small to medium. **Size impact:** none.
- **Accessibility and color check:** title textPrimary with the `header` role, hint
  textSecondary (6.9:1), buttons in existing styles.
- Reviewer says: Yes, this should be the same as my suggestion for No Reinforcement Level Words empty state.See number 39.

#### 61. Three heading levels, all marked as headers

Files: src/ui/components/SectionTitle.tsx, src/ui/theme.ts (no new token), PracticeSummaryView,
GameResultsView, GameHandoff, MeaningQuestionView, WordSetsModal, ListNameModal, InfoButton,
ExampleSentencesModal, get-started.tsx, all-words options popup

- **What and why:** 20sp/600 is used for page titles ("Welcome, Mei!"), section titles
  ("Words", "Settings" right under it), popup titles and game headings, so pages have no clear
  top. 28sp appears only on end screens, and some popups use 16sp bold. Define three roles:
  - a screen heading at `fontSizes.heading` (28) for the one title a screen has, when the
    header bar doesn't already give it (Get started, summaries, handoff);
  - `SectionTitle` at 20 as now;
  - a `PopupTitle` at 20 for InfoModal content.
    Only SectionTitle has `accessibilityRole="header"` now. The popup and end-screen titles don't,
    so TalkBack's heading navigation skips them.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** text only. Larger headings help at 200%, as long as they
  wrap (no `numberOfLines`).
- Reviewer says: Yes, do it

#### 62. Shared text styles for hints and body text

Files: src/ui/theme.ts or a new src/ui/components/AppText.tsx; the 16 files with their own
`hint` style

- **What and why:** 16 files define their own `hint` style. Most use 16sp textSecondary, but
  WordSetsModal, a list's mismatch note and All words' count use 14sp, so hints change size from
  screen to screen. Shared `Hint`, `Body` and `Note` components (or a `textStyles` export next to
  the tokens) keep one scale: body 16, hint 16 secondary, note 14 secondary. settingsStyles
  already does this for Settings and could become the shared version.
- **Effort:** medium (a mechanical change across many files). **Size impact:** none.
- **Accessibility and color check:** the same pairs as now (textSecondary 6.9:1 on cream, 7.3:1
  on white). Fewer 14sp hints helps people with low vision.
- Reviewer says: Yes, do it.

#### 63. Group sections with spacing

Files: src/ui/components/ScreenContainer.tsx, new presentational `Section`; Settings pages,
games.tsx, get-started.tsx, words/[wordId].tsx, add.tsx

- **What and why:** ScreenContainer puts the same 16dp gap between everything. A section title
  is as far from the last control of the section above as from its own content, so sections
  don't look grouped. This is most visible on Challenges, the word page and Get started. A
  `Section` wrapper (title plus children, 8dp inside) inside the 24dp (`spacing.large`) page gap
  makes the groups visible without any lines or cards.
- **Effort:** medium. **Size impact:** none.
- **Accessibility and color check:** no color. The `Section` can carry the header role through
  its SectionTitle.
- Reviewer says: I want to see it first, Second commit.

#### 64. A TextField component with a visible label

Files: new src/ui/components/TextField.tsx; profiles/edit.tsx, words/add.tsx,
words/find-in-text.tsx, words/index.tsx, ListNameModal, MeaningsEditor, NewProfileFields

- **What and why:** The 8 text fields set their own style. Some round their corners with
  `radii.small` and others with `radii.medium`, and sizes vary (16, 20 and 28sp). Some have a
  SectionTitle above, and some only a placeholder that disappears while typing. A `TextField`
  with a `label` prop (shown above the field and passed as `accessibilityLabel`), one radius and
  the controlBorder outline makes them consistent and fixes #33 at the same time. Big inputs
  (characters, pasted text) keep a `size` prop.
- **Effort:** small to medium. **Size impact:** none.
- **Accessibility and color check:** controlBorder on white is 7.3:1 (needs 3:1). The label is
  textPrimary. Placeholders stay textSecondary.
- Reviewer says: Yes, do it

#### 65. A ButtonRow, and buttons that don't stretch

Files: src/ui/components/PrimaryButton.tsx, new ButtonRow.tsx; about 30 `buttonRow` styles;
practice/session.tsx, StarterVocabularyCard.tsx, profiles/edit.tsx

- **What and why:** PrimaryButton sets `flex: 1` so it fills a row. That's why nearly every
  screen wraps it in its own `buttonRow` View (about 30 copies). Where it isn't wrapped, its
  height depends on its parent. In a fixed column it fills the remaining height (the "Back"
  button in #39), and in an auto-height card (the starter words card) `flex: 1` sets its basis
  to 0, so at large text the label may be clipped to the 48dp minimum height. **Question:** check
  both on the phone. Make the stretching explicit: a `ButtonRow` component (row, wraps, 8dp gap)
  that the button fills, and have PrimaryButton use `flexGrow: 1` only inside a row (or an
  `isStretched` prop) so it never grows vertically.
- **Effort:** medium. **Size impact:** none.
- **Accessibility and color check:** no color change. Fixes possible clipping at 200%.
- Reviewer says: I need to see this one first. Make a fifth commit to see this one on its own.

#### 66. Checkbox rows at 48dp

Files: src/ui/components/Checkboxes.tsx, CheckableWordRows.tsx, WordSetsModal.tsx (SetRow),
ListCheckboxes.tsx

- **What and why:** A checkbox row is a 24dp box plus 8dp padding above and below, about 40dp
  tall, which is below the app's own 48dp minimum. Children tapping through word-set previews
  will miss. Add `minHeight: MINIMUM_TOUCH_SIZE` to each row.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** meets 48dp. The box keeps its controlBorder outline
  (7.3:1) and the cerulean fill with a white tick.
- Reviewer says: Yes, do it

#### 67. Error messages that say what to do

Files: src/ui/hooks/useStarterVocabulary.ts, useLanguagePackList.ts, useStorePacks.ts,
useCsvImport.ts, src/ui/confirm.ts, PhotoTextPackStatus.tsx

- **What and why:** Message titles mix styles: "Not installed", "Not removed", "Import failed",
  "Could not add starter words", "Please confirm". One message is "Something went wrong. Please
  try again.", which doesn't say what happened or what to try. Use one pattern: a title
  "Couldn't <action>" (e.g. "Couldn't install the pack"), then what happened, then what to do.
  Replace "Please confirm" in `confirmPlannedAdditions` with the question itself (e.g. "Add
  nouns to Verbs?"). The owner's decision to quote UI names in double quotes isn't followed in
  PhotoTextPackStatus ('Find words in a photo').
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** wording only. Android's system dialogs handle contrast.
- Reviewer says: Yes, do it

#### 68. The back gesture steps back inside the word-set popup

Files: src/ui/components/WordSetsModal.tsx, src/ui/hooks/useWordSets.ts

- **What and why:** "Add topic word sets" has three levels (topics, then sets, then a set's
  preview), and each has its own "Back to…" button. Android's back gesture and a tap outside
  call `onDismiss`, which closes the whole popup. Users expect back to go up one level. Make
  `onDismiss` call `onBack` while a set or preview is showing, and only close from the topics
  list. **Question:** does closing keep the sets already ticked? If not, that's a bigger reason.
- **Effort:** small. **Size impact:** none.
- **Accessibility and color check:** no color change. Matches Android's back behavior, which
  TalkBack users rely on most.
- Reviewer says: Yes, do this. Closing does keep the sets already ticked, which I do want. Does this change affect that behavior?
