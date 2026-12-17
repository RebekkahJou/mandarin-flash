import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import type { WordListEntry } from '../../domain/wordList';
import { definitionsForEntry, definitionsOverrideFor } from '../../domain/wordList';
import { useAppServices } from '../AppServicesContext';

/** A word as one list holds it, with the meanings that list shows for it. */
export interface ListEntryMeanings {
  listName: string;
  /** The list's own meanings for the word, or the word's when the list has none. */
  meanings: string[];
  /** The meanings being edited in the popup, or null while it's closed. */
  draft: string[] | null;
  startEditing: () => void;
  setDraft: (meanings: string[]) => void;
  saveDraft: () => Promise<void>;
  /** Closes the popup without saving. */
  cancelEditing: () => void;
}

/**
 * Loads one entry of a list (the word page opened from that list), and edits the meanings that
 * list shows for it. Null when opened from elsewhere, or until it loads.
 */
export function useListEntryMeanings(
  wordListId: number | null,
  entryId: number | null,
): ListEntryMeanings | null {
  const { wordListRepository } = useAppServices();
  const [listName, setListName] = useState('');
  const [entry, setEntry] = useState<WordListEntry | null>(null);
  const [draft, setDraft] = useState<string[] | null>(null);

  const reload = useCallback(async () => {
    if (wordListId === null || entryId === null) return;
    const list = await wordListRepository.getListWithEntries(wordListId);
    setListName(list?.name ?? '');
    setEntry(list?.words.find((candidate) => candidate.entryId === entryId) ?? null);
  }, [wordListId, entryId, wordListRepository]);

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  if (!entry) return null;
  const saveDraft = async () => {
    if (draft) {
      await wordListRepository.setEntryDefinitions(
        entry.entryId,
        definitionsOverrideFor(entry.word, draft),
      );
    }
    setDraft(null);
    await reload();
  };
  return {
    listName,
    meanings: definitionsForEntry(entry),
    draft,
    startEditing: () => setDraft(definitionsForEntry(entry)),
    setDraft,
    saveDraft,
    cancelEditing: () => setDraft(null),
  };
}
