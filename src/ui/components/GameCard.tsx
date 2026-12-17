import { Animated, StyleSheet, Text, View } from 'react-native';

import type { PhoneticDisplay } from '../../data/repositories/settingsRepository';
import type { GameWord } from '../../domain/sharedWords';
import { SpeedRaceCardFront } from '../../domain/speedRace';
import type { CardFontFamily } from '../../services/fontRotation';
import { useCardFlip } from '../hooks/useCardFlip';
import { useCardTextFit } from '../hooks/useCardTextFit';
import { ENGLISH_FONT_FAMILY, colors, fontSizes, spacing } from '../theme';
import { CardScrollArea } from './CardScrollArea';
import { cardTextSizes } from './cardTextStyles';
import { ChineseText } from './ChineseText';
import { PaperCard } from './PaperCard';
import { PhoneticText } from './PhoneticText';

interface GameCardProps {
  word: GameWord;
  /** Which side shows before the card is revealed. */
  front: SpeedRaceCardFront;
  /** The player's own pinyin or zhuyin setting. */
  phoneticDisplay: PhoneticDisplay;
  font?: CardFontFamily;
  isRevealed: boolean;
  onReveal: () => void;
}

/**
 * A game flashcard on the same paper as practice cards: the word or its meaning first, and tapping
 * reveals the rest. Long text shrinks, then scrolls.
 */
export function GameCard({
  word,
  front,
  phoneticDisplay,
  font,
  isRevealed,
  onReveal,
}: GameCardProps) {
  const { isFaceRevealed, flipStyle } = useCardFlip(isRevealed);
  const flipCardStyle = [styles.flipCard, flipStyle];
  const textFit = useCardTextFit(`${word.id}:${String(isFaceRevealed)}`);
  const textSizes = cardTextSizes(textFit, word.headword);
  const characterStyle = { ...styles.character, ...textSizes.character };
  const phoneticStyle = { ...styles.phonetic, ...textSizes.phonetic };
  const meaningStyle = { ...styles.definition, ...textSizes.meaning };
  const headword = <ChineseText text={word.headword} font={font} style={characterStyle} />;
  const reading = (
    <PhoneticText
      numberedPinyin={word.reading}
      phoneticDisplay={phoneticDisplay}
      style={phoneticStyle}
      isStacked
    />
  );
  const meanings = word.definitions.map((definition) => (
    <Text key={definition} style={meaningStyle}>
      {definition}
    </Text>
  ));
  const isWordFirst = front === SpeedRaceCardFront.Word;
  const shownFirst = isWordFirst ? headword : <View style={styles.answer}>{meanings}</View>;
  const revealedMeanings = isWordFirst ? meanings : null;
  const revealedHeadword = isWordFirst ? null : headword;
  const answer = isFaceRevealed ? (
    <View style={styles.answer}>
      {revealedHeadword}
      {reading}
      {revealedMeanings}
    </View>
  ) : (
    <Text style={styles.hint}>Tap to reveal</Text>
  );
  const revealHint = isRevealed ? undefined : 'Reveals the answer';

  return (
    <Animated.View style={flipCardStyle}>
      <PaperCard>
        <CardScrollArea textFit={textFit} onPress={onReveal} accessibilityHint={revealHint}>
          {shownFirst}
          {answer}
        </CardScrollArea>
      </PaperCard>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flipCard: {
    flex: 1,
  },
  character: {
    color: colors.textPrimary,
    textAlign: 'center',
    includeFontPadding: false,
  },
  answer: {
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
});
