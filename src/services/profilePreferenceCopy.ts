// Settings a profile copied into a new language keeps from the original, so the same person
// doesn't have to turn them on again. The rest start from the defaults.
import type { AppSettings, SettingsRepository } from '../data/repositories/settingsRepository';

/** Per-person choices, not per-language ones (pronunciation and sorting differ by language). */
export const COPIED_PROFILE_SETTINGS: readonly (keyof AppSettings)[] = ['isPhotoTextAddOnEnabled'];

export async function copyProfilePreferences(
  settingsRepository: SettingsRepository,
  fromProfileId: number,
  toProfileId: number,
): Promise<void> {
  const source = await settingsRepository.loadSettings(fromProfileId);
  for (const key of COPIED_PROFILE_SETTINGS) {
    await settingsRepository.saveSetting(toProfileId, key, source[key]);
  }
}
