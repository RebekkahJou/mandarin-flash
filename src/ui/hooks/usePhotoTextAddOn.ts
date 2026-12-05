import { PackKind } from '../../domain/packMetadata';
import { STORE_PACKS, storePacksForBuild, storePacksOfKind } from '../../domain/storePacks';
import { ocrPackForLanguage } from '../../services/packs/loadedPack';
import { profanityNoticeFor } from '../../services/profanityNoticeText';
import { useAppServices, useSettings } from '../AppServicesContext';
import { acknowledge } from '../confirm';
import { useLanguagePacks } from '../LanguagePacksContext';
import { useLanguagePackList } from './useLanguagePackList';
import { useOwnerPermissions } from './useOwnerPermissions';
import { useStorePacks } from './useStorePacks';

const OCR_STORE_PACKS = storePacksOfKind(storePacksForBuild(STORE_PACKS, __DEV__), PackKind.Ocr);

/**
 * The "Read text in photos" add-on: its per-profile switch, and getting the OCR pack it needs,
 * from Google Play or a pack file. Only offered for a language some OCR pack reads, and to other
 * profiles only when the phone's owner allows it.
 */
export function usePhotoTextAddOn() {
  const languageId = useAppServices().languageBundle.definition.id;
  const { settings, updateSetting } = useSettings();
  const { packs } = useLanguagePacks();
  const { rows: storeRows, getPack } = useStorePacks(PackKind.Ocr, languageId);
  const { isInstalling, chooseAndInstall } = useLanguagePackList();
  const { isOwner, mayUsePhotoText } = useOwnerPermissions();
  const ocrPack = ocrPackForLanguage(packs, languageId);
  const hasStorePack = OCR_STORE_PACKS.some((storePack) =>
    storePack.languageIds.includes(languageId),
  );
  const toggle = async () => {
    const isTurningOn = !settings.isPhotoTextAddOnEnabled;
    // Photos of signs and pages can contain any word, so the notice comes before turning it on.
    if (isTurningOn) {
      const notice = profanityNoticeFor(isOwner);
      await acknowledge(notice.title, notice.message);
    }
    updateSetting('isPhotoTextAddOnEnabled', isTurningOn);
  };

  return {
    isOffered: mayUsePhotoText && (hasStorePack || ocrPack !== undefined),
    isOn: settings.isPhotoTextAddOnEnabled,
    toggle,
    isPackInstalled: ocrPack !== undefined,
    storeRows,
    getPack,
    isInstalling,
    chooseAndInstall,
  };
}
