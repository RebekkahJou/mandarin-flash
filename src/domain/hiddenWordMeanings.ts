/**
 * Hides the word being asked for inside its own meanings. Dictionary meanings sometimes quote the
 * word, e.g. 他's "other (as in 他日 (tā rì))", which gives the answer away when the meanings are
 * the question. Each character of the word, and its syllable in a quoted reading, becomes a blank.
 * Flashcards go further and black out every Chinese character (blackOutChinese).
 */

export const HIDDEN_CHARACTER = '＿';

/** Quoted words with their reading, as the cross-reference formatter writes them: 他日 (tā rì). */
const QUOTED_WORD_WITH_READING = /(\p{Script=Han}+) \(([^()]+)\)/gu;
const SYLLABLE_SEPARATOR = ' ';

/** The positions in quoted that belong to one of the word forms. */
function hiddenPositions(quoted: readonly string[], wordForms: readonly string[]): Set<number> {
  const positions = new Set<number>();
  for (const form of wordForms) {
    const formCharacters = [...form];
    for (let start = 0; start + formCharacters.length <= quoted.length; start += 1) {
      const isMatch = formCharacters.every(
        (character, offset) => quoted[start + offset] === character,
      );
      if (!isMatch) continue;
      formCharacters.forEach((_character, offset) => positions.add(start + offset));
    }
  }
  return positions;
}

function hideAt(items: readonly string[], positions: Set<number>): string[] {
  return items.map((item, index) => (positions.has(index) ? HIDDEN_CHARACTER : item));
}

/** Hides the word in a quoted word and its reading; a reading that doesn't line up is kept. */
function hideInQuotedWord(
  characters: string,
  reading: string,
  wordForms: readonly string[],
): string {
  const quoted = [...characters];
  const positions = hiddenPositions(quoted, wordForms);
  const hiddenCharacters = hideAt(quoted, positions).join('');
  const syllables = reading.split(SYLLABLE_SEPARATOR);
  const hiddenReading =
    syllables.length === quoted.length
      ? hideAt(syllables, positions).join(SYLLABLE_SEPARATOR)
      : reading;
  return `${hiddenCharacters} (${hiddenReading})`;
}

function hideRemainingCharacters(meaning: string, wordForms: readonly string[]): string {
  const characters = [...meaning];
  return hideAt(characters, hiddenPositions(characters, wordForms)).join('');
}

/** wordForms holds the word's headword and, when it has one, its variant form. */
export function hideWordInMeaning(meaning: string, wordForms: readonly string[]): string {
  const forms = wordForms.filter((form) => form.length > 0);
  if (!forms.some((form) => meaning.includes(form))) return meaning;
  const withQuotesHidden = meaning.replace(
    QUOTED_WORD_WITH_READING,
    (_match, characters: string, reading: string) => hideInQuotedWord(characters, reading, forms),
  );
  return hideRemainingCharacters(withQuotesHidden, forms);
}

export const BLACKED_OUT_CHARACTER = '■';

/** A run of Chinese characters, then optionally a bracketed text after it: 企業 (qì yè). */
const CHINESE_WITH_OPTIONAL_BRACKETS = /(\p{Script=Han}+)(?: \(([^()]+)\))?/gu;

/** The longest pinyin syllable, e.g. "zhuang". */
const MAX_PINYIN_SYLLABLE_LENGTH = 6;
const TONE_MARKED_VOWEL = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/;

function blackedOut(items: readonly string[]): string[] {
  return items.map(() => BLACKED_OUT_CHARACTER);
}

/** One short syllable per character, at least one tone-marked, so "(dog)" isn't a reading. */
function isQuotedReading(syllables: readonly string[], characterCount: number): boolean {
  return (
    syllables.length === characterCount &&
    syllables.every((syllable) => syllable.length <= MAX_PINYIN_SYLLABLE_LENGTH) &&
    syllables.some((syllable) => TONE_MARKED_VOWEL.test(syllable))
  );
}

/**
 * Blacks out every Chinese character in a meaning, and the reading quoted after it when it has
 * one syllable per character ("企業 (qì yè)" becomes "■■ (■ ■)"), so a meanings-first card gives
 * no Chinese away before the reveal. Other bracketed text ("仁 (benevolence)") stays.
 */
export function blackOutChinese(meaning: string): string {
  return meaning.replace(
    CHINESE_WITH_OPTIONAL_BRACKETS,
    (_match, characters: string, bracketed?: string) => {
      const characterList = [...characters];
      const hiddenCharacters = blackedOut(characterList).join('');
      if (bracketed === undefined) return hiddenCharacters;
      const syllables = bracketed.split(SYLLABLE_SEPARATOR);
      const shownBrackets = isQuotedReading(syllables, characterList.length)
        ? blackedOut(syllables).join(SYLLABLE_SEPARATOR)
        : bracketed;
      return `${hiddenCharacters} (${shownBrackets})`;
    },
  );
}

export function hideWordInMeanings(
  meanings: readonly string[],
  wordForms: readonly string[],
): string[] {
  return meanings.map((meaning) => hideWordInMeaning(meaning, wordForms));
}
