import { useState } from 'react';

import type { DefaultWordListDefinition } from '../../domain/defaultWordLists';
import { suggestedWordListsFor } from '../../domain/defaultWordLists';
import {
  ListSection,
  allowsNamedLists,
  kindForNamedList,
  sectionOfDefinition,
} from '../../domain/listSections';
import type { WordList } from '../../domain/wordList';
import { WordListKind } from '../../domain/wordList';
import { wordListNameProblem } from '../../domain/wordListName';
import { showHiddenListNamed } from '../../services/studyListHiding';
import { useAppServices } from '../AppServicesContext';
import { showMessage } from '../confirm';

/**
 * Creating new word lists and changing the order lists are shown in. A new list belongs to the
 * section being shown: only that section's ready-made lists are suggested, and a named list is a
 * topic list in Topic words.
 */
export function useWordListManagement(
  lists: readonly WordList[],
  onChanged: () => Promise<void>,
  section: ListSection = ListSection.YourLists,
) {
  const { profileId, languageBundle, wordListRepository } = useAppServices();
  const [isCreatorVisible, setIsCreatorVisible] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [isReordering, setIsReordering] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const openCreator = () => {
    setNewListName('');
    setIsCreatorVisible(true);
  };

  const existingNames = lists.map((list) => list.name);
  const { extraDefaultWordLists, extraSuggestedWordLists } = languageBundle.definition;
  const suggestedLists = suggestedWordListsFor(
    [...extraDefaultWordLists, ...extraSuggestedWordLists],
    existingNames,
  ).filter((definition) => sectionOfDefinition(definition) === section);

  const addList = async (definition: DefaultWordListDefinition) => {
    await wordListRepository.createList(profileId, definition);
    setIsCreatorVisible(false);
    await onChanged();
  };

  const createList = async () => {
    const problem = wordListNameProblem(newListName, existingNames);
    if (problem) {
      showMessage('Choose another name', problem);
      return;
    }
    const kind = kindForNamedList(section);
    const name = newListName.trim();
    await addList(kind === WordListKind.Topic ? { name, kind } : { name });
  };

  /**
   * Suggested lists keep their word type, so Pronouns works like Nouns or Verbs. A hidden list
   * of that name (Components) is shown again, with its cards, instead of making a new one.
   */
  const createSuggestedList = async (suggestionName: string) => {
    const suggestion = suggestedLists.find((list) => list.name === suggestionName);
    if (!suggestion) return;
    if (await showHiddenListNamed(wordListRepository, profileId, suggestion.name)) {
      setIsCreatorVisible(false);
      await onChanged();
      return;
    }
    await addList(suggestion);
  };

  const saveListOrder = async (orderedListIds: number[]) => {
    await wordListRepository.setListOrder(orderedListIds);
    await onChanged();
  };

  return {
    /** Parts of speech only offers ready-made lists, so its creator has no name box. */
    canNameLists: allowsNamedLists(section),
    isCreatorVisible,
    openCreator,
    closeCreator: () => setIsCreatorVisible(false),
    newListName,
    setNewListName,
    createList,
    suggestedListNames: suggestedLists.map((list) => list.name),
    createSuggestedList,
    isReordering,
    toggleReordering: () => setIsReordering((wasReordering) => !wasReordering),
    saveListOrder,
    isDragging,
    setIsDragging,
  };
}
