import { LANGUAGE_DEFINITIONS, LanguageId } from '../../domain/language';
import { toMainlandSimplified } from '../chineseConverter';
import { expandAbbreviations } from '../../domain/meaningCorrections';
import { formatCrossReferences } from '../meaningCrossReferences';
import { taiwanUsageMeaningsLast } from '../taiwanUsageMeanings';
import type { LanguageAdapter } from './languageAdapter';
import { MANDARIN_MEANING_REMOVALS } from './mandarinMeaningRemovals';
import { MANDARIN_SENTENCE_THEMES } from './mandarinSentenceThemes';
import { MANDARIN_SHARED } from './mandarinShared';
import { mandarinStudyCardDetails } from './mandarinStudyCards';

export const mandarinSimplifiedBundle: LanguageAdapter = {
  ...MANDARIN_SHARED,
  definition: LANGUAGE_DEFINITIONS[LanguageId.MandarinSimplified],
  // The Mandarin pack's variants are Simplified forms with mainland readings.
  dictionaryForm: {
    readsVariants: true,
    convertSentence: toMainlandSimplified,
    formatMeaning: (meaning) => formatCrossReferences(expandAbbreviations(meaning), true),
    removedMeanings: MANDARIN_MEANING_REMOVALS,
    sentenceThemes: MANDARIN_SENTENCE_THEMES,
    orderMeanings: taiwanUsageMeaningsLast,
  },
  // The bundled fonts are Traditional subsets; Simplified cards use the system font until a
  // pack brings Simplified fonts.
  usesBundledFonts: false,
  sampleWord: { headword: '学', reading: 'xue2', meaning: 'to study' },
  normalizeHeadword: toMainlandSimplified,
  studyCardDetails: (word, listKind) =>
    mandarinStudyCardDetails(word, listKind, toMainlandSimplified),
};
