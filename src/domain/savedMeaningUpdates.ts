/**
 * Saved words keep a copy of their meanings, so when a pack's meanings change (e.g. dictionary
 * cross-references made readable, or a wrong meaning removed), saved copies are updated to match.
 */

/** A word's meanings, or a list entry's own meanings, identified by its row id. */
export interface SavedMeanings {
  id: number;
  meanings: string[];
  /** The word's headword and, when it has one, its variant form. */
  wordForms: string[];
}

/** The saved meanings that change after correcting, with their new text. */
export function planMeaningUpdates(
  saved: readonly SavedMeanings[],
  correctMeanings: (meanings: readonly string[], wordForms: readonly string[]) => string[],
): Pick<SavedMeanings, 'id' | 'meanings'>[] {
  return saved.flatMap(({ id, meanings, wordForms }) => {
    const corrected = correctMeanings(meanings, wordForms);
    const hasChanged =
      corrected.length !== meanings.length ||
      corrected.some((meaning, index) => meaning !== meanings[index]);
    return hasChanged ? [{ id, meanings: corrected }] : [];
  });
}
