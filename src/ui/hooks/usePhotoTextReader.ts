import { useState } from 'react';

import { ocrPackForLanguage } from '../../services/packs/loadedPack';
import { photoTextEngine } from '../../services/photoTextEngine';
import type { PhotoSource } from '../../services/photoTextReader';
import { readTextInPhoto } from '../../services/photoTextReader';
import { useAppServices, useSettings } from '../AppServicesContext';
import { showMessage } from '../confirm';
import { useLanguagePacks } from '../LanguagePacksContext';
import { useOwnerPermissions } from './useOwnerPermissions';

const NO_TEXT_TITLE = 'No text found';
const NO_TEXT_MESSAGE =
  'No text could be read in this photo. Try again closer, straight on and in good light.';
const NOT_READ_TITLE = 'Couldn’t read the photo';
const NOT_READ_MESSAGE =
  'The text in it couldn’t be made out. Try a sharper, closer photo with good light.';

/**
 * Whether photos can be read: the "Read text in photos" add-on is on, the phone's owner allows it
 * for this profile and its pack is installed.
 */
export function usePhotoTextAvailability() {
  const { languageBundle } = useAppServices();
  const { settings } = useSettings();
  const { packs } = useLanguagePacks();
  const { mayUsePhotoText } = useOwnerPermissions();
  const modelDirectory = ocrPackForLanguage(packs, languageBundle.definition.id)?.ocrModelDirectory;
  const engine = photoTextEngine;
  const isTurnedOn = settings.isPhotoTextAddOnEnabled && mayUsePhotoText;
  const canRead = isTurnedOn && engine !== null && !!modelDirectory;
  return { canRead, engine, modelDirectory };
}

/**
 * Reading text in a photo for Find words in a photo. onText gets the text read; it is never called
 * when the user backs out.
 */
export function usePhotoTextReader(onText: (text: string) => void) {
  const { languageBundle } = useAppServices();
  const { canRead, engine, modelDirectory } = usePhotoTextAvailability();
  const [isReading, setIsReading] = useState(false);

  const readFrom = async (source: PhotoSource) => {
    if (!engine || !modelDirectory || isReading) return;
    setIsReading(true);
    try {
      const text = await readTextInPhoto(
        engine,
        source,
        modelDirectory,
        languageBundle.normalizeHeadword,
      );
      if (text === null) return;
      if (text.length === 0) showMessage(NO_TEXT_TITLE, NO_TEXT_MESSAGE);
      else onText(text);
    } catch {
      showMessage(NOT_READ_TITLE, NOT_READ_MESSAGE);
    } finally {
      setIsReading(false);
    }
  };

  return { canRead, isReading, readFrom };
}
