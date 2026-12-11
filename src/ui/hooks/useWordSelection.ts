import { useState } from 'react';

import type { FrequencyTier } from '../../domain/frequencyTier';
import { changeLevelButtonLabel } from '../../services/wordCount';
import { useAppServices } from '../AppServicesContext';

/**
 * Selecting several words on a word list screen: Select or a long press starts it, and the chosen
 * words can be moved to another learning level together. Screens add their own actions.
 */
export function useWordSelection(onChanged: () => Promise<void>) {
  const { wordRepository } = useAppServices();
  const [selectedWordIds, setSelectedWordIds] = useState<ReadonlySet<number> | null>(null);
  const [isLevelPickerVisible, setIsLevelPickerVisible] = useState(false);
  const selectedCount = selectedWordIds?.size ?? 0;

  const toggleWord = (wordId: number) => {
    if (!selectedWordIds) return;
    const next = new Set(selectedWordIds);
    if (next.has(wordId)) next.delete(wordId);
    else next.add(wordId);
    setSelectedWordIds(next);
  };

  const startSelectingWith = (wordId: number) => {
    const next = new Set(selectedWordIds ?? []);
    next.add(wordId);
    setSelectedWordIds(next);
  };

  const setLevel = async (tier: FrequencyTier) => {
    setIsLevelPickerVisible(false);
    if (!selectedWordIds) return;
    for (const wordId of selectedWordIds) await wordRepository.setFrequencyTier(wordId, tier);
    setSelectedWordIds(null);
    await onChanged();
  };

  return {
    isSelecting: selectedWordIds !== null,
    selectedWordIds,
    selectedCount,
    hasSelection: selectedCount > 0,
    toggleSelecting: () => setSelectedWordIds(selectedWordIds ? null : new Set()),
    stopSelecting: () => setSelectedWordIds(null),
    toggleWord,
    startSelectingWith,
    levelPicker: {
      buttonLabel: changeLevelButtonLabel(selectedCount),
      isVisible: isLevelPickerVisible,
      open: () => setIsLevelPickerVisible(true),
      close: () => setIsLevelPickerVisible(false),
      setLevel: (tier: FrequencyTier) => void setLevel(tier),
    },
  };
}
