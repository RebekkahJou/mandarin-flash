import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { SaveFile } from '../../modules/save-file';
import { MAX_CSV_BYTES } from '../services/csvImport';

const CSV_MIME_TYPES = ['text/csv', 'text/comma-separated-values', 'text/plain'];

export interface PickedCsv {
  text: string;
  byteSize: number;
}

/** Lets the user pick a CSV file. The app reads it once and keeps no copy. */
export async function pickCsvFile(): Promise<PickedCsv | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: CSV_MIME_TYPES,
    copyToCacheDirectory: true,
  });
  if (result.canceled) return null;
  const file = new File(result.assets[0].uri);
  try {
    // Check the size before reading so an oversized file is never loaded into memory.
    if (file.size > MAX_CSV_BYTES) return { text: '', byteSize: file.size };
    return { text: await file.text(), byteSize: file.size };
  } finally {
    if (file.exists) file.delete();
  }
}

/** False where the native "Save as" screen isn't built in (iOS, whose share sheet saves files). */
export const canSaveCsvToDevice = SaveFile !== null;

/**
 * Saves CSV text to a file the user places with Android's "Save as" screen (e.g. Downloads).
 * Like sharing, this happens only when the user asks. False if they backed out.
 */
export async function saveCsvFile(fileName: string, csvText: string): Promise<boolean> {
  if (!SaveFile) return false;
  return SaveFile.saveTextFile(fileName, CSV_MIME_TYPES[0], csvText);
}

/**
 * Hands CSV text to the Android share sheet. Sharing and saving to a file are the only ways
 * user data leaves the app, and only when the user asks. The temporary file is deleted afterwards.
 */
export async function shareCsvFile(fileName: string, csvText: string): Promise<void> {
  const file = new File(Paths.cache, fileName);
  if (file.exists) file.delete();
  file.create();
  file.write(csvText);
  try {
    await Sharing.shareAsync(file.uri, { mimeType: 'text/csv', dialogTitle: 'Export word list' });
  } finally {
    if (file.exists) file.delete();
  }
}
