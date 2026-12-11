import type { FrequencyTier } from '../../domain/frequencyTier';
import { NEW_WORD_TIER, downgradeTier } from '../../domain/frequencyTier';
import type { SavedMeanings } from '../../domain/savedMeaningUpdates';
import type { Word } from '../../domain/word';
import { WordListKind, allMeaningsOf } from '../../domain/wordList';
import type { SqlDatabase } from '../sqlDatabase';
import type { WordMeaningsRow, WordRow } from './rowMappers';
import {
  WORD_COLUMNS,
  parseDefinitions,
  savedMeaningsFrom,
  serializeDefinitions,
  toFrequencyTier,
  toWord,
} from './rowMappers';

export interface NewWord {
  profileId: number;
  headword: string;
  variant?: string;
  reading: string;
  definitions: readonly string[];
  /** When the word was added; now unless given, e.g. by a CSV file's time added. */
  addedAtMs?: number;
  /** The level a new word starts at; High practice unless given, e.g. by a CSV file's level. */
  frequencyTier?: FrequencyTier;
}

/** A word's learning level and when its practice stats began, to put back after an undo. */
export interface WordLevelState {
  frequencyTier: FrequencyTier;
  statsSinceMs: number;
}

/** How many of a profile's words from one starter set sit in one tier. */
export interface StarterSetTierCount {
  setNumber: number;
  frequencyTier: FrequencyTier;
  wordCount: number;
}

export interface WordWithListIds {
  word: Word;
  /** Each list the word is in, once, even if the list holds it more than once. */
  listIds: number[];
  /** The word's own meanings plus any meanings only some of its lists use. */
  meanings: string[];
}

/**
 * Sets frequency_tier and, when it actually changes, restarts the practice stats (SQLite reads the
 * old frequency_tier in the CASE). Parameters: new tier, change time, new tier again.
 */
const TIER_UPDATE = `stats_since = CASE WHEN frequency_tier <> ? THEN ? ELSE stats_since END,
  frequency_tier = ?`;

function parseListIds(joinedIds: string | null): number[] {
  return joinedIds === null ? [] : joinedIds.split(',').map(Number);
}

export function createWordRepository(database: SqlDatabase) {
  async function findWord(
    profileId: number,
    headword: string,
    reading: string,
  ): Promise<Word | null> {
    const row = await database.getFirst<WordRow>(
      `SELECT ${WORD_COLUMNS} FROM words WHERE profile_id = ? AND headword = ? AND reading = ?`,
      [profileId, headword, reading],
    );
    return row ? toWord(row) : null;
  }

  async function getWord(wordId: number): Promise<Word | null> {
    const row = await database.getFirst<WordRow>(`SELECT ${WORD_COLUMNS} FROM words WHERE id = ?`, [
      wordId,
    ]);
    return row ? toWord(row) : null;
  }

  /** Reuses the existing word (keeping its tier and meanings) so a word is stored only once. */
  async function findOrCreateWord(newWord: NewWord): Promise<Word> {
    const existing = await findWord(newWord.profileId, newWord.headword, newWord.reading);
    if (existing) return existing;
    const addedAtMs = newWord.addedAtMs ?? Date.now();
    const frequencyTier = newWord.frequencyTier ?? NEW_WORD_TIER;
    const result = await database.run(
      `INSERT INTO words (profile_id, headword, variant, reading, definitions, frequency_tier, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        newWord.profileId,
        newWord.headword,
        newWord.variant ?? null,
        newWord.reading,
        serializeDefinitions(newWord.definitions),
        frequencyTier,
        addedAtMs,
      ],
    );
    return {
      id: result.lastInsertRowId,
      profileId: newWord.profileId,
      headword: newWord.headword,
      variant: newWord.variant,
      reading: newWord.reading,
      definitions: [...newWord.definitions],
      frequencyTier,
      addedAtMs,
    };
  }

  /** Lists' own meanings for each word, in list display order. */
  async function listMeaningsByWordId(profileId: number): Promise<Map<number, string[][]>> {
    const rows = await database.getAll<{ word_id: number; definitions_override: string }>(
      `SELECT word_list_entries.word_id, word_list_entries.definitions_override
       FROM word_list_entries JOIN word_lists ON word_lists.id = word_list_entries.word_list_id
       WHERE word_lists.profile_id = ? AND word_list_entries.definitions_override IS NOT NULL
       ORDER BY word_lists.sort_order, word_lists.id, word_list_entries.id`,
      [profileId],
    );
    const meaningsByWordId = new Map<number, string[][]>();
    for (const row of rows) {
      const wordMeanings = meaningsByWordId.get(row.word_id) ?? [];
      wordMeanings.push(parseDefinitions(row.definitions_override));
      meaningsByWordId.set(row.word_id, wordMeanings);
    }
    return meaningsByWordId;
  }

  /** Newest first. Words that are in no list are included so they can be put back into one. */
  async function listWordsWithListIds(profileId: number): Promise<WordWithListIds[]> {
    const listMeanings = await listMeaningsByWordId(profileId);
    const rows = await database.getAll<WordRow & { list_ids: string | null }>(
      `SELECT ${WORD_COLUMNS}, GROUP_CONCAT(DISTINCT word_list_entries.word_list_id) AS list_ids
       FROM words LEFT JOIN word_list_entries ON word_list_entries.word_id = words.id
       WHERE words.profile_id = ?
       GROUP BY words.id
       ORDER BY words.created_at DESC, words.id DESC`,
      [profileId],
    );
    return rows.map((row) => {
      const word = toWord(row);
      return {
        word,
        listIds: parseListIds(row.list_ids),
        meanings: allMeaningsOf(word.definitions, listMeanings.get(word.id) ?? []),
      };
    });
  }

  /** Each word's learning level and lists, without meanings: enough to count All words. */
  async function listWordLevelsWithListIds(
    profileId: number,
  ): Promise<{ word: Pick<Word, 'frequencyTier'>; listIds: number[] }[]> {
    const rows = await database.getAll<{ frequency_tier: string; list_ids: string | null }>(
      `SELECT words.frequency_tier, GROUP_CONCAT(DISTINCT word_list_entries.word_list_id) AS list_ids
       FROM words LEFT JOIN word_list_entries ON word_list_entries.word_id = words.id
       WHERE words.profile_id = ?
       GROUP BY words.id`,
      [profileId],
    );
    return rows.map((row) => ({
      word: { frequencyTier: toFrequencyTier(row.frequency_tier) },
      listIds: parseListIds(row.list_ids),
    }));
  }

  /** Each word's id, headword and reading, for updating readings after a pack change. */
  async function listWordReadings(
    profileId: number,
  ): Promise<{ wordId: number; headword: string; reading: string }[]> {
    const rows = await database.getAll<{ id: number; headword: string; reading: string }>(
      'SELECT id, headword, reading FROM words WHERE profile_id = ?',
      [profileId],
    );
    return rows.map((row) => ({ wordId: row.id, headword: row.headword, reading: row.reading }));
  }

  /** Each word's own meanings, for updating saved copies when the pack's meanings change. */
  async function listWordMeanings(profileId: number): Promise<SavedMeanings[]> {
    const rows = await database.getAll<WordMeaningsRow & { definitions: string }>(
      'SELECT id, headword, variant, definitions FROM words WHERE profile_id = ?',
      [profileId],
    );
    return rows.map((row) => savedMeaningsFrom(row, row.definitions));
  }

  async function setWordMeanings(wordId: number, meanings: readonly string[]): Promise<void> {
    await database.run('UPDATE words SET definitions = ? WHERE id = ?', [
      serializeDefinitions(meanings),
      wordId,
    ]);
  }

  /** Deletes words from the profile; their list entries, practice history and character links go too. */
  async function deleteWords(wordIds: readonly number[]): Promise<void> {
    await database.transaction(async () => {
      for (const wordId of wordIds) {
        await database.run('DELETE FROM words WHERE id = ?', [wordId]);
      }
    });
  }

  /** Moves everything attached to one word onto another, then deletes the first. */
  async function mergeWordInto(fromWordId: number, intoWordId: number): Promise<void> {
    // Lists that already hold the word it merges into keep a single entry.
    await database.run(
      `DELETE FROM word_list_entries WHERE word_id = ? AND word_list_id IN
         (SELECT word_list_id FROM word_list_entries WHERE word_id = ?)`,
      [fromWordId, intoWordId],
    );
    await database.run('UPDATE word_list_entries SET word_id = ? WHERE word_id = ?', [
      intoWordId,
      fromWordId,
    ]);
    await database.run('UPDATE review_events SET word_id = ? WHERE word_id = ?', [
      intoWordId,
      fromWordId,
    ]);
    // Links the merged word already has stay; the rest go with the deleted word.
    await database.run(
      'UPDATE OR IGNORE word_parts SET compound_word_id = ? WHERE compound_word_id = ?',
      [intoWordId, fromWordId],
    );
    await database.run('UPDATE word_parts SET part_word_id = ? WHERE part_word_id = ?', [
      intoWordId,
      fromWordId,
    ]);
    await database.run(
      `UPDATE words SET starter_set = COALESCE(starter_set,
         (SELECT starter_set FROM words WHERE id = ?)) WHERE id = ?`,
      [fromWordId, intoWordId],
    );
    await database.run('DELETE FROM words WHERE id = ?', [fromWordId]);
  }

  /**
   * Gives a word a new reading. If the profile already has the word with that reading, the two
   * are merged: the existing word keeps its meanings and learning level, and gains the other's
   * lists, practice history, character links and starter set.
   */
  async function changeWordReading(wordId: number, newReading: string): Promise<void> {
    const word = await getWord(wordId);
    if (!word || word.reading === newReading) return;
    await database.transaction(async () => {
      const existing = await findWord(word.profileId, word.headword, newReading);
      if (existing) await mergeWordInto(wordId, existing.id);
      else await database.run('UPDATE words SET reading = ? WHERE id = ?', [newReading, wordId]);
    });
  }

  async function countWords(profileId: number): Promise<number> {
    const row = await database.getFirst<{ word_count: number }>(
      'SELECT COUNT(*) AS word_count FROM words WHERE profile_id = ?',
      [profileId],
    );
    return row?.word_count ?? 0;
  }

  /**
   * The tier lives on the word row, so this changes it in every list at once. A real change
   * restarts the word's practice stats, which are per level.
   */
  async function setFrequencyTier(
    wordId: number,
    tier: FrequencyTier,
    changedAtMs = Date.now(),
  ): Promise<void> {
    await database.run(`UPDATE words SET ${TIER_UPDATE} WHERE id = ?`, [
      tier,
      changedAtMs,
      tier,
      wordId,
    ]);
  }

  /** Sets the tier of every word in a list, e.g. zhuyin cards moved to Retention. */
  async function setFrequencyTierForList(
    wordListId: number,
    tier: FrequencyTier,
    changedAtMs = Date.now(),
  ): Promise<void> {
    await database.run(
      `UPDATE words SET ${TIER_UPDATE}
       WHERE id IN (SELECT word_id FROM word_list_entries WHERE word_list_id = ?)`,
      [tier, changedAtMs, tier, wordListId],
    );
  }

  /** Starts the word's practice stats over from now; the answers themselves are kept. */
  async function clearPracticeStats(wordId: number, clearedAtMs = Date.now()): Promise<void> {
    await database.run('UPDATE words SET stats_since = ? WHERE id = ?', [clearedAtMs, wordId]);
  }

  async function levelStateOf(wordId: number): Promise<WordLevelState | null> {
    const row = await database.getFirst<{ frequency_tier: string; stats_since: number }>(
      'SELECT frequency_tier, stats_since FROM words WHERE id = ?',
      [wordId],
    );
    if (!row) return null;
    return { frequencyTier: toFrequencyTier(row.frequency_tier), statsSinceMs: row.stats_since };
  }

  /** Puts a level back exactly, stats start included, e.g. when Learned is undone in practice. */
  async function restoreLevelState(wordId: number, state: WordLevelState): Promise<void> {
    await database.run('UPDATE words SET frequency_tier = ?, stats_since = ? WHERE id = ?', [
      state.frequencyTier,
      state.statsSinceMs,
      wordId,
    ]);
  }

  /** One UPDATE on the shared word row, so the new tier applies in every list at once. */
  async function markWordLearned(wordId: number): Promise<FrequencyTier | null> {
    const word = await getWord(wordId);
    if (!word) return null;
    const newTier = downgradeTier(word.frequencyTier);
    await setFrequencyTier(wordId, newTier);
    return newTier;
  }

  /**
   * Any of the profile's words written this way, whatever its reading. Component cards (氵, 口
   * as a radical) are left out: they study the component, not the character.
   */
  async function findWordByHeadword(profileId: number, headword: string): Promise<Word | null> {
    const row = await database.getFirst<WordRow>(
      `SELECT ${WORD_COLUMNS} FROM words
       WHERE profile_id = ? AND headword = ? AND NOT EXISTS (
         SELECT 1 FROM word_list_entries JOIN word_lists ON word_lists.id = word_list_entries.word_list_id
         WHERE word_list_entries.word_id = words.id AND word_lists.kind = ?)
       ORDER BY id LIMIT 1`,
      [profileId, headword, WordListKind.Components],
    );
    return row ? toWord(row) : null;
  }

  /**
   * The profile's words for games with another profile: everything in All words except component
   * cards and script study cards (such as zhuyin symbols), which study a script, not a word.
   */
  async function listGameWords(profileId: number): Promise<Word[]> {
    const rows = await database.getAll<WordRow>(
      `SELECT ${WORD_COLUMNS} FROM words
       WHERE profile_id = ? AND NOT EXISTS (
         SELECT 1 FROM word_list_entries JOIN word_lists ON word_lists.id = word_list_entries.word_list_id
         WHERE word_list_entries.word_id = words.id AND word_lists.kind IN (?, ?))
       ORDER BY id`,
      [profileId, WordListKind.Components, WordListKind.ScriptStudy],
    );
    return rows.map(toWord);
  }

  /** Records which words make up a compound; a position already linked is replaced. */
  async function linkWordParts(
    compoundWordId: number,
    parts: readonly { position: number; partWordId: number }[],
  ): Promise<void> {
    await database.transaction(async () => {
      for (const { position, partWordId } of parts) {
        await database.run(
          'INSERT OR REPLACE INTO word_parts (compound_word_id, position, part_word_id) VALUES (?, ?, ?)',
          [compoundWordId, position, partWordId],
        );
      }
    });
  }

  /** The words a compound is made of, in the order they appear in it. */
  async function listWordParts(compoundWordId: number): Promise<Word[]> {
    const rows = await database.getAll<WordRow>(
      `SELECT ${WORD_COLUMNS} FROM word_parts JOIN words ON words.id = word_parts.part_word_id
       WHERE word_parts.compound_word_id = ? ORDER BY word_parts.position`,
      [compoundWordId],
    );
    return rows.map(toWord);
  }

  /** Counts a word toward a starter set, unless it already counts toward an earlier one. */
  async function assignStarterSet(wordId: number, setNumber: number): Promise<void> {
    await database.run('UPDATE words SET starter_set = ? WHERE id = ? AND starter_set IS NULL', [
      setNumber,
      wordId,
    ]);
  }

  async function starterSetTierCounts(profileId: number): Promise<StarterSetTierCount[]> {
    const rows = await database.getAll<{
      starter_set: number;
      frequency_tier: string;
      word_count: number;
    }>(
      `SELECT starter_set, frequency_tier, COUNT(*) AS word_count FROM words
       WHERE profile_id = ? AND starter_set IS NOT NULL
       GROUP BY starter_set, frequency_tier`,
      [profileId],
    );
    return rows.map((row) => ({
      setNumber: row.starter_set,
      frequencyTier: toFrequencyTier(row.frequency_tier),
      wordCount: row.word_count,
    }));
  }

  return {
    findWord,
    getWord,
    findOrCreateWord,
    listWordsWithListIds,
    listWordLevelsWithListIds,
    listWordReadings,
    changeWordReading,
    deleteWords,
    listWordMeanings,
    setWordMeanings,
    countWords,
    setFrequencyTier,
    setFrequencyTierForList,
    clearPracticeStats,
    markWordLearned,
    levelStateOf,
    restoreLevelState,
    assignStarterSet,
    starterSetTierCounts,
    findWordByHeadword,
    listGameWords,
    linkWordParts,
    listWordParts,
  };
}

export type WordRepository = ReturnType<typeof createWordRepository>;
