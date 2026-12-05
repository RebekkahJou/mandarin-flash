import { disableImageFormats } from './withoutGifAndWebpSupport';

describe('disableImageFormats', () => {
  it('sets GIF and WebP support to false once and keeps the other properties', () => {
    const result = disableImageFormats([
      { type: 'comment', value: 'Enable GIF support' },
      { type: 'property', key: 'expo.gif.enabled', value: 'true' },
      { type: 'property', key: 'expo.webp.enabled', value: 'true' },
      { type: 'property', key: 'hermesEnabled', value: 'true' },
    ]);

    expect(result).toEqual([
      { type: 'comment', value: 'Enable GIF support' },
      { type: 'property', key: 'hermesEnabled', value: 'true' },
      { type: 'property', key: 'expo.gif.enabled', value: 'false' },
      { type: 'property', key: 'expo.webp.enabled', value: 'false' },
    ]);
  });
});
