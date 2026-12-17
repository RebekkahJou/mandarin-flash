import { useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

import { SimplifiedDisplay } from '../../data/repositories/settingsRepository';
import { CardFront } from '../../domain/cardFront';
import { blackOutChinese } from '../../domain/hiddenWordMeanings';
import type { StudyCardDetails } from '../../domain/studyCardDetails';
import type { Word } from '../../domain/word';
import type { CardFontFamily } from '../../services/fontRotation';
import { useSettings } from '../AppServicesContext';
import { useCardFlip } from '../hooks/useCardFlip';
import { useCardTextFit } from '../hooks/useCardTextFit';
import { ENGLISH_FONT_FAMILY, colors, fontSizes, radii, spacing } from '../theme';
import { CardScrollArea } from './CardScrollArea';
import { cardTextSizes } from './cardTextStyles';
import { ChineseText } from './ChineseText';
import { CompactButton } from './CompactButton';
import { InfoModal } from './InfoModal';
import { PaperCard } from './PaperCard';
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
  /** Which side shows before the tap: the word, or its English meanings. */
  front?: CardFront;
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
  /** Other words whose meanings all match, shown after a meanings-first card is revealed. */
  sameMeaningWords?: readonly Word[];
  /** For a component or zhuyin card, what it reveals instead of the reading and meanings. */
  studyDetails?: StudyCardDetails | null;
}

const LEVEL_TAG_VERTICAL_PADDING = 2;
/** The variant button is drawn short to fit above the card's rule; its touch area stays 48dp. */
const VARIANT_BUTTON_HIT_SLOP = {
  top: spacing.small,
  bottom: spacing.small,
  left: spacing.extraSmall,
  right: spacing.extraSmall,
};

const REVEAL_HINTS: Readonly<Record<CardFront, string>> = {
  [CardFront.Word]: 'Reveals pronunciation and meaning',
  [CardFront.Meanings]: 'Reveals the word and its pronunciation',
};

/**
 * Shows the character, and tapping reveals pinyin/Zhuyin and English; or, with the meanings in
 * front, shows the English and reveals the character and its pronunciation.
 */
export function Flashcard({
  word,
  definitions,
  font,
  variantLabels,
  isRevealed,
  onReveal,
  front = CardFront.Word,
  learningLevelLabel,
  onShowSentences,
  onPreviousCard,
  canGoToPreviousCard,
  onSkip,
  canSkip,
  studyDetails = null,
  sameMeaningWords = [],
}: FlashcardProps) {
  // The stored setting keeps its original name; it controls whichever form is the variant.
  const { simplifiedDisplay: variantDisplay } = useSettings().settings;
  const [isVariantModalVisible, setIsVariantModalVisible] = useState(false);
  const { isFaceRevealed, flipStyle } = useCardFlip(isRevealed);
  const flipCardStyle = [styles.flipCard, flipStyle];
  const textFit = useCardTextFit(`${word.id}:${String(isFaceRevealed)}`);
  const hasVariantForm = word.variant !== undefined && word.variant !== word.headword;
  const textSizes = cardTextSizes(textFit, word.headword);
  const characterStyle = { ...styles.character, ...textSizes.character };
  const phoneticStyle = { ...styles.phonetic, ...textSizes.phonetic };
  const meaningStyle = { ...styles.definition, ...textSizes.meaning };
  const variantText = word.variant ?? '';
  const revealHint = isRevealed ? undefined : REVEAL_HINTS[front];
  const isMeaningsFront = front === CardFront.Meanings;
  // The variant form would give the answer away before a meanings-first card is revealed.
  const isVariantHidden = isMeaningsFront && !isFaceRevealed;
  const variantForm = variantIndicator({
    hasVariantForm: hasVariantForm && !isVariantHidden,
    variantDisplay,
    variantText,
    variantLabels,
    onShowModal: () => setIsVariantModalVisible(true),
  });
  const levelBadge = learningLevelLabel ? (
    <View style={styles.levelTag}>
      <Text style={styles.levelTagLabel}>{learningLevelLabel}</Text>
    </View>
  ) : null;
  // Sentences show the word, so on a meanings-first card they wait for the reveal.
  const areSentencesHidden = isVariantHidden;
  const sentencesButton = onShowSentences ? (
    <CompactButton
      label="In a sentence"
      onPress={onShowSentences}
      isHidden={areSentencesHidden}
      isOutlined
      isSmall
    />
  ) : null;
  const character = <ChineseText text={word.headword} font={font} style={characterStyle} />;
  const phonetic = <PhoneticText numberedPinyin={word.reading} style={phoneticStyle} isStacked />;
  // Chinese in a meaning (often the word itself) would answer a meanings-first card early.
  const shownDefinitions = isVariantHidden ? definitions.map(blackOutChinese) : definitions;
  const meanings = shownDefinitions.map((definition) => (
    <Text key={definition} style={meaningStyle}>
      {definition}
    </Text>
  ));
  const wordAnswer = (
    <>
      {phonetic}
      {meanings}
    </>
  );
  const alsoSection =
    sameMeaningWords.length > 0 ? (
      <View style={styles.alsoSection}>
        <Text style={styles.alsoLabel}>Also:</Text>
        {sameMeaningWords.map((otherWord) => (
          <View key={otherWord.id} style={styles.alsoWord}>
            <ChineseText text={otherWord.headword} font={font} style={styles.alsoCharacter} />
            <PhoneticText numberedPinyin={otherWord.reading} style={styles.alsoPhonetic} />
          </View>
        ))}
      </View>
    ) : null;
  const meaningsFrontAnswer = (
    <>
      {character}
      {phonetic}
      {alsoSection}
    </>
  );
  const studyAnswer = studyDetails ? (
    <StudyCardAnswer details={studyDetails} fontSizeFor={textFit.fontSizeFor} />
  ) : null;
  const revealedAnswer = isMeaningsFront ? meaningsFrontAnswer : (studyAnswer ?? wordAnswer);
  const answer = isFaceRevealed ? (
    <View style={styles.revealedAnswer}>{revealedAnswer}</View>
  ) : (
    <Text style={styles.hint}>Tap to reveal</Text>
  );
  const cardFront = isMeaningsFront ? <View style={styles.meanings}>{meanings}</View> : character;
  const cardHeader = (
    <>
      {levelBadge}
      {variantForm}
    </>
  );

  return (
    <Animated.View style={flipCardStyle}>
      <PaperCard header={cardHeader}>
        <CardScrollArea textFit={textFit} onPress={onReveal} accessibilityHint={revealHint}>
          {cardFront}
          <View style={styles.answer}>{answer}</View>
        </CardScrollArea>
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
          <CompactButton label="Skip" onPress={onSkip} isDisabled={!canSkip} isOutlined isSmall />
        </View>

        <InfoModal
          isVisible={isVariantModalVisible}
          onClose={() => setIsVariantModalVisible(false)}
        >
          <Text style={styles.modalLabel}>{variantLabels.name}</Text>
          <ChineseText
            text={variantText}
            style={styles.modalCharacter}
            spokenReading={word.reading}
          />
        </InfoModal>
      </PaperCard>
    </Animated.View>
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
        hitSlop={VARIANT_BUTTON_HIT_SLOP}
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
  flipCard: {
    flex: 1,
  },
  revealedAnswer: {
    alignItems: 'center',
    gap: spacing.small,
  },
  character: {
    color: colors.textPrimary,
    textAlign: 'center',
    includeFontPadding: false,
  },
  answer: {
    minHeight: 120,
    alignItems: 'center',
    gap: spacing.small,
  },
  phonetic: {
    color: colors.phonetic,
  },
  meanings: {
    alignItems: 'center',
    gap: spacing.small,
  },
  alsoSection: {
    alignItems: 'center',
    gap: spacing.small,
    paddingTop: spacing.medium,
  },
  alsoLabel: {
    fontFamily: ENGLISH_FONT_FAMILY,
    fontSize: fontSizes.body,
    color: colors.textSecondary,
  },
  alsoWord: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'baseline',
    gap: spacing.small,
  },
  alsoCharacter: {
    fontSize: fontSizes.title,
    color: colors.textPrimary,
  },
  alsoPhonetic: {
    fontSize: fontSizes.body,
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
  // Outlined like the variant button opposite, but grey: it's information, not a control.
  levelTag: {
    borderWidth: 1,
    borderColor: colors.controlBorder,
    borderRadius: radii.small,
    paddingHorizontal: spacing.small,
    paddingVertical: LEVEL_TAG_VERTICAL_PADDING,
  },
  levelTagLabel: {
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
  // Pushed to the right of the header, also when there's no level tag.
  simplifiedBadge: {
    marginLeft: 'auto',
    fontSize: fontSizes.title,
    color: colors.textSecondary,
  },
  simplifiedButton: {
    marginLeft: 'auto',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.small,
    paddingHorizontal: spacing.small,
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
