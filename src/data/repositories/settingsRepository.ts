import type { CardFront } from '../../domain/cardFront';
import { CARD_FRONTS_IN_ORDER, DEFAULT_CARD_FRONT } from '../../domain/cardFront';
import type { CardTextSize } from '../../domain/cardTextFit';
import { CARD_TEXT_SIZES_IN_ORDER, DEFAULT_CARD_TEXT_SIZE } from '../../domain/cardTextFit';
import type { NewWordsListSize, NewWordsSeenLimit } from '../../domain/newWordsList';
import {
  DEFAULT_NEW_WORDS_LIST_SIZE,
  DEFAULT_NEW_WORDS_SEEN_LIMIT,
  NEW_WORDS_LIST_SIZES,
  NEW_WORDS_SEEN_LIMITS,
} from '../../domain/newWordsList';
import type { PracticeLevels } from '../../domain/practiceLevels';
import { DEFAULT_PRACTICE_LEVELS, PRACTICE_LEVELS_IN_ORDER } from '../../domain/practiceLevels';
import type { PracticeSetSize } from '../../domain/practiceSetBuilder';
import { DEFAULT_PRACTICE_SET_SIZE, PRACTICE_SET_SIZES } from '../../domain/practiceSetBuilder';
import { WordSort } from '../../domain/wordSort';
import type { SqlDatabase } from '../sqlDatabase';

export enum PhoneticDisplay {
  Pinyin = 'pinyin',
  Zhuyin = 'zhuyin',
  Both = 'both',
}

export enum SimplifiedDisplay {
  Hidden = 'hidden',
  CornerBadge = 'corner_badge',
  ModalButton = 'modal_button',
}

export interface AppSettings {
  phoneticDisplay: PhoneticDisplay;
  simplifiedDisplay: SimplifiedDisplay;
  defaultPracticeSetSize: PracticeSetSize;
  /** Which side practice cards show first, until changed in Practice settings. */
  defaultCardFront: CardFront;
  /** Which learning levels new practice sets draw from, until changed in Practice settings. */
  defaultPracticeLevels: PracticeLevels;
  /** How many words the New Words list holds at most. */
  newWordsListSize: NewWordsListSize;
  /** How many times a word is seen in practice before it leaves New Words (it stays High practice). */
  newWordsSeenLimit: NewWordsSeenLimit;
  /** Show the Zhuyin study list (only while pronunciation isn't shown as zhuyin alone). */
  learnZhuyin: boolean;
  /** All words view options. */
  allWordsShowsScriptStudyCards: boolean;
  allWordsShowsComponents: boolean;
  allWordsShowsRetentionWords: boolean;
  allWordsShowsLearningLevel: boolean;
  /** How All words orders the words. */
  allWordsSort: WordSort;
  /** The order within each level when All words is sorted by learning level. */
  allWordsSubSort: WordSort;
  /** How every word list orders its words, and the order within each level for learning level. */
  wordListsSort: WordSort;
  wordListsSubSort: WordSort;
  /** The Challenges add-on (games with another profile) is turned on, so the Challenges tab shows. */
  isGamesAddOnEnabled: boolean;
  /** The photo text add-on is turned on, so Add words offers Find words in a photo. */
  isPhotoTextAddOnEnabled: boolean;
  /** Only read from the owner's settings (see ownerPermissions): other profiles may use photo text. */
  othersMayUsePhotoText: boolean;
  /** Only read from the owner's settings: other profiles may get language packs. */
  othersMayGetLanguages: boolean;
  /** How large flashcard text is, from Smaller to Largest. */
  cardTextSize: CardTextSize;
  /** Long cards shrink their text (down to a minimum) before scrolling. */
  allowsSmallerCardText: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  phoneticDisplay: PhoneticDisplay.Pinyin,
  simplifiedDisplay: SimplifiedDisplay.Hidden,
  defaultPracticeSetSize: DEFAULT_PRACTICE_SET_SIZE,
  defaultCardFront: DEFAULT_CARD_FRONT,
  defaultPracticeLevels: DEFAULT_PRACTICE_LEVELS,
  newWordsListSize: DEFAULT_NEW_WORDS_LIST_SIZE,
  newWordsSeenLimit: DEFAULT_NEW_WORDS_SEEN_LIMIT,
  learnZhuyin: false,
  allWordsShowsScriptStudyCards: true,
  allWordsShowsComponents: true,
  allWordsShowsRetentionWords: true,
  allWordsShowsLearningLevel: true,
  allWordsSort: WordSort.Newest,
  allWordsSubSort: WordSort.Newest,
  wordListsSort: WordSort.Newest,
  wordListsSubSort: WordSort.Newest,
  isGamesAddOnEnabled: false,
  isPhotoTextAddOnEnabled: false,
  othersMayUsePhotoText: false,
  othersMayGetLanguages: false,
  cardTextSize: DEFAULT_CARD_TEXT_SIZE,
  allowsSmallerCardText: true,
};

type BooleanSettingKey = {
  [Key in keyof AppSettings]: AppSettings[Key] extends boolean ? Key : never;
}[keyof AppSettings];

const BOOLEAN_SETTING_KEYS: readonly BooleanSettingKey[] = [
  'learnZhuyin',
  'allWordsShowsScriptStudyCards',
  'allWordsShowsComponents',
  'allWordsShowsRetentionWords',
  'allWordsShowsLearningLevel',
  'isGamesAddOnEnabled',
  'isPhotoTextAddOnEnabled',
  'othersMayUsePhotoText',
  'othersMayGetLanguages',
  'allowsSmallerCardText',
];

function oneOf<T extends string | number | boolean>(
  allowed: readonly T[],
  value: unknown,
  fallback: T,
): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

/** Ignores unknown or invalid stored values so a bad row can never break the app. */
function parseSettings(storedValues: Record<string, unknown>): AppSettings {
  const booleans = Object.fromEntries(
    BOOLEAN_SETTING_KEYS.map((key) => [
      key,
      oneOf([true, false], storedValues[key], DEFAULT_SETTINGS[key]),
    ]),
  ) as Pick<AppSettings, BooleanSettingKey>;
  return {
    ...booleans,
    phoneticDisplay: oneOf(
      Object.values(PhoneticDisplay),
      storedValues.phoneticDisplay,
      DEFAULT_SETTINGS.phoneticDisplay,
    ),
    simplifiedDisplay: oneOf(
      Object.values(SimplifiedDisplay),
      storedValues.simplifiedDisplay,
      DEFAULT_SETTINGS.simplifiedDisplay,
    ),
    defaultPracticeSetSize: oneOf(
      PRACTICE_SET_SIZES,
      storedValues.defaultPracticeSetSize,
      DEFAULT_SETTINGS.defaultPracticeSetSize,
    ),
    defaultCardFront: oneOf(
      CARD_FRONTS_IN_ORDER,
      storedValues.defaultCardFront,
      DEFAULT_SETTINGS.defaultCardFront,
    ),
    defaultPracticeLevels: oneOf(
      PRACTICE_LEVELS_IN_ORDER,
      storedValues.defaultPracticeLevels,
      DEFAULT_SETTINGS.defaultPracticeLevels,
    ),
    newWordsListSize: oneOf(
      NEW_WORDS_LIST_SIZES,
      storedValues.newWordsListSize,
      DEFAULT_SETTINGS.newWordsListSize,
    ),
    newWordsSeenLimit: oneOf(
      NEW_WORDS_SEEN_LIMITS,
      storedValues.newWordsSeenLimit,
      DEFAULT_SETTINGS.newWordsSeenLimit,
    ),
    cardTextSize: oneOf(
      CARD_TEXT_SIZES_IN_ORDER,
      storedValues.cardTextSize,
      DEFAULT_SETTINGS.cardTextSize,
    ),
    allWordsSort: oneOf(
      Object.values(WordSort),
      storedValues.allWordsSort,
      DEFAULT_SETTINGS.allWordsSort,
    ),
    allWordsSubSort: oneOf(
      Object.values(WordSort),
      storedValues.allWordsSubSort,
      DEFAULT_SETTINGS.allWordsSubSort,
    ),
    wordListsSort: oneOf(
      Object.values(WordSort),
      storedValues.wordListsSort,
      DEFAULT_SETTINGS.wordListsSort,
    ),
    wordListsSubSort: oneOf(
      Object.values(WordSort),
      storedValues.wordListsSubSort,
      DEFAULT_SETTINGS.wordListsSubSort,
    ),
  };
}

export function createSettingsRepository(database: SqlDatabase) {
  async function loadSettings(profileId: number): Promise<AppSettings> {
    const rows = await database.getAll<{ key: string; value: string }>(
      'SELECT key, value FROM settings WHERE profile_id = ?',
      [profileId],
    );
    const storedValues = Object.fromEntries(
      rows.map((row) => [row.key, JSON.parse(row.value) as unknown]),
    );
    return parseSettings(storedValues);
  }

  async function saveSetting<Key extends keyof AppSettings>(
    profileId: number,
    key: Key,
    value: AppSettings[Key],
  ): Promise<void> {
    await database.run(
      `INSERT INTO settings (profile_id, key, value) VALUES (?, ?, ?)
       ON CONFLICT (profile_id, key) DO UPDATE SET value = excluded.value`,
      [profileId, key, JSON.stringify(value)],
    );
  }

  /**
   * Bookkeeping values kept per profile beside the settings but not shown as settings, such as
   * which pack version the profile's saved readings were last updated for.
   */
  async function loadInternalValue(profileId: number, key: string): Promise<string | null> {
    const row = await database.getFirst<{ value: string }>(
      'SELECT value FROM settings WHERE profile_id = ? AND key = ?',
      [profileId, key],
    );
    if (!row) return null;
    const value: unknown = JSON.parse(row.value);
    return typeof value === 'string' ? value : null;
  }

  async function saveInternalValue(profileId: number, key: string, value: string): Promise<void> {
    await database.run(
      `INSERT INTO settings (profile_id, key, value) VALUES (?, ?, ?)
       ON CONFLICT (profile_id, key) DO UPDATE SET value = excluded.value`,
      // Stored as JSON like every settings value, so loadSettings can read the whole table.
      [profileId, key, JSON.stringify(value)],
    );
  }

  return { loadSettings, saveSetting, loadInternalValue, saveInternalValue };
}

export type SettingsRepository = ReturnType<typeof createSettingsRepository>;
