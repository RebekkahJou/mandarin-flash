/**
 * @jest-environment node
 */
import Database from 'better-sqlite3';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { OCR_MODEL_FILE_NAMES, OCR_PACK_SCHEMA_SQL } from '../../src/data/ocrPackSchema';
import { validateOcrPackDatabase } from '../../src/data/packValidation';
import { openNodeDatabase } from '../../src/data/testing/nodeSqlDatabase';
import { OCR_PACK_METADATA, findMissingModelFiles, writeOcrPack } from '../lib/ocrPack';

describe('OCR pack builder', () => {
  let workFolder: string;

  beforeEach(() => {
    workFolder = mkdtempSync(path.join(tmpdir(), 'ocr-pack-'));
  });

  afterEach(() => rmSync(workFolder, { recursive: true, force: true }));

  function writeModelFiles(names: readonly string[]): void {
    for (const name of names) writeFileSync(path.join(workFolder, name), Uint8Array.of(7, 8, 9));
  }

  it('lists the model files a folder is missing', () => {
    writeModelFiles(OCR_MODEL_FILE_NAMES.slice(1));
    expect(findMissingModelFiles(workFolder)).toEqual([OCR_MODEL_FILE_NAMES[0]]);
  });

  it('finds nothing missing in a complete folder', () => {
    writeModelFiles(OCR_MODEL_FILE_NAMES);
    expect(findMissingModelFiles(workFolder)).toEqual([]);
  });

  it('writes a pack the app accepts, with the real metadata', async () => {
    writeModelFiles(OCR_MODEL_FILE_NAMES);
    const databasePath = path.join(workFolder, 'ocr.db');
    const database = new Database(databasePath);
    database.exec(OCR_PACK_SCHEMA_SQL);
    writeOcrPack(database, OCR_PACK_METADATA, workFolder);
    database.close();

    const builtPack = openNodeDatabase(databasePath);
    try {
      expect(await validateOcrPackDatabase(builtPack)).toEqual(OCR_PACK_METADATA);
    } finally {
      await builtPack.close();
    }
  });
});
