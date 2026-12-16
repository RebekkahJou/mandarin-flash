import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { WORD_BASICS_TITLE } from '../../domain/wordList';
import { addStarterWordsLabel } from '../../services/starterVocabularyText';
import { Checkboxes } from '../../ui/components/Checkboxes';
import { PrimaryButton } from '../../ui/components/PrimaryButton';
import { ScreenContainer } from '../../ui/components/ScreenContainer';
import { SectionTitle } from '../../ui/components/SectionTitle';
import { WordSetsModal } from '../../ui/components/WordSetsModal';
import { useComponentsListSetting } from '../../ui/hooks/useComponentsListSetting';
import { useStarterVocabulary } from '../../ui/hooks/useStarterVocabulary';
import { useWordSets } from '../../ui/hooks/useWordSets';
import { useZhuyinStudy } from '../../ui/hooks/useZhuyinStudy';
import { useProfileSession } from '../../ui/ProfileSessionContext';
import { colors, fontSizes, spacing } from '../../ui/theme';

const INTRO =
  'Choose how to start. Everything here can be changed later in "Settings" and "Add words".';
const LEARN_ZHUYIN = 'learnZhuyin';
const COMPONENTS_LIST = 'componentsList';
const ZHUYIN_OPTION = { value: LEARN_ZHUYIN, label: 'Learn zhuyin' };
const COMPONENTS_OPTION = {
  value: COMPONENTS_LIST,
  label: '"Radicals" list: the parts characters are built from',
};

/**
 * Opens once for a newly made profile: starter words, topic word sets, the Word Basics lists and
 * more settings. Done goes back to the welcome screen when there are other people to choose from.
 */
export default function GetStartedScreen() {
  const { profiles, activeProfile, chooseAnotherProfile } = useProfileSession();
  const starterVocabulary = useStarterVocabulary(() => undefined);
  const wordSets = useWordSets(() => undefined);
  const zhuyinStudy = useZhuyinStudy();
  const componentsList = useComponentsListSetting();
  const [hasAddedStarterWords, setHasAddedStarterWords] = useState(false);

  const addStarterWords = async () => {
    await starterVocabulary.addNextSet();
    setHasAddedStarterWords(true);
  };
  const starterLabel = addStarterWordsLabel(starterVocabulary.nextSetSize);
  const isStarterDisabled =
    hasAddedStarterWords || starterVocabulary.isAdding || !starterVocabulary.canAddNextSet;
  const starterButton =
    starterVocabulary.nextSetSize > 0 ? (
      <View style={styles.buttonRow}>
        <PrimaryButton
          label={starterLabel}
          onPress={() => void addStarterWords()}
          isDisabled={isStarterDisabled}
        />
      </View>
    ) : null;
  const wordSetsButton = wordSets.isOffered ? (
    <View style={styles.buttonRow}>
      <PrimaryButton
        label="Add words from a topic list"
        onPress={wordSets.open}
        isOutlined
        isDisabled={wordSets.isAdding}
      />
    </View>
  ) : null;

  const basicsOptions = [
    ...(zhuyinStudy.isOffered ? [ZHUYIN_OPTION] : []),
    ...(componentsList.isOffered ? [COMPONENTS_OPTION] : []),
  ];
  const basicsSelection = new Set([
    ...(zhuyinStudy.isOn ? [LEARN_ZHUYIN] : []),
    ...(componentsList.isOn ? [COMPONENTS_LIST] : []),
  ]);
  const toggleBasic = (option: string) => {
    if (option === LEARN_ZHUYIN) zhuyinStudy.toggle();
    else componentsList.toggle();
  };
  const basicsSection =
    basicsOptions.length > 0 ? (
      <>
        <SectionTitle title={WORD_BASICS_TITLE} />
        <Checkboxes
          options={basicsOptions}
          selectedValues={basicsSelection}
          onToggle={toggleBasic}
        />
      </>
    ) : null;

  const done = () => {
    router.back();
    if (profiles.length > 1) chooseAnotherProfile();
  };
  const title = `Welcome, ${activeProfile?.name ?? ''}!`;

  return (
    <ScreenContainer isScrollable>
      <SectionTitle title={title} />
      <Text style={styles.intro}>{INTRO}</Text>
      <SectionTitle title="Words" />
      {starterButton}
      {wordSetsButton}
      {basicsSection}
      <SectionTitle title="Settings" />
      <View style={styles.buttonRow}>
        <PrimaryButton
          label="More settings"
          onPress={() => router.push('/profiles/more-settings')}
          isOutlined
        />
      </View>
      <View style={styles.doneRow}>
        <PrimaryButton label="Done" onPress={done} isProminent />
      </View>
      <WordSetsModal {...wordSets.modal} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  intro: {
    fontSize: fontSizes.body,
    color: colors.textSecondary,
  },
  buttonRow: {
    flexDirection: 'row',
  },
  doneRow: {
    flexDirection: 'row',
    marginTop: spacing.large,
  },
});
