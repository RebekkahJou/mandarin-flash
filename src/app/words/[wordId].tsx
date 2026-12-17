import { Stack, router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import type { FrequencyTier } from '../../domain/frequencyTier';
import { FREQUENCY_TIERS_IN_ORDER } from '../../domain/frequencyTier';
import { ChineseText } from '../../ui/components/ChineseText';
import type { Choice } from '../../ui/components/ChoiceChips';
import { ChoiceChips } from '../../ui/components/ChoiceChips';
import { DeleteButton } from '../../ui/components/DeleteButton';
import { InfoModal } from '../../ui/components/InfoModal';
import { ListCheckboxes } from '../../ui/components/ListCheckboxes';
import { MeaningsEditor } from '../../ui/components/MeaningsEditor';
import { NumberedMeanings } from '../../ui/components/NumberedMeanings';
import { PhoneticText } from '../../ui/components/PhoneticText';
import { PopupTitle } from '../../ui/components/PopupTitle';
import { PrimaryButton } from '../../ui/components/PrimaryButton';
import { ScreenContainer } from '../../ui/components/ScreenContainer';
import { SectionTitle } from '../../ui/components/SectionTitle';
import { WordGoneState } from '../../ui/components/WordGoneState';
import type { ListEntryMeanings } from '../../ui/hooks/useListEntryMeanings';
import { useListEntryMeanings } from '../../ui/hooks/useListEntryMeanings';
import { LEARNING_LEVEL_LABELS, learningLevelShareNote } from '../../services/learningLevelText';
import { practiceStatsBreakdown, practiceStatsSummary } from '../../services/wordPracticeStatsText';
import { useWordEditor } from '../../ui/hooks/useWordEditor';
import { colors, fontSizes, spacing, textStyles } from '../../ui/theme';

const LEARNING_LEVEL_HINT = `How often this word comes up in practice sets, in every list. ${learningLevelShareNote()}`;

const TIER_CHOICES: Choice<FrequencyTier>[] = FREQUENCY_TIERS_IN_ORDER.map((tier) => ({
  value: tier,
  label: LEARNING_LEVEL_LABELS[tier],
}));

/** Route params arrive as strings; a missing or blank one means none. */
function optionalId(param: string | undefined): number | null {
  return param ? Number(param) : null;
}

interface WordMeaningsSectionProps {
  wordMeanings: readonly string[];
  /** Set when the page was opened from a list: that list's meanings take the word's place. */
  listEntry: ListEntryMeanings | null;
  onEditWordMeanings: () => void;
}

/** The meanings cards show, numbered; from a list, the ones that list shows, edited in a popup. */
function WordMeaningsSection({
  wordMeanings,
  listEntry,
  onEditWordMeanings,
}: WordMeaningsSectionProps) {
  if (!listEntry) {
    return (
      <>
        <SectionTitle title="Meanings" />
        <NumberedMeanings meanings={wordMeanings} />
        <View style={styles.buttonRow}>
          <PrimaryButton label="Edit meanings" onPress={onEditWordMeanings} isOutlined />
        </View>
      </>
    );
  }
  const title = `Meanings for ${listEntry.listName}`;
  const isEditorVisible = listEntry.draft !== null;
  const draft = listEntry.draft ?? [];
  const saveAction = { label: 'Save', onPress: () => void listEntry.saveDraft() };
  return (
    <>
      <SectionTitle title={title} />
      <NumberedMeanings meanings={listEntry.meanings} />
      <View style={styles.buttonRow}>
        <PrimaryButton
          label="Edit meanings for this list"
          onPress={listEntry.startEditing}
          isOutlined
        />
      </View>
      <InfoModal
        isVisible={isEditorVisible}
        onClose={listEntry.cancelEditing}
        closeLabel="Cancel"
        primaryAction={saveAction}
      >
        <PopupTitle title={title} />
        <MeaningsEditor meanings={draft} onChange={listEntry.setDraft} />
      </InfoModal>
    </>
  );
}

export default function EditWordScreen() {
  const params = useLocalSearchParams<{ wordId: string; listId?: string; entryId?: string }>();
  const listEntry = useListEntryMeanings(optionalId(params.listId), optionalId(params.entryId));
  const {
    word,
    isLoaded,
    stats,
    lists,
    memberListIds,
    setFrequencyTier,
    toggleList,
    clearStats,
    deleteWord,
  } = useWordEditor(Number(params.wordId));
  if (!word) {
    return (
      <ScreenContainer>
        <WordGoneState isLoaded={isLoaded} onBack={() => router.back()} />
      </ScreenContainer>
    );
  }

  const screenOptions = { title: word.headword };
  const openMeaningsEditor = () =>
    router.push({ pathname: '/words/meanings', params: { wordId: String(word.id) } });
  const levelLabel = LEARNING_LEVEL_LABELS[word.frequencyTier];
  const statsSummary = stats ? practiceStatsSummary(stats, levelLabel) : '';
  const statsBreakdown = stats ? practiceStatsBreakdown(stats) : '';
  const statsSection = stats ? (
    <>
      <SectionTitle title="Practice at this level" />
      <Text style={styles.statsSummary}>{statsSummary}</Text>
      <Text style={styles.hint}>{statsBreakdown}</Text>
      <View style={styles.buttonRow}>
        <DeleteButton label="Clear stats" onPress={() => void clearStats()} />
      </View>
    </>
  ) : null;
  return (
    <ScreenContainer isScrollable>
      <Stack.Screen options={screenOptions} />
      <ChineseText text={word.headword} style={styles.character} />
      <PhoneticText numberedPinyin={word.reading} style={styles.phonetic} />
      <WordMeaningsSection
        wordMeanings={word.definitions}
        listEntry={listEntry}
        onEditWordMeanings={openMeaningsEditor}
      />

      <SectionTitle title="Learning level" />
      <Text style={styles.hint}>{LEARNING_LEVEL_HINT}</Text>
      <ChoiceChips
        choices={TIER_CHOICES}
        selectedValue={word.frequencyTier}
        onSelect={setFrequencyTier}
      />
      {statsSection}

      <SectionTitle title="Lists" />
      <ListCheckboxes lists={lists} selectedListIds={memberListIds} onToggle={toggleList} />

      {/* Set apart from the list checkboxes, so the word isn't deleted by a slip of the finger. */}
      <View style={styles.deleteArea}>
        <DeleteButton label="Delete word" onPress={() => void deleteWord()} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  character: {
    fontSize: fontSizes.flashcardPhrase,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  phonetic: {
    fontSize: fontSizes.title,
    color: colors.phonetic,
    textAlign: 'center',
  },
  hint: textStyles.hint,
  statsSummary: textStyles.body,
  buttonRow: {
    flexDirection: 'row',
  },
  deleteArea: {
    marginTop: spacing.extraLarge,
  },
});
