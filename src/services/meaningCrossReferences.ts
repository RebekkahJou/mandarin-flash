/**
 * CC-CEDICT meanings point to other words as Traditional|Simplified[pinyin], e.g.
 * "one tenth of a tael 兩|两[liang3]", and give other readings as "also pr. [pou1]". This turns
 * them into readable text for the profile's script: "one tenth of a tael 兩 (liǎng)",
 * "also pr. pōu". It also swaps quoted readings the pack replaced (mainland for Taiwan ones).
 */
import type { PackReading } from '../domain/savedReadingUpdates';
import { replacementReading } from '../domain/savedReadingUpdates';
import { toToneMarkedPinyin } from './pinyin';

/** A written form: Han characters, possibly with digits or Latin letters (95後, B型超聲). */
const WRITTEN_FORM = String.raw`[0-9A-Za-z]*\p{Script=Han}[\p{Script=Han}0-9A-Za-z]*`;

/** A written form, then optionally "|" and the other script's form, then optionally [pinyin]. */
const CROSS_REFERENCE = new RegExp(
  String.raw`(${WRITTEN_FORM})(?:\|(${WRITTEN_FORM}))?(?:\[([^\]]*)\])?`,
  'gu',
);

/** Numbered pinyin on its own in brackets, e.g. [pou1] or [yi1mo2-yi1yang4]. */
const BRACKETED_READING = /\[([A-Za-z:]+[1-5](?:[ -]?[A-Za-z:]+[1-5])*)\]/g;

/** Splits run-together or hyphenated syllables so each gets its tone mark. */
function toneMarked(numberedPinyin: string): string {
  const syllables = numberedPinyin.trim().replace(/([1-5])-?(?=[A-Za-z])/g, '$1 ');
  return toToneMarkedPinyin(syllables);
}

/** A formatted reference: a written form, then its tone-marked reading in brackets. */
const QUOTED_WORD_WITH_READING = new RegExp(String.raw`(${WRITTEN_FORM}) \(([^()]+)\)`, 'gu');

/**
 * Each headword's readings and the readings they replaced, tone-marked the way formatted meanings
 * quote them. Built from the pack's replaced readings (see DictionaryLookup.replacedReadings).
 */
export type QuotedReadings = ReadonlyMap<string, readonly PackReading[]>;

export function quotedReadingsFrom(
  packReadingsByHeadword: ReadonlyMap<string, readonly PackReading[]>,
): QuotedReadings {
  return new Map(
    [...packReadingsByHeadword].map(([headword, packReadings]) => [
      headword,
      packReadings.map(({ reading, replacedReading }) => ({
        reading: toneMarked(reading),
        replacedReading: replacedReading === '' ? '' : toneMarked(replacedReading),
      })),
    ]),
  );
}

/**
 * Meanings quote other words with the dictionary's own readings (mainland ones in CC-CEDICT), so
 * a quoted reading the pack replaced (e.g. by Taiwan's) is swapped for the current one:
 * "abbr. for 企業 (qǐ yè)" becomes "abbr. for 企業 (qì yè)". Works on saved meanings too.
 */
export function withCurrentQuotedReadings(meaning: string, quotedReadings: QuotedReadings): string {
  if (quotedReadings.size === 0) return meaning;
  return meaning.replace(QUOTED_WORD_WITH_READING, (match, word: string, reading: string) => {
    const newReading = replacementReading(quotedReadings.get(word) ?? [], reading);
    return newReading === undefined ? match : `${word} (${newReading})`;
  });
}

export function formatCrossReferences(meaning: string, readsVariants: boolean): string {
  return meaning
    .replace(
      CROSS_REFERENCE,
      (match, traditional: string, simplified?: string, numberedPinyin?: string) => {
        if (simplified === undefined && numberedPinyin === undefined) return match;
        const characters = readsVariants && simplified ? simplified : traditional;
        if (!numberedPinyin?.trim()) return characters;
        return `${characters} (${toneMarked(numberedPinyin)})`;
      },
    )
    .replace(BRACKETED_READING, (_match, numberedPinyin: string) => toneMarked(numberedPinyin));
}
