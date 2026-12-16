import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { PhoneticDisplay, SimplifiedDisplay } from '../../data/repositories/settingsRepository';
import {
  NEW_WORDS_LIST_SIZES,
  NEW_WORDS_NO_SEEN_LIMIT,
  NEW_WORDS_SEEN_LIMITS,
} from '../../domain/newWordsList';
import { PRACTICE_SET_SIZES } from '../../domain/practiceSetBuilder';
import { WORD_BASICS_TITLE } from '../../domain/wordList';
import {
  PRACTICE_LEVELS_HINT,
  cardFrontChoices,
  practiceLevelsChoices,
} from '../../services/practiceSettingsText';
import { useAppServices, useSettings } from '../../ui/AppServicesContext';
import { AccessibilitySettings } from '../../ui/components/AccessibilitySettings';
import { Checkboxes } from '../../ui/components/Checkboxes';
import { ChoiceChips } from '../../ui/components/ChoiceChips';
import { PhotoTextPackStatus } from '../../ui/components/PhotoTextPackStatus';
import { PrimaryButton } from '../../ui/components/PrimaryButton';
import { ScreenContainer } from '../../ui/components/ScreenContainer';
import { SectionTitle } from '../../ui/components/SectionTitle';
import { useComponentsListSetting } from '../../ui/hooks/useComponentsListSetting';
import { useOwnerPermissions } from '../../ui/hooks/useOwnerPermissions';
import { usePhotoTextAddOn } from '../../ui/hooks/usePhotoTextAddOn';
import { useProfileSwitcher } from '../../ui/hooks/useProfileSwitcher';
import { useZhuyinStudy } from '../../ui/hooks/useZhuyinStudy';
import { colors, fontSizes } from '../../ui/theme';

const PHONETIC_CHOICES = [
  { value: PhoneticDisplay.Pinyin, label: 'Pinyin' },
  { value: PhoneticDisplay.Zhuyin, label: 'Zhuyin ㄅㄆㄇ' },
  { value: PhoneticDisplay.Both, label: 'Both' },
];

const SIMPLIFIED_CHOICES = [
  { value: SimplifiedDisplay.Hidden, label: 'Hidden' },
  { value: SimplifiedDisplay.CornerBadge, label: 'In the corner' },
  { value: SimplifiedDisplay.ModalButton, label: 'Button' },
];

const LEARN_ZHUYIN_OPTION = 'learnZhuyin';
const LEARN_ZHUYIN_OPTIONS = [
  {
    value: LEARN_ZHUYIN_OPTION,
    label: 'Learn zhuyin: adds a Zhuyin list of the 37 symbols and tone marks',
  },
];

const COMPONENTS_LIST_OPTION = 'componentsList';
const COMPONENTS_LIST_OPTIONS = [
  {
    value: COMPONENTS_LIST_OPTION,
    label: 'Components list: the parts characters are built from, with their meanings',
  },
];

const OTHERS_MAY_USE_PHOTO_TEXT = 'othersMayUsePhotoText';
const OTHERS_MAY_GET_LANGUAGES = 'othersMayGetLanguages';
const OTHER_PROFILES_OPTIONS = [
  {
    value: OTHERS_MAY_USE_PHOTO_TEXT,
    label: 'Let other profiles turn on Read text in photos',
  },
  {
    value: OTHERS_MAY_GET_LANGUAGES,
    label: 'Let other profiles get language packs',
  },
];
const OTHER_PROFILES_HINT =
  "You're this phone's owner (the first profile made). Other profiles only see these options if you allow them.";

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

const SET_SIZE_CHOICES = PRACTICE_SET_SIZES.map((size) => ({ value: size, label: `${size}` }));

const PRACTICE_LEVELS_CHOICES = practiceLevelsChoices();

const NEW_WORDS_SIZE_CHOICES = NEW_WORDS_LIST_SIZES.map((size) => ({
  value: size,
  label: `${size}`,
}));

const NEW_WORDS_SEEN_LIMIT_CHOICES = NEW_WORDS_SEEN_LIMITS.map((limit) => ({
  value: limit,
  label: limit === NEW_WORDS_NO_SEEN_LIMIT ? 'Until learned' : `${limit}`,
}));

const NEW_WORDS_SEEN_LIMIT_HINT =
  'After a word has been seen this many times in practice, it leaves New Words to make room for newer words. It stays in High practice.';

const NEW_WORDS_HINT =
  'How many of your newest High practice words the New Words list holds. Marking one Learned brings in the next newest.';

export default function SettingsScreen() {
  const { settings, updateSetting } = useSettings();
  const { variantName, headwordName } = useAppServices().languageBundle.definition;
  const profileSwitcher = useProfileSwitcher();
  const zhuyinStudy = useZhuyinStudy();
  const learnZhuyinSelection = new Set(zhuyinStudy.isOn ? [LEARN_ZHUYIN_OPTION] : []);
  const learnZhuyin = zhuyinStudy.isOffered ? (
    <Checkboxes
      options={LEARN_ZHUYIN_OPTIONS}
      selectedValues={learnZhuyinSelection}
      onToggle={zhuyinStudy.toggle}
    />
  ) : null;
  const componentsList = useComponentsListSetting();
  const componentsListSelection = new Set(componentsList.isOn ? [COMPONENTS_LIST_OPTION] : []);
  const componentsListChoice = componentsList.isOffered ? (
    <>
      <SectionTitle title={WORD_BASICS_TITLE} />
      <Checkboxes
        options={COMPONENTS_LIST_OPTIONS}
        selectedValues={componentsListSelection}
        onToggle={componentsList.toggle}
      />
    </>
  ) : null;
  const gamesAddOnSelection = new Set(settings.isGamesAddOnEnabled ? [GAMES_ADD_ON_OPTION] : []);
  const toggleGamesAddOn = () =>
    updateSetting('isGamesAddOnEnabled', !settings.isGamesAddOnEnabled);
  const photoText = usePhotoTextAddOn();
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
  const ownerPermissions = useOwnerPermissions();
  const otherProfilesSelection = new Set([
    ...(ownerPermissions.othersMayUsePhotoText ? [OTHERS_MAY_USE_PHOTO_TEXT] : []),
    ...(ownerPermissions.othersMayGetLanguages ? [OTHERS_MAY_GET_LANGUAGES] : []),
  ]);
  const toggleOtherProfilesOption = (option: string) => {
    if (option === OTHERS_MAY_USE_PHOTO_TEXT) ownerPermissions.toggleOthersMayUsePhotoText();
    else ownerPermissions.toggleOthersMayGetLanguages();
  };
  const otherProfilesSection = ownerPermissions.isOwner ? (
    <>
      <SectionTitle title="Other profiles" />
      <Text style={styles.hint}>{OTHER_PROFILES_HINT}</Text>
      <Checkboxes
        options={OTHER_PROFILES_OPTIONS}
        selectedValues={otherProfilesSelection}
        onToggle={toggleOtherProfilesOption}
      />
    </>
  ) : null;
  const languagesSection = ownerPermissions.mayGetLanguages ? (
    <>
      <SectionTitle title="Languages" />
      <View style={styles.buttonRow}>
        <PrimaryButton label="Language packs" onPress={() => router.push('/packs')} isOutlined />
      </View>
    </>
  ) : null;
  const variantSectionTitle = `${variantName} characters`;
  const frontChoices = cardFrontChoices(headwordName);
  const variantHint = `How to show the ${variantName.toLowerCase()} form on flashcards, when one exists.`;
  return (
    <ScreenContainer isScrollable>
      <SectionTitle title="Profile" />
      <Text style={styles.hint}>{profileSwitcher.profileSummary}</Text>
      <View style={styles.buttonRow}>
        <PrimaryButton
          label={profileSwitcher.buttonLabel}
          onPress={profileSwitcher.onPress}
          isOutlined
        />
      </View>
      <View style={styles.buttonRow}>
        <PrimaryButton
          label="Edit profile"
          onPress={() => router.push('/profiles/edit')}
          isOutlined
        />
      </View>

      <AccessibilitySettings
        cardTextSize={settings.cardTextSize}
        allowsSmallerCardText={settings.allowsSmallerCardText}
        onSelectCardTextSize={(size) => updateSetting('cardTextSize', size)}
        onToggleSmallerCardText={() =>
          updateSetting('allowsSmallerCardText', !settings.allowsSmallerCardText)
        }
      />

      <SectionTitle title="Words" />
      <View style={styles.buttonRow}>
        <PrimaryButton
          label="Add words"
          onPress={() => router.push('/words/add-words')}
          isOutlined
        />
      </View>

      <SectionTitle title="Pronunciation" />
      <ChoiceChips
        choices={PHONETIC_CHOICES}
        selectedValue={settings.phoneticDisplay}
        onSelect={(value) => updateSetting('phoneticDisplay', value)}
      />
      {learnZhuyin}
      {componentsListChoice}

      <SectionTitle title={variantSectionTitle} />
      <Text style={styles.hint}>{variantHint}</Text>
      <ChoiceChips
        choices={SIMPLIFIED_CHOICES}
        selectedValue={settings.simplifiedDisplay}
        onSelect={(value) => updateSetting('simplifiedDisplay', value)}
      />

      <SectionTitle title="Default cards per set" />
      <ChoiceChips
        choices={SET_SIZE_CHOICES}
        selectedValue={settings.defaultPracticeSetSize}
        onSelect={(value) => updateSetting('defaultPracticeSetSize', value)}
      />

      <SectionTitle title="Default language shown first" />
      <ChoiceChips
        choices={frontChoices}
        selectedValue={settings.defaultCardFront}
        onSelect={(value) => updateSetting('defaultCardFront', value)}
      />

      <SectionTitle title="Default words to practice" />
      <Text style={styles.hint}>{PRACTICE_LEVELS_HINT}</Text>
      <ChoiceChips
        choices={PRACTICE_LEVELS_CHOICES}
        selectedValue={settings.defaultPracticeLevels}
        onSelect={(value) => updateSetting('defaultPracticeLevels', value)}
      />

      <SectionTitle title="New Words list size" />
      <Text style={styles.hint}>{NEW_WORDS_HINT}</Text>
      <ChoiceChips
        choices={NEW_WORDS_SIZE_CHOICES}
        selectedValue={settings.newWordsListSize}
        onSelect={(value) => updateSetting('newWordsListSize', value)}
      />

      <SectionTitle title="Times seen before leaving New Words" />
      <Text style={styles.hint}>{NEW_WORDS_SEEN_LIMIT_HINT}</Text>
      <ChoiceChips
        choices={NEW_WORDS_SEEN_LIMIT_CHOICES}
        selectedValue={settings.newWordsSeenLimit}
        onSelect={(value) => updateSetting('newWordsSeenLimit', value)}
      />

      <SectionTitle title="Add-ons" />
      <Text style={styles.hint}>Extras that are off until you turn them on.</Text>
      <Checkboxes
        options={GAMES_ADD_ON_OPTIONS}
        selectedValues={gamesAddOnSelection}
        onToggle={toggleGamesAddOn}
      />
      {photoTextAddOn}

      {languagesSection}
      {otherProfilesSection}

      <SectionTitle title="Privacy" />
      <Text style={styles.hint}>
        Everything stays on this phone, in an encrypted database. The app has no internet access.
        Your words only leave the phone when you export a CSV file.
      </Text>
      <View style={styles.buttonRow}>
        <PrimaryButton label="About & licenses" onPress={() => router.push('/about')} isOutlined />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hint: {
    fontSize: fontSizes.body,
    color: colors.textSecondary,
  },
  buttonRow: {
    flexDirection: 'row',
  },
});
