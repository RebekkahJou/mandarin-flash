import type { WordListRepository } from '../data/repositories/wordListRepository';
import type { WordRepository } from '../data/repositories/wordRepository';
import type { WordSetRepository } from '../data/repositories/wordSetRepository';
import type { DefaultWordListDefinition } from '../domain/defaultWordLists';
import { GENERAL_VOCABULARY_LIST_NAME } from '../domain/defaultWordLists';
import type { LanguageId } from '../domain/language';
import { PartOfSpeech } from '../domain/partOfSpeech';
import { createsListForWordType, listForStarterWordType } from '../domain/starterVocabulary';
import type { Word } from '../domain/word';
import { WordListKind } from '../domain/wordList';
import type { SkippedWordSetEntries, WordSetTopic } from '../domain/wordSets';
import {
  WORD_SET_TOPIC_LIST_NAMES,
  WORD_SET_TOPICS,
  wordSetEntryKey,
  withoutRepeatedWords,
  withoutSkippedEntries,
} from '../domain/wordSets';
import type { DictionaryLookup, WordSetEntry, WordSetSummary } from './dictionaryLookup';
import type { ProfileListFinder } from './profileListFinder';
import { createProfileListFinder } from './profileListFinder';

export interface WordSetServices {
  profileId: number;
  languageId: LanguageId;
  /** The pack the sets come from; added sets are remembered per pack. */
  packId: string;
  /** The language's extra default lists, so words find e.g. Measure words. */
  languageExtraLists: readonly DefaultWordListDefinition[];
  dictionaryLookup: Pick<DictionaryLookup, 'wordSets' | 'wordSetSources' | 'wordSetEntries'>;
  wordRepository: WordRepository;
  wordListRepository: WordListRepository;
  wordSetRepository: WordSetRepository;
}

export interface WordSetChoice extends WordSetSummary {
  isAdded: boolean;
}

export interface WordSetAddition {
  /** New words, set by set. */
  addedWords: Word[];
  /** The new words curated as nouns, which can be split into characters. */
  addedNouns: Word[];
  /** Words the profile already had; they keep their meanings and join the topic's list. */
  alreadyHadCount: number;
  /** The list holding every word of the topic's sets, e.g. Health-related words. */
  topicListName: string;
}

/**
 * The topic's sets in pack order, each marked when the profile already added it. A set shown
 * under two topics counts as added under both.
 */
export async function loadWordSetChoices(
  services: WordSetServices,
  topic: WordSetTopic,
): Promise<WordSetChoice[]> {
  const sets = await services.dictionaryLookup.wordSets(topic, services.languageId);
  const sources = await services.dictionaryLookup.wordSetSources();
  const sourceOf = (setId: string) => sources.get(setId) ?? setId;
  const added = await services.wordSetRepository.addedSetIds(services.profileId, services.packId);
  const addedSources = new Set([...added].map(sourceOf));
  return sets.map((set) => ({ ...set, isAdded: addedSources.has(sourceOf(set.setId)) }));
}

export interface WordSetTopicChoices {
  topic: WordSetTopic;
  choices: WordSetChoice[];
}

/** Every topic with sets for the profile's language, in display order, with its sets. */
export async function loadWordSetTopics(services: WordSetServices): Promise<WordSetTopicChoices[]> {
  const topics: WordSetTopicChoices[] = [];
  for (const topic of WORD_SET_TOPICS) {
    const choices = await loadWordSetChoices(services, topic);
    if (choices.length > 0) topics.push({ topic, choices });
  }
  return topics;
}

/** Adds an existing word to the given lists it isn't in yet. */
async function addToMissingLists(
  services: WordSetServices,
  word: Word,
  listIds: readonly number[],
): Promise<void> {
  const current = new Set(await services.wordListRepository.listIdsContainingWord(word.id));
  const missing = [...new Set(listIds)].filter((listId) => !current.has(listId));
  await services.wordListRepository.addWordToLists(
    word.id,
    missing.map((wordListId) => ({ wordListId })),
  );
}

async function createEntryWord(services: WordSetServices, entry: WordSetEntry): Promise<Word> {
  const { headword, variant, reading, meanings } = entry;
  return services.wordRepository.findOrCreateWord({
    profileId: services.profileId,
    headword,
    variant,
    reading,
    definitions: meanings,
  });
}

/** A set's words for the profile's language, for previewing before it is added. */
export async function loadWordSetPreview(
  services: WordSetServices,
  setId: string,
): Promise<WordSetEntry[]> {
  return withoutRepeatedWords(
    await services.dictionaryLookup.wordSetEntries([setId], services.languageId),
  );
}

/**
 * Adds the chosen sets, minus the words unchecked in their previews: each new word goes into
 * General Vocabulary, the list for its curated word type (created if missing), the topic's list,
 * the list of each chosen set it is in (named after the set; both created if missing) and any
 * extra lists chosen, with its curated meanings. A word in several sets is added once; a word the
 * profile already has keeps its meanings and lists, and joins the topic's, sets' and extra lists.
 */
export async function addWordSets(
  services: WordSetServices,
  topic: WordSetTopic,
  setIds: readonly string[],
  extraListIds: readonly number[],
  skipped: SkippedWordSetEntries = new Map(),
): Promise<WordSetAddition> {
  const { profileId, languageId, languageExtraLists } = services;
  const setEntries = withoutSkippedEntries(
    await services.dictionaryLookup.wordSetEntries(setIds, languageId),
    skipped,
  );
  const entries = withoutRepeatedWords(setEntries);
  const wordsByKey = new Map<string, Word>();
  const ensureList = await createProfileListFinder(profileId, services.wordListRepository);
  const topicListName = WORD_SET_TOPIC_LIST_NAMES[topic];
  const topicList = await ensureList({ name: topicListName, kind: WordListKind.Topic });
  const generalList = await ensureList({ name: GENERAL_VOCABULARY_LIST_NAME });
  const addition: WordSetAddition = {
    addedWords: [],
    addedNouns: [],
    alreadyHadCount: 0,
    topicListName,
  };
  for (const entry of entries) {
    const existing = await services.wordRepository.findWord(
      profileId,
      entry.headword,
      entry.reading,
    );
    if (existing) {
      await addToMissingLists(services, existing, [topicList.id, ...extraListIds]);
      wordsByKey.set(wordSetEntryKey(entry), existing);
      addition.alreadyHadCount++;
      continue;
    }
    const typeList = await ensureList(
      listForStarterWordType(entry.wordType, languageExtraLists),
      createsListForWordType(entry.wordType),
    );
    const word = await createEntryWord(services, entry);
    await addToMissingLists(services, word, [
      generalList.id,
      ...(typeList ? [typeList.id] : []),
      topicList.id,
      ...extraListIds,
    ]);
    wordsByKey.set(wordSetEntryKey(entry), word);
    addition.addedWords.push(word);
    if (entry.wordType === PartOfSpeech.Noun) addition.addedNouns.push(word);
  }
  await addToSetLists(services, ensureList, topic, setEntries, wordsByKey);
  await services.wordSetRepository.recordAddedSets(profileId, services.packId, setIds);
  return addition;
}

/** Each chosen set's words, in a topic list named after the set (e.g. "Bank & ATM"). */
async function addToSetLists(
  services: WordSetServices,
  ensureList: ProfileListFinder,
  topic: WordSetTopic,
  setEntries: readonly WordSetEntry[],
  wordsByKey: ReadonlyMap<string, Word>,
): Promise<void> {
  const sets = await services.dictionaryLookup.wordSets(topic, services.languageId);
  for (const { setId, title } of sets) {
    const words = setEntries
      .filter((entry) => entry.setId === setId)
      .flatMap((entry) => wordsByKey.get(wordSetEntryKey(entry)) ?? []);
    if (words.length === 0) continue;
    const setList = await ensureList({ name: title, kind: WordListKind.Topic });
    for (const word of words) await addToMissingLists(services, word, [setList.id]);
  }
}
