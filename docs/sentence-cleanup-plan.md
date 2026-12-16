# Example sentence cleanup plan

Status: **draft for the user's decisions** (2026-12-15), branch `sample-sentence-cleanup`.

Goal: the example sentences ("In a sentence" on practice cards) suit the app's audience, adults
with children and the children themselves. Remove sentences with sexual content, violence,
suicide or self-harm, and controversial topics such as abortion and politics.

## What we have

- **Every sentence the app can show is already in the pack** (assets/data/mandarin-pack.db,
  `sentences` table): 25,000 Tatoeba Mandarin–English pairs. They are only shown by "In a
  sentence"; nothing copies them into profiles, so cleaning the pack (and bumping its version)
  cleans every profile.
- The build keeps the **shortest** pairs. The 25,000 cap is reached at 9 characters, so the
  15-character limit in scripts/build-mandarin-pack.ts never comes into play.
- **The full Tatoeba data is not on this machine** (nor is CC-CEDICT), so the pack can't be
  rebuilt here. It isn't needed for the audit. It would only be needed to replace removed
  sentences with longer ones (see question 6).
- Today's protection is a runtime word list (src/services/sentenceProfanity.ts): profanity and a
  few sexual words, in English and Chinese. It doesn't cover violence, suicide or politics.

A rough keyword count (2026-12-15) shows the scale. Of the 25,000 sentences, 929 match at least
one category: violence 435 (die, kill, hit, war…), drugs and alcohol 194, politics 119 (many
false hits such as "party"), religion 109, sexual 72 (mostly "kiss"), suicide 10, abortion 1 (a
false hit: 故障！ "Abort!"). Keywords alone miss sentences that never use an obvious word, and they
flag harmless ones, so the audit uses more than keywords.

## Method

1. **Export.** A script writes every sentence pair to a TSV with a stable id (the pack row id
   plus the Chinese text), so findings can be traced back.
2. **Keyword pass (both languages).** Category term lists in English and Chinese, broad on
   purpose (high recall). Each match is labelled with its category and the matched term. The
   lists live in one file so later pack builds, and other languages, reuse them.
3. **Full read-through by Claude.** Claude reads all 25,000 pairs (Chinese and English) in
   batches of about 1,000, labelling each sentence with a category or "fine", with a short reason.
   This catches what keywords miss, e.g. 他把她推下去。"He pushed her off." It takes several
   sessions; progress is kept in the TSV so a session can stop and resume. Nothing leaves the
   machine apart from this conversation; the app is untouched.
4. **Review file for the user.** Flagged sentences go to a review file in
   C:\Users\Owner\Documents, grouped by category, each with the Chinese, English, category and
   reason, and a Keep / Remove column filled with Claude's suggestion. The same workflow as the
   word sets. The user (and a native speaker for the Chinese side) changes any suggestion they
   disagree with.
5. **Apply.** The reviewed removals go into a list in the code, applied the same way as the
   meaning removals:
   - both pack scripts (build and update-in-place) delete the listed sentences;
   - a test checks every listed sentence matched something, so typos are caught;
   - MANDARIN_PACK_VERSION and BUILT_IN_PACK_COPY_VERSION are bumped.
   - **Two kinds of result:** a sentence is either _removed_ from the pack (threats, graphic
     acts, suicide, sexual content), or _kept but tagged_ with its topic (death, and any other
     topic the user says works like it). A tagged sentence shows only when the word being
     practised is that topic's word, e.g. a death sentence only for 死 "to die". This works like
     today's profanity rule, where a word's own profanity is allowed: the topic tags and their
     words become a list next to src/services/sentenceProfanity.ts, checked when sentences are
     chosen, with unit tests.
6. **Keep it clean later.** When the pack is next rebuilt from new Tatoeba data, the keyword pass
   runs in the build and writes newly flagged sentences to a review file instead of letting them
   in silently. The runtime profanity list stays as it is: it also handles a user's own words,
   e.g. 性 still gets its sentences.
7. **Check on the phone** with a temporary profile: look up words whose sentences were removed and
   check that the next-shortest clean sentences show instead.

The same steps apply to every new language's sentences before its pack is finished (German
next), with term lists in that language (the user's rule, 2026-12-15). Because the sentences are
only examples of use, the audit errs on the too-careful side: removing an example never stops a
learner from adding, saying or studying the word, and the app does not need to offer every
sentence.

## Decisions (2026-12-15)

1. **Found case:** 企 showed 她企圖自殺。 All suicide sentences are removed.
2. **Two kinds of result.** A sentence is either _removed_ from the pack, or _kept for its theme_:
   shown only when the word being practised is that theme's word (the user's rule: "except where
   the word is explicitly the theme"), like the existing profanity rule.
   - **Removed for every word:** suicide and self-harm; threats and graphic violence ("I'll kill
     you", "He stabbed her"); sexual content, including "Kiss me."; political opinions and
     slogans ("Long live the Revolution!"); abortion.
   - **Kept for their theme only:** death ("My grandfather died", shown for 死 "to die" and
     related words such as 死亡, 去世, 過世 "to pass away"); everyday violence words a learner
     would add on purpose (kill, war, hit, hurt); alcohol; drugs; smoking; religion; insults;
     swearing.
   - **Kept for every word:** neutral facts, including about politics and countries ("I'm in
     China", "He voted").
3. **Chinese-side review:** the user's native speaker reviews a CSV of only the sentences Claude
   has questions about. Sentences that plainly break the rules are decided without asking.
4. **Read all 25,000 sentences,** across several sessions if needed, resuming as soon as possible.
5. **Replacing removed sentences** from a fresh Tatoeba download: later, after the removal list
   is settled.

## Audit files

Kept outside the repo, in C:\Users\Owner\Documents\mandarin-flash-sentence-audit\, so progress
survives between sessions:

- `sentences.tsv`: every pack sentence: id, Chinese, English.
- `batches/NNN.tsv`: 1,000 sentences each, read in order.
- `labels.tsv`: one line per flagged sentence: id, decision (`remove`, `theme:<theme>`,
  `question`), category and a short reason. Sentences not listed are fine.
- `progress.txt`: the last batch fully read.
- `native-speaker-review.csv`: the `question` sentences, with Chinese, English, the question and a
  suggested answer, for the native speaker.

## Questions asked (answered above)

1. **The case the user found (answered 2026-12-15):** 企 qǐ "to stand on tiptoe; to anticipate"
   showed 她企圖自殺。"She attempted to kill herself." It came up because 企 is part of 企圖 "to
   attempt": a single character's sentences include every word it appears in. The pack has 8
   suicide sentences, all to be removed (the user named suicide in the original request):
   他自殺了。 他試圖自殺。 她企圖自殺。 千萬不要自殺。 吸煙等於自殺。 她昨天自殺了。 他服毒自殺了。
   他上吊自殺了。 The same 企 list also shows 湯姆企圖刺我。"Tom tried to stab me." (violence).
2. **Where the line is for each category.** Suggested answers in italics:
   - Violence and death (**answered 2026-12-15**): "My grandfather died" is not appropriate,
     **unless the word being practised is "to die"** (死). A sentence about death is only shown
     for the death word itself; for every other word it's hidden. Threats and graphic acts ("I'll
     kill you", "He stabbed her") are removed. _Still open: does "only for its own word" also
     apply to the other sensitive words, e.g. 殺 "to kill" showing "He killed a bear", 戰爭 "war"
     showing "The war ended in 1945", 打 "to hit" showing "Don't hit your brother"? Suggested:
     yes for words a learner would add on purpose (die, kill, war, hit, hurt), with threats and
     graphic acts removed for every word._
   - Sexual content: remove anything sexual; keep kissing, dating and pregnancy?
     _Suggested: keep a plain "Kiss me." / "She is pregnant."; remove the rest._
   - Suicide and self-harm: _Suggested: remove all._
   - Abortion: _Suggested: remove all._
   - Politics: remove opinions about parties, leaders, elections, revolutions and the status of
     Taiwan or China; keep neutral facts ("I'm in China", "He voted")? _Suggested: remove opinions
     and slogans ("Long live the Revolution!"); keep neutral facts. Cross-strait wording matters
     most for this audience._
3. **Other categories to include?** Found by the keyword count: alcohol, drugs and smoking (194;
   e.g. "He is drunk.", "Please smoke!"); religion (109; e.g. "I believe in God.", "What the
   hell."); insults ("idiot", "stupid"); crime and prisons. _Suggested: remove drug use, insults
   and swearing ("What the hell."); keep plain mentions of wine, beer, Christmas and belief._
4. **Who checks the Chinese side?** Some sentences may be fine in English but not in Chinese (or
   the other way round). Is your native-speaker contact able to review the flagged list?
5. **Full read-through or keywords only?** The full read-through is thorough but takes several
   sessions. _Suggested: full read-through._
6. **Replacing removed sentences.** Removing a few hundred sentences leaves some words with fewer
   examples. To fill the gaps, download the Tatoeba exports (CC BY 2.0 FR, already credited) and
   rebuild with longer sentences, running the same audit on the new ones. That is a one-time
   build download on this computer; the app itself never connects. _Suggested: later, once the
   removal list is settled._

## Read-through results (2026-12-15)

All 25,000 sentences were read. 1,010 were flagged (labels.tsv in the audit folder):

- **Remove (232):** sexual content 81 (including every kiss), political opinions and slogans 39
  (including cross-strait statements such as "Taiwan is a country"), threats 35, sentences whose
  English translation is vulgar though the Chinese is mild 30 (e.g. 胡說 "That's bullshit!"),
  suicide 18, graphic violence 17, offensive religious statements 7, stereotypes and slurs 5.
- **Kept for their theme only (727):** alcohol 152, death 151, violence 117, smoking 79,
  religion 77, insults 65, war 41, swearing 37, drugs 7 (one sentence has two themes).
- **Questions (51):** native-speaker-review.csv, grouped so one answer covers a group: A sexual
  orientation and gender identity (19), B religious identity (10), C everyday "God" phrases such
  as "Oh my God" and "Bless you" (7), D political statements (5), E single sentences (10).

Review answers (native-speaker-review-completed.csv, 2026-12-15):

- **A, sexual identity and orientation: removed** (all 19, plus "He is really a queer fellow!",
  whose English reads that way). Example sentences don't cover the topic at all.
- **B, religious identity: kept** as neutral facts ("I am a Muslim", "Are you Jewish?").
- **C, everyday "God" phrases: religion theme** ("Oh my God", "Thank God", "Bless you").
- **D, political statements:** "He likes black people" and "People are protesting in Hong Kong"
  removed; "Women's rights are human rights" and the two democracy sentences kept.
- **E, single sentences:** "Take off your clothes!" kept; "My period hasn't come" kept only for
  period words (a new menstruation theme); the rest removed (cannibalism, 亂搞, "old women like
  dating young men", miscarriage, underwear, pole dancing, breast reduction, stillbirth).

Final totals: 262 removed, 735 kept for their theme only, 14 kept.

## Built (2026-12-15, branch `sample-sentence-cleanup`)

- **Removals:** scripts/data/mandarin-sentence-removals.tsv (sentence, English, reason), applied
  by both pack scripts through scripts/lib/packSentenceRemovals.ts, which reports listed
  sentences it can't find. The pack now has 24,738 sentences (pack v18, built-in copy 24).
- **Themes:** src/domain/sentenceThemes.ts holds the rule; src/services/languages/
  mandarinSentenceThemes.ts lists the 735 themed sentences and each theme's words (Traditional,
  as the pack stores them). Both Mandarin bundles pass it to the dictionary lookup, which skips a
  themed sentence unless the practised word is on the word list of every theme it has. Single
  characters only match exactly, so everyday words don't pull in themed sentences: 天, 幹, 靠 and
  主 are left off the lists on purpose. About 80 themed sentences contain no theme word (e.g.
  他溺水而亡 "He drowned"), so they effectively never show; that errs on the careful side.
- Both files were generated from the audit's labels.tsv (kept in the audit folder in Documents);
  later edits go straight into the two files.
- **Later:** for downloaded packs (German onward), themes belong in the pack itself (a column on
  sentences, pack schema 6) rather than in app code.

Phone check (debug build, 2026-12-16, temporary profile, deleted after): passed. 企 shows no
suicide sentence (the pack has none left); 死 shows its death sentence ("He didn't fear death.")
and 酒 its alcohol ones; 天 shows no "Oh my God" (those are themed Religion, still in the pack);
祖父 and 走 show only everyday sentences.

Still to do: a fresh Tatoeba download to refill gaps, audited the same way.
