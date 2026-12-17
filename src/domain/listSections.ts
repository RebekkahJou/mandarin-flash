/**
 * Groups a profile's word lists into the sections the Word lists and Practice tabs show, each
 * picked from a side menu: the user's own lists, word types, script basics and topics.
 */
import type { DefaultWordListDefinition } from './defaultWordLists';
import { listKindFor } from './defaultWordLists';
import { PartOfSpeech } from './partOfSpeech';
import { PartOfSpeechWordList } from './partOfSpeechWordList';
import type { WordList } from './wordList';
import { WORD_BASICS_TITLE, WordListKind } from './wordList';

export enum ListSection {
  /** New Words, General and Focus Vocabulary, and lists the user made. */
  YourLists = 'your_lists',
  PartsOfSpeech = 'parts_of_speech',
  /** Components and zhuyin symbols. */
  WordBasics = 'word_basics',
  /** Phrases, Time words, Question words, Numbers and topic word set lists. */
  TopicWords = 'topic_words',
}

/** Display order; the first section that has lists is shown first. */
export const LIST_SECTIONS_IN_ORDER: readonly ListSection[] = [
  ListSection.YourLists,
  ListSection.PartsOfSpeech,
  ListSection.WordBasics,
  ListSection.TopicWords,
];

export const LIST_SECTION_TITLES: Readonly<Record<ListSection, string>> = {
  [ListSection.YourLists]: 'Your lists',
  [ListSection.PartsOfSpeech]: 'Parts of speech',
  [ListSection.WordBasics]: WORD_BASICS_TITLE,
  [ListSection.TopicWords]: 'Topic words',
};

/** Question words and numbers are learnt as topics, though the dictionary tags them as types. */
const TOPIC_PARTS_OF_SPEECH: ReadonlySet<PartOfSpeech> = new Set([
  PartOfSpeech.QuestionWord,
  PartOfSpeech.Numeral,
]);

const SECTIONS_BY_KIND: Readonly<Record<WordListKind, ListSection>> = {
  [WordListKind.General]: ListSection.YourLists,
  [WordListKind.NewWords]: ListSection.YourLists,
  [WordListKind.PartOfSpeech]: ListSection.PartsOfSpeech,
  [WordListKind.Components]: ListSection.WordBasics,
  [WordListKind.ScriptStudy]: ListSection.WordBasics,
  [WordListKind.Topic]: ListSection.TopicWords,
};

/** The section for a list of this kind, and part of speech if it has one. */
export function sectionFor(kind: WordListKind, partOfSpeech?: PartOfSpeech): ListSection {
  if (partOfSpeech !== undefined && TOPIC_PARTS_OF_SPEECH.has(partOfSpeech)) {
    return ListSection.TopicWords;
  }
  return SECTIONS_BY_KIND[kind];
}

export function sectionOf(list: WordList): ListSection {
  const partOfSpeech = list instanceof PartOfSpeechWordList ? list.partOfSpeech : undefined;
  return sectionFor(list.kind, partOfSpeech);
}

/** A ready-made list's section, so the "+" in a section only suggests lists that belong there. */
export function sectionOfDefinition(definition: DefaultWordListDefinition): ListSection {
  return sectionFor(listKindFor(definition), definition.partOfSpeech);
}

/**
 * The kind a list the user names in this section gets: a topic list in Topic words, else a
 * general list. Parts of speech and Word Basics only offer ready-made lists.
 */
export function kindForNamedList(section: ListSection): WordListKind {
  return section === ListSection.TopicWords ? WordListKind.Topic : WordListKind.General;
}

/** Sections where the user may type a name for a new list. */
export function allowsNamedLists(section: ListSection): boolean {
  return section === ListSection.YourLists || section === ListSection.TopicWords;
}

/** Word Basics lists are turned on in Settings, so that section has no "+". */
export function canAddListsIn(section: ListSection): boolean {
  return section !== ListSection.WordBasics;
}

/** The sections that have at least one of the lists, in display order. */
export function sectionsWithLists(lists: readonly WordList[]): ListSection[] {
  const used = new Set(lists.map(sectionOf));
  return LIST_SECTIONS_IN_ORDER.filter((section) => used.has(section));
}

/**
 * The section to show: the chosen one while it still has lists, else the first that does (e.g.
 * after its last list was removed). Undefined when there are no lists.
 */
export function shownSection(
  chosen: ListSection | null,
  available: readonly ListSection[],
): ListSection | undefined {
  if (chosen !== null && available.includes(chosen)) return chosen;
  return available[0];
}
