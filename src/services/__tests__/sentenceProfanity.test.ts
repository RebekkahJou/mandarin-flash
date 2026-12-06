import { CHINESE_PROFANITY, hasOtherProfanity, profanityIn } from '../sentenceProfanity';

const plainWord = { headword: '走', definitions: ['to walk'] };

describe('profanityIn', () => {
  it('matches English whole words in any case, with "*" for any ending', () => {
    expect(profanityIn('胡說！', "That's SHITTY!")).toEqual(new Set(['shit*']));
    expect(profanityIn('水壩。', 'A dam.')).toEqual(new Set());
    expect(profanityIn('完蛋了。', "We're done for, damnit.")).toEqual(new Set(['damnit']));
  });

  it('matches Chinese anywhere in the text', () => {
    expect(profanityIn('他媽的！', 'Darn it!').has('他媽的')).toBe(true);
  });

  it('includes the mild words, since children use the app', () => {
    expect(CHINESE_PROFANITY).toContain('屁股');
    expect(profanityIn('脫鞋。', 'He was naked.').has('naked')).toBe(true);
  });
});

describe('hasOtherProfanity', () => {
  it('flags any profanity in a sentence for an ordinary word', () => {
    expect(hasOtherProfanity({ text: '我們走吧。', english: "Damn, let's go." }, plainWord)).toBe(
      true,
    );
    expect(hasOtherProfanity({ text: '我們走吧。', english: "Let's go." }, plainWord)).toBe(false);
  });

  it("allows the word's own profanity, from its headword or meanings, but no other", () => {
    const sexWord = { headword: '性', definitions: ['sex'] };
    expect(hasOtherProfanity({ text: '性別', english: 'sex and gender' }, sexWord)).toBe(false);
    expect(hasOtherProfanity({ text: '性', english: 'sex, damn it' }, sexWord)).toBe(true);
    const curse = { headword: '他媽的', definitions: ['damned'] };
    expect(hasOtherProfanity({ text: '他媽的！', english: 'Damned!' }, curse)).toBe(false);
  });
});
