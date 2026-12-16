import type { SettingsRepository } from '../data/repositories/settingsRepository';
import type { WordListRepository } from '../data/repositories/wordListRepository';
import type { WordRepository } from '../data/repositories/wordRepository';
import { planMeaningUpdates } from '../domain/savedMeaningUpdates';
import { planReadingUpdates } from '../domain/savedReadingUpdates';
import type { DictionaryLookup } from './dictionaryLookup';
import type { QuotedReadings } from './meaningCrossReferences';
import { quotedReadingsFrom, withCurrentQuotedReadings } from './meaningCrossReferences';

export interface SavedReadingServices {
  profileId: number;
  /** The pack and correction rules (see savedDataUpdateKey); the update runs once per value. */
  packVersionKey: string;
  dictionaryLookup: Pick<DictionaryLookup, 'replacedReadings' | 'correctSavedMeanings'>;
  wordRepository: WordRepository;
  wordListRepository: Pick<WordListRepository, 'listEntryMeanings' | 'setEntryDefinitions'>;
  settingsRepository: Pick<SettingsRepository, 'loadInternalValue' | 'saveInternalValue'>;
}

const UPDATED_FOR_PACK_KEY = 'savedReadingsUpdatedForPack';

/**
 * Bumped when the app changes how saved meanings are corrected (e.g. more shorthand written out),
 * so installed packs, which aren't rebuilt, still get the update once more.
 */
const SAVED_MEANING_RULES_VERSION = 2;

export function savedDataUpdateKey(packId: string, packVersion: number): string {
  return `${packId}:${packVersion}:${SAVED_MEANING_RULES_VERSION}`;
}

/** Updates in progress, by profile, so two screens loading at once don't update twice. */
const updatesInProgress = new Map<number, Promise<number>>();

/**
 * Gives the profile's saved words the readings the current pack uses (Taiwan readings for
 * Traditional Mandarin), the way it shows meanings and its meaning removals, once per pack
 * version. Resolves to how
 * many readings changed.
 */
export function updateSavedReadings(services: SavedReadingServices): Promise<number> {
  const inProgress = updatesInProgress.get(services.profileId);
  if (inProgress) return inProgress;
  const update = runUpdate(services).finally(() => updatesInProgress.delete(services.profileId));
  updatesInProgress.set(services.profileId, update);
  return update;
}

async function updateSavedMeanings(
  services: SavedReadingServices,
  quotedReadings: QuotedReadings,
): Promise<void> {
  const { profileId, wordRepository, wordListRepository } = services;
  const correct = (meanings: readonly string[], wordForms: readonly string[]) =>
    services.dictionaryLookup
      .correctSavedMeanings(meanings, wordForms)
      .map((meaning) => withCurrentQuotedReadings(meaning, quotedReadings));
  const wordMeanings = await wordRepository.listWordMeanings(profileId);
  for (const { id, meanings } of planMeaningUpdates(wordMeanings, correct)) {
    await wordRepository.setWordMeanings(id, meanings);
  }
  const entryMeanings = await wordListRepository.listEntryMeanings(profileId);
  for (const { id, meanings } of planMeaningUpdates(entryMeanings, correct)) {
    await wordListRepository.setEntryDefinitions(id, meanings);
  }
}

async function runUpdate(services: SavedReadingServices): Promise<number> {
  const { profileId, packVersionKey, wordRepository, settingsRepository } = services;
  const updatedFor = await settingsRepository.loadInternalValue(profileId, UPDATED_FOR_PACK_KEY);
  if (updatedFor === packVersionKey) return 0;
  const packReadings = await services.dictionaryLookup.replacedReadings();
  const updates = planReadingUpdates(
    await wordRepository.listWordReadings(profileId),
    packReadings,
  );
  for (const { wordId, newReading } of updates) {
    await wordRepository.changeWordReading(wordId, newReading);
  }
  await updateSavedMeanings(services, quotedReadingsFrom(packReadings));
  await settingsRepository.saveInternalValue(profileId, UPDATED_FOR_PACK_KEY, packVersionKey);
  return updates.length;
}
