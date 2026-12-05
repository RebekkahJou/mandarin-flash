import { FrequencyTier } from '../../domain/frequencyTier';
import {
  LEARNING_LEVEL_LABELS,
  learningLevelShareNote,
  markLearnedMessage,
} from '../learningLevelText';

describe('learning level text', () => {
  it('names levels by how often they come up in practice', () => {
    expect(LEARNING_LEVEL_LABELS[FrequencyTier.HighIncidence]).toBe('High practice');
    expect(LEARNING_LEVEL_LABELS[FrequencyTier.MemoryReinforcement]).toBe('Reinforcement');
  });

  it("explains each level's share of a practice set", () => {
    expect(learningLevelShareNote()).toBe(
      'High practice words make up 60% of each practice set, Reinforcement words 30% and Retention words 10%.',
    );
  });
});

describe('markLearnedMessage', () => {
  it('names the level the word leaves and the one it moves to', () => {
    expect(markLearnedMessage(FrequencyTier.MemoryReinforcement)).toBe(
      'This word moves from Reinforcement to Retention and will be shown less often in practice, in every list it belongs to.',
    );
  });

  it('says a Retention word stays where it is', () => {
    expect(markLearnedMessage(FrequencyTier.Retention)).toBe(
      'This word is already at Retention, the lowest level, and stays there.',
    );
  });
});
