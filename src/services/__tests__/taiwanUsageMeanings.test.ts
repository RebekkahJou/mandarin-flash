import { taiwanUsageMeaningsLast } from '../taiwanUsageMeanings';

const meaning = (text: string) => ({ text, partsOfSpeech: [] });

describe('taiwanUsageMeaningsLast', () => {
  it('moves Taiwan-only usages after the other meanings, keeping each group in order', () => {
    const ordered = taiwanUsageMeaningsLast([
      meaning('(Tw) rental car'),
      meaning('(Tw) cab'),
      meaning('taxi'),
      meaning('hire car'),
    ]);
    expect(ordered.map((candidate) => candidate.text)).toEqual([
      'taxi',
      'hire car',
      '(Tw) rental car',
      '(Tw) cab',
    ]);
  });

  it('leaves a word with only Taiwan usages, or none, unchanged', () => {
    expect(taiwanUsageMeaningsLast([meaning('(Tw) taxi')])).toEqual([meaning('(Tw) taxi')]);
    expect(taiwanUsageMeaningsLast([meaning('to eat')])).toEqual([meaning('to eat')]);
  });

  it('only treats the label at the start of a meaning as Taiwan-only', () => {
    const ordered = taiwanUsageMeaningsLast([meaning('see (Tw) usage'), meaning('other')]);
    expect(ordered.map((candidate) => candidate.text)).toEqual(['see (Tw) usage', 'other']);
  });
});
