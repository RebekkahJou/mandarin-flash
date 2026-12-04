import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { DEFAULT_PRACTICE_SET_SIZE } from '../../domain/practiceSetBuilder';
import { WordListKind, isWordListKind } from '../../domain/wordList';
import type { ExampleSentence } from '../../services/dictionaryLookup';
import { PracticeStart, isPracticeStart } from '../../services/practiceSetLoading';
import { useAppServices } from '../../ui/AppServicesContext';
import { SwipeAnswer } from '../../domain/practiceSwipe';
import { CompactButton } from '../../ui/components/CompactButton';
import { ExampleSentencesModal } from '../../ui/components/ExampleSentencesModal';
import { Flashcard } from '../../ui/components/Flashcard';
import { InfoModal } from '../../ui/components/InfoModal';
import { PracticeSummaryView } from '../../ui/components/PracticeSummaryView';
import { PrimaryButton } from '../../ui/components/PrimaryButton';
import { ScreenContainer } from '../../ui/components/ScreenContainer';
import { SwipeableCard } from '../../ui/components/SwipeableCard';
import { TimerDisplay } from '../../ui/components/TimerDisplay';
import { usePracticeSession } from '../../ui/hooks/usePracticeSession';
import { LEARNING_LEVEL_LABELS } from '../../services/learningLevelText';
import { colors, fontSizes, spacing } from '../../ui/theme';

/**
 * The arrow is the swipe direction for each answer (down: the word comes up less often). The
 * ✗ and ✓ matter too: Missed (smoky rose) and Gotten (teal) look alike with deuteranopia and in
 * grayscale, so color alone can't tell them apart. Partly correct covers a wrong tone now and,
 * in other languages, e.g. a wrong noun gender or 2 of 3 meanings.
 */
const ANSWER_BUTTON_LABELS = {
  missed: '← Missed ✗',
  partlyCorrect: '↑ Partly correct',
  gotten: '→ Gotten ✓',
  learned: '↓ Learned',
} as const;

/** e.g. "Practice (Nouns)"; just "Practice" when the list's name wasn't passed. */
function practiceTitle(listName: string | undefined): string {
  return listName ? `Practice (${listName})` : 'Practice';
}

export default function PracticeSessionScreen() {
  const params = useLocalSearchParams<{
    listId: string;
    setSize: string;
    start?: string;
    listName?: string;
    listKind?: string;
  }>();
  const wordListId = Number(params.listId);
  const setSize = Number(params.setSize) || DEFAULT_PRACTICE_SET_SIZE;
  const start = isPracticeStart(params.start) ? params.start : PracticeStart.New;
  const practice = usePracticeSession(wordListId, setSize, start);
  const screenOptions = { title: practiceTitle(params.listName) };
  const listKind = isWordListKind(params.listKind) ? params.listKind : WordListKind.General;
  const { dictionaryLookup, languageBundle } = useAppServices();
  const { variantName, variantSymbol } = languageBundle.definition;
  const variantLabels = { name: variantName, symbol: variantSymbol };
  const [sentences, setSentences] = useState<ExampleSentence[] | null>(null);

  const showSentences = async () => {
    if (!practice.currentCard) return;
    setSentences(await dictionaryLookup.findExampleSentences(practice.currentCard.word));
  };

  const pause = async () => {
    await practice.pauseSession();
    router.back();
  };

  const answerBySwipe = (answer: SwipeAnswer) => {
    const answerActions: Record<SwipeAnswer, () => void> = {
      [SwipeAnswer.Missed]: practice.markMissed,
      [SwipeAnswer.PartlyCorrect]: practice.markPartlyCorrect,
      [SwipeAnswer.Gotten]: practice.markGotten,
      [SwipeAnswer.Learned]: () => void practice.markLearned(),
    };
    answerActions[answer]();
  };

  const saveFromSummary = practice.isSavedSet ? undefined : () => void practice.saveSet();
  const saveButton = practice.isSavedSet ? null : (
    <CompactButton label="Save set" onPress={() => void practice.saveSet()} isOutlined />
  );

  if (practice.summary) {
    return (
      <ScreenContainer>
        <Stack.Screen options={screenOptions} />
        <PracticeSummaryView
          summary={practice.summary}
          onDone={() => router.back()}
          onSave={saveFromSummary}
        />
      </ScreenContainer>
    );
  }
  if (practice.isLoading || !practice.currentCard) {
    return (
      <ScreenContainer>
        <Stack.Screen options={screenOptions} />
        <ActivityIndicator color={colors.accent} size="large" />
      </ScreenContainer>
    );
  }

  const learningLevelLabel = LEARNING_LEVEL_LABELS[practice.currentCard.word.frequencyTier];
  const studyDetails = languageBundle.studyCardDetails(practice.currentCard.word, listKind);
  // Components and zhuyin symbols aren't words, so they have no example sentences.
  const showSentencesHandler = studyDetails ? undefined : () => void showSentences();
  const areSentencesVisible = sentences !== null;
  const shownSentences = sentences ?? [];
  return (
    <ScreenContainer>
      <Stack.Screen options={screenOptions} />
      <View style={styles.header}>
        <Text style={styles.progress}>
          {practice.progress.completed} / {practice.progress.total} done
        </Text>
        {saveButton}
        <TimerDisplay elapsedMs={practice.elapsedMs} />
      </View>

      <SwipeableCard onSwipe={answerBySwipe}>
        <Flashcard
          word={practice.currentCard.word}
          definitions={practice.currentCard.definitions}
          font={practice.font}
          variantLabels={variantLabels}
          isRevealed={practice.isRevealed}
          onReveal={practice.reveal}
          learningLevelLabel={learningLevelLabel}
          studyDetails={studyDetails}
          onShowSentences={showSentencesHandler}
        />
      </SwipeableCard>

      <View style={styles.accessoryRow}>
        <CompactButton label="Pause" onPress={() => void pause()} isOutlined />
        <CompactButton label="End" onPress={practice.endSession} isOutlined />
      </View>
      <View style={styles.answerRows}>
        <View style={styles.buttonRow}>
          <PrimaryButton
            label={ANSWER_BUTTON_LABELS.missed}
            isProminent
            accessibilityLabel="Missed"
            onPress={practice.markMissed}
            color={colors.missed}
          />
          <PrimaryButton
            label={ANSWER_BUTTON_LABELS.partlyCorrect}
            isProminent
            accessibilityLabel="Partly correct"
            onPress={practice.markPartlyCorrect}
            color={colors.partlyCorrect}
          />
        </View>
        <View style={styles.buttonRow}>
          <PrimaryButton
            label={ANSWER_BUTTON_LABELS.gotten}
            isProminent
            accessibilityLabel="Gotten"
            onPress={practice.markGotten}
            color={colors.gotten}
          />
          <PrimaryButton
            label={ANSWER_BUTTON_LABELS.learned}
            isProminent
            accessibilityLabel="Learned"
            onPress={practice.markLearned}
            color={colors.learned}
          />
        </View>
      </View>

      <ExampleSentencesModal
        isVisible={areSentencesVisible}
        sentences={shownSentences}
        onClose={() => setSentences(null)}
      />
      <InfoModal
        isVisible={practice.isDeckCompletePromptVisible}
        onClose={practice.keepGoing}
        closeLabel="Keep going"
      >
        <Text style={styles.promptTitle}>You got every word!</Text>
        <Text style={styles.promptBody}>End the set now, or keep practicing?</Text>
        <View style={styles.buttonRow}>
          <PrimaryButton label="End set" onPress={practice.endSession} />
        </View>
      </InfoModal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progress: {
    fontSize: fontSizes.body,
    color: colors.textSecondary,
  },
  answerRows: {
    gap: spacing.small,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: spacing.small,
  },
  accessoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.medium,
  },
  promptTitle: {
    fontSize: fontSizes.title,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  promptBody: {
    fontSize: fontSizes.body,
    color: colors.textSecondary,
  },
});
