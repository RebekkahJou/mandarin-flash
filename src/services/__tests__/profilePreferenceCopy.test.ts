/**
 * @jest-environment node
 */
import { migrateUserDatabase } from '../../data/migrations/userDatabaseMigrations';
import { createProfileRepository } from '../../data/repositories/profileRepository';
import { createSettingsRepository } from '../../data/repositories/settingsRepository';
import { createInMemoryDatabase } from '../../data/testing/nodeSqlDatabase';
import { LanguageId } from '../../domain/language';
import { copyProfilePreferences } from '../profilePreferenceCopy';

async function setUp() {
  const database = createInMemoryDatabase();
  await migrateUserDatabase(database);
  const profileRepository = createProfileRepository(database);
  const original = await profileRepository.createProfile('Me', LanguageId.MandarinTraditional);
  const copy = await profileRepository.createProfile('Me', LanguageId.MandarinSimplified);
  return { settingsRepository: createSettingsRepository(database), original, copy };
}

describe('copyProfilePreferences', () => {
  it('keeps the original profile photo text choice', async () => {
    const { settingsRepository, original, copy } = await setUp();
    await settingsRepository.saveSetting(original.id, 'isPhotoTextAddOnEnabled', true);
    await copyProfilePreferences(settingsRepository, original.id, copy.id);
    expect((await settingsRepository.loadSettings(copy.id)).isPhotoTextAddOnEnabled).toBe(true);
  });

  it('leaves per-language settings at their defaults', async () => {
    const { settingsRepository, original, copy } = await setUp();
    await settingsRepository.saveSetting(original.id, 'learnZhuyin', true);
    await copyProfilePreferences(settingsRepository, original.id, copy.id);
    expect((await settingsRepository.loadSettings(copy.id)).learnZhuyin).toBe(false);
  });
});
