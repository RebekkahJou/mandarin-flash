// Says where a multi-line text box is hiding text, since Android shows no lasting scrollbar.

/** The sizes of a scrolling text box, in dp. */
export interface TextBoxScroll {
  /** The box's own height on screen. */
  boxHeight: number;
  /** The height of all the text in it. */
  contentHeight: number;
  /** How far the text is scrolled up inside the box. */
  scrollOffset: number;
}

/** A little slack, so rounding doesn't show a hint when the text just fits or just reaches the end. */
const OVERFLOW_TOLERANCE = 2;

const SCROLL_ADVICE = 'Scroll inside the box to see it.';

/** e.g. "More text below ▾ Scroll inside the box to see it."; null when nothing is hidden. */
export function textOverflowHint({
  boxHeight,
  contentHeight,
  scrollOffset,
}: TextBoxScroll): string | null {
  if (boxHeight <= 0) return null;
  const hiddenBelow = contentHeight - boxHeight - scrollOffset;
  const isTextBelow = hiddenBelow > OVERFLOW_TOLERANCE;
  const isTextAbove = scrollOffset > OVERFLOW_TOLERANCE;
  if (isTextAbove && isTextBelow) return `More text above and below. ${SCROLL_ADVICE}`;
  if (isTextBelow) return `More text below ▾ ${SCROLL_ADVICE}`;
  if (isTextAbove) return `More text above ▴ ${SCROLL_ADVICE}`;
  return null;
}
