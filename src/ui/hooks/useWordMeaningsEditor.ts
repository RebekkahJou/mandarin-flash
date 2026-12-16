import { router } from 'expo-router';
import { useEffect, useState } from 'react';

import { canSaveMeanings, otherDictionaryMeanings } from '../../domain/meaningsEditing';
import type { Word } from '../../domain/word';
import { findReading } from '../../services/dictionaryLookup';
import { useAppServices } from '../AppServicesContext';

/**
 * Edits a word's own meanings: the meanings it shows, in order, plus the dictionary's other
 * meanings for its reading to choose from. Saving changes the word everywhere it has no
 * list-specific meanings.
 */
export function useWordMeaningsEditor(wordId: number) {
  const { wordRepository, dictionaryLookup } = useAppServices();
  const [word, setWord] = useState<Word | null>(null);
  const [meanings, setMeanings] = useState<string[]>([]);
  const [dictionaryMeanings, setDictionaryMeanings] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let isCancelled = false;
    void (async () => {
      const loadedWord = await wordRepository.getWord(wordId);
      if (isCancelled) return;
      if (!loadedWord) {
        setIsLoaded(true);
        return;
      }
      const entries = await dictionaryLookup.lookUp(loadedWord.headword);
      const entry = findReading(entries, loadedWord.reading);
      if (isCancelled) return;
      setWord(loadedWord);
      setMeanings(loadedWord.definitions);
      setDictionaryMeanings(entry?.definitionCandidates.map((candidate) => candidate.text) ?? []);
      setIsLoaded(true);
    })();
    return () => {
      isCancelled = true;
    };
  }, [wordId, wordRepository, dictionaryLookup]);

  const otherMeanings = otherDictionaryMeanings(meanings, dictionaryMeanings);

  const save = async () => {
    if (!canSaveMeanings(meanings)) return;
    await wordRepository.setWordMeanings(wordId, meanings);
    router.back();
  };

  return {
    word,
    /** False until the first load; a loaded null word was deleted. */
    isLoaded,
    meanings,
    setMeanings,
    otherMeanings,
    addMeaning: (meaning: string) => setMeanings([...meanings, meaning]),
    addAllMeanings: () => setMeanings([...meanings, ...otherMeanings]),
    canSave: canSaveMeanings(meanings),
    save,
  };
}
