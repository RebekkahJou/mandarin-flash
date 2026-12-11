/**
 * Hand corrections to dictionary meanings: meanings removed because a native speaker found them
 * wrong or misleading, and dictionary shorthand written out. The pack scripts apply them to the
 * pack, and saved words get them through the saved-meanings update.
 */

/** A meaning to drop from a word, matched on either of its written forms. */
export interface MeaningRemoval {
  headword: string;
  /** The meaning exactly as the dictionary writes it. */
  meaning: string;
}

/** CC-CEDICT's shorthand, written out so learners (and children) can read it. */
const ABBREVIATIONS: readonly (readonly [RegExp, string])[] = [
  [/\bsb\b/g, 'somebody'],
  [/\bsth\b/g, 'something'],
];

export function expandAbbreviations(meaning: string): string {
  return ABBREVIATIONS.reduce(
    (expanded, [pattern, replacement]) => expanded.replace(pattern, replacement),
    meaning,
  );
}

/** wordForms holds the word's headword and, when it has one, its variant form. */
export function isRemovedMeaning(
  removals: readonly MeaningRemoval[],
  wordForms: readonly string[],
  meaning: string,
): boolean {
  return removals.some(
    (removal) => removal.meaning === meaning && wordForms.includes(removal.headword),
  );
}

/**
 * The meanings without the removed ones, each formatted. A word whose every meaning was removed
 * keeps them, so it is never left with none.
 */
export function correctMeanings(
  meanings: readonly string[],
  wordForms: readonly string[],
  removals: readonly MeaningRemoval[],
  formatMeaning: (meaning: string) => string,
): string[] {
  const kept = meanings.filter((meaning) => !isRemovedMeaning(removals, wordForms, meaning));
  const remaining = kept.length > 0 ? kept : meanings;
  return remaining.map(formatMeaning);
}
