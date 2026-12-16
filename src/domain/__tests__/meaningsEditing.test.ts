import {
  canSaveMeanings,
  mayNeedScrolling,
  otherDictionaryMeanings,
  withAddedMeaning,
} from '../meaningsEditing';

describe('otherDictionaryMeanings', () => {
  it('offers the dictionary meanings not yet shown, in dictionary order', () => {
    const dictionary = ['li unit', 'neighborhood', 'borough', 'village'];
    expect(otherDictionaryMeanings(['neighborhood', 'my own'], dictionary)).toEqual([
      'li unit',
      'borough',
      'village',
    ]);
  });
});

describe('withAddedMeaning', () => {
  it('adds a trimmed meaning at the end once', () => {
    expect(withAddedMeaning(['to walk'], '  to go ')).toEqual(['to walk', 'to go']);
    expect(withAddedMeaning(['to walk'], 'to walk')).toEqual(['to walk']);
    expect(withAddedMeaning(['to walk'], '   ')).toEqual(['to walk']);
  });
});

describe('mayNeedScrolling and canSaveMeanings', () => {
  it('warns past three meanings and needs at least one', () => {
    expect(mayNeedScrolling(['a', 'b', 'c'])).toBe(false);
    expect(mayNeedScrolling(['a', 'b', 'c', 'd'])).toBe(true);
    expect(canSaveMeanings([])).toBe(false);
    expect(canSaveMeanings(['a'])).toBe(true);
  });
});
