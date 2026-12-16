/**
 * Flashcard text sizing: the user's card text size, and shrinking long cards to fit before they
 * scroll. Shrinking never goes below a text's minimum size at the user's chosen card text size,
 * so someone who needs large text keeps it.
 */

export enum CardTextSize {
  Smaller = 'smaller',
  Default = 'default',
  Larger = 'larger',
  Largest = 'largest',
}

export const CARD_TEXT_SIZES_IN_ORDER: readonly CardTextSize[] = [
  CardTextSize.Smaller,
  CardTextSize.Default,
  CardTextSize.Larger,
  CardTextSize.Largest,
];

/** How much each card text size multiplies the card's base font sizes. */
export const CARD_TEXT_SIZE_SCALES: Readonly<Record<CardTextSize, number>> = {
  [CardTextSize.Smaller]: 0.85,
  [CardTextSize.Default]: 1,
  [CardTextSize.Larger]: 1.25,
  [CardTextSize.Largest]: 1.5,
};

export const DEFAULT_CARD_TEXT_SIZE = CardTextSize.Default;

/** A full-size card; shrinking starts from here for every new card or reveal. */
export const FULL_FIT_SCALE = 1;
/** Below this the steps stop, even if some text could still shrink; the card scrolls instead. */
const MINIMUM_FIT_SCALE = 0.4;
/** Aims a little below the exact fit, as wrapped text doesn't shrink evenly. */
const FIT_MARGIN = 0.97;
/** How much letters close up at the smallest fit, as a share of the font size. */
const MAXIMUM_LETTER_SPACING_TIGHTENING = 0.025;

/**
 * The next shrink step for a card whose content is taller than its visible area. Wrapped text
 * shrinks in both directions, so its height falls with about the square of the font size.
 */
export function nextFitScale(
  currentFitScale: number,
  contentHeight: number,
  visibleHeight: number,
): number {
  if (visibleHeight <= 0 || contentHeight <= visibleHeight) return currentFitScale;
  const shrunk = currentFitScale * Math.sqrt(visibleHeight / contentHeight) * FIT_MARGIN;
  return Math.max(MINIMUM_FIT_SCALE, shrunk);
}

/** Whether another shrink step could help, or the card should scroll now. */
export function canShrinkFurther(fitScale: number): boolean {
  return fitScale > MINIMUM_FIT_SCALE;
}

/** A card text's font size: its base size at the user's card text size, shrunk to fit. */
export function fittedFontSize(
  baseSize: number,
  minimumSize: number,
  textSizeScale: number,
  fitScale: number,
): number {
  const chosenSize = baseSize * textSizeScale;
  const smallestAllowed = Math.min(chosenSize, minimumSize * textSizeScale);
  return Math.round(Math.max(smallestAllowed, chosenSize * fitScale));
}

/**
 * Negative letter spacing for shrunk Latin text (meanings, pinyin): closer letters fit more on a
 * line. Chinese characters keep their spacing, as they would touch.
 */
export function fittedLetterSpacing(fontSize: number, fitScale: number): number {
  if (fitScale >= FULL_FIT_SCALE) return 0;
  const shrinkShare = (FULL_FIT_SCALE - fitScale) / (FULL_FIT_SCALE - MINIMUM_FIT_SCALE);
  return -fontSize * MAXIMUM_LETTER_SPACING_TIGHTENING * shrinkShare;
}

/** How close (in dp) to the end of a card's content counts as having scrolled to the end. */
const SCROLL_END_TOLERANCE = 8;

/** True while a scrolling card still has content below what is shown. */
export function hasContentBelow(
  scrollOffset: number,
  visibleHeight: number,
  contentHeight: number,
): boolean {
  if (visibleHeight <= 0) return false;
  return scrollOffset + visibleHeight < contentHeight - SCROLL_END_TOLERANCE;
}
