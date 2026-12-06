import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { OTHER_PROFILE_NAME_SUGGESTIONS } from '../../domain/profileNameSuggestions';
import { getStartedRequest } from '../../services/getStartedRequest';
import { NewProfileFields } from '../../ui/components/NewProfileFields';
import { PrimaryButton } from '../../ui/components/PrimaryButton';
import { ScreenContainer } from '../../ui/components/ScreenContainer';
import { LANGUAGE_CHOICES, useNewProfileForm } from '../../ui/hooks/useNewProfileForm';
import { useProfileSession } from '../../ui/ProfileSessionContext';

export default function AddProfileScreen() {
  const form = useNewProfileForm(OTHER_PROFILE_NAME_SUGGESTIONS);
  const { selectProfile } = useProfileSession();
  // The new profile opens on Get started, so whoever adds it can set it up; its Done button then
  // goes back to the welcome screen for the new person to pick themselves.
  const add = async () => {
    const [profile] = await form.submit();
    if (!profile) return;
    getStartedRequest.request(profile.id);
    router.back();
    await selectProfile(profile);
  };
  return (
    <ScreenContainer isScrollable>
      <NewProfileFields
        languageQuestion="What will they learn?"
        languageChoices={LANGUAGE_CHOICES}
        languageId={form.languageId}
        onSelectLanguage={form.selectLanguage}
        name={form.name}
        onChangeName={form.setName}
        namePlaceholder={form.suggestedName}
        copyableNames={form.copyableNames}
        copiedNames={form.copiedNames}
        onToggleCopiedName={form.toggleCopiedName}
      />
      <View style={styles.buttonRow}>
        <PrimaryButton label="Add" onPress={add} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  buttonRow: {
    flexDirection: 'row',
  },
});
