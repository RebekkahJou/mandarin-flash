import type { PhotoTextEngine } from '../photoTextReader';
import { PhotoSource, readTextInPhoto } from '../photoTextReader';

const MODEL_DIRECTORY = '/data/packs/pack-ocr-chinese-v1';
const PICKED_URI = 'content://media/picker/0/42';
const TAKEN_URI = 'file:///data/cache/ocr-photos/camera.jpg';
const toUpperScript = (text: string) => text.toUpperCase();

function fakeEngine(overrides: Partial<jest.Mocked<PhotoTextEngine>> = {}) {
  const engine: jest.Mocked<PhotoTextEngine> = {
    recognizeText: jest.fn().mockResolvedValue([
      { text: 'exit', confidence: 0.98 },
      { text: 'x', confidence: 0.1 },
    ]),
    pickPhoto: jest.fn().mockResolvedValue(PICKED_URI),
    takePhoto: jest.fn().mockResolvedValue(TAKEN_URI),
    deleteTakenPhoto: jest.fn().mockResolvedValue(undefined),
    ...overrides,
  };
  return engine;
}

describe('readTextInPhoto', () => {
  it('reads a picked photo with the pack models, in the profile script', async () => {
    const engine = fakeEngine();
    const text = await readTextInPhoto(engine, PhotoSource.Library, MODEL_DIRECTORY, toUpperScript);
    expect(text).toBe('EXIT');
    expect(engine.recognizeText).toHaveBeenCalledWith(PICKED_URI, MODEL_DIRECTORY);
    expect(engine.deleteTakenPhoto).not.toHaveBeenCalled();
  });

  it('is null when the user backs out of the photo picker', async () => {
    const engine = fakeEngine({ pickPhoto: jest.fn().mockResolvedValue(null) });
    expect(
      await readTextInPhoto(engine, PhotoSource.Library, MODEL_DIRECTORY, toUpperScript),
    ).toBeNull();
    expect(engine.recognizeText).not.toHaveBeenCalled();
  });

  it('reads a taken photo, then deletes it', async () => {
    const engine = fakeEngine();
    const text = await readTextInPhoto(engine, PhotoSource.Camera, MODEL_DIRECTORY, toUpperScript);
    expect(text).toBe('EXIT');
    expect(engine.recognizeText).toHaveBeenCalledWith(TAKEN_URI, MODEL_DIRECTORY);
    expect(engine.deleteTakenPhoto).toHaveBeenCalledTimes(1);
  });

  it('deletes a taken photo even when reading it fails', async () => {
    const engine = fakeEngine({
      recognizeText: jest.fn().mockRejectedValue(new Error('The photo could not be read')),
    });
    await expect(
      readTextInPhoto(engine, PhotoSource.Camera, MODEL_DIRECTORY, toUpperScript),
    ).rejects.toThrow('The photo could not be read');
    expect(engine.deleteTakenPhoto).toHaveBeenCalledTimes(1);
  });

  it('is null when the user backs out of the camera', async () => {
    const engine = fakeEngine({ takePhoto: jest.fn().mockResolvedValue(null) });
    expect(
      await readTextInPhoto(engine, PhotoSource.Camera, MODEL_DIRECTORY, toUpperScript),
    ).toBeNull();
    expect(engine.deleteTakenPhoto).toHaveBeenCalledTimes(1);
  });
});
