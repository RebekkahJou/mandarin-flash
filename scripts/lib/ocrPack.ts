import type Database from 'better-sqlite3';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import {
  OCR_MODEL_FILE_KIND,
  OCR_MODEL_FILE_NAMES,
  OCR_PACK_FORMAT_NAME,
  OCR_PACK_SCHEMA_VERSION,
} from '../../src/data/ocrPackSchema';
import { LanguageId } from '../../src/domain/language';
import type { PackMetadata } from '../../src/domain/packMetadata';
import { packMetadataRows } from '../../src/domain/packMetadata';

/** Bump when the models change, so installed copies are replaced by the new pack. */
export const OCR_PACK_VERSION = 1;

/** PP-OCRv5 reads Traditional and Simplified Chinese with one set of models. */
export const OCR_PACK_METADATA: PackMetadata = {
  packId: 'ocr-chinese',
  packVersion: OCR_PACK_VERSION,
  schemaVersion: OCR_PACK_SCHEMA_VERSION,
  title: 'Chinese photo text',
  languageIds: [LanguageId.MandarinTraditional, LanguageId.MandarinSimplified],
  reliablePartsOfSpeech: [],
  licenses: [
    {
      name: 'PaddleOCR PP-OCRv5 mobile',
      usage: 'Text detection and recognition models, and their character list',
      license: 'Apache License 2.0',
      source: 'github.com/PaddlePaddle/PaddleOCR',
    },
  ],
};

/** The model files the engine needs that aren't in the folder. */
export function findMissingModelFiles(modelDirectory: string): string[] {
  return OCR_MODEL_FILE_NAMES.filter((name) => !existsSync(path.join(modelDirectory, name)));
}

export function writeOcrPack(
  database: Database.Database,
  metadata: PackMetadata,
  modelDirectory: string,
): void {
  const insertMetadata = database.prepare('INSERT INTO pack_metadata (key, value) VALUES (?, ?)');
  for (const [key, value] of packMetadataRows(metadata, OCR_PACK_FORMAT_NAME)) {
    insertMetadata.run(key, value);
  }
  const insertFile = database.prepare('INSERT INTO pack_files (name, kind, data) VALUES (?, ?, ?)');
  for (const name of OCR_MODEL_FILE_NAMES) {
    insertFile.run(name, OCR_MODEL_FILE_KIND, readFileSync(path.join(modelDirectory, name)));
  }
}
