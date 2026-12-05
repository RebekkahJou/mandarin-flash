import { LanguageId } from '../language';
import type { OwnerPermissions } from '../ownerPermissions';
import {
  NO_OWNER_PERMISSIONS,
  isOwnerProfile,
  mayGetLanguages,
  mayUsePhotoText,
  ownerProfileOf,
} from '../ownerPermissions';
import type { Profile } from '../profileGroups';

const profile = (
  id: number,
  name: string,
  languageId = LanguageId.MandarinTraditional,
): Profile => ({
  id,
  name,
  languageId,
  lastUsedAtMs: 0,
});

const OWNER = profile(1, 'Mom');
const CHILD = profile(2, 'Kai');
const OWNER_COPY = profile(3, 'mom', LanguageId.MandarinSimplified);
const PROFILES = [CHILD, OWNER, OWNER_COPY];

describe('ownerProfileOf', () => {
  it('is the first profile made', () => {
    expect(ownerProfileOf(PROFILES)).toBe(OWNER);
    expect(ownerProfileOf([])).toBeNull();
  });
});

describe('isOwnerProfile', () => {
  it("counts the owner's copies in other languages, ignoring case", () => {
    expect(isOwnerProfile(OWNER, PROFILES)).toBe(true);
    expect(isOwnerProfile(OWNER_COPY, PROFILES)).toBe(true);
    expect(isOwnerProfile(CHILD, PROFILES)).toBe(false);
  });
});

describe('owner permissions', () => {
  const allowed: OwnerPermissions = { othersMayUsePhotoText: true, othersMayGetLanguages: true };

  it('always lets the owner use photo text and get languages', () => {
    expect(mayUsePhotoText(true, NO_OWNER_PERMISSIONS)).toBe(true);
    expect(mayGetLanguages(true, NO_OWNER_PERMISSIONS)).toBe(true);
  });

  it('lets other profiles only when the owner allows it', () => {
    expect(mayUsePhotoText(false, NO_OWNER_PERMISSIONS)).toBe(false);
    expect(mayGetLanguages(false, NO_OWNER_PERMISSIONS)).toBe(false);
    expect(mayUsePhotoText(false, allowed)).toBe(true);
    expect(mayGetLanguages(false, allowed)).toBe(true);
  });
});
