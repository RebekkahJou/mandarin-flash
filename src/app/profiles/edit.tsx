import { StyleSheet, Text, View } from 'react-native';

import { PROFILE_ICONS } from '../../domain/profileIcons';
import { MAX_PROFILE_NAME_LENGTH } from '../../domain/profileName';
import { ChoiceChips } from '../../ui/components/ChoiceChips';
import { DeleteButton } from '../../ui/components/DeleteButton';
import { PrimaryButton } from '../../ui/components/PrimaryButton';
import { ScreenContainer } from '../../ui/components/ScreenContainer';
import { SectionTitle } from '../../ui/components/SectionTitle';
import { useEditProfile } from '../../ui/hooks/useEditProfile';
import { spacing, textStyles } from '../../ui/theme';
import { TextField } from '../../ui/components/TextField';

/** The chip that clears the icon; icons themselves are never empty. */
const NO_ICON = '';
const ICON_CHOICES = [
  { value: NO_ICON, label: 'None' },
  ...PROFILE_ICONS.map(({ icon }) => ({ value: icon, label: icon })),
];
const ICON_HINT =
  'Shown with your name at the top of each screen when this phone has several profiles.';

const ORIGINAL_PROFILE_NOTE =
  "The first profile can't be deleted, so there is always someone to practice as.";

export default function EditProfileScreen() {
  const profile = useEditProfile();
  const deleteSection = profile.canDelete ? (
    <DeleteButton label="Delete this profile" onPress={profile.remove} />
  ) : (
    <Text style={styles.hint}>{ORIGINAL_PROFILE_NOTE}</Text>
  );
  const selectedIcon = profile.icon ?? NO_ICON;
  const chooseIcon = (icon: string) => profile.chooseIcon(icon === NO_ICON ? null : icon);
  return (
    <ScreenContainer isScrollable>
      <TextField
        label="Display name"
        value={profile.name}
        onChangeText={profile.setName}
        onSubmitEditing={profile.save}
        maxLength={MAX_PROFILE_NAME_LENGTH}
        returnKeyType="done"
      />
      <SectionTitle title="Language" />
      <Text style={styles.body}>{profile.languageName}</Text>
      <SectionTitle title="Badge icon" />
      <Text style={styles.hint}>{ICON_HINT}</Text>
      <ChoiceChips choices={ICON_CHOICES} selectedValue={selectedIcon} onSelect={chooseIcon} />
      <PrimaryButton label="Save" onPress={profile.save} isProminent />
      {/* Kept well apart from Save, so the profile isn't deleted by a slip of the finger. */}
      <View style={styles.deleteArea}>{deleteSection}</View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hint: textStyles.hint,
  body: textStyles.body,
  deleteArea: {
    marginTop: spacing.extraLarge,
  },
});
