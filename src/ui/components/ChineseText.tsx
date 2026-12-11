import type { TextStyle } from 'react-native';
import { Text } from 'react-native';

import type { CardFontFamily } from '../../services/fontRotation';
import { SYSTEM_CHINESE_FONT, fontForText } from '../../services/fontRotation';
import { spokenChineseLabel } from '../../services/phoneticText';

interface ChineseTextProps {
  text: string;
  font?: CardFontFamily;
  style?: TextStyle;
  /**
   * Numbered pinyin a screen reader says after the characters. Set it where the reading isn't
   * shown beside the text; leave it out on a card's front, where it would give the answer away.
   */
  spokenReading?: string;
}

/** Chinese characters in a rotating font, falling back to the system font for rare characters. */
export function ChineseText({
  text,
  font = SYSTEM_CHINESE_FONT,
  style,
  spokenReading,
}: ChineseTextProps) {
  const resolvedFont = fontForText(font, text);
  const fontFamily = resolvedFont === SYSTEM_CHINESE_FONT ? undefined : resolvedFont;
  const accessibilityLabel =
    spokenReading === undefined ? undefined : spokenChineseLabel(text, spokenReading);
  return (
    <Text style={[style, { fontFamily }]} accessibilityLabel={accessibilityLabel}>
      {text}
    </Text>
  );
}
