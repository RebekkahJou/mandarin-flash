// Packs Google Play delivers on demand (route A), listed in storePackCatalog.json so
// plugins/withPlayAssetPacks.ts can read the same list when it puts each pack's signed file into
// its own asset pack in the app bundle. Each file is installed through the same signature check as
// a pack file the user opens.
import type { LanguageId } from './language';
import { isLanguageId } from './language';
import { PackKind } from './packMetadata';
import storePackCatalog from './storePackCatalog.json';

export interface StorePack {
  /** Play asset pack name: a letter, then letters, digits or underscores. */
  assetPackName: string;
  /** The signed .mfpack file, relative to the project root; the build copies it into the bundle. */
  sourcePath: string;
  /** The file's name inside the downloaded asset pack. */
  fileName: string;
  /** Must match the pack file's metadata, to tell whether the pack is already installed. */
  packId: string;
  packVersion: number;
  title: string;
  /** Language packs are offered on the Language packs screen; the OCR pack by its add-on. */
  kind: PackKind;
  languageIds: readonly LanguageId[];
  /** Test packs only go into development builds. */
  isTestPack: boolean;
}

function isPackKind(value: string): value is PackKind {
  return Object.values<string>(PackKind).includes(value);
}

/** Entries of a kind this app doesn't know are left out. */
export const STORE_PACKS: readonly StorePack[] = storePackCatalog.flatMap((record) =>
  isPackKind(record.kind)
    ? [{ ...record, kind: record.kind, languageIds: record.languageIds.filter(isLanguageId) }]
    : [],
);

export const ASSET_PACK_NAME_PATTERN = /^[A-Za-z][A-Za-z0-9_]*$/;

export function storePacksForBuild(
  catalog: readonly StorePack[],
  isDevelopmentBuild: boolean,
): StorePack[] {
  return catalog.filter((storePack) => isDevelopmentBuild || !storePack.isTestPack);
}

/** Store packs of one kind, and only those serving a language when one is given. */
export function storePacksOfKind(
  catalog: readonly StorePack[],
  kind: PackKind,
  languageId?: LanguageId,
): StorePack[] {
  return catalog.filter(
    (storePack) =>
      storePack.kind === kind && (!languageId || storePack.languageIds.includes(languageId)),
  );
}

/** A pack, from the store or a file, that the app has open. */
export interface OpenPackVersion {
  packId: string;
  packVersion: number;
}

/** True when an open pack is this store pack or a newer version of it. */
export function isStorePackInstalled(
  storePack: StorePack,
  openPacks: readonly OpenPackVersion[],
): boolean {
  return openPacks.some(
    (openPack) =>
      openPack.packId === storePack.packId && openPack.packVersion >= storePack.packVersion,
  );
}
