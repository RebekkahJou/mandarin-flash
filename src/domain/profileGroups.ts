import type { LanguageId } from './language';

export interface Profile {
  id: number;
  name: string;
  languageId: LanguageId;
  lastUsedAtMs: number;
  /** Shown with the name in screen headers, to tell profiles apart; one of PROFILE_ICONS. */
  icon?: string;
}

export interface LanguageProfileGroup {
  languageId: LanguageId;
  /** Oldest (first made) first. */
  profiles: Profile[];
}

function byMostRecentUse(first: Profile, second: Profile): number {
  return second.lastUsedAtMs - first.lastUsedAtMs || first.id - second.id;
}

/**
 * One group per language for the welcome screen's tabs, in the order the languages were first
 * used: the language of the oldest profile comes first.
 */
export function groupProfilesByLanguage(profiles: readonly Profile[]): LanguageProfileGroup[] {
  const groups = new Map<LanguageId, Profile[]>();
  for (const profile of [...profiles].sort((first, second) => first.id - second.id)) {
    groups.set(profile.languageId, [...(groups.get(profile.languageId) ?? []), profile]);
  }
  return [...groups].map(([languageId, groupProfiles]) => ({
    languageId,
    profiles: groupProfiles,
  }));
}

/** The language of the most recently used profile, selected when the welcome screen opens. */
export function mostRecentLanguageId(profiles: readonly Profile[]): LanguageId | null {
  return [...profiles].sort(byMostRecentUse)[0]?.languageId ?? null;
}

/** The active profile for screen headers; null when there is no one else to mix it up with. */
export function activeProfileBadge(
  profiles: readonly Profile[],
  activeProfile: Profile | null,
): Pick<Profile, 'name' | 'icon'> | null {
  if (!activeProfile || profiles.length < 2) return null;
  return { name: activeProfile.name, icon: activeProfile.icon };
}

/** The first profile created. It can't be deleted, so there is always someone to practice as. */
export function isOriginalProfile(profile: Profile, profiles: readonly Profile[]): boolean {
  return profiles.every((other) => other.id >= profile.id);
}

/** Names already used in a language, other than this profile's own, for checking a new name. */
export function otherNamesInLanguage(
  profiles: readonly Profile[],
  languageId: LanguageId,
  exceptProfileId?: number,
): string[] {
  return profiles
    .filter((profile) => profile.languageId === languageId && profile.id !== exceptProfileId)
    .map((profile) => profile.name);
}

/**
 * Names that can be copied when adding a language: every other language's profile names, once
 * each (ignoring case), minus names the new language already has.
 */
export function profileNamesToCopy(
  profiles: readonly Profile[],
  targetLanguageId: LanguageId,
): string[] {
  const takenNames = new Set(
    profiles
      .filter((profile) => profile.languageId === targetLanguageId)
      .map((profile) => profile.name.toLowerCase()),
  );
  const names: string[] = [];
  for (const profile of [...profiles].sort(byMostRecentUse)) {
    const lowerCaseName = profile.name.toLowerCase();
    if (takenNames.has(lowerCaseName)) continue;
    takenNames.add(lowerCaseName);
    names.push(profile.name);
  }
  return names;
}

/**
 * The profile a copied name comes from: the most recently used profile with that name (in any
 * case) in another language. Undefined when none has it.
 */
export function copySourceProfile(
  profiles: readonly Profile[],
  name: string,
  targetLanguageId: LanguageId,
): Profile | undefined {
  const lowerCaseName = name.toLowerCase();
  return [...profiles]
    .sort(byMostRecentUse)
    .find(
      (profile) =>
        profile.languageId !== targetLanguageId && profile.name.toLowerCase() === lowerCaseName,
    );
}

function groupLastUsedAtMs(group: LanguageProfileGroup): number {
  return Math.max(...group.profiles.map((profile) => profile.lastUsedAtMs));
}

/**
 * The welcome screen's tab order: the language used most recently first. Languages used at the
 * same time keep their first-used order.
 */
export function sortGroupsByRecentUse(
  groups: readonly LanguageProfileGroup[],
): LanguageProfileGroup[] {
  return [...groups].sort((first, second) => groupLastUsedAtMs(second) - groupLastUsedAtMs(first));
}
