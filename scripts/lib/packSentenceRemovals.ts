import type Database from 'better-sqlite3';

/**
 * scripts/data/mandarin-sentence-removals.tsv: example sentences removed from the pack because
 * they don't suit the app's young learners (the sentence audit, docs/sentence-cleanup-plan.md).
 * Each line is the sentence as the pack stores it, its English and why it was removed.
 */

export interface SentenceRemoval {
  text: string;
  english: string;
  /** Why it was removed, e.g. "sexual" or "threat". */
  reason: string;
}

const HEADER = ['text', 'english', 'reason'];

export function parseSentenceRemovalsFile(fileText: string): SentenceRemoval[] {
  const [headerLine, ...lines] = fileText.split(/\r?\n/).filter((line) => line.trim() !== '');
  if (headerLine?.split('\t').join() !== HEADER.join()) {
    throw new Error(`The first line must be: ${HEADER.join(' <tab> ')}`);
  }
  return lines.map((line, index) => {
    const [text, english, reason] = line.split('\t');
    if (!text || !english || !reason) {
      throw new Error(`Line ${index + 2} needs a sentence, its English and a reason.`);
    }
    return { text, english, reason };
  });
}

/**
 * Deletes the removed sentences from the pack. Running it again changes nothing. Returns a
 * problem for each removal that matched no sentence, so stale ones get fixed.
 */
export function removeSentences(
  database: Database.Database,
  removals: readonly SentenceRemoval[],
): string[] {
  const remove = database.prepare('DELETE FROM sentences WHERE text = ? AND english = ?');
  const unmatched: SentenceRemoval[] = [];
  database.transaction(() => {
    for (const removal of removals) {
      if (remove.run(removal.text, removal.english).changes === 0) unmatched.push(removal);
    }
  })();
  return unmatched.map((removal) => `No sentence "${removal.text}" (${removal.english}).`);
}
