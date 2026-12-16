import type { PracticeCard } from './practiceCard';
import { englishMeaningKeys } from './sharedWords';

function haveSameKeys(first: ReadonlySet<string>, second: readonly string[]): boolean {
  return first.size === second.length && second.every((key) => first.has(key));
}

/**
 * Other cards whose meanings all match this card's, so a meanings-first card can show every word
 * it could mean. Only a full match counts: when some meanings differ, they tell the words apart.
 * Meanings are compared loosely ("to rest" matches "rest"; see englishMeaningKeys).
 */
export function sameMeaningCards(
  card: PracticeCard,
  otherCards: Iterable<PracticeCard>,
): PracticeCard[] {
  const cardKeys = new Set(englishMeaningKeys(card.definitions));
  if (cardKeys.size === 0) return [];
  return [...otherCards].filter(
    (other) =>
      other.word.id !== card.word.id &&
      haveSameKeys(cardKeys, englishMeaningKeys(other.definitions)),
  );
}
