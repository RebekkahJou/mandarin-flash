/**
 * Writes the curated Mandarin data (scripts/data/mandarin-taiwan-readings.tsv and its
 * corrections file, mandarin-starter-words.tsv, mandarin-components.tsv,
 * mandarin-radical-strokes.tsv and the mandarin-word-set*.tsv files) into the built-in Mandarin
 * pack without rebuilding its dictionary, applies the meaning corrections
 * (src/services/languages/mandarinMeaningRemovals.ts and written-out abbreviations), removes the
 * audited example sentences (mandarin-sentence-removals.tsv), and rewrites its metadata
 * (versions and licenses) from MANDARIN_PACK_METADATA. Run on a developer machine after
 * editing either file:
 *
 *   npm run update:mandarin-curated-data
 */
import Database from 'better-sqlite3';
import { readFileSync } from 'node:fs';

import { PACK_SCHEMA_VERSION } from '../src/data/packSchema';
import { parseComponentsFile, writeComponents } from './lib/componentsFile';
import {
  MANDARIN_COMPONENTS_PATH,
  MANDARIN_PACK_METADATA,
  MANDARIN_PACK_PATH,
  MANDARIN_PACK_VERSION,
  MANDARIN_RADICAL_STROKES_PATH,
  MANDARIN_SENTENCE_REMOVALS_PATH,
  MANDARIN_STARTER_WORDS_PATH,
  MANDARIN_WORD_SETS_PATH,
  MANDARIN_TAIWAN_READING_CORRECTIONS_PATH,
  MANDARIN_TAIWAN_READINGS_PATH,
  MANDARIN_WORD_SET_ENTRIES_PATH,
  writePackMetadata,
} from './lib/mandarinPack';
import { parseRadicalStrokesFile, writeCharacters } from './lib/radicalStrokesFile';
import {
  findStarterWordProblems,
  parseStarterWordsFile,
  writeStarterWords,
} from './lib/starterWordsFile';
import { applyTaiwanReadings, readTaiwanReadingFiles } from './lib/taiwanReadingsFile';
import { MANDARIN_MEANING_REMOVALS } from '../src/services/languages/mandarinMeaningRemovals';
import { applyMeaningCorrections } from './lib/packMeaningCorrections';
import { parseSentenceRemovalsFile, removeSentences } from './lib/packSentenceRemovals';
import {
  findWordSetReadingNotes,
  parseWordSetEntriesFile,
  parseWordSetsFile,
  writeWordSets,
} from './lib/wordSetsFile';

function main(): void {
  const words = parseStarterWordsFile(readFileSync(MANDARIN_STARTER_WORDS_PATH, 'utf8'));
  const components = parseComponentsFile(readFileSync(MANDARIN_COMPONENTS_PATH, 'utf8'));
  const wordSets = parseWordSetsFile(readFileSync(MANDARIN_WORD_SETS_PATH, 'utf8'));
  const wordSetEntries = parseWordSetEntriesFile(
    readFileSync(MANDARIN_WORD_SET_ENTRIES_PATH, 'utf8'),
    wordSets,
  );
  const taiwanReadings = readTaiwanReadingFiles(
    MANDARIN_TAIWAN_READINGS_PATH,
    MANDARIN_TAIWAN_READING_CORRECTIONS_PATH,
  );
  const database = new Database(MANDARIN_PACK_PATH);
  const updatedCount = applyTaiwanReadings(database, taiwanReadings);
  console.log(`Gave ${updatedCount} entries their Taiwan reading.`);
  // The pack was corrected by an earlier run, so removals that match nothing are expected here.
  applyMeaningCorrections(database, MANDARIN_MEANING_REMOVALS);
  const sentenceRemovals = parseSentenceRemovalsFile(
    readFileSync(MANDARIN_SENTENCE_REMOVALS_PATH, 'utf8'),
  );
  // Likewise, sentences removed by an earlier run no longer match.
  const unmatchedSentences = removeSentences(database, sentenceRemovals).length;
  console.log(`Removed ${sentenceRemovals.length - unmatchedSentences} audited example sentences.`);
  const problems = findStarterWordProblems(database, words);
  if (problems.length > 0) {
    console.error(problems.join('\n'));
    process.exit(1);
  }
  writeStarterWords(database, words);
  writeComponents(database, components);
  for (const note of findWordSetReadingNotes(database, wordSetEntries)) console.warn(note);
  writeWordSets(database, wordSets, wordSetEntries);
  const radicalStrokes = parseRadicalStrokesFile(
    readFileSync(MANDARIN_RADICAL_STROKES_PATH, 'utf8'),
  );
  writeCharacters(database, radicalStrokes);
  database.exec('DELETE FROM pack_metadata');
  writePackMetadata(database, MANDARIN_PACK_METADATA);
  database.exec('VACUUM');
  database.close();
  console.log(
    `Wrote ${words.length} starter words, ${components.length} components and ${wordSetEntries.length} entries in ${wordSets.length} word sets, radical data for ${radicalStrokes.size} characters (pack version ${MANDARIN_PACK_VERSION}, schema ${PACK_SCHEMA_VERSION}).`,
  );
}

main();
