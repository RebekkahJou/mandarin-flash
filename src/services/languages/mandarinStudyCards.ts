// The special practice details for Mandarin's Components and Zhuyin cards.
import type { StudyCardDetails, StudyCardExample } from '../../domain/studyCardDetails';
import type { Word } from '../../domain/word';
import { WordListKind } from '../../domain/wordList';
import { MANDARIN_COMPONENT_DETAILS } from './mandarinComponentDetails';
import { ZHUYIN_STUDY_CARDS } from './zhuyinStudyCards';

type StudyCardWord = Pick<Word, 'headword' | 'variant' | 'reading' | 'definitions'>;

function toExamples(
  pairs: readonly (readonly [string, string])[],
  convertToScript: (text: string) => string,
): StudyCardExample[] {
  return pairs.map(([text, reading]) => ({ text: convertToScript(text), reading }));
}

/** A component card holds the component, its name's reading, and [meaning, name] as meanings. */
function componentDetails(
  word: StudyCardWord,
  convertToScript: (text: string) => string,
): StudyCardDetails | null {
  // A Simplified profile's card shows the Simplified component, with the Traditional as variant.
  const detail =
    MANDARIN_COMPONENT_DETAILS[`${word.headword}|${word.reading}`] ??
    MANDARIN_COMPONENT_DETAILS[`${word.variant ?? ''}|${word.reading}`];
  if (!detail) return null;
  const name = word.definitions[1];
  return {
    meaning: detail.shortMeaning,
    fullForm: { text: convertToScript(detail.fullForm), reading: detail.fullFormReading },
    description: name ? { text: name, reading: word.reading } : undefined,
    examples: toExamples(detail.examples, convertToScript),
  };
}

function zhuyinDetails(
  word: StudyCardWord,
  convertToScript: (text: string) => string,
): StudyCardDetails | null {
  const card = ZHUYIN_STUDY_CARDS.find((candidate) => candidate.symbol === word.headword);
  if (!card) return null;
  return { soundLabel: card.sound, examples: toExamples(card.examples, convertToScript) };
}

/** Details for a card in a Components or Zhuyin list; null for other lists or unknown cards. */
export function mandarinStudyCardDetails(
  word: StudyCardWord,
  listKind: WordListKind,
  convertToScript: (text: string) => string,
): StudyCardDetails | null {
  if (listKind === WordListKind.Components) return componentDetails(word, convertToScript);
  if (listKind === WordListKind.ScriptStudy) return zhuyinDetails(word, convertToScript);
  return null;
}
