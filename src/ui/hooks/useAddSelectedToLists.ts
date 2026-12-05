import { useState } from 'react';

import type { WordInLists } from '../../domain/bulkListAddition';
import { listAdditionsFor } from '../../domain/bulkListAddition';
import { listsForAddingWords } from '../../domain/newWordsList';
import { useAppServices } from '../AppServicesContext';
import { useWordLists } from './useWordLists';

/**
 * Adds the words selected in All words to lists the user picks. Each word keeps its own meanings;
 * a word already in a chosen list is left as it is there.
 */
export function useAddSelectedToLists(
  selectedWords: readonly WordInLists[],
  onAdded: () => Promise<void>,
) {
  const { wordListRepository } = useAppServices();
  const { lists } = useWordLists();
  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const [chosenListIds, setChosenListIds] = useState<ReadonlySet<number>>(new Set());

  const toggleList = (wordListId: number) => {
    const next = new Set(chosenListIds);
    if (next.has(wordListId)) next.delete(wordListId);
    else next.add(wordListId);
    setChosenListIds(next);
  };

  const close = () => {
    setIsPickerVisible(false);
    setChosenListIds(new Set());
  };

  const addToChosenLists = async () => {
    for (const { wordId, wordListIds } of listAdditionsFor(selectedWords, chosenListIds)) {
      await wordListRepository.addWordToLists(
        wordId,
        wordListIds.map((wordListId) => ({ wordListId })),
      );
    }
    close();
    await onAdded();
  };

  return {
    lists: listsForAddingWords(lists),
    isPickerVisible,
    open: () => setIsPickerVisible(true),
    chosenListIds,
    toggleList,
    confirm: () => void addToChosenLists(),
    cancel: close,
  };
}
