import { textOverflowHint } from '../textOverflowHint';

const BOX_HEIGHT = 100;

describe('textOverflowHint', () => {
  it('says nothing when the text fits', () => {
    expect(textOverflowHint({ boxHeight: BOX_HEIGHT, contentHeight: 80, scrollOffset: 0 })).toBe(
      null,
    );
    expect(textOverflowHint({ boxHeight: BOX_HEIGHT, contentHeight: 101, scrollOffset: 0 })).toBe(
      null,
    );
  });

  it('says nothing before the box is measured', () => {
    expect(textOverflowHint({ boxHeight: 0, contentHeight: 300, scrollOffset: 0 })).toBe(null);
  });

  it('points below when scrolled to the top of long text', () => {
    expect(textOverflowHint({ boxHeight: BOX_HEIGHT, contentHeight: 300, scrollOffset: 0 })).toBe(
      'More text below ▾ Scroll inside the box to see it.',
    );
  });

  it('points above when scrolled to the bottom', () => {
    expect(textOverflowHint({ boxHeight: BOX_HEIGHT, contentHeight: 300, scrollOffset: 200 })).toBe(
      'More text above ▴ Scroll inside the box to see it.',
    );
  });

  it('points both ways in the middle', () => {
    expect(textOverflowHint({ boxHeight: BOX_HEIGHT, contentHeight: 300, scrollOffset: 100 })).toBe(
      'More text above and below. Scroll inside the box to see it.',
    );
  });
});
