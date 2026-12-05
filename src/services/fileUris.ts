const FILE_URI_PREFIX = 'file://';
const TRAILING_SLASH = /\/$/;

/** A file:// URI as a plain path, as native code expects it. */
export function filePathOf(uri: string): string {
  return decodeURIComponent(uri.replace(FILE_URI_PREFIX, '')).replace(TRAILING_SLASH, '');
}
