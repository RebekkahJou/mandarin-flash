import { useState } from 'react';

import type { LanguageId } from '../../domain/language';
import { LANGUAGE_DEFINITIONS } from '../../domain/language';
import {
  groupProfilesByLanguage,
  mostRecentLanguageId,
  sortGroupsByRecentUse,
} from '../../domain/profileGroups';
import { useProfileSession } from '../ProfileSessionContext';
import { languageTabColors } from '../theme';

/** "Mandarin (Traditional)" wraps as "Mandarin" over "(Traditional)", not inside the brackets. */
function twoLineLanguageName(name: string): string {
  return name.replace(' (', '\n(');
}

/**
 * Language tabs (most recently used first) and the chosen language's profiles, oldest first. Each
 * language keeps the color of its first-used place, so its color doesn't change when the order
 * does. The most recently used language is chosen when the screen opens.
 */
export function useWelcome() {
  const { profiles, selectProfile } = useProfileSession();
  const groups = groupProfilesByLanguage(profiles);
  const [chosenLanguageId, setChosenLanguageId] = useState<LanguageId | null>(null);
  const selectedLanguageId = chosenLanguageId ?? mostRecentLanguageId(profiles);
  const colorsOf = (languageId: LanguageId) => {
    const firstUsedPlace = groups.findIndex((group) => group.languageId === languageId);
    return languageTabColors[firstUsedPlace % languageTabColors.length];
  };
  const languageTabs = sortGroupsByRecentUse(groups).map((group) => ({
    languageId: group.languageId,
    label: twoLineLanguageName(LANGUAGE_DEFINITIONS[group.languageId].name),
    colors: colorsOf(group.languageId),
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
