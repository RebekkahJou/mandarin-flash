import { MIN_PHOTO_LINE_CONFIDENCE, photoTextFromLines } from '../photoText';

describe('photoTextFromLines', () => {
  it('keeps confident lines in order, one per line', () => {
    const lines = [
      { text: '竹北', confidence: 1 },
      { text: 'Zhubei', confidence: 0.99 },
    ];
    expect(photoTextFromLines(lines)).toBe('竹北\nZhubei');
  });

  it('drops lines the recognizer is unsure of', () => {
    const lines = [
      { text: '幸福共餐', confidence: 0.99 },
      { text: 'M', confidence: 0.09 },
      { text: '心', confidence: MIN_PHOTO_LINE_CONFIDENCE - 0.01 },
      { text: '親子共學', confidence: MIN_PHOTO_LINE_CONFIDENCE },
    ];
    expect(photoTextFromLines(lines)).toBe('幸福共餐\n親子共學');
  });

  it('trims lines and drops empty ones', () => {
    const lines = [
      { text: '  公路局 ', confidence: 0.9 },
      { text: '   ', confidence: 0.9 },
    ];
    expect(photoTextFromLines(lines)).toBe('公路局');
  });

  it('is empty when nothing was read', () => {
    expect(photoTextFromLines([])).toBe('');
  });
});
