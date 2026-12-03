/**
 * Builds the OCR pack database from converted ncnn models. Run on a developer machine only:
 *
 *   npm run build:ocr-pack -- <modelDirectory> <output.db>
 *
 * <modelDirectory> holds the PaddleOCR PP-OCRv5 mobile models converted to ncnn
 * (detection.param/.bin, recognition.param/.bin) and the recognizer's characters.txt; see
 * "Photo text recognition (Phase 7)" in docs/multi-language-plan.md for how they were made. The
 * pack is validated as the app will validate it; sign it with `npm run pack:sign` to make an
 * installable .mfpack.
 */
import Database from 'better-sqlite3';
import { rmSync, statSync } from 'node:fs';

import { OCR_PACK_SCHEMA_SQL } from '../src/data/ocrPackSchema';
import { validateOcrPackDatabase } from '../src/data/packValidation';
import { openNodeDatabase } from '../src/data/testing/nodeSqlDatabase';
import { OCR_PACK_METADATA, findMissingModelFiles, writeOcrPack } from './lib/ocrPack';

const BYTES_PER_MEGABYTE = 1024 * 1024;

async function main(): Promise<void> {
  const [modelDirectory, outputPath] = process.argv.slice(2);
  if (!modelDirectory || !outputPath?.endsWith('.db')) {
    console.error('Usage: npm run build:ocr-pack -- <modelDirectory> <output.db>');
    process.exit(1);
  }
  const missingFiles = findMissingModelFiles(modelDirectory);
  if (missingFiles.length > 0) {
    console.error(`Missing model files in ${modelDirectory}: ${missingFiles.join(', ')}`);
    process.exit(1);
  }
  rmSync(outputPath, { force: true });
  const database = new Database(outputPath);
  database.exec(OCR_PACK_SCHEMA_SQL);
  database.transaction(() => writeOcrPack(database, OCR_PACK_METADATA, modelDirectory))();
  database.exec('VACUUM');
  database.close();
  const builtPack = openNodeDatabase(outputPath);
  try {
    await validateOcrPackDatabase(builtPack);
  } finally {
    await builtPack.close();
  }
  const sizeInMegabytes = (statSync(outputPath).size / BYTES_PER_MEGABYTE).toFixed(1);
  console.log(
    `Wrote ${OCR_PACK_METADATA.title} pack version ${OCR_PACK_METADATA.packVersion} → ${outputPath} (${sizeInMegabytes} MB).`,
  );
}

void main();
