import { useState } from 'react';

import type { LanguageId } from '../../domain/language';
import { LANGUAGE_DEFINITIONS } from '../../domain/language';
import { groupProfilesByLanguage, mostRecentLanguageId } from '../../domain/profileGroups';
import { useProfileSession } from '../ProfileSessionContext';
import { languageTabColors } from '../theme';

/**
 * Language tabs (oldest first, each with its own colors) and the chosen language's profiles,
 * oldest first. The most recently used language is chosen when the screen opens.
 */
export function useWelcome() {
  const { profiles, selectProfile } = useProfileSession();
  const groups = groupProfilesByLanguage(profiles);
  const [chosenLanguageId, setChosenLanguageId] = useState<LanguageId | null>(null);
  const selectedLanguageId = chosenLanguageId ?? mostRecentLanguageId(profiles);
  const languageTabs = groups.map((group, index) => ({
    languageId: group.languageId,
    label: LANGUAGE_DEFINITIONS[group.languageId].name,
    colors: languageTabColors[index % languageTabColors.length],
    isSelected: group.languageId === selectedLanguageId,
  }));
  const selectedTab = languageTabs.find((tab) => tab.isSelected) ?? languageTabs[0];
  const selectedGroup = groups.find((group) => group.languageId === selectedTab?.languageId);
  const profileChoices = (selectedGroup?.profiles ?? []).map((profile) => ({
    profile,
    label: profile.icon ? `${profile.icon} ${profile.name}` : profile.name,
  }));
  return {
    languageTabs,
    selectedColors: selectedTab?.colors ?? languageTabColors[0],
    profileChoices,
    selectLanguage: setChosenLanguageId,
    selectProfile,
  };
}
