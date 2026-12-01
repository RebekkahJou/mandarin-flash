// Typed handle on the Android SaveFile native module. It is null where the module isn't built in
// (iOS, tests), so callers offer only the share sheet there.
import type { NativeModule } from 'expo';
import { requireOptionalNativeModule } from 'expo';

declare class SaveFileNativeModule extends NativeModule {
  /**
   * Opens Android's "Save as" screen with the suggested name and writes the text to the file the
   * user creates. Resolves false when the user backs out.
   */
  saveTextFile(fileName: string, mimeType: string, text: string): Promise<boolean>;
}

export const SaveFile = requireOptionalNativeModule<SaveFileNativeModule>('SaveFile');
