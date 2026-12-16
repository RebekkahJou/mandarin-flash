import { StyleSheet, Text } from 'react-native';

import type { CardFontFamily } from '../../services/fontRotation';
import { SYSTEM_CHINESE_FONT } from '../../services/fontRotation';
import { ENGLISH_FONT_FAMILY, colors, fontSizes, spacing } from '../theme';
import { ChineseText } from './ChineseText';
import { PaperCard } from './PaperCard';

/** A preview's character is a little smaller than a full card's, so it fits a narrow page. */
const PREVIEW_CHARACTER_SIZE = 64;

interface CardPreviewProps {
  character: string;
  /** The reading, already written the way it should show (e.g. "xué"). */
  readingText: string;
  /** Under the reading, e.g. a meaning or the app's name. */
  caption: string;
  /** How much bigger or smaller than default the card text is (1 for default). */
  textSizeScale?: number;
  font?: CardFontFamily;
}

/** A small, still index card with one word on it, e.g. to preview the card text size. */
export function CardPreview({
  character,
  readingText,
  caption,
  textSizeScale = 1,
  font = SYSTEM_CHINESE_FONT,
}: CardPreviewProps) {
  const characterStyle = { ...styles.character, fontSize: PREVIEW_CHARACTER_SIZE * textSizeScale };
  const readingStyle = { ...styles.reading, fontSize: fontSizes.heading * textSizeScale };
  const captionStyle = { ...styles.caption, fontSize: fontSizes.cardMeaning * textSizeScale };
  return (
    <PaperCard isCompact>
      <ChineseText text={character} font={font} style={characterStyle} />
      <Text style={readingStyle}>{readingText}</Text>
      <Text style={captionStyle}>{caption}</Text>
    </PaperCard>
  );
}

const styles = StyleSheet.create({
  character: {
    color: colors.textPrimary,
    textAlign: 'center',
    includeFontPadding: false,
  },
  reading: {
    fontFamily: ENGLISH_FONT_FAMILY,
    color: colors.phonetic,
    textAlign: 'center',
    marginTop: spacing.small,
  },
  caption: {
    fontFamily: ENGLISH_FONT_FAMILY,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.medium,
  },
});
