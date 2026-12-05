/**
 * @jest-environment node
 */
import { createInMemoryDatabase } from '../../../data/testing/nodeSqlDatabase';
import { TEST_PACK_METADATA } from '../../../data/testing/testPack';
import { LanguageId } from '../../../domain/language';
import { PackKind } from '../../../domain/packMetadata';
import type { LoadedPack } from '../loadedPack';
import { ocrPackForLanguage, packForLanguage } from '../loadedPack';

function pack(
  packVersion: number,
  languageIds: string[],
  isBuiltIn = false,
  kind = PackKind.Language,
): LoadedPack {
  return {
    kind,
    metadata: { ...TEST_PACK_METADATA, packVersion, languageIds },
    database: createInMemoryDatabase(),
    isBuiltIn,
    fonts: [],
    ocrModelDirectory: null,
  };
}

describe('packForLanguage', () => {
  it('picks the newest pack serving the language', () => {
    const builtIn = pack(1, [LanguageId.MandarinTraditional, LanguageId.MandarinSimplified], true);
    const update = pack(2, [LanguageId.MandarinTraditional, LanguageId.MandarinSimplified]);
    expect(packForLanguage([builtIn, update], LanguageId.MandarinSimplified)).toBe(update);
    expect(packForLanguage([update, builtIn], LanguageId.MandarinSimplified)).toBe(update);
  });

  it('ignores packs for other languages', () => {
    const german = pack(5, ['de']);
    const mandarin = pack(1, [LanguageId.MandarinTraditional]);
    expect(packForLanguage([german, mandarin], LanguageId.MandarinTraditional)).toBe(mandarin);
    expect(packForLanguage([german], LanguageId.MandarinTraditional)).toBeUndefined();
  });

  it('never picks an OCR pack, which has no dictionary', () => {
    const builtIn = pack(1, [LanguageId.MandarinTraditional], true);
    const ocr = pack(3, [LanguageId.MandarinTraditional], false, PackKind.Ocr);
    expect(packForLanguage([builtIn, ocr], LanguageId.MandarinTraditional)).toBe(builtIn);
  });
});

describe('ocrPackForLanguage', () => {
  const ocrPack = (packVersion: number, languageIds: string[]) =>
    pack(packVersion, languageIds, false, PackKind.Ocr);

  it('picks the newest OCR pack serving the language', () => {
    const first = ocrPack(1, [LanguageId.MandarinTraditional]);
    const update = ocrPack(2, [LanguageId.MandarinTraditional]);
    expect(ocrPackForLanguage([update, first], LanguageId.MandarinTraditional)).toBe(update);
  });

  it('never picks a language pack', () => {
    const builtIn = pack(1, [LanguageId.MandarinTraditional], true);
    expect(ocrPackForLanguage([builtIn], LanguageId.MandarinTraditional)).toBeUndefined();
  });

  it('ignores OCR packs for other languages', () => {
    const japanese = ocrPack(1, ['ja']);
    expect(ocrPackForLanguage([japanese], LanguageId.MandarinSimplified)).toBeUndefined();
  });
});
