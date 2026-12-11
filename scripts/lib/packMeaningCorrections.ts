import type Database from 'better-sqlite3';

import type { SerializedGloss } from '../../src/data/packSchema';
import type { MeaningRemoval } from '../../src/domain/meaningCorrections';
import { expandAbbreviations } from '../../src/domain/meaningCorrections';

interface EntryGlossesRow {
  id: number;
  headword: string;
  variant: string;
  glosses: string;
}

function matchingRemoval(
  row: EntryGlossesRow,
  meaning: string,
  removals: readonly MeaningRemoval[],
): MeaningRemoval | undefined {
  return removals.find(
    (removal) =>
      removal.meaning === meaning &&
      (removal.headword === row.headword || removal.headword === row.variant),
  );
}

/**
 * Drops the removed meanings and writes out abbreviations in every dictionary entry. Running it
 * again changes nothing. Returns a problem for each removal that matched no entry, so stale ones
 * get fixed.
 */
export function applyMeaningCorrections(
  database: Database.Database,
  removals: readonly MeaningRemoval[],
): string[] {
  const rows = database
    .prepare<[], EntryGlossesRow>('SELECT id, headword, variant, glosses FROM entries')
    .all();
  const update = database.prepare('UPDATE entries SET glosses = ? WHERE id = ?');
  const usedRemovals = new Set<MeaningRemoval>();
  database.transaction(() => {
    for (const row of rows) {
      const kept = (JSON.parse(row.glosses) as SerializedGloss[]).filter(([meaning]) => {
        const removal = matchingRemoval(row, meaning, removals);
        if (removal) usedRemovals.add(removal);
        return !removal;
      });
      const corrected = JSON.stringify(
        kept.map(([meaning, flags]): SerializedGloss => [expandAbbreviations(meaning), flags]),
      );
      if (corrected !== row.glosses) update.run(corrected, row.id);
    }
  })();
  return removals
    .filter((removal) => !usedRemovals.has(removal))
    .map((removal) => `${removal.headword} has no meaning "${removal.meaning}".`);
}
