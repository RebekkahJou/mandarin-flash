import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { APP_NAME } from '../../../services/appName';
import { PROFANITY_NOTICE, PROFANITY_NOTICE_TITLE } from '../../../services/profanityNoticeText';
import { PrimaryButton } from '../PrimaryButton';
import { SectionTitle } from '../SectionTitle';
import { settingsStyles } from './settingsStyles';

const APP_DESCRIPTION =
  'Flashcards for learning languages, such as Mandarin in Traditional or Simplified characters. All data stays on this device.';

/** Settings' About & licenses page: what the app is, a note about language, then licenses. */
export function AboutSettings() {
  return (
    <>
      <SectionTitle title={APP_NAME} />
      <Text style={settingsStyles.body}>{APP_DESCRIPTION}</Text>
      <SectionTitle title={PROFANITY_NOTICE_TITLE} />
      <Text style={settingsStyles.body}>{PROFANITY_NOTICE}</Text>
      <View style={settingsStyles.buttonRow}>
        <PrimaryButton label="About & licenses" onPress={() => router.push('/about')} isOutlined />
      </View>
    </>
  );
}
