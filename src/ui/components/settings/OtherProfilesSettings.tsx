import { Text } from 'react-native';

import { useOwnerPermissions } from '../../hooks/useOwnerPermissions';
import { Checkboxes } from '../Checkboxes';
import { settingsStyles } from './settingsStyles';

const OTHERS_MAY_USE_PHOTO_TEXT = 'othersMayUsePhotoText';
const OTHERS_MAY_GET_LANGUAGES = 'othersMayGetLanguages';
const OTHER_PROFILES_OPTIONS = [
  {
    value: OTHERS_MAY_USE_PHOTO_TEXT,
    label: 'Let other profiles turn on "Read text in photos"',
  },
  {
    value: OTHERS_MAY_GET_LANGUAGES,
    label: 'Let other profiles get language packs',
  },
];
const OTHER_PROFILES_HINT =
  "You're this phone's owner (the first profile made). Other profiles only see these options if you allow them.";

/** Settings' Other profiles page, shown to the owner only: what other profiles may do. */
export function OtherProfilesSettings() {
  const ownerPermissions = useOwnerPermissions();
  const selection = new Set([
    ...(ownerPermissions.othersMayUsePhotoText ? [OTHERS_MAY_USE_PHOTO_TEXT] : []),
    ...(ownerPermissions.othersMayGetLanguages ? [OTHERS_MAY_GET_LANGUAGES] : []),
  ]);
  const toggleOption = (option: string) => {
    if (option === OTHERS_MAY_USE_PHOTO_TEXT) ownerPermissions.toggleOthersMayUsePhotoText();
    else ownerPermissions.toggleOthersMayGetLanguages();
  };
  return (
    <>
      <Text style={settingsStyles.hint}>{OTHER_PROFILES_HINT}</Text>
      <Checkboxes
        options={OTHER_PROFILES_OPTIONS}
        selectedValues={selection}
        onToggle={toggleOption}
      />
    </>
  );
}
