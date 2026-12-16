import { act, renderHook } from '@testing-library/react-native';

import { DEFAULT_SETTINGS } from '../../../data/repositories/settingsRepository';
import { TEST_OCR_PACK_METADATA } from '../../../data/testing/testPack';
import { LanguageId } from '../../../domain/language';
import { PackKind } from '../../../domain/packMetadata';
import type { LoadedPack } from '../../../services/packs/loadedPack';
import { photoTextEngine } from '../../../services/photoTextEngine';
import type { PhotoTextEngine } from '../../../services/photoTextReader';
import { PhotoSource } from '../../../services/photoTextReader';
import { useAppServices, useSettings } from '../../AppServicesContext';
import { showMessage } from '../../confirm';
import { useLanguagePacks } from '../../LanguagePacksContext';
import { useOwnerPermissions } from '../useOwnerPermissions';
import { usePhotoTextReader } from '../usePhotoTextReader';

jest.mock('../../../services/photoTextEngine', () => ({
  photoTextEngine: {
    recognizeText: jest.fn(),
    pickPhoto: jest.fn(),
    takePhoto: jest.fn(),
    deleteTakenPhoto: jest.fn(),
  },
}));
jest.mock('../../AppServicesContext', () => ({
  useAppServices: jest.fn(),
  useSettings: jest.fn(),
}));
jest.mock('../../LanguagePacksContext', () => ({ useLanguagePacks: jest.fn() }));
jest.mock('../../confirm', () => ({ showMessage: jest.fn() }));
jest.mock('../useOwnerPermissions', () => ({ useOwnerPermissions: jest.fn() }));

const engine = photoTextEngine as jest.Mocked<PhotoTextEngine>;
const MODEL_DIRECTORY = '/data/packs/pack-ocr-chinese-v1';
const OCR_PACK: LoadedPack = {
  kind: PackKind.Ocr,
  metadata: TEST_OCR_PACK_METADATA,
  database: {} as LoadedPack['database'],
  isBuiltIn: false,
  fonts: [],
  ocrModelDirectory: MODEL_DIRECTORY,
};
const onText = jest.fn();

function ownerPermissions(isOwner: boolean, mayUsePhotoText: boolean) {
  return { isOwner, mayUsePhotoText } as ReturnType<typeof useOwnerPermissions>;
}

function setUp(packs: LoadedPack[], isPhotoTextAddOnEnabled = true, mayUsePhotoText = true) {
  jest.mocked(useOwnerPermissions).mockReturnValue(ownerPermissions(true, mayUsePhotoText));
  jest.mocked(useAppServices).mockReturnValue({
    languageBundle: {
      definition: { id: LanguageId.MandarinTraditional },
      normalizeHeadword: (text: string) => text.replace('喷', '噴'),
    },
  } as unknown as ReturnType<typeof useAppServices>);
  jest.mocked(useSettings).mockReturnValue({
    settings: { ...DEFAULT_SETTINGS, isPhotoTextAddOnEnabled },
    updateSetting: jest.fn(),
  } as ReturnType<typeof useSettings>);
  jest.mocked(useLanguagePacks).mockReturnValue({
    packs,
    installPack: jest.fn(),
    removePack: jest.fn(),
  });
}

async function readPhoto() {
  const { result } = await renderHook(() => usePhotoTextReader(onText));
  await act(() => result.current.readFrom(PhotoSource.Library));
}

beforeEach(() => {
  jest.clearAllMocks();
  engine.pickPhoto.mockResolvedValue('content://media/picker/0/42');
  engine.recognizeText.mockResolvedValue([{ text: '不怕喷到', confidence: 0.98 }]);
});

describe('usePhotoTextReader', () => {
  it('reads photos once the add-on is on and its pack is installed', async () => {
    setUp([OCR_PACK]);
    const { result } = await renderHook(() => usePhotoTextReader(onText));
    expect(result.current.canRead).toBe(true);
  });

  it("can't read photos while the add-on is off", async () => {
    setUp([OCR_PACK], false);
    const { result } = await renderHook(() => usePhotoTextReader(onText));
    expect(result.current.canRead).toBe(false);
  });

  it("can't read photos unless the owner allows it for this profile", async () => {
    setUp([OCR_PACK], true, false);
    const { result } = await renderHook(() => usePhotoTextReader(onText));
    expect(result.current.canRead).toBe(false);
  });

  it("can't read photos without the pack", async () => {
    setUp([]);
    const { result } = await renderHook(() => usePhotoTextReader(onText));
    expect(result.current.canRead).toBe(false);
  });

  it('gives the text read, in the profile script', async () => {
    setUp([OCR_PACK]);
    await readPhoto();
    expect(engine.recognizeText).toHaveBeenCalledWith(
      'content://media/picker/0/42',
      MODEL_DIRECTORY,
    );
    expect(onText).toHaveBeenCalledWith('不怕噴到');
  });

  it('does nothing when the user backs out', async () => {
    setUp([OCR_PACK]);
    engine.pickPhoto.mockResolvedValue(null);
    await readPhoto();
    expect(onText).not.toHaveBeenCalled();
    expect(showMessage).not.toHaveBeenCalled();
  });

  it('says so when the photo has no readable text', async () => {
    setUp([OCR_PACK]);
    engine.recognizeText.mockResolvedValue([{ text: 'M', confidence: 0.09 }]);
    await readPhoto();
    expect(onText).not.toHaveBeenCalled();
    expect(showMessage).toHaveBeenCalledWith('No text found', expect.any(String));
  });

  it('says so when the photo could not be read', async () => {
    setUp([OCR_PACK]);
    engine.recognizeText.mockRejectedValue(new Error('The photo could not be read'));
    await readPhoto();
    expect(onText).not.toHaveBeenCalled();
    expect(showMessage).toHaveBeenCalledWith('Couldn’t read the photo', expect.any(String));
  });
});
