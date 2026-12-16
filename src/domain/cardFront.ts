/** Which side of a practice card shows first: the word, or its English meanings. */
export enum CardFront {
  Word = 'word',
  Meanings = 'meanings',
}

export const DEFAULT_CARD_FRONT = CardFront.Word;

export const CARD_FRONTS_IN_ORDER: readonly CardFront[] = [CardFront.Word, CardFront.Meanings];

export function isCardFront(value: unknown): value is CardFront {
  return (CARD_FRONTS_IN_ORDER as readonly unknown[]).includes(value);
}

/**
 * Study cards (components, zhuyin) aren't words with English meanings to recall them from, so
 * they always show their symbol first.
 */
export function practiceCardFront(chosenFront: CardFront, isStudyCard: boolean): CardFront {
  return isStudyCard ? CardFront.Word : chosenFront;
}
