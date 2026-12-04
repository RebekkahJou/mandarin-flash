import { LanguageId } from '../language';
import type { Profile } from '../profileGroups';
import {
  activeProfileBadge,
  copySourceProfile,
  groupProfilesByLanguage,
  isOriginalProfile,
  otherNamesInLanguage,
  profileNamesToCopy,
} from '../profileGroups';

const MANDARIN = LanguageId.MandarinTraditional;
const OTHER_LANGUAGE = LanguageId.MandarinSimplified;

function makeProfile(id: number, name: string, languageId: LanguageId, lastUsedAtMs: number) {
  return { id, name, languageId, lastUsedAtMs } satisfies Profile;
}

const profiles = [
  makeProfile(1, 'Me', MANDARIN, 100),
  makeProfile(2, 'Kid', MANDARIN, 300),
  makeProfile(3, 'Me', OTHER_LANGUAGE, 500),
  makeProfile(4, 'Partner', OTHER_LANGUAGE, 200),
];

describe('groupProfilesByLanguage', () => {
  it('puts the most recently used language first, its profiles newest first', () => {
    const groups = groupProfilesByLanguage(profiles);
    expect(groups.map((group) => group.languageId)).toEqual([OTHER_LANGUAGE, MANDARIN]);
    expect(groups[0].profiles.map((profile) => profile.id)).toEqual([3, 4]);
    expect(groups[1].profiles.map((profile) => profile.id)).toEqual([2, 1]);
  });

  it('orders never-used profiles by id', () => {
    const groups = groupProfilesByLanguage([
      makeProfile(5, 'B', MANDARIN, 0),
      makeProfile(4, 'A', MANDARIN, 0),
    ]);
    expect(groups[0].profiles.map((profile) => profile.id)).toEqual([4, 5]);
  });

  it('returns no groups when there are no profiles', () => {
    expect(groupProfilesByLanguage([])).toEqual([]);
  });
});

describe('profileNamesToCopy', () => {
  it('offers other languages’ names once each, skipping names the language already has', () => {
    expect(profileNamesToCopy(profiles, MANDARIN)).toEqual(['Partner']);
    expect(profileNamesToCopy(profiles, OTHER_LANGUAGE)).toEqual(['Kid']);
  });

  it('compares names ignoring case', () => {
    const mixedCase = [makeProfile(1, 'me', MANDARIN, 1), makeProfile(2, 'ME', OTHER_LANGUAGE, 2)];
    expect(profileNamesToCopy(mixedCase, MANDARIN)).toEqual([]);
  });
});

describe('activeProfileBadge', () => {
  it('names the active profile, with its icon, when there are several', () => {
    expect(activeProfileBadge(profiles, profiles[1])).toEqual({ name: 'Kid', icon: undefined });
    expect(activeProfileBadge(profiles, { ...profiles[1], icon: '🐼' })).toEqual({
      name: 'Kid',
      icon: '🐼',
    });
  });

  it('is null with a single profile or none active', () => {
    expect(activeProfileBadge([profiles[0]], profiles[0])).toBeNull();
    expect(activeProfileBadge(profiles, null)).toBeNull();
  });
});

describe('isOriginalProfile', () => {
  it('is true only for the first profile created', () => {
    expect(isOriginalProfile(profiles[0], profiles)).toBe(true);
    expect(isOriginalProfile(profiles[2], profiles)).toBe(false);
  });
});

describe('otherNamesInLanguage', () => {
  it('lists the language’s names, leaving out the profile being renamed', () => {
    expect(otherNamesInLanguage(profiles, MANDARIN)).toEqual(['Me', 'Kid']);
    expect(otherNamesInLanguage(profiles, MANDARIN, 1)).toEqual(['Kid']);
  });
});

describe('copySourceProfile', () => {
  it('finds the most recently used profile with the name in another language', () => {
    const withOlderMe = [...profiles, makeProfile(5, 'me', OTHER_LANGUAGE, 50)];
    expect(copySourceProfile(withOlderMe, 'ME', MANDARIN)?.id).toBe(3);
  });

  it('ignores profiles in the language being added to', () => {
    expect(copySourceProfile(profiles, 'Kid', MANDARIN)).toBeUndefined();
    expect(copySourceProfile(profiles, 'Kid', OTHER_LANGUAGE)?.id).toBe(2);
  });
});
