import { practiceStatsBreakdown, practiceStatsSummary } from '../wordPracticeStatsText';

const stats = { gottenCount: 5, partlyCorrectCount: 2, missedCount: 3 };

describe('word practice stats text', () => {
  it('gives the share correct or partly correct and the times seen at the level', () => {
    expect(practiceStatsSummary(stats, 'Reinforcement')).toBe(
      '70% correct or partly correct, out of 10 times seen at Reinforcement.',
    );
  });

  it('says "1 time" for a single answer', () => {
    expect(
      practiceStatsSummary({ gottenCount: 1, partlyCorrectCount: 0, missedCount: 0 }, 'Retention'),
    ).toBe('100% correct or partly correct, out of 1 time seen at Retention.');
  });

  it('says when the word has no answers at its level yet', () => {
    expect(
      practiceStatsSummary(
        { gottenCount: 0, partlyCorrectCount: 0, missedCount: 0 },
        'High practice',
      ),
    ).toBe('Not practiced at High practice yet.');
  });

  it('breaks the answers down', () => {
    expect(practiceStatsBreakdown(stats)).toBe('Gotten 5 · Partly correct 2 · Missed 3');
  });
});
