import { CardFront, isCardFront, practiceCardFront } from '../cardFront';

describe('isCardFront', () => {
  it('accepts stored values and rejects others', () => {
    expect(isCardFront('meanings')).toBe(true);
    expect(isCardFront('back')).toBe(false);
    expect(isCardFront(undefined)).toBe(false);
  });
});

describe('practiceCardFront', () => {
  it('follows the chosen front for words', () => {
    expect(practiceCardFront(CardFront.Meanings, false)).toBe(CardFront.Meanings);
    expect(practiceCardFront(CardFront.Word, false)).toBe(CardFront.Word);
  });

  it('always shows study cards symbol first', () => {
    expect(practiceCardFront(CardFront.Meanings, true)).toBe(CardFront.Word);
  });
});
