import type { DefaultWordListDefinition } from './defaultWordLists';
import {
  PHRASES_LIST_NAME,
  SUGGESTED_WORD_LISTS,
  TIME_WORDS_LIST_NAME,
  defaultWordListsFor,
} from './defaultWordLists';
import { FrequencyTier } from './frequencyTier';
import { PartOfSpeech, isPartOfSpeech } from './partOfSpeech';
import type { WordList } from './wordList';
import { WordListKind } from './wordList';

/**
 * Curated starter vocabulary: numbered sets of common words shipped in a language pack. A profile
 * adds them one set at a time; the next set unlocks once most of the latest one is learned.
 */

/** Starter words that aren't one part of speech but still have a list of their own. */
export enum StarterWordGroup {
  Phrase = 'phrase',
  TimeWord = 'time word',
}

/** Stored in the pack's starter_words.part_of_speech column. */
export type StarterWordType = PartOfSpeech | StarterWordGroup;

/** Share of the latest set's words that must be learned before the next set unlocks. */
export const STARTER_SET_UNLOCK_SHARE = 0.9;

export interface StarterSetProgress {
  setNumber: number;
  /** Words in the set, from the pack. */
  setSize: number;
  /** The profile's words from this set that have moved past High practice. */
  learnedCount: number;
}

export type NextStarterSet =
  | { setNumber: number; isUnlocked: true }
  | { setNumber: number; isUnlocked: false; learnedNeeded: number; latest: StarterSetProgress };

export function isStarterWordType(value: string): value is StarterWordType {
  return isPartOfSpeech(value) || (Object.values(StarterWordGroup) as string[]).includes(value);
}

/** "Learned" means the word moved down to the Reinforcement or Retention learning level. */
export function isStarterWordLearned(tier: FrequencyTier): boolean {
  return tier !== FrequencyTier.HighIncidence;
}

export function learnedNeededToUnlock(setSize: number): number {
  return Math.ceil(setSize * STARTER_SET_UNLOCK_SHARE);
}

/**
 * The set to offer next, or null once every set is added. Set 1 is always open; later sets open
 * when the latest added set is at least STARTER_SET_UNLOCK_SHARE learned.
 */
export function nextStarterSet(
  addedSets: readonly StarterSetProgress[],
  availableSetNumbers: readonly number[],
): NextStarterSet | null {
  const addedNumbers = new Set(addedSets.map((progress) => progress.setNumber));
  const nextNumber = availableSetNumbers.find((setNumber) => !addedNumbers.has(setNumber));
  if (nextNumber === undefined) return null;
  const latest = addedSets.reduce<StarterSetProgress | undefined>(
    (highest, progress) =>
      !highest || progress.setNumber > highest.setNumber ? progress : highest,
    undefined,
  );
  if (!latest) return { setNumber: nextNumber, isUnlocked: true };
  const learnedNeeded = learnedNeededToUnlock(latest.setSize);
  if (latest.learnedCount >= learnedNeeded) return { setNumber: nextNumber, isUnlocked: true };
  return { setNumber: nextNumber, isUnlocked: false, learnedNeeded, latest };
}

/** "measure word" → "Measure words", for a word type no language list covers yet. */
function pluralListName(wordType: string): string {
  return `${wordType.charAt(0).toUpperCase()}${wordType.slice(1)}s`;
}

/**
 * The list a starter word of this type goes into, besides General Vocabulary: the language's
 * default or suggested list for its part of speech, or Phrases / Time words.
 */
export function listForStarterWordType(
  wordType: StarterWordType,
  languageExtraLists: readonly DefaultWordListDefinition[],
): DefaultWordListDefinition {
  if (wordType === StarterWordGroup.Phrase) {
    return { name: PHRASES_LIST_NAME, kind: WordListKind.Topic };
  }
  if (wordType === StarterWordGroup.TimeWord) {
    return { name: TIME_WORDS_LIST_NAME, kind: WordListKind.Topic };
  }
  const candidates = [...defaultWordListsFor(languageExtraLists), ...SUGGESTED_WORD_LISTS];
  const matching = candidates.find((list) => list.partOfSpeech === wordType);
  return matching ?? { name: pluralListName(wordType), partOfSpeech: wordType };
}

/**
 * Word types with too few early words for a list of their own: their words only join that list
 * if the user made it, and otherwise just General Vocabulary.
 */
const WORD_TYPES_WITHOUT_OWN_LIST: ReadonlySet<StarterWordType> = new Set([
  StarterWordGroup.TimeWord,
  PartOfSpeech.Pronoun,
  PartOfSpeech.Particle,
  PartOfSpeech.MeasureWord,
]);

/** False when a word of this type joins its list only if the user already made it. */
export function createsListForWordType(wordType: StarterWordType): boolean {
  return !WORD_TYPES_WITHOUT_OWN_LIST.has(wordType);
}

/** Lists the app fills by itself, so their entries aren't words the user added. */
const SELF_FILLED_LIST_KINDS: ReadonlySet<WordListKind> = new Set([
  WordListKind.Components,
  WordListKind.ScriptStudy,
  WordListKind.NewWords,
]);

/** A list's kind with its current length. */
export interface ListLength {
  list: Pick<WordList, 'kind'>;
  length: number;
}

/** True while the profile has added no words yet, so the starter card is worth showing upfront. */
export function hasNoAddedWords(listLengths: readonly ListLength[]): boolean {
  return listLengths.every(
    ({ list, length }) => SELF_FILLED_LIST_KINDS.has(list.kind) || length === 0,
  );
}
