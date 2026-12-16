import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { SimplifiedDisplay } from '../../data/repositories/settingsRepository';
import { CardFront } from '../../domain/cardFront';
import { blackOutChinese } from '../../domain/hiddenWordMeanings';
import type { StudyCardDetails } from '../../domain/studyCardDetails';
import type { Word } from '../../domain/word';
import type { CardFontFamily } from '../../services/fontRotation';
import { useSettings } from '../AppServicesContext';
import { useCardTextFit } from '../hooks/useCardTextFit';
import { ENGLISH_FONT_FAMILY, colors, fontSizes, radii, spacing } from '../theme';
import { ChineseText } from './ChineseText';
import { CardCornerTab } from './CardCornerTab';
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

const SINGLE_CHARACTER_LENGTH = 1;
/** Room above the character for the level badge and the variant form in the top corners. */
const CARD_TOP_SPACE_FOR_BADGES = 56;
/** The paper card is raised a little off the screen, with a soft shadow below. */
const CARD_ELEVATION = 3;
const CARD_SHADOW_OPACITY = 0.15;
const CARD_SHADOW_RADIUS = 4;
const CARD_SHADOW_OFFSET = { width: 0, height: 2 };
const CARD_RULE_WIDTH = 1.5;
/** How often the card reports its scroll position, for the "More" hint. */
const SCROLL_EVENT_INTERVAL_MS = 32;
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
  const revealHint = isRevealed ? undefined : REVEAL_HINTS[front];
  const isMeaningsFront = front === CardFront.Meanings;
  // The variant form would give the answer away before a meanings-first card is revealed.
  const isVariantHidden = isMeaningsFront && !isRevealed;
  const variantForm = variantIndicator({
    hasVariantForm: hasVariantForm && !isVariantHidden,
    variantDisplay,
    variantText,
    variantLabels,
    onShowModal: () => setIsVariantModalVisible(true),
  });
  const levelBadge = learningLevelLabel ? (
    <Text style={styles.levelBadge}>{learningLevelLabel}</Text>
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
  const answer = isRevealed ? revealedAnswer : <Text style={styles.hint}>Tap to reveal</Text>;
  const cardFront = isMeaningsFront ? <View style={styles.meanings}>{meanings}</View> : character;
  const moreBelowHint = textFit.hasMoreBelow ? (
    <View style={styles.moreBelow} pointerEvents="none">
      <Text style={styles.moreBelowLabel}>More ▾</Text>
    </View>
  ) : null;

  return (
    <View style={styles.card}>
      <View style={styles.topRule} />
      <View style={styles.scrollArea}>
        <ScrollView
          key={textFit.fitKey}
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          scrollEnabled={textFit.isScrollEnabled}
          persistentScrollbar
          onLayout={textFit.onScrollLayout}
          onContentSizeChange={textFit.onContentSizeChange}
          onScroll={textFit.onScroll}
          scrollEventThrottle={SCROLL_EVENT_INTERVAL_MS}
        >
          <Pressable
            style={styles.content}
            onPress={onReveal}
            accessibilityRole="button"
            accessibilityHint={revealHint}
          >
            {cardFront}
            <View style={styles.answer}>{answer}</View>
          </Pressable>
        </ScrollView>
        {moreBelowHint}
      </View>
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
        <CompactButton label="Skip" onPress={onSkip} isDisabled={!canSkip} isOutlined isSmall />
      </View>

      <CardCornerTab />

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
  // A sheet of index-card paper: raised a little, with a small shadow.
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
    elevation: CARD_ELEVATION,
    shadowColor: colors.shadow,
    shadowOpacity: CARD_SHADOW_OPACITY,
    shadowRadius: CARD_SHADOW_RADIUS,
    shadowOffset: CARD_SHADOW_OFFSET,
  },
  topRule: {
    position: 'absolute',
    top: CARD_TOP_SPACE_FOR_BADGES - spacing.small,
    left: spacing.medium,
    right: spacing.medium,
    height: CARD_RULE_WIDTH,
    backgroundColor: colors.cardRule,
  },
  scrollArea: {
    flex: 1,
    alignSelf: 'stretch',
  },
  moreBelow: {
    position: 'absolute',
    bottom: spacing.extraSmall,
    alignSelf: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.large,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.medium,
    paddingVertical: spacing.extraSmall,
  },
  moreBelowLabel: {
    fontFamily: ENGLISH_FONT_FAMILY,
    fontSize: fontSizes.small,
    color: colors.textSecondary,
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
