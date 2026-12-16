import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import type { CardFront } from '../../domain/cardFront';
import type { PracticeSetSize } from '../../domain/practiceSetBuilder';
import { WORD_BASICS_TITLE, isWordBasicsList } from '../../domain/wordList';
import { resumePausedSetLabel } from '../../services/pausedPracticeText';
import { cardFrontChoices, practiceSettingsSummary } from '../../services/practiceSettingsText';
import { PracticeStart } from '../../services/practiceSetLoading';
import { practiceSavedSetLabel, savedSetTimesText } from '../../services/savedPracticeText';
import { useAppServices, useSettings } from '../../ui/AppServicesContext';
import { CompactButton } from '../../ui/components/CompactButton';
import { PracticeSettingsModal } from '../../ui/components/PracticeSettingsModal';
import { PrimaryButton } from '../../ui/components/PrimaryButton';
import { ScreenContainer } from '../../ui/components/ScreenContainer';
import { SectionTitle } from '../../ui/components/SectionTitle';
import { WordListRow } from '../../ui/components/WordListRow';
import { usePausedPracticeSets } from '../../ui/hooks/usePausedPracticeSets';
import { useSavedPracticeSets } from '../../ui/hooks/useSavedPracticeSets';
import { useWordListSummaries } from '../../ui/hooks/useWordListSummaries';
import { colors, fontSizes, spacing } from '../../ui/theme';

export default function PracticeSetupScreen() {
  const { summaries: allSummaries } = useWordListSummaries();
  // Summaries are empty until they load; a profile always has lists.
  const hasLoaded = allSummaries.length > 0;
  // Empty lists have nothing to practice, so they aren't offered.
  const summaries = allSummaries.filter((summary) => summary.length > 0);
  const { settings } = useSettings();
  const pausedSets = usePausedPracticeSets();
  const savedSets = useSavedPracticeSets();
  const [selectedListId, setSelectedListId] = useState<number | null>(null);
  // Follows the default from Settings until the user picks a size here.
  const [chosenSetSize, setChosenSetSize] = useState<PracticeSetSize | null>(null);
  const setSize = chosenSetSize ?? settings.defaultPracticeSetSize;
  const [chosenCardFront, setChosenCardFront] = useState<CardFront | null>(null);
  const cardFront = chosenCardFront ?? settings.defaultCardFront;
  const [isPracticeSettingsVisible, setIsPracticeSettingsVisible] = useState(false);
  const { headwordName } = useAppServices().languageBundle.definition;
  const frontChoices = cardFrontChoices(headwordName);
  const settingsSummary = practiceSettingsSummary(setSize, cardFront, headwordName);

  const selectedSummary = summaries.find((summary) => summary.list.id === selectedListId);
  const isStartDisabled = selectedSummary === undefined;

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
        cardFront,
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
  const savedSetButton = savedSet ? (
    <PrimaryButton label={savedSetLabel} onPress={() => void practiceSavedSet()} isOutlined />
  ) : null;
  // The times scroll with the lists so the pinned footer stays short.
  const savedTimesSection = savedSet ? (
    <>
      <SectionTitle title="Saved set" />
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
    .filter((summary) => !isWordBasicsList(summary.list))
    .map(renderListRow);
  const wordBasicsRows = summaries
    .filter((summary) => isWordBasicsList(summary.list))
    .map(renderListRow);
  const wordBasicsSection =
    wordBasicsRows.length > 0 ? (
      <>
        <SectionTitle title={WORD_BASICS_TITLE} />
        <View style={styles.lists}>{wordBasicsRows}</View>
      </>
    ) : null;

  const yourListsSection =
    wordListRows.length > 0 ? (
      <>
        <SectionTitle title="Your lists" />
        <View style={styles.lists}>{wordListRows}</View>
      </>
    ) : null;

  if (hasLoaded && summaries.length === 0) {
    return (
      <ScreenContainer>
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No words to practice yet</Text>
          <View style={styles.startRow}>
            <PrimaryButton
              label="Add words to practice"
              onPress={() => router.push('/words/add-words')}
            />
          </View>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.practiceSettingsRow}>
          <CompactButton
            label="Practice settings"
            onPress={() => setIsPracticeSettingsVisible(true)}
            isOutlined
          />
          <Text style={styles.practiceSettingsSummary}>{settingsSummary}</Text>
        </View>
        {wordBasicsSection}
        {yourListsSection}
        {savedTimesSection}
      </ScrollView>

      <View style={styles.footer}>
        {resumeButton}
        <View style={styles.startRow}>
          <PrimaryButton
            label="Start practice"
            onPress={() => void startPractice()}
            isDisabled={isStartDisabled}
          />
          {savedSetButton}
        </View>
      </View>

      <PracticeSettingsModal
        isVisible={isPracticeSettingsVisible}
        onClose={() => setIsPracticeSettingsVisible(false)}
        setSize={setSize}
        onSelectSetSize={setChosenSetSize}
        cardFront={cardFront}
        cardFrontChoices={frontChoices}
        onSelectCardFront={setChosenCardFront}
      />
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
  practiceSettingsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.medium,
  },
  practiceSettingsSummary: {
    flexShrink: 1,
    fontSize: fontSizes.body,
    color: colors.textSecondary,
  },
  hint: {
    fontSize: fontSizes.body,
    color: colors.textSecondary,
  },
  startRow: {
    flexDirection: 'row',
    gap: spacing.small,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.large,
  },
  emptyTitle: {
    fontSize: fontSizes.title,
    fontWeight: '600',
    color: colors.textPrimary,
    textAlign: 'center',
  },
});
