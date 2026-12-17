import { FrequencyTier } from '../frequencyTier';
import {
  DEFAULT_PRACTICE_LEVELS,
  PracticeLevels,
  isPracticeLevels,
  wordsForPracticeLevels,
} from '../practiceLevels';
import { WordListKind } from '../wordList';
import { makeWordsInTier } from './testWords';

const WORDS = [
  ...makeWordsInTier(2, FrequencyTier.HighIncidence, 1),
  ...makeWordsInTier(2, FrequencyTier.MemoryReinforcement, 10),
  ...makeWordsInTier(1, FrequencyTier.Retention, 20),
];

describe('wordsForPracticeLevels', () => {
  it('keeps every word for all levels', () => {
    expect(wordsForPracticeLevels(WORDS, PracticeLevels.All, WordListKind.General)).toEqual(WORDS);
  });

  it('keeps only Reinforcement words for Reinforcement only', () => {
    const words = wordsForPracticeLevels(
      WORDS,
      PracticeLevels.ReinforcementOnly,
      WordListKind.PartOfSpeech,
    );
    expect(words.map((word) => word.id)).toEqual([10, 11]);
  });

  it('keeps every word in New Words, which only holds new High practice words', () => {
    const words = wordsForPracticeLevels(
      WORDS,
      PracticeLevels.ReinforcementOnly,
      WordListKind.NewWords,
    );
    expect(words).toEqual(WORDS);
  });
});

describe('isPracticeLevels', () => {
  it('accepts stored values and rejects anything else', () => {
    expect(isPracticeLevels(DEFAULT_PRACTICE_LEVELS)).toBe(true);
    expect(isPracticeLevels('reinforcement_only')).toBe(true);
    expect(isPracticeLevels('retention_only')).toBe(false);
    expect(isPracticeLevels(undefined)).toBe(false);
  });
});
