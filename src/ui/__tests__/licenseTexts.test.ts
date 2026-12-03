import licenseTexts from '../licenseTexts.json';

// Everything the app ships whose license asks for its text to go with it (see docs/THIRD_PARTY.md).
const REQUIRED_LICENSE_TEXTS = [
  'ncnn',
  'PaddleOCR PP-OCRv5 mobile models',
  'Noto Serif TC',
  'LXGW WenKai TC',
  'jf open-huninn (jf open 粉圓)',
  'OpenCC (opencc-js)',
  'noble-ed25519',
  'SQLCipher 4.17.0 (in expo-sqlite)',
  'OpenSSL 3.3.2',
];

describe('license texts', () => {
  it('has a text for everything that needs one, each once', () => {
    const names = licenseTexts.map((license) => license.name);
    expect([...names].sort()).toEqual([...REQUIRED_LICENSE_TEXTS].sort());
  });

  it('keeps each full text and where it came from', () => {
    for (const license of licenseTexts) {
      expect(license.source.length).toBeGreaterThan(0);
      expect(license.text.length).toBeGreaterThan(500);
    }
  });

  it('includes the BSD terms ncnn ships under', () => {
    const ncnn = licenseTexts.find((license) => license.name === 'ncnn');
    expect(ncnn?.text).toContain('BSD 3-Clause License');
    expect(ncnn?.text).toContain('Copyright (C) 2017 Tencent');
  });
});
