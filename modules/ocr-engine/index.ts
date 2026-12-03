// Typed handle on the Android OcrEngine native module. It is null where the module isn't built in
// (iOS for now, tests), so callers hide photo text reading there.
import type { NativeModule } from 'expo';
import { requireOptionalNativeModule } from 'expo';

/** One text line the engine read, in reading order. */
export interface NativeRecognizedLine {
  text: string;
  /** The recognition model's mean confidence over the line's characters, 0 to 1. */
  confidence: number;
}

declare class OcrEngineNativeModule extends NativeModule {
  /** Reads the text in a photo with the models in modelDirectory (the installed OCR pack). */
  recognizeText(imageUri: string, modelDirectory: string): Promise<NativeRecognizedLine[]>;
  /** Opens the system photo picker; resolves with the photo's URI, or null if the user backs out. */
  pickPhoto(): Promise<string | null>;
  /** Opens the camera app; resolves with the taken photo's URI, or null if the user backs out. */
  takePhoto(): Promise<string | null>;
  /** Deletes the photo takePhoto saved in the app's cache. */
  deleteTakenPhoto(): Promise<void>;
}

export const OcrEngine = requireOptionalNativeModule<OcrEngineNativeModule>('OcrEngine');
