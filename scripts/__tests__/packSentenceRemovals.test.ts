/**
 * @jest-environment node
 */
import Database from 'better-sqlite3';

import { PACK_SCHEMA_SQL } from '../../src/data/packSchema';
import { parseSentenceRemovalsFile, removeSentences } from '../lib/packSentenceRemovals';

function packWithSentences(sentences: [string, string][]) {
  const database = new Database(':memory:');
  database.exec(PACK_SCHEMA_SQL);
  const insert = database.prepare('INSERT INTO sentences (text, english) VALUES (?, ?)');
  for (const [text, english] of sentences) insert.run(text, english);
  return database;
}

function textsOf(database: Database.Database): string[] {
  return database
    .prepare<[], { text: string }>('SELECT text FROM sentences ORDER BY id')
    .all()
    .map((row) => row.text);
}

describe('parseSentenceRemovalsFile', () => {
  it('reads each removal', () => {
    expect(parseSentenceRemovalsFile('text\tenglish\treason\n吻我。\tKiss me.\tsexual\n')).toEqual([
      { text: '吻我。', english: 'Kiss me.', reason: 'sexual' },
    ]);
  });

  it('rejects a wrong header or a short line', () => {
    expect(() => parseSentenceRemovalsFile('sentence\n')).toThrow('first line');
    expect(() => parseSentenceRemovalsFile('text\tenglish\treason\n吻我。\n')).toThrow('Line 2');
  });
});

describe('removeSentences', () => {
  it('deletes listed sentences and keeps the rest', () => {
    const database = packWithSentences([
      ['吻我。', 'Kiss me.'],
      ['你好。', 'Hello!'],
    ]);
    const removals = [{ text: '吻我。', english: 'Kiss me.', reason: 'sexual' }];

    expect(removeSentences(database, removals)).toEqual([]);
    expect(textsOf(database)).toEqual(['你好。']);
  });

  it('reports removals that match no sentence', () => {
    const database = packWithSentences([['你好。', 'Hello!']]);
    const removals = [{ text: '吻我。', english: 'Kiss me.', reason: 'sexual' }];

    expect(removeSentences(database, removals)).toEqual(['No sentence "吻我。" (Kiss me.).']);
  });
});
