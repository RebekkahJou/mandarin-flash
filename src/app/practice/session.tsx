import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { DEFAULT_CARD_FRONT, isCardFront, practiceCardFront } from '../../domain/cardFront';
import { canMarkLearned } from '../../domain/frequencyTier';
import {
  DEFAULT_PRACTICE_LEVELS,
  PracticeLevels,
  isPracticeLevels,
} from '../../domain/practiceLevels';
import { DEFAULT_PRACTICE_SET_SIZE } from '../../domain/practiceSetBuilder';
import { WordListKind, isWordListKind } from '../../domain/wordList';
import type { ExampleSentence } from '../../services/dictionaryLookup';
import { PracticeStart, isPracticeStart } from '../../services/practiceSetLoading';
import { PRACTICE_ALL_LEVELS_LABEL, emptyPracticeText } from '../../services/practiceSettingsText';
import { useAppServices } from '../../ui/AppServicesContext';
import { SwipeAnswer } from '../../domain/practiceSwipe';
import { CompactButton } from '../../ui/components/CompactButton';
import { EmptyState } from '../../ui/components/EmptyState';
import { ExampleSentencesModal } from '../../ui/components/ExampleSentencesModal';
import { Flashcard } from '../../ui/components/Flashcard';
import { InfoModal } from '../../ui/components/InfoModal';
import { LoadingView } from '../../ui/components/LoadingView';
import { PopupTitle } from '../../ui/components/PopupTitle';
import { PracticeSummaryView } from '../../ui/components/PracticeSummaryView';
import { PrimaryButton } from '../../ui/components/PrimaryButton';
import { ProgressBar } from '../../ui/components/ProgressBar';
import { ScreenContainer } from '../../ui/components/ScreenContainer';
import type { SwipePreview } from '../../ui/components/SwipeableCard';
import { SwipeableCard } from '../../ui/components/SwipeableCard';
import { TimerDisplay } from '../../ui/components/TimerDisplay';
import { usePracticeSession } from '../../ui/hooks/usePracticeSession';
import { LEARNING_LEVEL_LABELS } from '../../services/learningLevelText';
import { colors, spacing, textStyles } from '../../ui/theme';

/**
 * The buttons sit like a compass, each on the side its swipe goes (down: the word comes up less
 * often), and the arrow repeats that direction. The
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

/** Shown on the card while it's dragged toward an answer, in that answer's color. */
const SWIPE_PREVIEWS: Record<SwipeAnswer, SwipePreview> = {
  [SwipeAnswer.Missed]: { label: ANSWER_BUTTON_LABELS.missed, color: colors.missed },
  [SwipeAnswer.PartlyCorrect]: {
    label: ANSWER_BUTTON_LABELS.partlyCorrect,
    color: colors.partlyCorrect,
  },
  [SwipeAnswer.Gotten]: { label: ANSWER_BUTTON_LABELS.gotten, color: colors.gotten },
  [SwipeAnswer.Learned]: {
    label: ANSWER_BUTTON_LABELS.learned,
    color: colors.learned,
    disabledLabel: 'Can’t mark Learned',
  },
};

/** Partly correct (top) and Learned (bottom) are as wide as Missed or Gotten, centered between them. */
const COMPASS_END_BUTTON_WIDTH = '50%';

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
    cardFront?: string;
    levels?: string;
  }>();
  const wordListId = Number(params.listId);
  const setSize = Number(params.setSize) || DEFAULT_PRACTICE_SET_SIZE;
  const start = isPracticeStart(params.start) ? params.start : PracticeStart.New;
  const levels = isPracticeLevels(params.levels) ? params.levels : DEFAULT_PRACTICE_LEVELS;
  const practice = usePracticeSession(wordListId, setSize, start, levels);
  const screenOptions = { title: practiceTitle(params.listName) };
  const listKind = isWordListKind(params.listKind) ? params.listKind : WordListKind.General;
  const chosenCardFront = isCardFront(params.cardFront) ? params.cardFront : DEFAULT_CARD_FRONT;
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
  // Replaces this screen, so Back still returns to the Practice tab.
  const restartWith = (changes: { start?: PracticeStart; levels?: PracticeLevels }) =>
    router.replace({
      pathname: '/practice/session',
      params: { ...params, setSize: String(setSize), start: PracticeStart.New, ...changes },
    });

  if (practice.summary) {
    return (
      <ScreenContainer>
        <Stack.Screen options={screenOptions} />
        <PracticeSummaryView
          summary={practice.summary}
          onDone={() => router.back()}
          onAnotherSet={() => restartWith({})}
          onSave={saveFromSummary}
        />
      </ScreenContainer>
    );
  }
  if (practice.hasNoCards) {
    const emptyText = emptyPracticeText(levels);
    const practiceAllLevels = {
      label: PRACTICE_ALL_LEVELS_LABEL,
      onPress: () => restartWith({ levels: PracticeLevels.All }),
    };
    const addWords = { label: 'Add words', onPress: () => router.push('/words/add-words') };
    const nextStep = emptyText.canPracticeAllLevels ? practiceAllLevels : addWords;
    return (
      <ScreenContainer>
        <Stack.Screen options={screenOptions} />
        <EmptyState
          title={emptyText.title}
          hint={emptyText.message}
          primaryAction={nextStep}
          secondaryAction={{ label: 'Back', onPress: () => router.back() }}
        />
      </ScreenContainer>
    );
  }
  if (practice.isLoading || !practice.currentCard) {
    return (
      <ScreenContainer>
        <Stack.Screen options={screenOptions} />
        <LoadingView />
      </ScreenContainer>
    );
  }

  const currentTier = practice.currentCard.word.frequencyTier;
  const learningLevelLabel = LEARNING_LEVEL_LABELS[currentTier];
  const isLearnedDisabled = !canMarkLearned(currentTier);
  const disabledSwipes = isLearnedDisabled ? [SwipeAnswer.Learned] : [];
  const studyDetails = languageBundle.studyCardDetails(practice.currentCard.word, listKind);
  // Components and zhuyin symbols aren't words, so they have no example sentences.
  const showSentencesHandler = studyDetails ? undefined : () => void showSentences();
  const cardFront = practiceCardFront(chosenCardFront, studyDetails !== null);
  const sameMeaningWords = practice.sameMeaningCards.map((card) => card.word);
  const areSentencesVisible = sentences !== null;
  const shownSentences = sentences ?? [];
  return (
    <ScreenContainer>
      <Stack.Screen options={screenOptions} />
      <View style={styles.header}>
        <Text style={styles.progress}>
          {practice.progress.completed} / {practice.progress.total} done
        </Text>
        <TimerDisplay elapsedMs={practice.elapsedMs} />
      </View>
      <ProgressBar completed={practice.progress.completed} total={practice.progress.total} />
      <View style={styles.setButtonRow}>
        <CompactButton label="Pause" onPress={() => void pause()} isOutlined />
        <CompactButton label="End" onPress={practice.endSession} isOutlined />
      </View>

      <SwipeableCard
        cardKey={practice.currentCard}
        onSwipe={answerBySwipe}
        disabledAnswers={disabledSwipes}
        previews={SWIPE_PREVIEWS}
      >
        <Flashcard
          word={practice.currentCard.word}
          definitions={practice.currentCard.definitions}
          font={practice.font}
          variantLabels={variantLabels}
          isRevealed={practice.isRevealed}
          onReveal={practice.reveal}
          front={cardFront}
          sameMeaningWords={sameMeaningWords}
          learningLevelLabel={learningLevelLabel}
          studyDetails={studyDetails}
          onShowSentences={showSentencesHandler}
          onPreviousCard={() => void practice.goToPreviousCard()}
          canGoToPreviousCard={practice.canGoBack}
          onSkip={practice.skipCard}
          canSkip={practice.canSkip}
        />
      </SwipeableCard>

      <View style={styles.answerRows}>
        <View style={styles.compassEndRow}>
          <View style={styles.compassEndButton}>
            <PrimaryButton
              label={ANSWER_BUTTON_LABELS.partlyCorrect}
              accessibilityLabel="Partly correct"
              onPress={practice.markPartlyCorrect}
              color={colors.partlyCorrect}
            />
          </View>
        </View>
        <View style={styles.compassMiddleRow}>
          <PrimaryButton
            label={ANSWER_BUTTON_LABELS.missed}
            accessibilityLabel="Missed"
            onPress={practice.markMissed}
            color={colors.missed}
          />
          <PrimaryButton
            label={ANSWER_BUTTON_LABELS.gotten}
            accessibilityLabel="Gotten"
            onPress={practice.markGotten}
            color={colors.gotten}
          />
        </View>
        <View style={styles.compassEndRow}>
          <View style={styles.compassEndButton}>
            <PrimaryButton
              label={ANSWER_BUTTON_LABELS.learned}
              accessibilityLabel="Learned"
              onPress={practice.markLearned}
              color={colors.learned}
              isDisabled={isLearnedDisabled}
            />
          </View>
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
        primaryAction={{ label: 'End set', onPress: practice.endSession }}
      >
        <PopupTitle title="You got every word!" />
        <Text style={styles.promptBody}>End the set now, or keep practicing?</Text>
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
  progress: textStyles.hint,
  answerRows: {
    gap: spacing.small,
  },
  compassMiddleRow: {
    flexDirection: 'row',
    gap: spacing.medium,
  },
  compassEndRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  compassEndButton: {
    flexDirection: 'row',
    width: COMPASS_END_BUTTON_WIDTH,
  },
  setButtonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: spacing.small,
  },
  promptBody: textStyles.hint,
});
