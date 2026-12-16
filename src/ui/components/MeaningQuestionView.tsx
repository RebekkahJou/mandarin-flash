import { useEffect } from 'react';
import { AccessibilityInfo, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ENGLISH_FONT_FAMILY, colors, fontSizes, radii, spacing, textStyles } from '../theme';
import { PrimaryButton } from './PrimaryButton';

const ANSWERED_OPTION_HEIGHT = 72;
const ANSWERED_OPTION_BORDER_WIDTH = 2;

/** How an option looks once the answerer has chosen. */
export enum MeaningOptionState {
  /** Not answered yet: a button. */
  Open = 'open',
  /** The right word: filled, with ✓ in its label. */
  Right = 'right',
  /** The answerer's wrong pick: outlined, with ✗ in its label. */
  WrongPick = 'wrong_pick',
  /** Neither: greyed. */
  Other = 'other',
}

/** One of the answerer's choices. */
export interface MeaningOption {
  key: number;
  /** The word, with ✓ or ✗ once answered. */
  label: string;
  state: MeaningOptionState;
  onChoose: () => void;
}

/** Shown after answering: whether it was right, and the right word. */
export interface MeaningFeedback {
  title: string;
  /** The right word with its reading, e.g. "老師 lǎo shī". */
  answerText: string;
  onNext: () => void;
  nextLabel: string;
}

interface MeaningQuestionViewProps {
  /** e.g. "Turn 3 of 10 · Kid" */
  heading: string;
  prompt: string;
  meanings: readonly string[];
  options: readonly MeaningOption[];
  /** Null until the answerer chooses. */
  feedback: MeaningFeedback | null;
}

const ANSWERED_OPTION_STYLES = {
  [MeaningOptionState.Right]: { box: 'rightOption', label: 'rightLabel' },
  [MeaningOptionState.WrongPick]: { box: 'wrongOption', label: 'wrongLabel' },
  [MeaningOptionState.Other]: { box: 'otherOption', label: 'otherLabel' },
} as const;

/** An option after answering: it shows the result in place, and can't be pressed again. */
function AnsweredOption({ option }: { option: MeaningOption }) {
  if (option.state === MeaningOptionState.Open) return null;
  const names = ANSWERED_OPTION_STYLES[option.state];
  const boxStyle = [styles.answeredOption, styles[names.box]];
  const labelStyle = [styles.answeredLabel, styles[names.label]];
  return (
    <View style={boxStyle} accessible accessibilityLabel={option.label}>
      <Text style={labelStyle}>{option.label}</Text>
    </View>
  );
}

function OptionButton({ option }: { option: MeaningOption }) {
  if (option.state !== MeaningOptionState.Open) return <AnsweredOption option={option} />;
  return (
    <View style={styles.buttonRow}>
      <PrimaryButton label={option.label} onPress={option.onChoose} isOutlined isProminent />
    </View>
  );
}

/**
 * The answerer's turn: a word's meanings and 4 words to choose from in their own language. Once
 * answered, the options show the result and the Next button is pinned below them.
 */
export function MeaningQuestionView({
  heading,
  prompt,
  meanings,
  options,
  feedback,
}: MeaningQuestionViewProps) {
  const announcement = feedback ? `${feedback.title} ${feedback.answerText}` : null;
  useEffect(() => {
    if (announcement) AccessibilityInfo.announceForAccessibility(announcement);
  }, [announcement]);
  const feedbackFooter = feedback ? (
    <View style={styles.feedback}>
      <View style={styles.feedbackText}>
        <Text style={styles.feedbackTitle} accessibilityRole="header">
          {feedback.title}
        </Text>
        <Text style={styles.answer}>{feedback.answerText}</Text>
      </View>
      <View style={styles.buttonRow}>
        <PrimaryButton label={feedback.nextLabel} onPress={feedback.onNext} />
      </View>
    </View>
  ) : null;
  return (
    <View style={styles.screen}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
        <Text style={styles.heading}>{heading}</Text>
        <Text style={styles.prompt}>{prompt}</Text>
        <View style={styles.meanings}>
          {meanings.map((meaning) => (
            <Text key={meaning} style={styles.meaning}>
              {meaning}
            </Text>
          ))}
        </View>
        <View style={styles.options}>
          {options.map((option) => (
            <OptionButton key={option.key} option={option} />
          ))}
        </View>
      </ScrollView>
      {feedbackFooter}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  container: {
    gap: spacing.medium,
    paddingBottom: spacing.medium,
  },
  heading: textStyles.title,
  prompt: textStyles.hint,
  meanings: {
    gap: spacing.extraSmall,
    alignItems: 'center',
  },
  meaning: {
    fontFamily: ENGLISH_FONT_FAMILY,
    fontSize: fontSizes.title,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  options: {
    gap: spacing.small,
  },
  answeredOption: {
    minHeight: ANSWERED_OPTION_HEIGHT,
    borderWidth: ANSWERED_OPTION_BORDER_WIDTH,
    borderRadius: radii.medium,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.medium,
  },
  answeredLabel: {
    fontSize: fontSizes.title,
    fontWeight: '600',
  },
  // Filled, not just a different color, so it differs from the wrong pick in more than hue.
  rightOption: {
    borderColor: colors.gotten,
    backgroundColor: colors.gotten,
  },
  rightLabel: {
    color: colors.onPrimary,
  },
  wrongOption: {
    borderColor: colors.missed,
    backgroundColor: colors.surface,
  },
  wrongLabel: {
    color: colors.missed,
  },
  otherOption: {
    borderColor: colors.disabled,
    backgroundColor: colors.surface,
  },
  otherLabel: {
    color: colors.textSecondary,
  },
  feedback: {
    gap: spacing.small,
    paddingTop: spacing.small,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  feedbackText: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'center',
    columnGap: spacing.medium,
  },
  feedbackTitle: {
    fontSize: fontSizes.heading,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  answer: {
    fontSize: fontSizes.title,
    color: colors.textPrimary,
  },
  buttonRow: {
    flexDirection: 'row',
  },
});
