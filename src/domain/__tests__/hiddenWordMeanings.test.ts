import {
  BLACKED_OUT_CHARACTER,
  HIDDEN_CHARACTER,
  blackOutChinese,
  hideWordInMeaning,
  hideWordInMeanings,
} from '../hiddenWordMeanings';

const BLANK = HIDDEN_CHARACTER;

describe('hideWordInMeaning', () => {
  it('keeps meanings that never quote the word', () => {
    expect(hideWordInMeaning('he; him; his', ['他'])).toBe('he; him; his');
  });

  it('hides the word and its syllable in a quoted word with its reading', () => {
    expect(hideWordInMeaning('other (as in 他日 (tā rì) and 他人 (tā rén))', ['他'])).toBe(
      `other (as in ${BLANK}日 (${BLANK} rì) and ${BLANK}人 (${BLANK} rén))`,
    );
  });

  it('hides every character of a longer word', () => {
    expect(hideWordInMeaning('see 不好意思 (bù hǎo yì si)', ['好意'])).toBe(
      `see 不${BLANK}${BLANK}思 (bù ${BLANK} ${BLANK} si)`,
    );
  });

  it('hides the variant form too', () => {
    expect(hideWordInMeaning('variant of 们 (men)', ['們', '们'])).toBe(
      `variant of ${BLANK} (${BLANK})`,
    );
  });

  it('hides the word where it appears without a reading', () => {
    expect(hideWordInMeaning('used in 他們', ['他'])).toBe(`used in ${BLANK}們`);
  });

  it('keeps a reading whose syllables do not line up with the characters', () => {
    expect(hideWordInMeaning('as in 他日 (tārì)', ['他'])).toBe(`as in ${BLANK}日 (tārì)`);
  });

  it('ignores an empty word form', () => {
    expect(hideWordInMeaning('he; him', [''])).toBe('he; him');
  });
});

describe('hideWordInMeanings', () => {
  it('hides the word in every meaning', () => {
    expect(hideWordInMeanings(['he', 'as in 他人 (tā rén)'], ['他'])).toEqual([
      'he',
      `as in ${BLANK}人 (${BLANK} rén)`,
    ]);
  });
});

describe('blackOutChinese', () => {
  const BLOCK = BLACKED_OUT_CHARACTER;

  it('blacks out every Chinese character and the reading quoted after it', () => {
    expect(blackOutChinese('company (abbreviation for 企業 (qì yè))')).toBe(
      `company (abbreviation for ${BLOCK}${BLOCK} (${BLOCK} ${BLOCK}))`,
    );
    expect(blackOutChinese('used in 他們')).toBe(`used in ${BLOCK}${BLOCK}`);
  });

  it('keeps bracketed text that is not the reading', () => {
    expect(blackOutChinese('kindness 仁 (benevolence)')).toBe(`kindness ${BLOCK} (benevolence)`);
    expect(blackOutChinese('a 狗 (dog)')).toBe(`a ${BLOCK} (dog)`);
    expect(blackOutChinese('as in 他日 (tārì)')).toBe(`as in ${BLOCK}${BLOCK} (tārì)`);
  });

  it('leaves meanings without Chinese alone, Latin letters and digits included', () => {
    expect(blackOutChinese('to walk; to go')).toBe('to walk; to go');
    expect(blackOutChinese('Gen Z (95後)')).toBe(`Gen Z (95${BLOCK})`);
  });
});
