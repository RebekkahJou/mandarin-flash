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

  it('writes out dotted shorthand wherever it ends', () => {
    expect(expandAbbreviations('lit. to breathe; fig. to agree (usu. derog.)')).toBe(
      'literally to breathe; figuratively to agree (usually derogatory)',
    );
    expect(expandAbbreviations('(coll.) top; abbr. for 企業 (qǐ yè), esp. large ones')).toBe(
      '(colloquial) top; abbreviation for 企業 (qǐ yè), especially large ones',
    );
    expect(expandAbbreviations('also pr. pōu (e.g. in 剖析); cf. 析, i.e. to split')).toBe(
      'also pronounced pōu (for example in 剖析); compare 析, that is to split',
    );
    expect(expandAbbreviations('Gen Z, a.k.a. zoomers; (math.) map; colon (punct.)')).toBe(
      'Gen Z, also known as zoomers; (mathematics) map; colon (punctuation)',
    );
  });

  it('reads "c." as century after an ordinal and as circa before a year', () => {
    expect(expandAbbreviations('Ahab (9th c. BC); (term coined c. 1920s)')).toBe(
      'Ahab (9th century BC); (term coined around 1920s)',
    );
  });

  it('leaves look-alike words, capitals and unlisted shorthand alone', () => {
    expect(expandAbbreviations('split; literal; Lit. Fig. 1; p.l.c.; Citrus medica var. x')).toBe(
      'split; literal; Lit. Fig. 1; p.l.c.; Citrus medica var. x',
    );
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
