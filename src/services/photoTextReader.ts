// Reads the text in a photo the user picks or takes, for Find words in a photo. A taken photo lives
// only in the app's cache and is deleted as soon as it has been read.
import type { RecognizedLine } from '../domain/photoText';
import { photoTextFromLines } from '../domain/photoText';

export enum PhotoSource {
  /** A saved photo, from the system photo picker. */
  Library = 'library',
  /** A new photo, from the phone's camera app. */
  Camera = 'camera',
}

/** The native OCR module's photo functions (modules/ocr-engine). */
export interface PhotoTextEngine {
  recognizeText(imageUri: string, modelDirectory: string): Promise<RecognizedLine[]>;
  pickPhoto(): Promise<string | null>;
  takePhoto(): Promise<string | null>;
  deleteTakenPhoto(): Promise<void>;
}

async function readPhoto(
  engine: PhotoTextEngine,
  photoUri: string,
  modelDirectory: string,
  toProfileScript: (text: string) => string,
): Promise<string> {
  const lines = await engine.recognizeText(photoUri, modelDirectory);
  // The recognizer sometimes gives a Simplified character on a Traditional sign, or the reverse.
  return toProfileScript(photoTextFromLines(lines));
}

/**
 * The text read in the photo, converted to the profile's script; empty when the photo has no text
 * the recognizer is sure of, and null when the user backed out without a photo.
 */
export async function readTextInPhoto(
  engine: PhotoTextEngine,
  source: PhotoSource,
  modelDirectory: string,
  toProfileScript: (text: string) => string,
): Promise<string | null> {
  if (source === PhotoSource.Library) {
    const photoUri = await engine.pickPhoto();
    return photoUri ? readPhoto(engine, photoUri, modelDirectory, toProfileScript) : null;
  }
  try {
    const photoUri = await engine.takePhoto();
    return photoUri ? await readPhoto(engine, photoUri, modelDirectory, toProfileScript) : null;
  } finally {
    await engine.deleteTakenPhoto();
  }
}
