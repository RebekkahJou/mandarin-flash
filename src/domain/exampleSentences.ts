// Which of a word's example sentences to show: ones that say more than the word itself, each once.

/** One example sentence in the studied language, with its English translation. */
export interface ExampleSentenceCandidate {
  text: string;
  english: string;
}

/**
 * A sentence needs at least this many letters besides the word, so a bare command ("走！") or the
 * word plus a particle ("走吧") isn't shown as an example.
 */
export const MIN_EXTRA_LETTERS = 3;

/** Letters and digits only, so punctuation and spacing don't make two sentences look different. */
function lettersOf(text: string): string {
  return text.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
}

/**
 * Up to maxCount sentences, in the order given, that have enough besides the word and don't
 * repeat a sentence already chosen (the same text apart from punctuation, or another translation
 * of it).
 */
export function chooseExampleSentences<Sentence extends ExampleSentenceCandidate>(
  candidates: readonly Sentence[],
  word: string,
  maxCount: number,
): Sentence[] {
  const wordLetterCount = [...lettersOf(word)].length;
  const seenTexts = new Set<string>();
  const chosen: Sentence[] = [];
  for (const candidate of candidates) {
    const letters = lettersOf(candidate.text);
    if ([...letters].length - wordLetterCount < MIN_EXTRA_LETTERS || seenTexts.has(letters))
      continue;
    seenTexts.add(letters);
    chosen.push(candidate);
    if (chosen.length === maxCount) break;
  }
  return chosen;
}
