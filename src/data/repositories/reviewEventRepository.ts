import type { ReviewEvent } from '../../domain/reviewEvent';
import { ReviewAnswer } from '../../domain/reviewEvent';
import type { WordPracticeStats } from '../../domain/wordPracticeStats';
import type { SqlDatabase } from '../sqlDatabase';

export function createReviewEventRepository(database: SqlDatabase) {
  async function recordReviewEvent(event: ReviewEvent): Promise<void> {
    await database.run(
      'INSERT INTO review_events (profile_id, word_id, answer, answered_at) VALUES (?, ?, ?, ?)',
      [event.profileId, event.wordId, event.answer, event.answeredAtMs],
    );
  }

  /** The word's answers since its stats_since time (see the words table). */
  async function practiceStatsForWord(wordId: number): Promise<WordPracticeStats> {
    const rows = await database.getAll<{ answer: string; answer_count: number }>(
      `SELECT answer, COUNT(*) AS answer_count FROM review_events
       JOIN words ON words.id = review_events.word_id
       WHERE review_events.word_id = ? AND review_events.answered_at >= words.stats_since
       GROUP BY answer`,
      [wordId],
    );
    const countOf = (answer: ReviewAnswer) =>
      rows.find((row) => row.answer === answer)?.answer_count ?? 0;
    return {
      gottenCount: countOf(ReviewAnswer.Gotten),
      partlyCorrectCount: countOf(ReviewAnswer.PartlyCorrect),
      missedCount: countOf(ReviewAnswer.Missed),
    };
  }

  return { recordReviewEvent, practiceStatsForWord };
}

export type ReviewEventRepository = ReturnType<typeof createReviewEventRepository>;
