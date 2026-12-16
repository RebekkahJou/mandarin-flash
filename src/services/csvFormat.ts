import type { FrequencyTier } from '../domain/frequencyTier';
import { FREQUENCY_TIERS_IN_ORDER, NEW_WORD_TIER, isFrequencyTier } from '../domain/frequencyTier';
import { LEARNING_LEVEL_LABELS } from './learningLevelText';

/**
 * Column order shared by export and header-less import, so a file exported here always imports
 * back cleanly. Each language names the columns in its header row (e.g. "character", "pinyin").
 */
export const CSV_COLUMNS = ['headword', 'meaning', 'reading', 'added', 'level'] as const;
export type CsvColumn = (typeof CSV_COLUMNS)[number];
export type CsvHeaderNames = Readonly<Record<CsvColumn, string>>;

/** Language-neutral header names that import accepts for every language. */
const GENERIC_CSV_HEADERS: Readonly<Record<CsvColumn, readonly string[]>> = {
  headword: ['word', 'headword'],
  meaning: ['meaning'],
  reading: ['reading'],
  added: ['added', 'time added', 'date added'],
  level: ['level', 'learning level'],
};

/** Lower-case header names that identify a column on import: the language's own, then generic. */
export function acceptedHeaderNames(column: CsvColumn, languageHeaders: CsvHeaderNames): string[] {
  return [languageHeaders[column], ...GENERIC_CSV_HEADERS[column]].map((name) =>
    name.toLowerCase(),
  );
}

export function exportHeaderRow(languageHeaders: CsvHeaderNames): string[] {
  return CSV_COLUMNS.map((column) => languageHeaders[column]);
}

/** Time added as an ISO 8601 date and time in UTC, e.g. 2026-11-20T08:15:00.000Z. */
export function formatAddedTime(addedAtMs: number): string {
  return new Date(addedAtMs).toISOString();
}

/** Any date or date and time JavaScript reads; undefined when empty or unreadable. */
export function parseAddedTime(cell: string): number | undefined {
  if (cell === '') return undefined;
  const addedAtMs = Date.parse(cell);
  return Number.isFinite(addedAtMs) && addedAtMs >= 0 ? addedAtMs : undefined;
}

/** The learning level as the app names it, e.g. "High practice". */
export function formatLearningLevel(tier: FrequencyTier): string {
  return LEARNING_LEVEL_LABELS[tier];
}

/**
 * Reads a level name in any capitals (or the stored value, e.g. "retention"). Files from before
 * the level column, and unreadable cells, give High practice, the level new words start at.
 */
export function parseLearningLevel(cell: string): FrequencyTier {
  const normalizedCell = cell.trim().toLowerCase();
  if (isFrequencyTier(normalizedCell)) return normalizedCell;
  const namedTier = FREQUENCY_TIERS_IN_ORDER.find(
    (tier) => LEARNING_LEVEL_LABELS[tier].toLowerCase() === normalizedCell,
  );
  return namedTier ?? NEW_WORD_TIER;
}

/** What an imported CSV file may hold, for the info button in the import popup. */
export function csvImportHelp(languageHeaders: CsvHeaderNames): string {
  const columns = CSV_COLUMNS.map((column) => languageHeaders[column]).join(', ');
  return `Each row is one word. The columns are ${columns}, in that order, or in any order when a first row names them. Only the ${languageHeaders.headword} is needed: a missing meaning or ${languageHeaders.reading} comes from the dictionary. Separate several meanings with "${MEANING_SEPARATOR.trim()}". "Export CSV" in "List tools" makes a file in this format.`;
}

/** Meanings often contain ";" themselves (e.g. "row; line"), so a distinct separator is used. */
export const MEANING_SEPARATOR = ' / ';

export function joinMeanings(meanings: readonly string[]): string {
  return meanings.join(MEANING_SEPARATOR);
}

export function splitMeanings(cell: string): string[] {
  return cell
    .split('/')
    .map((meaning) => meaning.trim())
    .filter((meaning) => meaning.length > 0);
}
