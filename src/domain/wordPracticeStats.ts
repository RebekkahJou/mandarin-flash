// How a word has gone in practice at its current learning level.

/** Answers to a word since its stats were last reset (level change or the user clearing them). */
export interface WordPracticeStats {
  gottenCount: number;
  partlyCorrectCount: number;
  missedCount: number;
}

const PERCENT = 100;

/** Every time the card was answered; Learned isn't counted, since it changes the level. */
export function timesShown(stats: WordPracticeStats): number {
  return stats.gottenCount + stats.partlyCorrectCount + stats.missedCount;
}

/** Gotten or partly correct, as a whole percentage of times shown; null before any answer. */
export function correctOrPartlyPercent(stats: WordPracticeStats): number | null {
  const shown = timesShown(stats);
  if (shown === 0) return null;
  return Math.round(((stats.gottenCount + stats.partlyCorrectCount) / shown) * PERCENT);
}
