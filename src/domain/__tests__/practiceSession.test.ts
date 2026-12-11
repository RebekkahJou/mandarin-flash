import { PracticeSession } from '../practiceSession';

const alwaysLowest = () => 0;
const alwaysHighest = () => 0.9999;

/** Walks the queue by marking cards gotten, returning the order they appeared in. */
function nextWordIds(session: PracticeSession, count: number): number[] {
  const seenWordIds: number[] = [];
  for (let index = 0; index < count; index++) {
    const wordId = session.currentWordId;
    if (wordId === undefined) break;
    seenWordIds.push(wordId);
    session.markGotten();
  }
  return seenWordIds;
}

describe('PracticeSession', () => {
  it('ignores duplicate word ids so a card never appears twice', () => {
    expect(new PracticeSession([1, 2, 2, 3]).cardCount).toBe(3);
  });

  it('puts a missed card back 3 cards later at the soonest', () => {
    const session = new PracticeSession([1, 2, 3, 4, 5, 6], alwaysLowest);
    session.markMissed();
    expect(nextWordIds(session, 4)).toEqual([2, 3, 4, 1]);
  });

  it('puts a missed card back at most 5 cards later', () => {
    const session = new PracticeSession([1, 2, 3, 4, 5, 6, 7, 8], alwaysHighest);
    session.markMissed();
    expect(nextWordIds(session, 6)).toEqual([2, 3, 4, 5, 6, 1]);
  });

  it('puts a missed card at the end when fewer cards remain than the gap', () => {
    const session = new PracticeSession([1, 2], alwaysHighest);
    session.markMissed();
    expect(session.currentWordId).toBe(2);
    expect(session.missCountFor(1)).toBe(1);
  });

  it('puts a partly correct card back later than a missed one, without completing it', () => {
    const wordIds = Array.from({ length: 14 }, (_, index) => index + 1);
    const soonest = new PracticeSession(wordIds, alwaysLowest);
    soonest.markPartlyCorrect();
    expect(nextWordIds(soonest, 9)).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 1]);
    const latest = new PracticeSession(wordIds, alwaysHighest);
    latest.markPartlyCorrect();
    expect(nextWordIds(latest, 13)).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 1]);
    expect(latest.missCountFor(1)).toBe(0);
  });

  it('does not count a partly correct card as done', () => {
    const session = new PracticeSession([1, 2]);
    session.markPartlyCorrect();
    expect(session.completedCardCount).toBe(0);
  });

  it('sends a gotten card to the end', () => {
    const session = new PracticeSession([1, 2, 3]);
    session.markGotten();
    expect(nextWordIds(session, 3)).toEqual([2, 3, 1]);
  });

  it('removes a learned card and records it', () => {
    const session = new PracticeSession([1, 2]);
    session.markLearned();
    expect(session.remainingCardCount).toBe(1);
    expect(session.learnedWordIdList).toEqual([1]);
  });

  it('reports deck completion exactly once, when every card is gotten or learned', () => {
    const session = new PracticeSession([1, 2]);
    expect(session.markGotten().hasJustCompletedDeck).toBe(false);
    expect(session.markLearned().hasJustCompletedDeck).toBe(true);
    expect(session.isDeckCompleted).toBe(true);
    expect(session.markGotten().hasJustCompletedDeck).toBe(false);
  });

  it('does not count a missed card as completed', () => {
    const session = new PracticeSession([1], alwaysLowest);
    session.markMissed();
    expect(session.isDeckCompleted).toBe(false);
    expect(session.markGotten().hasJustCompletedDeck).toBe(true);
  });

  it('carries on from a snapshot with the same order, progress and misses', () => {
    const session = new PracticeSession([1, 2, 3, 4], () => 0);
    session.markGotten();
    session.markMissed();
    session.markLearned();
    const resumed = PracticeSession.fromSnapshot(session.toSnapshot(), new Set([1, 2, 3, 4]));
    expect(resumed.toSnapshot()).toEqual(session.toSnapshot());
    expect(resumed.completedCardCount).toBe(2);
    expect(resumed.missCountFor(2)).toBe(1);
    expect(resumed.cardCount).toBe(4);
  });

  it('leaves out words deleted while the set was paused', () => {
    const session = new PracticeSession([1, 2, 3], () => 0);
    session.markGotten();
    const resumed = PracticeSession.fromSnapshot(session.toSnapshot(), new Set([2, 3]));
    expect(resumed.cardCount).toBe(2);
    expect(resumed.completedCardCount).toBe(0);
    expect(resumed.currentWordId).toBe(2);
  });

  it('ends when all words are learned', () => {
    const session = new PracticeSession([1, 2]);
    session.markLearned();
    expect(session.markLearned().isAllLearned).toBe(true);
    expect(session.currentWordId).toBeUndefined();
  });

  it('throws when answering with no cards left', () => {
    expect(() => new PracticeSession([]).markGotten()).toThrow();
  });
});

describe('skipping', () => {
  it('offers Skip only on a card’s first appearance and brings it back later', () => {
    const session = new PracticeSession([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], alwaysLowest);
    expect(session.canSkipCurrentCard).toBe(true);
    session.markSkipped();
    expect(session.currentWordId).toBe(2);
    expect(session.completedCardCount).toBe(0);
    expect(session.missCountFor(1)).toBe(0);
    expect(nextWordIds(session, 9)).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 1]);
  });

  it('no longer offers Skip once a card has been answered or skipped in the set', () => {
    const session = new PracticeSession([1, 2], alwaysLowest);
    session.markMissed();
    session.markGotten();
    expect(session.currentWordId).toBe(1);
    expect(session.canSkipCurrentCard).toBe(false);
    expect(() => session.markSkipped()).toThrow();
  });

  it('remembers skipped and answered cards across a pause', () => {
    const session = new PracticeSession([1, 2, 3], alwaysLowest);
    session.markGotten();
    const resumed = PracticeSession.fromSnapshot(session.toSnapshot(), new Set([1, 2, 3]));
    resumed.markGotten();
    resumed.markGotten();
    expect(resumed.currentWordId).toBe(1);
    expect(resumed.canSkipCurrentCard).toBe(false);
  });
});

describe('goBack', () => {
  it('undoes answers newest first, restoring progress, misses and learned words', () => {
    const session = new PracticeSession([1, 2, 3], alwaysLowest);
    session.markGotten();
    session.markMissed();
    session.markLearned();
    expect(session.goBack()).toBe(3);
    expect(session.learnedWordIdList).toEqual([]);
    expect(session.goBack()).toBe(2);
    expect(session.missCountFor(2)).toBe(0);
    expect(session.goBack()).toBe(1);
    expect(session.completedCardCount).toBe(0);
    expect(session.canGoBack).toBe(false);
    expect(session.goBack()).toBeUndefined();
  });

  it('offers Skip again on a card whose first answer was undone', () => {
    const session = new PracticeSession([1, 2]);
    session.markSkipped();
    session.goBack();
    expect(session.currentWordId).toBe(1);
    expect(session.canSkipCurrentCard).toBe(true);
  });

  it('can undo the answer that ended the set', () => {
    const session = new PracticeSession([1]);
    expect(session.markLearned().isAllLearned).toBe(true);
    session.goBack();
    expect(session.isAllLearned).toBe(false);
    expect(session.currentWordId).toBe(1);
  });
});
