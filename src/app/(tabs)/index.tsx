import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import type { PracticeSetSize } from '../../domain/practiceSetBuilder';
import { isSpecialPracticeList } from '../../domain/wordList';
import { PRACTICE_SET_SIZES } from '../../domain/practiceSetBuilder';
import { resumePausedSetLabel } from '../../services/pausedPracticeText';
import { PracticeStart } from '../../services/practiceSetLoading';
import { practiceSavedSetLabel, savedSetTimesText } from '../../services/savedPracticeText';
import { useSettings } from '../../ui/AppServicesContext';
import { ChoiceChips } from '../../ui/components/ChoiceChips';
import { PrimaryButton } from '../../ui/components/PrimaryButton';
import { ScreenContainer } from '../../ui/components/ScreenContainer';
import { SectionTitle } from '../../ui/components/SectionTitle';
import { WordListRow } from '../../ui/components/WordListRow';
import { usePausedPracticeSets } from '../../ui/hooks/usePausedPracticeSets';
import { useSavedPracticeSets } from '../../ui/hooks/useSavedPracticeSets';
import { useWordListSummaries } from '../../ui/hooks/useWordListSummaries';
import { colors, fontSizes, spacing } from '../../ui/theme';

const SET_SIZE_CHOICES = PRACTICE_SET_SIZES.map((size) => ({ value: size, label: `${size}` }));

export default function PracticeSetupScreen() {
  const { summaries } = useWordListSummaries();
  const { settings } = useSettings();
  const pausedSets = usePausedPracticeSets();
  const savedSets = useSavedPracticeSets();
  const [selectedListId, setSelectedListId] = useState<number | null>(null);
  // Follows the default from Settings until the user picks a size here.
  const [chosenSetSize, setChosenSetSize] = useState<PracticeSetSize | null>(null);
  const setSize = chosenSetSize ?? settings.defaultPracticeSetSize;

  const selectedSummary = summaries.find((summary) => summary.list.id === selectedListId);
  const canStart = selectedSummary !== undefined && selectedSummary.length > 0;
  const emptyListHint =
    selectedSummary?.length === 0 ? (
      <Text style={styles.hint}>This list is empty. Add words from the Word lists tab.</Text>
    ) : null;
  const isStartDisabled = !canStart;

  const openSession = (wordListId: number, sessionSetSize: number, start: PracticeStart) => {
    const list = summaries.find((summary) => summary.list.id === wordListId)?.list;
    router.push({
      pathname: '/practice/session',
      params: {
        listId: String(wordListId),
        setSize: String(sessionSetSize),
        start,
        listName: list?.name ?? '',
        listKind: list?.kind ?? '',
      },
    });
  };

  const startPractice = async () => {
    if (!selectedSummary) return;
    if (!(await pausedSets.confirmDiscard(selectedSummary.list.id))) return;
    openSession(selectedSummary.list.id, setSize, PracticeStart.New);
  };

  const savedSet = savedSets.savedSetFor(selectedListId);
  const practiceSavedSet = async () => {
    if (!savedSet) return;
    if (!(await pausedSets.confirmDiscard(savedSet.wordListId))) return;
    openSession(savedSet.wordListId, savedSet.wordIds.length, PracticeStart.Saved);
  };
  const savedSetLabel = savedSet ? practiceSavedSetLabel(savedSet.wordIds.length) : '';
  const savedTimes = savedSet ? savedSetTimesText(savedSet.timesMs) : '';
  const savedSetSection = savedSet ? (
    <>
      <View style={styles.startRow}>
        <PrimaryButton label={savedSetLabel} onPress={() => void practiceSavedSet()} isOutlined />
      </View>
      <Text style={styles.hint}>{savedTimes}</Text>
    </>
  ) : null;

  const pausedSet = pausedSets.pausedSetFor(selectedListId);
  const resumePractice = () => {
    if (!pausedSet) return;
    openSession(pausedSet.wordListId, pausedSet.setSize, PracticeStart.Resume);
  };
  const resumeLabel = pausedSet ? resumePausedSetLabel(pausedSet.state.session) : '';
  const resumeButton = pausedSet ? (
    <View style={styles.startRow}>
      <PrimaryButton label={resumeLabel} onPress={resumePractice} />
    </View>
  ) : null;

  const renderListRow = ({ list, length }: (typeof summaries)[number]) => (
    <WordListRow
      key={list.id}
      name={list.name}
      wordCount={length}
      isSelected={list.id === selectedListId}
      onPress={() => setSelectedListId(list.id)}
    />
  );
  const wordListRows = summaries
    .filter((summary) => !isSpecialPracticeList(summary.list))
    .map(renderListRow);
  const specialPracticeRows = summaries
    .filter((summary) => isSpecialPracticeList(summary.list))
    .map(renderListRow);
  const specialPracticeSection =
    specialPracticeRows.length > 0 ? (
      <>
        <SectionTitle title="Special practice" />
        <View style={styles.lists}>{specialPracticeRows}</View>
      </>
    ) : null;

  return (
    <ScreenContainer>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <SectionTitle title="Choose a word list" />
        <View style={styles.lists}>{wordListRows}</View>
        {specialPracticeSection}

        <SectionTitle title="Cards per set" />
        <ChoiceChips
          choices={SET_SIZE_CHOICES}
          selectedValue={setSize}
          onSelect={setChosenSetSize}
        />
      </ScrollView>

      <View style={styles.footer}>
        {emptyListHint}
        {resumeButton}
        <View style={styles.startRow}>
          <PrimaryButton
            label="Start practice"
            onPress={() => void startPractice()}
            isDisabled={isStartDisabled}
          />
        </View>
        {savedSetSection}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  scrollContent: {
    gap: spacing.medium,
    paddingBottom: spacing.medium,
  },
  footer: {
    gap: spacing.small,
    paddingTop: spacing.small,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  lists: {
    gap: spacing.small,
  },
  hint: {
    fontSize: fontSizes.body,
    color: colors.textSecondary,
  },
  startRow: {
    flexDirection: 'row',
  },
});
