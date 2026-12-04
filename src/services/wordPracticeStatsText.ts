// How a word's practice stats read on its details screen.
import type { WordPracticeStats } from '../domain/wordPracticeStats';
import { correctOrPartlyPercent, timesShown } from '../domain/wordPracticeStats';

/** e.g. "70% correct or partly correct, out of 10 times seen at Reinforcement." */
export function practiceStatsSummary(stats: WordPracticeStats, levelLabel: string): string {
  const percent = correctOrPartlyPercent(stats);
  if (percent === null) return `Not practiced at ${levelLabel} yet.`;
  const shown = timesShown(stats);
  const times = shown === 1 ? '1 time' : `${shown} times`;
  return `${percent}% correct or partly correct, out of ${times} seen at ${levelLabel}.`;
}

/** e.g. "Gotten 5 · Partly correct 2 · Missed 3". */
export function practiceStatsBreakdown(stats: WordPracticeStats): string {
  return `Gotten ${stats.gottenCount} · Partly correct ${stats.partlyCorrectCount} · Missed ${stats.missedCount}`;
}
