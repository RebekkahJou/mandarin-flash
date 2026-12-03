/**
 * Layout of an OCR pack: the models the photo text add-on reads with. It uses the language
 * packs' file format and signature (packSignature.ts) and their pack_metadata keys, with its own
 * format name and only a pack_files table. Written by scripts/build-ocr-pack.ts, checked by
 * validateOcrPackDatabase and unpacked to a folder the native OCR engine loads.
 */
import { PackFileKind } from './packSchema';

export const OCR_PACK_FORMAT_NAME = 'mandarin-flash-ocr-pack';
export const OCR_PACK_SCHEMA_VERSION = 1;

/**
 * The files the native engine loads from the pack's folder. They match the names in
 * modules/ocr-engine/cpp/ocr_engine.cpp.
 */
export const OCR_MODEL_FILE_NAMES: readonly string[] = [
  'detection.param',
  'detection.bin',
  'recognition.param',
  'recognition.bin',
  'characters.txt',
];

export const OCR_MODEL_FILE_KIND = PackFileKind.OcrModel;

export const OCR_PACK_SCHEMA_SQL = `
  CREATE TABLE pack_metadata (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  ) WITHOUT ROWID;

  -- The model files, written to app storage when the pack is installed.
  CREATE TABLE pack_files (
    name TEXT PRIMARY KEY,
    kind TEXT NOT NULL,
    data BLOB NOT NULL
  ) WITHOUT ROWID;
`;

export const OCR_PACK_TABLE_COLUMNS: Readonly<Record<string, readonly string[]>> = {
  pack_metadata: ['key', 'value'],
  pack_files: ['name', 'kind', 'data'],
};
