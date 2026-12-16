import {
  FULL_FIT_SCALE,
  canShrinkFurther,
  fittedFontSize,
  fittedLetterSpacing,
  hasContentBelow,
  nextFitScale,
} from '../cardTextFit';

describe('nextFitScale', () => {
  it('keeps the scale when the content fits or the card has no height yet', () => {
    expect(nextFitScale(FULL_FIT_SCALE, 400, 500)).toBe(FULL_FIT_SCALE);
    expect(nextFitScale(0.8, 900, 0)).toBe(0.8);
  });

  it('shrinks by about the square root of the overflow', () => {
    const scale = nextFitScale(FULL_FIT_SCALE, 1000, 640);
    expect(scale).toBeCloseTo(0.8 * 0.97);
  });

  it('stops at the smallest scale, after which the card scrolls', () => {
    const scale = nextFitScale(0.5, 10_000, 100);
    expect(canShrinkFurther(scale)).toBe(false);
    expect(canShrinkFurther(FULL_FIT_SCALE)).toBe(true);
  });
});

describe('fittedFontSize', () => {
  it('applies the card text size', () => {
    expect(fittedFontSize(20, 16, 1.5, FULL_FIT_SCALE)).toBe(30);
  });

  it('shrinks to fit but not below the minimum at the chosen text size', () => {
    expect(fittedFontSize(20, 16, 1, 0.9)).toBe(18);
    expect(fittedFontSize(20, 16, 1, 0.5)).toBe(16);
    expect(fittedFontSize(20, 16, 1.5, 0.5)).toBe(24);
  });

  it('never grows text whose base size is already below its minimum', () => {
    expect(fittedFontSize(14, 16, 1, 0.5)).toBe(14);
  });
});

describe('fittedLetterSpacing', () => {
  it('is zero at full size and tightens as the card shrinks', () => {
    expect(fittedLetterSpacing(20, FULL_FIT_SCALE)).toBe(0);
    expect(fittedLetterSpacing(20, 0.7)).toBeCloseTo(-0.25);
    expect(fittedLetterSpacing(20, 0.4)).toBeCloseTo(-0.5);
  });
});

describe('hasContentBelow', () => {
  it('is true until the end of the content is shown', () => {
    expect(hasContentBelow(0, 300, 500)).toBe(true);
    expect(hasContentBelow(150, 300, 500)).toBe(true);
    expect(hasContentBelow(195, 300, 500)).toBe(false);
  });

  it('is false for content that fits, or before the card is measured', () => {
    expect(hasContentBelow(0, 300, 280)).toBe(false);
    expect(hasContentBelow(0, 0, 500)).toBe(false);
  });
});
