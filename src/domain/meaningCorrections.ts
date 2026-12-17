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

/** A dotted abbreviation ends at a space, punctuation or the end of the meaning ("lit. to"). */
const DOTTED_ABBREVIATION_END = String.raw`(?=[\s,;:)]|$)`;

/** Dotted CC-CEDICT shorthand and what it stands for, matched whole and lower case only. */
const DOTTED_ABBREVIATIONS: readonly (readonly [string, string])[] = [
  ['a.k.a.', 'also known as'],
  ['abbr.', 'abbreviation'],
  ['approx.', 'approximately'],
  ['arch.', 'archaic'],
  ['cf.', 'compare'],
  ['coll.', 'colloquial'],
  ['derog.', 'derogatory'],
  ['e.g.', 'for example'],
  ['esp.', 'especially'],
  ['expr.', 'expression'],
  ['fig.', 'figuratively'],
  ['i.e.', 'that is'],
  ['incl.', 'including'],
  ['interj.', 'interjection'],
  ['lit.', 'literally'],
  ['math.', 'mathematics'],
  ['med.', 'medicine'],
  ['onom.', 'onomatopoeia'],
  ['pr.', 'pronounced'],
  ['punct.', 'punctuation'],
  ['usu.', 'usually'],
];

function dottedAbbreviationPattern(abbreviation: string): RegExp {
  const escaped = abbreviation.replaceAll('.', String.raw`\.`);
  return new RegExp(String.raw`\b${escaped}${DOTTED_ABBREVIATION_END}`, 'g');
}

/** CC-CEDICT's shorthand, written out so learners (and children) can read it. */
const ABBREVIATIONS: readonly (readonly [RegExp, string])[] = [
  [/\bsb\b/g, 'somebody'],
  [/\bsth\b/g, 'something'],
  // "c." is "century" after an ordinal ("9th c. BC") and "circa" before a year ("c. 2015").
  [/\b(\d+(?:st|nd|rd|th)) c\.(?=\s)/g, '$1 century'],
  [/\bc\.(?= \d)/g, 'around'],
  ...DOTTED_ABBREVIATIONS.map(
    ([abbreviation, meaning]) => [dottedAbbreviationPattern(abbreviation), meaning] as const,
  ),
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
