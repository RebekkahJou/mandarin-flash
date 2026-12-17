import { StyleSheet, Text, View } from 'react-native';

import { FIRST_PROFILE_NAME_SUGGESTIONS } from '../domain/profileNameSuggestions';
import { APP_NAME } from '../services/appName';
import { getStartedRequest } from '../services/getStartedRequest';
import { CardPreview } from '../ui/components/CardPreview';
import { NewProfileFields } from '../ui/components/NewProfileFields';
import { PrimaryButton } from '../ui/components/PrimaryButton';
import { ScreenContainer } from '../ui/components/ScreenContainer';
import { LANGUAGE_CHOICES, useNewProfileForm } from '../ui/hooks/useNewProfileForm';
import { useProfileSession } from '../ui/ProfileSessionContext';
import { textStyles } from '../ui/theme';

/** 學, "to study": a warm first card, before a language is chosen, so in Traditional. */
const WELCOME_CHARACTER = '學';
const WELCOME_READING = 'xué';

export default function FirstRunScreen() {
  const form = useNewProfileForm(FIRST_PROFILE_NAME_SUGGESTIONS);
  const { selectProfile } = useProfileSession();
  const start = async () => {
    const [profile] = await form.submit();
    if (!profile) return;
    getStartedRequest.request(profile.id);
    await selectProfile(profile);
  };
  return (
    <ScreenContainer isScrollable>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <CardPreview
          character={WELCOME_CHARACTER}
          readingText={WELCOME_READING}
          caption={APP_NAME}
        />
      </View>
      <Text style={styles.intro} accessibilityRole="header">
        Welcome to {APP_NAME}! Choose what to learn. You can add more people and the other kind of
        Mandarin later.
      </Text>
      <NewProfileFields
        languageQuestion="Which Mandarin would you like to learn?"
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
        <PrimaryButton label="Start" onPress={start} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  intro: textStyles.body,
  buttonRow: {
    flexDirection: 'row',
  },
});
