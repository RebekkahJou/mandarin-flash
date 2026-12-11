import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { SimplifiedDisplay } from '../../data/repositories/settingsRepository';
import type { StudyCardDetails } from '../../domain/studyCardDetails';
import type { Word } from '../../domain/word';
import type { CardFontFamily } from '../../services/fontRotation';
import { useSettings } from '../AppServicesContext';
import { useCardTextFit } from '../hooks/useCardTextFit';
import { ENGLISH_FONT_FAMILY, colors, fontSizes, radii, spacing } from '../theme';
import { ChineseText } from './ChineseText';
import { CompactButton } from './CompactButton';
import { InfoModal } from './InfoModal';
import { PhoneticText } from './PhoneticText';
import { StudyCardAnswer } from './StudyCardAnswer';

/** How the word's other written form is named, e.g. "Simplified" and 简. */
export interface VariantLabels {
  name: string;
  symbol: string;
}

interface FlashcardProps {
  word: Word;
  definitions: readonly string[];
  font: CardFontFamily;
  variantLabels: VariantLabels;
  isRevealed: boolean;
  onReveal: () => void;
  /** The word's learning level, shown in a corner so it isn't marked Learned by accident. */
  learningLevelLabel?: string;
  /** Shows example sentences; the In a sentence button is left out when undefined. */
  onShowSentences?: () => void;
  /** Undoes the last answer; greyed out while canGoToPreviousCard is false. */
  onPreviousCard: () => void;
  canGoToPreviousCard: boolean;
  /** Skips a card the first time it comes up in the set; greyed out while canSkip is false. */
  onSkip: () => void;
  canSkip: boolean;
  /** For a component or zhuyin card, what it reveals instead of the reading and meanings. */
  studyDetails?: StudyCardDetails | null;
}

const SINGLE_CHARACTER_LENGTH = 1;
/** Room above the character for the level badge and the variant form in the top corners. */
const CARD_TOP_SPACE_FOR_BADGES = 56;
/**
 * The character's line height, as a share of its size. Fonts differ a lot in their own line
 * height (some leave a large gap below the character), so a fixed one keeps the character and
 * its answer spaced and centred the same way in every font.
 */
const CHARACTER_LINE_HEIGHT_RATIO = 1.2;
/**
 * The smallest each card text may shrink to at the Default card text size (larger text sizes
 * raise them), so long cards stay readable; past these the card scrolls.
 */
const MINIMUM_CARD_FONT_SIZES = {
  character: 40,
  phonetic: 20,
  meaning: fontSizes.body,
} as const;

/** Shows the character; tapping reveals pinyin/Zhuyin and English. */
export function Flashcard({
  word,
  definitions,
  font,
  variantLabels,
  isRevealed,
  onReveal,
  learningLevelLabel,
  onShowSentences,
  onPreviousCard,
  canGoToPreviousCard,
  onSkip,
  canSkip,
  studyDetails = null,
}: FlashcardProps) {
  // The stored setting keeps its original name; it controls whichever form is the variant.
  const { simplifiedDisplay: variantDisplay } = useSettings().settings;
  const [isVariantModalVisible, setIsVariantModalVisible] = useState(false);
  const textFit = useCardTextFit(`${word.id}:${String(isRevealed)}`);
  const hasVariantForm = word.variant !== undefined && word.variant !== word.headword;
  const baseCharacterSize =
    [...word.headword].length <= SINGLE_CHARACTER_LENGTH
      ? fontSizes.flashcardCharacter
      : fontSizes.flashcardPhrase;
  const characterSize = textFit.fontSizeFor(baseCharacterSize, MINIMUM_CARD_FONT_SIZES.character);
  const characterStyle = {
    ...styles.character,
    fontSize: characterSize,
    lineHeight: Math.round(characterSize * CHARACTER_LINE_HEIGHT_RATIO),
  };
  const phoneticSize = textFit.fontSizeFor(fontSizes.heading, MINIMUM_CARD_FONT_SIZES.phonetic);
  const phoneticStyle = {
    ...styles.phonetic,
    fontSize: phoneticSize,
    letterSpacing: textFit.letterSpacingFor(phoneticSize),
  };
  const meaningSize = textFit.fontSizeFor(fontSizes.cardMeaning, MINIMUM_CARD_FONT_SIZES.meaning);
  const meaningStyle = {
    ...styles.definition,
    fontSize: meaningSize,
    letterSpacing: textFit.letterSpacingFor(meaningSize),
  };
  const variantText = word.variant ?? '';
  const revealHint = isRevealed ? undefined : 'Reveals pronunciation and meaning';
  const variantForm = variantIndicator({
    hasVariantForm,
    variantDisplay,
    variantText,
    variantLabels,
    onShowModal: () => setIsVariantModalVisible(true),
  });
  const levelBadge = learningLevelLabel ? (
    <Text style={styles.levelBadge}>{learningLevelLabel}</Text>
  ) : null;
  const sentencesButton = onShowSentences ? (
    <CompactButton label="In a sentence" onPress={onShowSentences} isOutlined isSmall />
  ) : null;
  const wordAnswer = (
    <>
      <PhoneticText numberedPinyin={word.reading} style={phoneticStyle} isStacked />
      {definitions.map((definition) => (
        <Text key={definition} style={meaningStyle}>
          {definition}
        </Text>
      ))}
    </>
  );
  const revealedAnswer = studyDetails ? (
    <StudyCardAnswer details={studyDetails} fontSizeFor={textFit.fontSizeFor} />
  ) : (
    wordAnswer
  );
  const answer = isRevealed ? revealedAnswer : <Text style={styles.hint}>Tap to reveal</Text>;

  return (
    <View style={styles.card}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        scrollEnabled={textFit.isScrollEnabled}
        onLayout={textFit.onScrollLayout}
        onContentSizeChange={textFit.onContentSizeChange}
      >
        <Pressable
          style={styles.content}
          onPress={onReveal}
          accessibilityRole="button"
          accessibilityHint={revealHint}
        >
          <ChineseText text={word.headword} font={font} style={characterStyle} />
          <View style={styles.answer}>{answer}</View>
        </Pressable>
      </ScrollView>
      {levelBadge}
      {variantForm}
      {/* Greyed out rather than hidden, so In a sentence never moves. Wraps at large text. */}
      <View style={styles.cardActions}>
        <CompactButton
          label="Previous card"
          onPress={onPreviousCard}
          isDisabled={!canGoToPreviousCard}
          isOutlined
          isSmall
        />
        {sentencesButton}
        <CompactButton
          label="Skip"
          onPress={onSkip}
          isDisabled={!canSkip}
          isOutlined
          isSmall
        />
      </View>

      <InfoModal isVisible={isVariantModalVisible} onClose={() => setIsVariantModalVisible(false)}>
        <Text style={styles.modalLabel}>{variantLabels.name}</Text>
        <ChineseText
          text={variantText}
          style={styles.modalCharacter}
          spokenReading={word.reading}
        />
      </InfoModal>
    </View>
  );
}

interface VariantIndicatorOptions {
  hasVariantForm: boolean;
  variantDisplay: SimplifiedDisplay;
  variantText: string;
  variantLabels: VariantLabels;
  onShowModal: () => void;
}

/** The corner badge or the button that opens the variant modal, depending on Settings. */
function variantIndicator({
  hasVariantForm,
  variantDisplay,
  variantText,
  variantLabels,
  onShowModal,
}: VariantIndicatorOptions) {
  if (!hasVariantForm) return null;
  if (variantDisplay === SimplifiedDisplay.CornerBadge) {
    const badgeLabel = `${variantLabels.name}: ${variantText}`;
    return (
      <Text style={styles.simplifiedBadge} accessibilityLabel={badgeLabel}>
        {variantText}
      </Text>
    );
  }
  if (variantDisplay === SimplifiedDisplay.ModalButton) {
    const buttonLabel = `Show ${variantLabels.name.toLowerCase()} form`;
    return (
      <Pressable
        style={styles.simplifiedButton}
        onPress={onShowModal}
        accessibilityRole="button"
        accessibilityLabel={buttonLabel}
      >
        <Text style={styles.simplifiedButtonLabel}>{variantLabels.symbol}</Text>
      </Pressable>
    );
  }
  return null;
}

const styles = StyleSheet.create({
  character: {
    color: colors.textPrimary,
    textAlign: 'center',
    includeFontPadding: false,
  },
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.large,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    paddingHorizontal: spacing.large,
    paddingTop: CARD_TOP_SPACE_FOR_BADGES,
    paddingBottom: spacing.medium,
  },
  scroll: {
    flex: 1,
    alignSelf: 'stretch',
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.large,
  },
  answer: {
    minHeight: 120,
    alignItems: 'center',
    gap: spacing.small,
  },
  phonetic: {
    color: colors.phonetic,
  },
  definition: {
    fontFamily: ENGLISH_FONT_FAMILY,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  hint: {
    fontFamily: ENGLISH_FONT_FAMILY,
    fontSize: fontSizes.body,
    color: colors.textSecondary,
  },
  levelBadge: {
    position: 'absolute',
    top: spacing.medium,
    left: spacing.medium,
    fontFamily: ENGLISH_FONT_FAMILY,
    fontSize: fontSizes.small,
    color: colors.textSecondary,
  },
  cardActions: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.small,
    paddingTop: spacing.medium,
    // Reaches into the card's side padding, so the three buttons fit on one line more often.
    marginHorizontal: -spacing.medium,
  },
  simplifiedBadge: {
    position: 'absolute',
    top: spacing.medium,
    right: spacing.medium,
    fontSize: fontSizes.title,
    color: colors.textSecondary,
  },
  simplifiedButton: {
    position: 'absolute',
    top: spacing.medium,
    right: spacing.medium,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.small,
    paddingHorizontal: spacing.small,
    paddingVertical: spacing.extraSmall,
  },
  simplifiedButtonLabel: {
    fontSize: fontSizes.title,
    color: colors.textSecondary,
  },
  modalLabel: {
    fontFamily: ENGLISH_FONT_FAMILY,
    fontSize: fontSizes.body,
    color: colors.textSecondary,
  },
  modalCharacter: {
    fontSize: fontSizes.flashcardPhrase,
    color: colors.textPrimary,
    textAlign: 'center',
  },
});
