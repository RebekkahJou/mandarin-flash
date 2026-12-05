import { PackKind } from '../../domain/packMetadata';
import { STORE_PACKS, storePacksForBuild, storePacksOfKind } from '../../domain/storePacks';
import { ocrPackForLanguage } from '../../services/packs/loadedPack';
import { useAppServices, useSettings } from '../AppServicesContext';
import { useLanguagePacks } from '../LanguagePacksContext';
import { useLanguagePackList } from './useLanguagePackList';
import { useStorePacks } from './useStorePacks';

const OCR_STORE_PACKS = storePacksOfKind(storePacksForBuild(STORE_PACKS, __DEV__), PackKind.Ocr);

/**
 * The "Read text in photos" add-on: its per-profile switch, and getting the OCR pack it needs,
 * from Google Play or a pack file. Only offered for a language some OCR pack reads.
 */
export function usePhotoTextAddOn() {
  const languageId = useAppServices().languageBundle.definition.id;
  const { settings, updateSetting } = useSettings();
  const { packs } = useLanguagePacks();
  const { rows: storeRows, getPack } = useStorePacks(PackKind.Ocr, languageId);
  const { isInstalling, chooseAndInstall } = useLanguagePackList();
  const ocrPack = ocrPackForLanguage(packs, languageId);
  const hasStorePack = OCR_STORE_PACKS.some((storePack) =>
    storePack.languageIds.includes(languageId),
  );
  const toggle = () => updateSetting('isPhotoTextAddOnEnabled', !settings.isPhotoTextAddOnEnabled);

  return {
    isOffered: hasStorePack || ocrPack !== undefined,
    isOn: settings.isPhotoTextAddOnEnabled,
    toggle,
    isPackInstalled: ocrPack !== undefined,
    storeRows,
    getPack,
    isInstalling,
    chooseAndInstall,
  };
}
