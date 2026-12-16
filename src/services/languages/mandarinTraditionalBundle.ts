import { LANGUAGE_DEFINITIONS, LanguageId } from '../../domain/language';
import { toTaiwanTraditional } from '../chineseConverter';
import { expandAbbreviations } from '../../domain/meaningCorrections';
import { formatCrossReferences } from '../meaningCrossReferences';
import type { LanguageAdapter } from './languageAdapter';
import { MANDARIN_MEANING_REMOVALS } from './mandarinMeaningRemovals';
import { MANDARIN_SENTENCE_THEMES } from './mandarinSentenceThemes';
import { MANDARIN_SHARED } from './mandarinShared';
import { mandarinStudyCardDetails } from './mandarinStudyCards';

export const mandarinTraditionalBundle: LanguageAdapter = {
  ...MANDARIN_SHARED,
  definition: LANGUAGE_DEFINITIONS[LanguageId.MandarinTraditional],
  // The Mandarin pack's headwords, readings and sentences are already Taiwan Traditional.
  dictionaryForm: {
    readsVariants: false,
    convertSentence: (text) => text,
    formatMeaning: (meaning) => formatCrossReferences(expandAbbreviations(meaning), false),
    removedMeanings: MANDARIN_MEANING_REMOVALS,
    sentenceThemes: MANDARIN_SENTENCE_THEMES,
  },
  usesBundledFonts: true,
  sampleWord: { headword: '學', reading: 'xue2', meaning: 'to study' },
  normalizeHeadword: toTaiwanTraditional,
  studyCardDetails: (word, listKind) => mandarinStudyCardDetails(word, listKind, (text) => text),
};
