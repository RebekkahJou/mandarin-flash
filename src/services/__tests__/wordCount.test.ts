import { addSelectedToListsLabel, formatWordCount } from '../wordCount';

describe('formatWordCount', () => {
  it('uses the singular only for one', () => {
    expect(formatWordCount(0)).toBe('0 words');
    expect(formatWordCount(1)).toBe('1 word');
    expect(formatWordCount(7)).toBe('7 words');
  });
});

describe('addSelectedToListsLabel', () => {
  it('counts the selected words', () => {
    expect(addSelectedToListsLabel(1)).toBe('Add 1 word to lists');
    expect(addSelectedToListsLabel(3)).toBe('Add 3 words to lists');
  });
});
