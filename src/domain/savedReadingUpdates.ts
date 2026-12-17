/**
 * When a language pack's readings change (e.g. Traditional Mandarin switching to Taiwan readings),
 * words a profile already saved are given the new reading, so adding the word again doesn't store
 * a second copy.
 */

/** One reading of a headword in the pack, and the reading it replaced (empty if none). */
export interface PackReading {
  reading: string;
  replacedReading: string;
}

export interface SavedWordReading {
  wordId: number;
  headword: string;
  reading: string;
}

export interface ReadingUpdate {
  wordId: number;
  newReading: string;
}

/**
 * The reading that replaced this one, only when the reading is no longer one of the headword's
 * readings and exactly one current reading replaced it. Undefined when the reading is still
 * valid (another meaning keeps it) or the headword has no readings here.
 */
export function replacementReading(
  packReadings: readonly PackReading[],
  reading: string,
): string | undefined {
  if (packReadings.some((packReading) => packReading.reading === reading)) return undefined;
  const replacements = new Set(
    packReadings
      .filter((packReading) => packReading.replacedReading === reading)
      .map((packReading) => packReading.reading),
  );
  if (replacements.size !== 1) return undefined;
  const [newReading] = replacements;
  return newReading;
}

/** Saved words whose reading was replaced get the new one; see replacementReading. */
export function planReadingUpdates(
  savedWords: readonly SavedWordReading[],
  packReadingsByHeadword: ReadonlyMap<string, readonly PackReading[]>,
): ReadingUpdate[] {
  return savedWords.flatMap(({ wordId, headword, reading }) => {
    const newReading = replacementReading(packReadingsByHeadword.get(headword) ?? [], reading);
    return newReading === undefined ? [] : [{ wordId, newReading }];
  });
}
