import type { RandomSource } from './random';
import { randomIntegerInclusive } from './random';

/** A missed card comes back after this many other cards (bounded by queue length). */
export const MISSED_CARD_MIN_GAP = 3;
export const MISSED_CARD_MAX_GAP = 5;
/** A partly correct card comes back too, but later than a missed one. */
export const PARTLY_CORRECT_CARD_MIN_GAP = 8;
export const PARTLY_CORRECT_CARD_MAX_GAP = 12;

export interface CardAnswerResult {
  /** True only on the answer that first completes the whole deck. */
  hasJustCompletedDeck: boolean;
  isAllLearned: boolean;
}

/** Everything a paused practice set needs to carry on later. */
export interface PracticeSessionSnapshot {
  /** Every word in the set. */
  wordIds: number[];
  /** Cards still to answer, the current one first. */
  queue: number[];
  completedWordIds: number[];
  learnedWordIds: number[];
  /** Word id and how many times it was missed. */
  missedCounts: [number, number][];
  /**
   * Cards already answered or skipped in this set, which can't be skipped again. Missing from
   * sets paused before Skip existed.
   */
  seenWordIds?: number[];
}

/**
 * Card order for one practice set. Cards are identified by word id.
 * missed → back in a few cards; partly correct → back a little later; gotten → end of queue;
 * learned → removed; skipped (only on a card's first appearance in the set) → back a little
 * later, like partly correct. Every answer or skip can be undone with goBack, newest first.
 */
export class PracticeSession {
  private queue: number[];
  private readonly wordIds: readonly number[];
  private readonly completedWordIds = new Set<number>();
  private readonly learnedWordIds = new Set<number>();
  private readonly missedCounts = new Map<number, number>();
  private readonly seenWordIds = new Set<number>();
  /** The state before each answer or skip, newest last, for goBack. Not kept when paused. */
  private readonly history: PracticeSessionSnapshot[] = [];
  private readonly random: RandomSource;

  constructor(wordIds: readonly number[], random: RandomSource = Math.random) {
    this.queue = [...new Set(wordIds)];
    this.wordIds = [...this.queue];
    this.random = random;
  }

  /** Picks a paused set up again, leaving out words that no longer exist (deleted meanwhile). */
  static fromSnapshot(
    snapshot: PracticeSessionSnapshot,
    existingWordIds: ReadonlySet<number>,
    random: RandomSource = Math.random,
  ): PracticeSession {
    const exists = (wordId: number) => existingWordIds.has(wordId);
    const session = new PracticeSession(snapshot.wordIds.filter(exists), random);
    session.restore(snapshot, exists);
    return session;
  }

  /** Replaces the card state with a snapshot's, keeping only the words that pass the filter. */
  private restore(snapshot: PracticeSessionSnapshot, keeps: (wordId: number) => boolean): void {
    this.queue = snapshot.queue.filter(keeps);
    const refill = (target: Set<number>, wordIds: readonly number[]) => {
      target.clear();
      wordIds.filter(keeps).forEach((wordId) => target.add(wordId));
    };
    refill(this.completedWordIds, snapshot.completedWordIds);
    refill(this.learnedWordIds, snapshot.learnedWordIds);
    refill(this.seenWordIds, snapshot.seenWordIds ?? []);
    this.missedCounts.clear();
    for (const [wordId, count] of snapshot.missedCounts) {
      if (keeps(wordId)) this.missedCounts.set(wordId, count);
    }
  }

  toSnapshot(): PracticeSessionSnapshot {
    return {
      wordIds: [...this.wordIds],
      queue: [...this.queue],
      completedWordIds: [...this.completedWordIds],
      learnedWordIds: [...this.learnedWordIds],
      missedCounts: [...this.missedCounts],
      seenWordIds: [...this.seenWordIds],
    };
  }

  get currentWordId(): number | undefined {
    return this.queue[0];
  }

  get remainingCardCount(): number {
    return this.queue.length;
  }

  get completedCardCount(): number {
    return this.completedWordIds.size;
  }

  get cardCount(): number {
    return this.wordIds.length;
  }

  get learnedWordIdList(): number[] {
    return [...this.learnedWordIds];
  }

  get isDeckCompleted(): boolean {
    return this.wordIds.length > 0 && this.completedWordIds.size === this.wordIds.length;
  }

  get isAllLearned(): boolean {
    return this.wordIds.length > 0 && this.queue.length === 0;
  }

  /** Skip is only offered the first time a card comes up in the set. */
  get canSkipCurrentCard(): boolean {
    const wordId = this.currentWordId;
    return wordId !== undefined && !this.seenWordIds.has(wordId);
  }

  get canGoBack(): boolean {
    return this.history.length > 0;
  }

  missCountFor(wordId: number): number {
    return this.missedCounts.get(wordId) ?? 0;
  }

  markMissed(): CardAnswerResult {
    const wordId = this.takeCurrentCard();
    this.missedCounts.set(wordId, this.missCountFor(wordId) + 1);
    this.reinsertAfterGap(wordId, MISSED_CARD_MIN_GAP, MISSED_CARD_MAX_GAP);
    return this.answerResult(false);
  }

  /** e.g. the right word with the wrong tone: not done yet, but not missed either. */
  markPartlyCorrect(): CardAnswerResult {
    const wordId = this.takeCurrentCard();
    this.reinsertAfterGap(wordId, PARTLY_CORRECT_CARD_MIN_GAP, PARTLY_CORRECT_CARD_MAX_GAP);
    return this.answerResult(false);
  }

  markGotten(): CardAnswerResult {
    const wordId = this.takeCurrentCard();
    this.queue.push(wordId);
    return this.completeCard(wordId);
  }

  markLearned(): CardAnswerResult {
    const wordId = this.takeCurrentCard();
    this.learnedWordIds.add(wordId);
    return this.completeCard(wordId);
  }

  /** Puts a card the user isn't ready for back a little later, recording nothing. */
  markSkipped(): CardAnswerResult {
    if (!this.canSkipCurrentCard) {
      throw new Error('Only a card seen for the first time in this set can be skipped.');
    }
    const wordId = this.takeCurrentCard();
    this.reinsertAfterGap(wordId, PARTLY_CORRECT_CARD_MIN_GAP, PARTLY_CORRECT_CARD_MAX_GAP);
    return this.answerResult(false);
  }

  /**
   * Undoes the newest answer or skip, bringing its card back to the front. Returns that card's
   * word id, or undefined when there is nothing to undo.
   */
  goBack(): number | undefined {
    const previous = this.history.pop();
    if (!previous) return undefined;
    this.restore(previous, () => true);
    return this.currentWordId;
  }

  private reinsertAfterGap(wordId: number, minGap: number, maxGap: number): void {
    const gap = randomIntegerInclusive(minGap, maxGap, this.random);
    this.queue.splice(Math.min(gap, this.queue.length), 0, wordId);
  }

  /** Remembers the state for goBack, then takes the card off the front of the queue. */
  private takeCurrentCard(): number {
    const wordId = this.queue[0];
    if (wordId === undefined) {
      throw new Error('No card left to answer in this practice session.');
    }
    this.history.push(this.toSnapshot());
    this.queue.shift();
    this.seenWordIds.add(wordId);
    return wordId;
  }

  private completeCard(wordId: number): CardAnswerResult {
    const wasDeckCompleted = this.isDeckCompleted;
    this.completedWordIds.add(wordId);
    return this.answerResult(!wasDeckCompleted && this.isDeckCompleted);
  }

  private answerResult(hasJustCompletedDeck: boolean): CardAnswerResult {
    return { hasJustCompletedDeck, isAllLearned: this.isAllLearned };
  }
}
