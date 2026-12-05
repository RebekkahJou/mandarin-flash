// Turns the lines the OCR engine read in a photo into text for Find words in a photo.

/** One line of text read in a photo. */
export interface RecognizedLine {
  text: string;
  /** How sure the recognizer is of the line's characters, 0 to 1. */
  confidence: number;
}

/**
 * Lines below this are mostly misreads: stray marks, logos and pictures read as a character or
 * two. Measured on sign photos (docs/multi-language-plan.md, step 4 progress).
 */
export const MIN_PHOTO_LINE_CONFIDENCE = 0.5;

/** The confident, non-empty lines in reading order, one per line of text. */
export function photoTextFromLines(lines: readonly RecognizedLine[]): string {
  return lines
    .filter((line) => line.confidence >= MIN_PHOTO_LINE_CONFIDENCE)
    .map((line) => line.text.trim())
    .filter((text) => text.length > 0)
    .join('\n');
}
