/**
 * Rules for editing a word's own meanings: which dictionary meanings are still on offer, and
 * when the list is long enough that a practice card may need to scroll.
 */
import { DEFAULT_MEANING_COUNT } from './word';

/** The dictionary's meanings the word doesn't show yet, in dictionary order. */
export function otherDictionaryMeanings(
  shownMeanings: readonly string[],
  dictionaryMeanings: readonly string[],
): string[] {
  const shown = new Set(shownMeanings);
  return dictionaryMeanings.filter((meaning) => !shown.has(meaning));
}

/** A typed meaning added at the end, trimmed; unchanged when empty or already there. */
export function withAddedMeaning(meanings: readonly string[], typedMeaning: string): string[] {
  const meaning = typedMeaning.trim();
  if (meaning === '' || meanings.includes(meaning)) return [...meanings];
  return [...meanings, meaning];
}

/** Cards are laid out for the default number of meanings; more may not fit without scrolling. */
export function mayNeedScrolling(meanings: readonly string[]): boolean {
  return meanings.length > DEFAULT_MEANING_COUNT;
}

/** A word always keeps at least one meaning. */
export function canSaveMeanings(meanings: readonly string[]): boolean {
  return meanings.length > 0;
}
