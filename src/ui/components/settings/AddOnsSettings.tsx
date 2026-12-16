import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { useSettings } from '../../AppServicesContext';
import { useOwnerPermissions } from '../../hooks/useOwnerPermissions';
import { usePhotoTextAddOn } from '../../hooks/usePhotoTextAddOn';
import { Checkboxes } from '../Checkboxes';
import { PhotoTextPackStatus } from '../PhotoTextPackStatus';
import { PrimaryButton } from '../PrimaryButton';
import { SectionTitle } from '../SectionTitle';
import { settingsStyles } from './settingsStyles';

const ADD_ONS_HINT = 'Extras that are off until you turn them on.';

const GAMES_ADD_ON_OPTION = 'gamesAddOn';
const GAMES_ADD_ON_OPTIONS = [
  {
    value: GAMES_ADD_ON_OPTION,
    label: 'Challenges: take on another profile on this phone, using words you both study',
  },
];

const PHOTO_TEXT_ADD_ON_OPTION = 'photoTextAddOn';
const PHOTO_TEXT_ADD_ON_OPTIONS = [
  {
    value: PHOTO_TEXT_ADD_ON_OPTION,
    label: 'Read text in photos: find words to study in a photo of a sign, menu or page',
  },
];

/** Settings' Add-ons page: Challenges, Read text in photos and language packs. */
export function AddOnsSettings() {
  const { settings, updateSetting } = useSettings();
  const photoText = usePhotoTextAddOn();
  const ownerPermissions = useOwnerPermissions();
  const gamesAddOnSelection = new Set(settings.isGamesAddOnEnabled ? [GAMES_ADD_ON_OPTION] : []);
  const toggleGamesAddOn = () =>
    updateSetting('isGamesAddOnEnabled', !settings.isGamesAddOnEnabled);
  const photoTextSelection = new Set(photoText.isOn ? [PHOTO_TEXT_ADD_ON_OPTION] : []);
  const photoTextPackStatus = photoText.isOn ? (
    <PhotoTextPackStatus
      isPackInstalled={photoText.isPackInstalled}
      storeRows={photoText.storeRows}
      onGet={(storePack) => void photoText.getPack(storePack)}
      isInstalling={photoText.isInstalling}
      onInstallFile={() => void photoText.chooseAndInstall()}
    />
  ) : null;
  const photoTextAddOn = photoText.isOffered ? (
    <>
      <Checkboxes
        options={PHOTO_TEXT_ADD_ON_OPTIONS}
        selectedValues={photoTextSelection}
        onToggle={() => void photoText.toggle()}
      />
      {photoTextPackStatus}
    </>
  ) : null;
  const languagesSection = ownerPermissions.mayGetLanguages ? (
    <>
      <SectionTitle title="Languages" />
      <View style={settingsStyles.buttonRow}>
        <PrimaryButton label="Language packs" onPress={() => router.push('/packs')} isOutlined />
      </View>
    </>
  ) : null;
  return (
    <>
      <Text style={settingsStyles.hint}>{ADD_ONS_HINT}</Text>
      <Checkboxes
        options={GAMES_ADD_ON_OPTIONS}
        selectedValues={gamesAddOnSelection}
        onToggle={toggleGamesAddOn}
      />
      {photoTextAddOn}
      {languagesSection}
    </>
  );
}
