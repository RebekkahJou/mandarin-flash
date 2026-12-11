import { correctMeanings, expandAbbreviations, isRemovedMeaning } from '../meaningCorrections';

const REMOVALS = [{ headword: '家', meaning: '(polite) my (sister, uncle etc)' }];
const unchanged = (meaning: string) => meaning;

describe('expandAbbreviations', () => {
  it('writes out sb and sth, including possessives', () => {
    expect(expandAbbreviations("to hit sb; to give sth to sb's friend")).toBe(
      "to hit somebody; to give something to somebody's friend",
    );
  });

  it('leaves words that only contain the letters alone', () => {
    expect(expandAbbreviations('asthma; Lisbon; sbe; Sb')).toBe('asthma; Lisbon; sbe; Sb');
  });
});

describe('isRemovedMeaning', () => {
  it('matches the meaning on either written form', () => {
    expect(isRemovedMeaning(REMOVALS, ['家'], '(polite) my (sister, uncle etc)')).toBe(true);
    expect(isRemovedMeaning(REMOVALS, ['jia', '家'], '(polite) my (sister, uncle etc)')).toBe(true);
    expect(isRemovedMeaning(REMOVALS, ['家'], 'home')).toBe(false);
    expect(isRemovedMeaning(REMOVALS, ['國'], '(polite) my (sister, uncle etc)')).toBe(false);
  });
});

describe('correctMeanings', () => {
  it('drops removed meanings and formats the rest', () => {
    expect(
      correctMeanings(
        ['home', '(polite) my (sister, uncle etc)', 'to look after sb'],
        ['家'],
        REMOVALS,
        expandAbbreviations,
      ),
    ).toEqual(['home', 'to look after somebody']);
  });

  it('keeps every meaning rather than leave a word with none', () => {
    expect(
      correctMeanings(['(polite) my (sister, uncle etc)'], ['家'], REMOVALS, unchanged),
    ).toEqual(['(polite) my (sister, uncle etc)']);
  });
});
