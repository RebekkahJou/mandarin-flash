import type { MeaningRemoval } from '../../domain/meaningCorrections';

/**
 * CC-CEDICT meanings a native speaker (Taiwan) found wrong or misleading. Written into the pack by
 * both pack scripts and removed from saved words by the saved-meanings update.
 */
export const MANDARIN_MEANING_REMOVALS: readonly MeaningRemoval[] = [
  { headword: '家', meaning: '(polite) my (sister, uncle etc)' },
  { headword: '小', meaning: 'few' },
];
