import { renderHook } from '@testing-library/react-native';

import { DEFAULT_SETTINGS } from '../../../data/repositories/settingsRepository';
import { TEST_OCR_PACK_METADATA, TEST_PACK_METADATA } from '../../../data/testing/testPack';
import { LanguageId } from '../../../domain/language';
import { PackKind } from '../../../domain/packMetadata';
import type { LoadedPack } from '../../../services/packs/loadedPack';
import { useAppServices, useSettings } from '../../AppServicesContext';
import { useLanguagePacks } from '../../LanguagePacksContext';
import { useLanguagePackList } from '../useLanguagePackList';
import { usePhotoTextAddOn } from '../usePhotoTextAddOn';
import { useStorePacks } from '../useStorePacks';

jest.mock('../../AppServicesContext', () => ({
  useAppServices: jest.fn(),
  useSettings: jest.fn(),
}));
jest.mock('../../LanguagePacksContext', () => ({ useLanguagePacks: jest.fn() }));
jest.mock('../useLanguagePackList', () => ({ useLanguagePackList: jest.fn() }));
jest.mock('../useStorePacks', () => ({ useStorePacks: jest.fn() }));

const updateSetting = jest.fn();

function loadedPack(kind: PackKind): LoadedPack {
  return {
    kind,
    metadata: kind === PackKind.Ocr ? TEST_OCR_PACK_METADATA : TEST_PACK_METADATA,
    database: {} as LoadedPack['database'],
    isBuiltIn: kind === PackKind.Language,
    fonts: [],
    ocrModelDirectory: kind === PackKind.Ocr ? '/data/packs/ocr' : null,
  };
}

function setUp(packs: LoadedPack[], isPhotoTextAddOnEnabled = false) {
  jest.mocked(useAppServices).mockReturnValue({
    languageBundle: { definition: { id: LanguageId.MandarinTraditional } },
  } as ReturnType<typeof useAppServices>);
  jest.mocked(useSettings).mockReturnValue({
    settings: { ...DEFAULT_SETTINGS, isPhotoTextAddOnEnabled },
    updateSetting,
  } as ReturnType<typeof useSettings>);
  jest.mocked(useLanguagePacks).mockReturnValue({
    packs,
    installPack: jest.fn(),
    removePack: jest.fn(),
  });
  jest.mocked(useLanguagePackList).mockReturnValue({
    rows: [],
    isInstalling: false,
    chooseAndInstall: jest.fn(),
    remove: jest.fn(),
  });
  jest.mocked(useStorePacks).mockReturnValue({ rows: [], getPack: jest.fn() });
}

beforeEach(() => jest.clearAllMocks());

describe('usePhotoTextAddOn', () => {
  it('is offered for Mandarin, off by default, until its pack is installed', async () => {
    setUp([loadedPack(PackKind.Language)]);
    const { result } = await renderHook(() => usePhotoTextAddOn());
    expect(result.current.isOffered).toBe(true);
    expect(result.current.isOn).toBe(false);
    expect(result.current.isPackInstalled).toBe(false);
  });

  it('sees an installed OCR pack for the profile language', async () => {
    setUp([loadedPack(PackKind.Language), loadedPack(PackKind.Ocr)], true);
    const { result } = await renderHook(() => usePhotoTextAddOn());
    expect(result.current.isOn).toBe(true);
    expect(result.current.isPackInstalled).toBe(true);
  });

  it('asks Play only for OCR packs serving the profile language', async () => {
    setUp([loadedPack(PackKind.Language)]);
    await renderHook(() => usePhotoTextAddOn());
    expect(useStorePacks).toHaveBeenCalledWith(PackKind.Ocr, LanguageId.MandarinTraditional);
  });

  it('turns the add-on on and off for this profile', async () => {
    setUp([loadedPack(PackKind.Language)]);
    const { result } = await renderHook(() => usePhotoTextAddOn());
    result.current.toggle();
    expect(updateSetting).toHaveBeenCalledWith('isPhotoTextAddOnEnabled', true);
  });
});
