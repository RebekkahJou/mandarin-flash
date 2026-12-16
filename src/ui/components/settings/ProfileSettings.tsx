import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { useProfileSwitcher } from '../../hooks/useProfileSwitcher';
import { PrimaryButton } from '../PrimaryButton';
import { settingsStyles } from './settingsStyles';

/** Settings' Profile page: who is practicing, switching profile and editing this one. */
export function ProfileSettings() {
  const profileSwitcher = useProfileSwitcher();
  return (
    <>
      <Text style={settingsStyles.hint}>{profileSwitcher.profileSummary}</Text>
      <View style={settingsStyles.buttonRow}>
        <PrimaryButton
          label={profileSwitcher.buttonLabel}
          onPress={profileSwitcher.onPress}
          isOutlined
        />
      </View>
      <View style={settingsStyles.buttonRow}>
        <PrimaryButton
          label="Edit profile"
          onPress={() => router.push('/profiles/edit')}
          isOutlined
        />
      </View>
    </>
  );
}
