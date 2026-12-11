/**
 * @jest-environment node
 */
import Database from 'better-sqlite3';

import { PACK_SCHEMA_SQL } from '../../src/data/packSchema';
import { applyMeaningCorrections } from '../lib/packMeaningCorrections';

const REMOVALS = [{ headword: '家', meaning: '(polite) my (sister, uncle etc)' }];

function packWithEntry(headword: string, glosses: [string, number][]) {
  const database = new Database(':memory:');
  database.exec(PACK_SCHEMA_SQL);
  database
    .prepare(
      `INSERT INTO entries (headword, variant, reading, variant_reading, glosses, rank)
       VALUES (?, '', 'jia1', '', ?, 0)`,
    )
    .run(headword, JSON.stringify(glosses));
  return database;
}

function glossesOf(database: Database.Database): unknown {
  const row = database.prepare<[], { glosses: string }>('SELECT glosses FROM entries').get();
  return JSON.parse(row?.glosses ?? '[]');
}

describe('applyMeaningCorrections', () => {
  it('removes listed meanings, expands abbreviations and keeps part-of-speech flags', () => {
    const database = packWithEntry('家', [
      ['home', 1],
      ['(polite) my (sister, uncle etc)', 1],
      ['to look after sb', 2],
    ]);
    expect(applyMeaningCorrections(database, REMOVALS)).toEqual([]);
    expect(glossesOf(database)).toEqual([
      ['home', 1],
      ['to look after somebody', 2],
    ]);
  });

  it('only removes from the named word and reports removals that matched nothing', () => {
    const database = packWithEntry('國', [['(polite) my (sister, uncle etc)', 1]]);
    expect(applyMeaningCorrections(database, REMOVALS)).toEqual([
      '家 has no meaning "(polite) my (sister, uncle etc)".',
    ]);
    expect(glossesOf(database)).toEqual([['(polite) my (sister, uncle etc)', 1]]);
  });
});
