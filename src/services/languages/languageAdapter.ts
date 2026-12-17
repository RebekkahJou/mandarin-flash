import type { LanguageDefinition } from '../../domain/language';
import type { StudyCardDetails } from '../../domain/studyCardDetails';
import type { Word } from '../../domain/word';
import type { WordListKind } from '../../domain/wordList';
import type { CsvHeaderNames } from '../csvFormat';
import type { DictionaryForm } from '../dictionaryLookup';

/** Language-specific text handling. Each language gets one; callers never branch on language. */
export interface LanguageAdapter {
  definition: LanguageDefinition;
  /** Header names written on export and accepted on import, e.g. "character" for the headword. */
  csvHeaders: CsvHeaderNames;
  /** How this language reads its language pack. */
  dictionaryForm: DictionaryForm;
  /** False when the bundled fonts don't cover this script, so cards use the system font only. */
  usesBundledFonts: boolean;
  /** One familiar word for previews, such as the card text size preview in Settings. */
  sampleWord: { headword: string; reading: string; meaning: string };
  /** Converts typed or imported text to the stored headword form, e.g. Simplified to Traditional. */
  normalizeHeadword(text: string): string;
  /** True when the text has at least one character of the language's script. */
  containsLanguageScript(text: string): boolean;
  /** Converts a reading as the user typed it to the stored form, e.g. "nǐ hǎo" to "ni3 hao3". */
  normalizeReading(reading: string): string;
  /** A stored reading as shown in labels and exported files, e.g. "ni3 hao3" to "nǐ hǎo". */
  formatReading(storedReading: string): string;
  /** Folds a reading or search query so loosely typed queries still match (e.g. ignoring tones). */
  readingSearchKey(text: string): string;
  /**
   * Games pair two profiles' words by wordMatchKey when their languages share this scheme (as
   * Traditional and Simplified Mandarin do), and by English meaning otherwise.
   */
  wordMatchScheme: string;
  /** What a headword matches on within its scheme, e.g. its Taiwan Traditional characters. */
  wordMatchKey(headword: string): string;
  /**
   * What a special practice card reveals (a component's meaning, sound, name and examples; a
   * zhuyin symbol's sound and example words); null for ordinary words and lists.
   */
  studyCardDetails(
    word: Pick<Word, 'headword' | 'variant' | 'reading' | 'definitions'>,
    listKind: WordListKind,
  ): StudyCardDetails | null;
}
