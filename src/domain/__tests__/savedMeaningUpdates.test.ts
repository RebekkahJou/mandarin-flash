import { planMeaningUpdates } from '../savedMeaningUpdates';

const shout = (meanings: readonly string[]) =>
  meanings.map((meaning) => meaning.replace('[x]', 'X'));
const dropFew = (meanings: readonly string[], wordForms: readonly string[]) =>
  meanings.filter((meaning) => !(meaning === 'few' && wordForms.includes('小')));

describe('planMeaningUpdates', () => {
  it('returns only the saved meanings that change, with every meaning formatted', () => {
    const saved = [
      { id: 1, meanings: ['coin', 'tael [x]'], wordForms: ['兩'] },
      { id: 2, meanings: ['money'], wordForms: ['錢'] },
    ];
    expect(planMeaningUpdates(saved, shout)).toEqual([{ id: 1, meanings: ['coin', 'tael X'] }]);
  });

  it('plans an update when a meaning is removed', () => {
    const saved = [{ id: 1, meanings: ['small', 'few'], wordForms: ['小'] }];
    expect(planMeaningUpdates(saved, dropFew)).toEqual([{ id: 1, meanings: ['small'] }]);
  });

  it('plans nothing when every meaning already reads well', () => {
    expect(planMeaningUpdates([{ id: 1, meanings: ['money'], wordForms: ['錢'] }], shout)).toEqual(
      [],
    );
  });
});
