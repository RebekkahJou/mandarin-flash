import { filePathOf } from '../fileUris';

describe('filePathOf', () => {
  it('turns a file URI into a plain path without a trailing slash', () => {
    expect(filePathOf('file:///data/user/0/app/files/packs/pack-ocr-v1/')).toBe(
      '/data/user/0/app/files/packs/pack-ocr-v1',
    );
  });

  it('decodes escaped characters', () => {
    expect(filePathOf('file:///data/my%20files/a')).toBe('/data/my files/a');
  });
});
