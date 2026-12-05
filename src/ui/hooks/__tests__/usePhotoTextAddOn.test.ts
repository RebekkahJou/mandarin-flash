import { renderHook } from '@testing-library/react-native';

import { DEFAULT_SETTINGS } from '../../../data/repositories/settingsRepository';
import { TEST_OCR_PACK_METADATA, TEST_PACK_METADATA } from '../../../data/testing/testPack';
import { LanguageId } from '../../../domain/language';
import { PackKind } from '../../../domain/packMetadata';
import type { LoadedPack } from '../../../services/packs/loadedPack';
import {
  PROFANITY_NOTICE_TITLE,
  SIMPLE_PROFANITY_NOTICE,
} from '../../../services/profanityNoticeText';
import { useAppServices, useSettings } from '../../AppServicesContext';
import { acknowledge } from '../../confirm';
import { useLanguagePacks } from '../../LanguagePacksContext';
import { useLanguagePackList } from '../useLanguagePackList';
import { useOwnerPermissions } from '../useOwnerPermissions';
import { usePhotoTextAddOn } from '../usePhotoTextAddOn';
import { useStorePacks } from '../useStorePacks';

jest.mock('../../AppServicesContext', () => ({
  useAppServices: jest.fn(),
  useSettings: jest.fn(),
}));
jest.mock('../../LanguagePacksContext', () => ({ useLanguagePacks: jest.fn() }));
jest.mock('../../confirm', () => ({ acknowledge: jest.fn().mockResolvedValue(undefined) }));
jest.mock('../useLanguagePackList', () => ({ useLanguagePackList: jest.fn() }));
jest.mock('../useStorePacks', () => ({ useStorePacks: jest.fn() }));
jest.mock('../useOwnerPermissions', () => ({ useOwnerPermissions: jest.fn() }));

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

function ownerPermissions(isOwner: boolean, mayUsePhotoText: boolean) {
  return { isOwner, mayUsePhotoText } as ReturnType<typeof useOwnerPermissions>;
}

function setUp(
  packs: LoadedPack[],
  isPhotoTextAddOnEnabled = false,
  permissions = ownerPermissions(true, true),
) {
  jest.mocked(useOwnerPermissions).mockReturnValue(permissions);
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

  it('shows the language notice before turning the add-on on', async () => {
    setUp([loadedPack(PackKind.Language)]);
    const { result } = await renderHook(() => usePhotoTextAddOn());
    await result.current.toggle();
    expect(acknowledge).toHaveBeenCalledTimes(1);
    expect(updateSetting).toHaveBeenCalledWith('isPhotoTextAddOnEnabled', true);
  });

  it('gives other profiles the simpler notice', async () => {
    setUp([loadedPack(PackKind.Language)], false, ownerPermissions(false, true));
    const { result } = await renderHook(() => usePhotoTextAddOn());
    await result.current.toggle();
    expect(acknowledge).toHaveBeenCalledWith(PROFANITY_NOTICE_TITLE, SIMPLE_PROFANITY_NOTICE);
  });

  it("isn't offered to other profiles unless the owner allows it", async () => {
    setUp([loadedPack(PackKind.Language)], false, ownerPermissions(false, false));
    const { result } = await renderHook(() => usePhotoTextAddOn());
    expect(result.current.isOffered).toBe(false);
  });

  it('turns the add-on off without the notice', async () => {
    setUp([loadedPack(PackKind.Language)], true);
    const { result } = await renderHook(() => usePhotoTextAddOn());
    await result.current.toggle();
    expect(acknowledge).not.toHaveBeenCalled();
    expect(updateSetting).toHaveBeenCalledWith('isPhotoTextAddOnEnabled', false);
  });
});
