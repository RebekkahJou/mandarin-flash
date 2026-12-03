/**
 * @jest-environment node
 */
import { PackMetadataKey, PackRejectedError } from '../../domain/packMetadata';
import { OCR_PACK_SCHEMA_VERSION } from '../ocrPackSchema';
import {
  PACK_LIMITS,
  readPackFormat,
  validateAnyPackDatabase,
  validateOcrPackDatabase,
  validatePackDatabase,
} from '../packValidation';
import type { SqlDatabase } from '../sqlDatabase';
import { createInMemoryDatabase } from '../testing/nodeSqlDatabase';
import {
  TEST_OCR_PACK_METADATA,
  TEST_PACK_METADATA,
  writeTestOcrPack,
  writeTestPack,
} from '../testing/testPack';

async function createValidOcrPack(): Promise<SqlDatabase> {
  const database = createInMemoryDatabase();
  await writeTestOcrPack(database);
  return database;
}

async function expectRejected(database: SqlDatabase, message = 'damaged'): Promise<void> {
  const validation = validateOcrPackDatabase(database);
  await expect(validation).rejects.toThrow(PackRejectedError);
  await expect(validation).rejects.toThrow(message);
}

describe('validateOcrPackDatabase', () => {
  it('accepts a well-formed OCR pack and returns its metadata', async () => {
    expect(await validateOcrPackDatabase(await createValidOcrPack())).toEqual(
      TEST_OCR_PACK_METADATA,
    );
  });

  it('rejects a language pack', async () => {
    const database = createInMemoryDatabase();
    await writeTestPack(database);
    await expectRejected(database);
  });

  it('is not accepted as a language pack', async () => {
    await expect(validatePackDatabase(await createValidOcrPack())).rejects.toThrow(
      PackRejectedError,
    );
  });

  it('rejects a pack missing a model file', async () => {
    const database = await createValidOcrPack();
    await database.run("DELETE FROM pack_files WHERE name = 'recognition.bin'");
    await expectRejected(database);
  });

  it('rejects a pack with an extra file', async () => {
    const database = await createValidOcrPack();
    await database.run(
      "INSERT INTO pack_files (name, kind, data) VALUES ('x.txt', 'ocr-model', ?)",
      [Uint8Array.of(1)],
    );
    await expectRejected(database);
  });

  it('rejects a model file of another kind', async () => {
    const database = await createValidOcrPack();
    await database.run("UPDATE pack_files SET kind = 'font' WHERE name = 'detection.bin'");
    await expectRejected(database);
  });

  it('rejects a model file stored as text', async () => {
    const database = await createValidOcrPack();
    await database.run("UPDATE pack_files SET data = 'abc' WHERE name = 'characters.txt'");
    await expectRejected(database);
  });

  it('rejects a model file over the size limit', async () => {
    const database = await createValidOcrPack();
    await database.run("UPDATE pack_files SET data = zeroblob(?) WHERE name = 'recognition.bin'", [
      PACK_LIMITS.maxFileBytes + 1,
    ]);
    await expectRejected(database);
  });

  it('rejects a pack with an index or a view', async () => {
    const database = await createValidOcrPack();
    await database.exec('CREATE VIEW everything AS SELECT * FROM pack_files');
    await expectRejected(database);
  });

  it('asks for an app update for a newer pack schema', async () => {
    const database = await createValidOcrPack();
    await database.run('UPDATE pack_metadata SET value = ? WHERE key = ?', [
      String(OCR_PACK_SCHEMA_VERSION + 1),
      PackMetadataKey.SchemaVersion,
    ]);
    await expectRejected(database, 'newer version of the app');
  });

  it('rejects a database that is not a pack', async () => {
    const database = createInMemoryDatabase();
    await database.exec('CREATE TABLE notes (text TEXT)');
    await expectRejected(database);
  });
});

describe('readPackFormat', () => {
  it('tells an OCR pack from a language pack', async () => {
    const languagePack = createInMemoryDatabase();
    await writeTestPack(languagePack);
    expect(await readPackFormat(languagePack)).toBe('mandarin-flash-pack');
    expect(await readPackFormat(await createValidOcrPack())).toBe('mandarin-flash-ocr-pack');
  });

  it('is empty for a database without pack metadata', async () => {
    const database = createInMemoryDatabase();
    await database.exec('CREATE TABLE notes (text TEXT)');
    expect(await readPackFormat(database)).toBe('');
  });
});

describe('validateAnyPackDatabase', () => {
  it('validates an OCR pack as an OCR pack', async () => {
    expect(await validateAnyPackDatabase(await createValidOcrPack())).toEqual(
      TEST_OCR_PACK_METADATA,
    );
  });

  it('validates a language pack as a language pack', async () => {
    const database = createInMemoryDatabase();
    await writeTestPack(database);
    expect(await validateAnyPackDatabase(database)).toEqual(TEST_PACK_METADATA);
  });

  it('rejects a damaged OCR pack', async () => {
    const database = await createValidOcrPack();
    await database.run("DELETE FROM pack_files WHERE name = 'characters.txt'");
    await expect(validateAnyPackDatabase(database)).rejects.toThrow(PackRejectedError);
  });

  it('rejects a database that is not a pack', async () => {
    const database = createInMemoryDatabase();
    await database.exec('CREATE TABLE notes (text TEXT)');
    await expect(validateAnyPackDatabase(database)).rejects.toThrow(PackRejectedError);
  });
});
