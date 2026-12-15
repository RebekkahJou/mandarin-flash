import type { SentenceThemeRules } from '../sentenceThemes';
import { SentenceTheme, isSentenceHiddenByTheme } from '../sentenceThemes';

const NO_WORDS: Record<SentenceTheme, readonly string[]> = {
  [SentenceTheme.Alcohol]: [],
  [SentenceTheme.Death]: [],
  [SentenceTheme.Drugs]: [],
  [SentenceTheme.Insult]: [],
  [SentenceTheme.Menstruation]: [],
  [SentenceTheme.Religion]: [],
  [SentenceTheme.Smoking]: [],
  [SentenceTheme.Swearing]: [],
  [SentenceTheme.Violence]: [],
  [SentenceTheme.War]: [],
};

const RULES: SentenceThemeRules = {
  themesBySentence: new Map([
    ['他昨天死了。', [SentenceTheme.Death]],
    ['他醉了。', [SentenceTheme.Alcohol]],
    ['戒菸戒酒。', [SentenceTheme.Smoking, SentenceTheme.Alcohol]],
  ]),
  wordsByTheme: {
    ...NO_WORDS,
    [SentenceTheme.Death]: ['死', '去世'],
    [SentenceTheme.Alcohol]: ['醉', '喝醉', '戒酒'],
    [SentenceTheme.Smoking]: ['戒菸', '戒酒'],
  },
};

describe('isSentenceHiddenByTheme', () => {
  it('shows a sentence without a theme for every word', () => {
    expect(isSentenceHiddenByTheme('他昨天來了。', '昨天', RULES)).toBe(false);
  });

  it("shows a themed sentence only for its theme's words", () => {
    expect(isSentenceHiddenByTheme('他昨天死了。', '死', RULES)).toBe(false);
    expect(isSentenceHiddenByTheme('他昨天死了。', '昨天', RULES)).toBe(true);
  });

  it('matches longer theme words inside a word, but single characters only exactly', () => {
    expect(isSentenceHiddenByTheme('他醉了。', '喝醉了', RULES)).toBe(false);
    expect(isSentenceHiddenByTheme('他昨天死了。', '死亡', RULES)).toBe(true);
  });

  it('needs the word to belong to every theme the sentence has', () => {
    expect(isSentenceHiddenByTheme('戒菸戒酒。', '戒酒', RULES)).toBe(false);
    expect(isSentenceHiddenByTheme('戒菸戒酒。', '戒菸', RULES)).toBe(true);
  });
});
