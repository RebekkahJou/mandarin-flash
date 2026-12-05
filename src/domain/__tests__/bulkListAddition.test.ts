import { listAdditionsFor } from '../bulkListAddition';

describe('listAdditionsFor', () => {
  it('adds each word only to the chosen lists it is not in yet', () => {
    const words = [
      { wordId: 1, listIds: [10] },
      { wordId: 2, listIds: [] },
    ];
    expect(listAdditionsFor(words, new Set([10, 20]))).toEqual([
      { wordId: 1, wordListIds: [20] },
      { wordId: 2, wordListIds: [10, 20] },
    ]);
  });

  it('leaves out words already in every chosen list', () => {
    expect(listAdditionsFor([{ wordId: 1, listIds: [10, 20] }], new Set([10, 20]))).toEqual([]);
  });
});
