import { chooseExampleSentences } from '../exampleSentences';

const sentence = (text: string, english = 'English') => ({ text, english });

describe('chooseExampleSentences', () => {
  it('skips sentences that are little more than the word', () => {
    const chosen = chooseExampleSentences(
      [sentence('走！'), sentence('走吧。'), sentence('我們走吧。')],
      '走',
      3,
    );
    expect(chosen.map((candidate) => candidate.text)).toEqual(['我們走吧。']);
  });

  it('never shows the same sentence twice, apart from punctuation or translation', () => {
    const chosen = chooseExampleSentences(
      [
        sentence('我要回家了。', 'I am going home.'),
        sentence('我要回家了！', 'I am going home!'),
        sentence('我要回家了。', "I'm going home."),
        sentence('他明天回家。'),
      ],
      '回家',
      3,
    );
    expect(chosen.map((candidate) => candidate.text)).toEqual(['我要回家了。', '他明天回家。']);
  });

  it('keeps the given order and stops at the maximum', () => {
    const texts = ['我們走吧。', '他走得很快。', '你走路去嗎？', '她每天走路。'];
    const chosen = chooseExampleSentences(
      texts.map((text) => sentence(text)),
      '走',
      2,
    );
    expect(chosen.map((candidate) => candidate.text)).toEqual(['我們走吧。', '他走得很快。']);
  });
});
