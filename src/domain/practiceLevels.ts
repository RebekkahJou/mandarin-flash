/** Which learning levels a new practice set draws its words from. */
import { FrequencyTier } from './frequencyTier';
import type { Word } from './word';
import { WordListKind } from './wordList';

export enum PracticeLevels {
  /** Every level, mixed by PRACTICE_SET_TIER_RATIOS. */
  All = 'all',
  ReinforcementOnly = 'reinforcement_only',
}

export const DEFAULT_PRACTICE_LEVELS = PracticeLevels.All;

export const PRACTICE_LEVELS_IN_ORDER: readonly PracticeLevels[] = [
  PracticeLevels.All,
  PracticeLevels.ReinforcementOnly,
];

export function isPracticeLevels(value: unknown): value is PracticeLevels {
  return (PRACTICE_LEVELS_IN_ORDER as readonly unknown[]).includes(value);
}

/** New Words holds only High practice words, so "Reinforcement only" would leave it empty. */
export function canPracticeListAtLevels(listKind: WordListKind, levels: PracticeLevels): boolean {
  return levels === PracticeLevels.All || listKind !== WordListKind.NewWords;
}

/**
 * The words a new set may draw from. New Words holds only new High practice words, so it always
 * uses every level.
 */
export function wordsForPracticeLevels(
  words: readonly Word[],
  levels: PracticeLevels,
  listKind: WordListKind,
): Word[] {
  if (levels === PracticeLevels.All || listKind === WordListKind.NewWords) return [...words];
  return words.filter((word) => word.frequencyTier === FrequencyTier.MemoryReinforcement);
}
