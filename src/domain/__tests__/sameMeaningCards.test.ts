import type { PracticeCard } from '../practiceCard';
import { sameMeaningCards } from '../sameMeaningCards';
import { makeWord } from './testWords';

function makeCard(id: number, definitions: string[]): PracticeCard {
  return { word: makeWord(id, { definitions }), definitions };
}

describe('sameMeaningCards', () => {
  const card = makeCard(1, ['to rest', 'to take a break']);

  it('finds other cards whose meanings all match, ignoring "to" and case', () => {
    const match = makeCard(2, ['Take a break', 'rest']);
    expect(sameMeaningCards(card, [card, match])).toEqual([match]);
  });

  it('leaves out cards that share only some meanings', () => {
    const partial = makeCard(3, ['rest']);
    const wider = makeCard(4, ['to rest', 'to take a break', 'holiday']);
    expect(sameMeaningCards(card, [partial, wider])).toEqual([]);
  });

  it('finds nothing for a card without meanings', () => {
    expect(sameMeaningCards(makeCard(5, []), [makeCard(6, [])])).toEqual([]);
  });
});
