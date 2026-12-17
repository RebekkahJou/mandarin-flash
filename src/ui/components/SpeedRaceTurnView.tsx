import { StyleSheet, Text, View } from 'react-native';

import type { PhoneticDisplay } from '../../data/repositories/settingsRepository';
import { SwipeAnswer } from '../../domain/practiceSwipe';
import type { GameWord } from '../../domain/sharedWords';
import type { SpeedRaceCardFront } from '../../domain/speedRace';
import type { CardFontFamily } from '../../services/fontRotation';
import { colors, fontSizes, spacing, textStyles } from '../theme';
import { GameCard } from './GameCard';
import { PrimaryButton } from './PrimaryButton';
import type { SwipePreview } from './SwipeableCard';
import { SwipeableCard } from './SwipeableCard';
import { TimerDisplay } from './TimerDisplay';

/** The ✗ and ✓ tell the answers apart where their colors look alike (see the practice screen). */
const ANSWER_BUTTON_LABELS = {
  missed: '← Missed ✗',
  gotten: '→ Gotten ✓',
} as const;

/** Games have only these two answers; the card says which one a drag will give. */
const SWIPE_PREVIEWS: Partial<Record<SwipeAnswer, SwipePreview>> = {
  [SwipeAnswer.Missed]: { label: ANSWER_BUTTON_LABELS.missed, color: colors.missed },
  [SwipeAnswer.Gotten]: { label: ANSWER_BUTTON_LABELS.gotten, color: colors.gotten },
};

interface SpeedRaceTurnViewProps {
  /** e.g. "Round 1 of 3 · Kid" */
  heading: string;
  /** e.g. "3 / 20 done" */
  progressText: string;
  elapsedMs: number;
  word: GameWord;
  front: SpeedRaceCardFront;
  phoneticDisplay: PhoneticDisplay;
  font?: CardFontFamily;
  isRevealed: boolean;
  onReveal: () => void;
  onMissed: () => void;
  onGotten: () => void;
}

/** One player's turn: the card, progress, timer and the Missed and Gotten answers. */
export function SpeedRaceTurnView({
  heading,
  progressText,
  elapsedMs,
  word,
  front,
  phoneticDisplay,
  font,
  isRevealed,
  onReveal,
  onMissed,
  onGotten,
}: SpeedRaceTurnViewProps) {
  const isAnswerDisabled = !isRevealed;
  // Until the card is revealed a swipe does nothing, so nothing is previewed.
  const swipePreviews = isRevealed ? SWIPE_PREVIEWS : {};
  // The same word comes up once per player, so the turn and progress tell the cards apart.
  const cardKey = `${heading}:${progressText}`;
  // Games have no Learned, so a downward swipe does nothing.
  const answerBySwipe = (answer: SwipeAnswer) => {
    if (!isRevealed) return;
    if (answer === SwipeAnswer.Missed) onMissed();
    if (answer === SwipeAnswer.Gotten) onGotten();
  };
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.heading}>{heading}</Text>
        <Text style={styles.progress}>{progressText}</Text>
      </View>
      <TimerDisplay elapsedMs={elapsedMs} isProminent />
      <SwipeableCard cardKey={cardKey} onSwipe={answerBySwipe} previews={swipePreviews}>
        <GameCard
          word={word}
          front={front}
          phoneticDisplay={phoneticDisplay}
          font={font}
          isRevealed={isRevealed}
          onReveal={onReveal}
        />
      </SwipeableCard>
      <View style={styles.buttonRow}>
        <PrimaryButton
          label={ANSWER_BUTTON_LABELS.missed}
          accessibilityLabel="Missed"
          isProminent
          isDisabled={isAnswerDisabled}
          onPress={onMissed}
          color={colors.missed}
        />
        <PrimaryButton
          label={ANSWER_BUTTON_LABELS.gotten}
          accessibilityLabel="Gotten"
          isProminent
          isDisabled={isAnswerDisabled}
          onPress={onGotten}
          color={colors.gotten}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: spacing.medium,
  },
  heading: {
    flexShrink: 1,
    fontSize: fontSizes.title,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: spacing.small,
  },
  progress: textStyles.hint,
  buttonRow: {
    flexDirection: 'row',
    gap: spacing.small,
  },
});
