import { Text } from 'react-native';

import { settingsStyles } from './settingsStyles';

const PRIVACY_TEXT =
  'Everything stays on this phone, in an encrypted database. The app has no internet access. Your words only leave the phone when you export a CSV file.';

/** Settings' Privacy page. */
export function PrivacySettings() {
  return <Text style={settingsStyles.body}>{PRIVACY_TEXT}</Text>;
}
