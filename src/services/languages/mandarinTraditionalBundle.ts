import { LANGUAGE_DEFINITIONS, LanguageId } from '../../domain/language';
import { toTaiwanTraditional } from '../chineseConverter';
import { formatCrossReferences } from '../meaningCrossReferences';
import type { LanguageAdapter } from './languageAdapter';
import { MANDARIN_SHARED } from './mandarinShared';
import { mandarinStudyCardDetails } from './mandarinStudyCards';

export const mandarinTraditionalBundle: LanguageAdapter = {
  ...MANDARIN_SHARED,
  definition: LANGUAGE_DEFINITIONS[LanguageId.MandarinTraditional],
  // The Mandarin pack's headwords, readings and sentences are already Taiwan Traditional.
  dictionaryForm: {
    readsVariants: false,
    convertSentence: (text) => text,
    formatMeaning: (meaning) => formatCrossReferences(meaning, false),
  },
  usesBundledFonts: true,
  normalizeHeadword: toTaiwanTraditional,
  studyCardDetails: (word, listKind) => mandarinStudyCardDetails(word, listKind, (text) => text),
};
