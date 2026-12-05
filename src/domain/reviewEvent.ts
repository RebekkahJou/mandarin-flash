/** Stored in review_events.answer, so never change an existing value. */
export enum ReviewAnswer {
  Missed = 'missed',
  /** Right in part, e.g. a wrong tone, a wrong noun gender or 2 of 3 meanings. */
  PartlyCorrect = 'partly_correct',
  Gotten = 'gotten',
  Learned = 'learned',
}

/** One practice answer, kept so progress and comparisons can be computed later. */
export interface ReviewEvent {
  profileId: number;
  wordId: number;
  answer: ReviewAnswer;
  answeredAtMs: number;
}
