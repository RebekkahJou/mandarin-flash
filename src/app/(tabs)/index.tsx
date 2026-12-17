import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { CardFront } from '../../domain/cardFront';
import { type PracticeLevels, canPracticeListAtLevels } from '../../domain/practiceLevels';
import type { PracticeSetSize } from '../../domain/practiceSetBuilder';
import { LIST_SECTION_TITLES } from '../../domain/listSections';
import { resumePausedSetLabel } from '../../services/pausedPracticeText';
import {
  CHOOSE_A_LIST_HINT,
  PRACTICE_LEVELS_HINT,
  cardFrontChoices,
  practiceLevelsChoices,
  practiceSettingsSummary,
} from '../../services/practiceSettingsText';
import { PracticeStart } from '../../services/practiceSetLoading';
import { practiceSavedSetLabel, savedSetTimesText } from '../../services/savedPracticeText';
import { useAppServices, useSettings } from '../../ui/AppServicesContext';
import { CompactButton } from '../../ui/components/CompactButton';
import { EmptyState } from '../../ui/components/EmptyState';
import { PracticeSettingsModal } from '../../ui/components/PracticeSettingsModal';
import { PrimaryButton } from '../../ui/components/PrimaryButton';
import { ScreenContainer } from '../../ui/components/ScreenContainer';
import { SectionNav } from '../../ui/components/SectionNav';
import { SectionTitle } from '../../ui/components/SectionTitle';
import { WordListRow } from '../../ui/components/WordListRow';
import { useListSections } from '../../ui/hooks/useListSections';
import { usePausedPracticeSets } from '../../ui/hooks/usePausedPracticeSets';
import { useSavedPracticeSets } from '../../ui/hooks/useSavedPracticeSets';
import { useWordListSummaries } from '../../ui/hooks/useWordListSummaries';
import { colors, fontSizes, ripples, spacing, textStyles } from '../../ui/theme';

const LEVELS_CHOICES = practiceLevelsChoices();

export default function PracticeSetupScreen() {
  const { summaries: allSummaries } = useWordListSummaries();
  // Summaries are empty until they load; a profile always has lists.
  const hasLoaded = allSummaries.length > 0;
  const { settings } = useSettings();
  const pausedSets = usePausedPracticeSets();
  const savedSets = useSavedPracticeSets();
  const [selectedListId, setSelectedListId] = useState<number | null>(null);
  // Follows the default from Settings until the user picks a size here.
  const [chosenSetSize, setChosenSetSize] = useState<PracticeSetSize | null>(null);
  const setSize = chosenSetSize ?? settings.defaultPracticeSetSize;
  const [chosenCardFront, setChosenCardFront] = useState<CardFront | null>(null);
  const cardFront = chosenCardFront ?? settings.defaultCardFront;
  const [chosenLevels, setChosenLevels] = useState<PracticeLevels | null>(null);
  const levels = chosenLevels ?? settings.defaultPracticeLevels;
  // Empty lists, and lists with no words at the chosen levels, have nothing to practice.
  const listsWithWords = allSummaries.filter((summary) => summary.length > 0);
  const summaries = listsWithWords.filter((summary) =>
    canPracticeListAtLevels(summary.list.kind, levels),
  );
  const sections = useListSections(summaries);
  const [isPracticeSettingsVisible, setIsPracticeSettingsVisible] = useState(false);
  const { headwordName } = useAppServices().languageBundle.definition;
  const frontChoices = cardFrontChoices(headwordName);
  const settingsSummary = practiceSettingsSummary(setSize, cardFront, headwordName, levels);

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
        levels,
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
  const sectionTitle = sections.section ? LIST_SECTION_TITLES[sections.section] : '';
  const sectionNav =
    sections.hasSeveralSections && sections.section ? (
      <SectionNav
        items={sections.navItems}
        selectedSection={sections.section}
        onSelect={sections.selectSection}
      />
    ) : null;
  const listsArea = (
    <View style={styles.sectionArea}>
      {sectionNav}
      <View style={styles.sectionLists}>
        <SectionTitle title={sectionTitle} />
        <View style={styles.lists}>{sections.itemsInSection.map(renderListRow)}</View>
      </View>
    </View>
  );

  if (hasLoaded && listsWithWords.length === 0) {
    return (
      <ScreenContainer>
        <EmptyState
          title="No words to practice yet"
          hint="Add words to a list, and it shows here to practice."
          primaryAction={{
            label: 'Add words to practice',
            onPress: () => router.push('/words/add-words'),
          }}
        />
      </ScreenContainer>
    );
  }

  const openPracticeSettings = () => setIsPracticeSettingsVisible(true);
  const practiceSettingsLabel = `Practice settings: ${settingsSummary}`;
  const chooseListHint = isStartDisabled ? (
    <Text style={styles.hint}>{CHOOSE_A_LIST_HINT}</Text>
  ) : null;
  const startHint = isStartDisabled ? CHOOSE_A_LIST_HINT : undefined;

  return (
    <ScreenContainer>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* The whole row opens the popup; the outlined button stays as the sign it's tappable. */}
        <Pressable
          style={styles.practiceSettingsRow}
          onPress={openPracticeSettings}
          android_ripple={ripples.onSurface}
          accessibilityRole="button"
          accessibilityLabel={practiceSettingsLabel}
        >
          <View importantForAccessibility="no-hide-descendants" pointerEvents="none">
            <CompactButton label="Practice settings" onPress={openPracticeSettings} isOutlined />
          </View>
          <Text style={styles.practiceSettingsSummary}>{settingsSummary}</Text>
        </Pressable>
        <View style={styles.rule} />
        {listsArea}
        {savedTimesSection}
      </ScrollView>

      <View style={styles.footer}>
        {resumeButton}
        {chooseListHint}
        <View style={styles.startRow}>
          <PrimaryButton
            label="Start practice"
            onPress={() => void startPractice()}
            isDisabled={isStartDisabled}
            accessibilityHint={startHint}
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
        levels={levels}
        levelsChoices={LEVELS_CHOICES}
        levelsHint={PRACTICE_LEVELS_HINT}
        onSelectLevels={setChosenLevels}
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
  // Sets Practice settings apart from the lists below, like the footer's top border.
  rule: {
    height: 1,
    backgroundColor: colors.border,
  },
  sectionArea: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.medium,
  },
  sectionLists: {
    flex: 1,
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
  hint: textStyles.hint,
  startRow: {
    flexDirection: 'row',
    gap: spacing.small,
  },
});
