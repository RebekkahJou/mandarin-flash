// The phone's OCR engine, or null where the native module isn't built in (iOS for now, tests).
import { OcrEngine } from '../../modules/ocr-engine';
import type { PhotoTextEngine } from './photoTextReader';

function createPhotoTextEngine(): PhotoTextEngine | null {
  const native = OcrEngine;
  if (!native) return null;
  return {
    recognizeText: (imageUri, modelDirectory) => native.recognizeText(imageUri, modelDirectory),
    pickPhoto: () => native.pickPhoto(),
    takePhoto: () => native.takePhoto(),
    deleteTakenPhoto: () => native.deleteTakenPhoto(),
  };
}

export const photoTextEngine = createPhotoTextEngine();
