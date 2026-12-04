import { correctOrPartlyPercent, timesShown } from '../wordPracticeStats';

describe('word practice stats', () => {
  const stats = { gottenCount: 5, partlyCorrectCount: 2, missedCount: 3 };

  it('counts every answer as a time shown', () => {
    expect(timesShown(stats)).toBe(10);
  });

  it('counts gotten and partly correct answers as correct', () => {
    expect(correctOrPartlyPercent(stats)).toBe(70);
  });

  it('rounds to a whole percentage', () => {
    expect(correctOrPartlyPercent({ gottenCount: 1, partlyCorrectCount: 0, missedCount: 2 })).toBe(
      33,
    );
  });

  it('has no percentage before the word is answered', () => {
    expect(correctOrPartlyPercent({ gottenCount: 0, partlyCorrectCount: 0, missedCount: 0 })).toBe(
      null,
    );
  });
});
