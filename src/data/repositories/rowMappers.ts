import { FrequencyTier, isFrequencyTier } from '../../domain/frequencyTier';
import { ComponentsWordList } from '../../domain/componentsWordList';
import { GeneralWordList } from '../../domain/generalWordList';
import { TopicWordList } from '../../domain/topicWordList';
import { NewWordsWordList } from '../../domain/newWordsWordList';
import { isPartOfSpeech } from '../../domain/partOfSpeech';
import { PartOfSpeechWordList } from '../../domain/partOfSpeechWordList';
import type { SavedMeanings } from '../../domain/savedMeaningUpdates';
import { ScriptStudyWordList } from '../../domain/scriptStudyWordList';
import type { Word } from '../../domain/word';
import type { WordList, WordListEntry } from '../../domain/wordList';
import { WordListKind } from '../../domain/wordList';

export interface WordRow {
  id: number;
  profile_id: number;
  headword: string;
  variant: string | null;
  reading: string;
  definitions: string;
  frequency_tier: string;
  created_at: number;
}

export interface WordListRow {
  id: number;
  profile_id: number;
  name: string;
  kind: string;
  part_of_speech: string | null;
}

export type WordListEntryRow = WordRow & {
  entry_id: number;
  definitions_override: string | null;
};

export const WORD_COLUMNS =
  'words.id, words.profile_id, words.headword, words.variant, words.reading, words.definitions, words.frequency_tier, words.created_at';

export function serializeDefinitions(definitions: readonly string[]): string {
  return JSON.stringify(definitions);
}

export function parseDefinitions(serialized: string): string[] {
  const parsed: unknown = JSON.parse(serialized);
  return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : [];
}

/** A row's id and its word's written forms, for reading saved meanings. */
export interface WordMeaningsRow {
  id: number;
  headword: string;
  variant: string | null;
}

/** serializedMeanings is the word's own meanings or a list entry's. */
export function savedMeaningsFrom(row: WordMeaningsRow, serializedMeanings: string): SavedMeanings {
  const wordForms = row.variant ? [row.headword, row.variant] : [row.headword];
  return { id: row.id, meanings: parseDefinitions(serializedMeanings), wordForms };
}

/** An unexpected stored value falls back to the most frequent tier rather than hiding the word. */
export function toFrequencyTier(storedTier: string): FrequencyTier {
  return isFrequencyTier(storedTier) ? storedTier : FrequencyTier.HighIncidence;
}

export function toWord(row: WordRow): Word {
  return {
    id: row.id,
    profileId: row.profile_id,
    headword: row.headword,
    variant: row.variant ?? undefined,
    reading: row.reading,
    definitions: parseDefinitions(row.definitions),
    frequencyTier: toFrequencyTier(row.frequency_tier),
    addedAtMs: row.created_at,
  };
}

export function toWordListEntry(row: WordListEntryRow): WordListEntry {
  return {
    entryId: row.entry_id,
    word: toWord(row),
    definitionsOverride:
      row.definitions_override === null ? undefined : parseDefinitions(row.definitions_override),
  };
}

export function toWordList(row: WordListRow, entries: WordListEntry[] = []): WordList {
  const props = { id: row.id, profileId: row.profile_id, name: row.name, entries };
  if (
    row.kind === WordListKind.PartOfSpeech &&
    row.part_of_speech &&
    isPartOfSpeech(row.part_of_speech)
  ) {
    return new PartOfSpeechWordList({ ...props, partOfSpeech: row.part_of_speech });
  }
  if (row.kind === WordListKind.Components) return new ComponentsWordList(props);
  if (row.kind === WordListKind.ScriptStudy) return new ScriptStudyWordList(props);
  if (row.kind === WordListKind.NewWords) return new NewWordsWordList(props);
  if (row.kind === WordListKind.Topic) return new TopicWordList(props);
  return new GeneralWordList(props);
}
