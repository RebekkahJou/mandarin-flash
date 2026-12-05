/** Adding several selected words to lists at once, e.g. from All words. */

/** A selected word and the lists it is already in. */
export interface WordInLists {
  wordId: number;
  listIds: readonly number[];
}

/** The lists one word still needs to join. */
export interface WordListAddition {
  wordId: number;
  wordListIds: number[];
}

/** For each word, the chosen lists it isn't in yet; words already in all of them are left out. */
export function listAdditionsFor(
  words: readonly WordInLists[],
  chosenListIds: ReadonlySet<number>,
): WordListAddition[] {
  return words
    .map(({ wordId, listIds }) => ({
      wordId,
      wordListIds: [...chosenListIds].filter((listId) => !listIds.includes(listId)),
    }))
    .filter((addition) => addition.wordListIds.length > 0);
}
