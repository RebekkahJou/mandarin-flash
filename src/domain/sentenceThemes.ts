/**
 * Example sentence themes: sentences about death, alcohol, religion and other topics that suit
 * the app's young learners only when the word being practised is itself about that topic (the
 * user's rule, docs/sentence-cleanup-plan.md). A themed sentence shows for a word only when the
 * word is on the word list of every theme the sentence has.
 */

export enum SentenceTheme {
  Alcohol = 'alcohol',
  Death = 'death',
  Drugs = 'drugs',
  Insult = 'insult',
  Menstruation = 'menstruation',
  Religion = 'religion',
  Smoking = 'smoking',
  Swearing = 'swearing',
  Violence = 'violence',
  War = 'war',
}

export interface SentenceThemeRules {
  /** Each themed sentence's text, as the pack stores it, with its themes. */
  themesBySentence: ReadonlyMap<string, readonly SentenceTheme[]>;
  /** The words each theme's sentences may show for, written like the pack's headwords. */
  wordsByTheme: Readonly<Record<SentenceTheme, readonly string[]>>;
}

/**
 * A single character only matches exactly, so common characters such as 打 or 酒 don't pull
 * themed sentences into longer words; longer theme words also match inside a word (喝醉了).
 */
function isThemeWord(word: string, themeWord: string): boolean {
  if (word === themeWord) return true;
  return [...themeWord].length > 1 && word.includes(themeWord);
}

/** storedWord is the practised word written the way the pack writes headwords. */
export function isSentenceHiddenByTheme(
  sentenceText: string,
  storedWord: string,
  rules: SentenceThemeRules,
): boolean {
  const themes = rules.themesBySentence.get(sentenceText) ?? [];
  return themes.some(
    (theme) => !rules.wordsByTheme[theme].some((themeWord) => isThemeWord(storedWord, themeWord)),
  );
}
