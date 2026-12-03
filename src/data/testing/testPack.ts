import { LanguageId } from '../../domain/language';
import type { PackMetadata } from '../../domain/packMetadata';
import { packMetadataRows } from '../../domain/packMetadata';
import { PartOfSpeech } from '../../domain/partOfSpeech';
import {
  OCR_MODEL_FILE_KIND,
  OCR_MODEL_FILE_NAMES,
  OCR_PACK_FORMAT_NAME,
  OCR_PACK_SCHEMA_SQL,
  OCR_PACK_SCHEMA_VERSION,
} from '../ocrPackSchema';
import { PACK_FORMAT_NAME, PACK_SCHEMA_SQL, PACK_SCHEMA_VERSION } from '../packSchema';
import type { SqlDatabase } from '../sqlDatabase';

/** Metadata of a small valid Mandarin pack, for tests. Not bundled into the app. */
export const TEST_PACK_METADATA: PackMetadata = {
  packId: 'mandarin',
  packVersion: 1,
  schemaVersion: PACK_SCHEMA_VERSION,
  title: 'Mandarin',
  languageIds: [LanguageId.MandarinTraditional, LanguageId.MandarinSimplified],
  reliablePartsOfSpeech: [PartOfSpeech.Noun, PartOfSpeech.Verb, PartOfSpeech.Adjective],
  licenses: [
    {
      name: 'CC-CEDICT',
      usage: 'Dictionary meanings and pinyin',
      license: 'Creative Commons Attribution-ShareAlike 4.0',
      source: 'mdbg.net/chinese/dictionary?page=cc-cedict',
    },
  ],
};

/** Creates the pack tables and metadata in an empty database. */
export async function writeTestPack(
  database: SqlDatabase,
  metadata: PackMetadata = TEST_PACK_METADATA,
): Promise<void> {
  await database.exec(PACK_SCHEMA_SQL);
  for (const [key, value] of packMetadataRows(metadata, PACK_FORMAT_NAME)) {
    await database.run('INSERT INTO pack_metadata (key, value) VALUES (?, ?)', [key, value]);
  }
}

export const INSERT_PACK_ENTRY_SQL = `INSERT INTO entries
  (headword, variant, reading, variant_reading, glosses, rank) VALUES (?, ?, ?, ?, ?, ?)`;

/** Metadata of a small valid OCR pack, for tests. */
export const TEST_OCR_PACK_METADATA: PackMetadata = {
  packId: 'ocr-chinese',
  packVersion: 1,
  schemaVersion: OCR_PACK_SCHEMA_VERSION,
  title: 'Chinese photo text',
  languageIds: [LanguageId.MandarinTraditional, LanguageId.MandarinSimplified],
  reliablePartsOfSpeech: [],
  licenses: [
    {
      name: 'PaddleOCR PP-OCRv5',
      usage: 'Photo text models',
      license: 'Apache 2.0',
      source: 'github.com/PaddlePaddle/PaddleOCR',
    },
  ],
};

/** Creates an OCR pack with every model file, each holding a few placeholder bytes. */
export async function writeTestOcrPack(
  database: SqlDatabase,
  metadata: PackMetadata = TEST_OCR_PACK_METADATA,
): Promise<void> {
  await database.exec(OCR_PACK_SCHEMA_SQL);
  for (const [key, value] of packMetadataRows(metadata, OCR_PACK_FORMAT_NAME)) {
    await database.run('INSERT INTO pack_metadata (key, value) VALUES (?, ?)', [key, value]);
  }
  for (const name of OCR_MODEL_FILE_NAMES) {
    await database.run('INSERT INTO pack_files (name, kind, data) VALUES (?, ?, ?)', [
      name,
      OCR_MODEL_FILE_KIND,
      Uint8Array.of(1, 2, 3),
    ]);
  }
}
