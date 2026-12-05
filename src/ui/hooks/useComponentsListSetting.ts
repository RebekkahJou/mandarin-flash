import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { COMPONENTS_LIST_NAME } from '../../domain/defaultWordLists';
import { WordListKind } from '../../domain/wordList';
import { hideStudyList, retentionQuestion } from '../../services/studyListHiding';
import { useAppServices } from '../AppServicesContext';
import { confirm } from '../confirm';

/** What the Components list's cards are called in the Retention question. */
const COMPONENT_CARDS_NAME = 'components';

/**
 * The "Components list" setting. It is on while the profile's Components list is shown, so hiding
 * the list from its own screen turns it off too; turning it on shows the list again, or makes one.
 */
export function useComponentsListSetting() {
  const { profileId, languageBundle, wordRepository, wordListRepository } = useAppServices();
  const [shownListId, setShownListId] = useState<number | null>(null);
  const isOffered = languageBundle.definition.extraDefaultWordLists.some(
    (list) => list.kind === WordListKind.Components,
  );

  const reload = useCallback(async () => {
    const lists = await wordListRepository.listInfos(profileId);
    const shown = lists.find((list) => list.kind === WordListKind.Components && !list.isHidden);
    setShownListId(shown?.id ?? null);
  }, [profileId, wordListRepository]);

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  const turnOff = async (wordListId: number) => {
    const { title, message, moveLabel, keepLabel } = retentionQuestion(COMPONENT_CARDS_NAME);
    const movesToRetention = await confirm(title, message, moveLabel, keepLabel);
    await hideStudyList({ wordRepository, wordListRepository }, wordListId, movesToRetention);
  };

  const turnOn = async () => {
    const hiddenId = await wordListRepository.findListIdByKind(profileId, WordListKind.Components);
    if (hiddenId !== null) await wordListRepository.setListHidden(hiddenId, false);
    else {
      await wordListRepository.createList(profileId, {
        name: COMPONENTS_LIST_NAME,
        kind: WordListKind.Components,
      });
    }
  };

  const toggle = async () => {
    if (shownListId !== null) await turnOff(shownListId);
    else await turnOn();
    await reload();
  };

  return { isOffered, isOn: shownListId !== null, toggle: () => void toggle() };
}
