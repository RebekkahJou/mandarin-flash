import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ENGLISH_FONT_FAMILY, MINIMUM_TOUCH_SIZE, colors, fontSizes } from '../theme';
import { InfoModal } from './InfoModal';

/** The drawn circle around the "i"; the touch area around it is larger. */
const ICON_SIZE = 24;
const ICON_BORDER_WIDTH = 1.5;

interface InfoButtonProps {
  /** What the explanation is about, e.g. "Cards per set"; read out as "About Cards per set". */
  topic: string;
  /** The explanation shown in a popup when the icon is touched. */
  text: string;
}

/** A circled "i" that shows an explanation in a popup, keeping long hints off the screen. */
export function InfoButton({ topic, text }: InfoButtonProps) {
  const [isVisible, setIsVisible] = useState(false);
  const accessibilityLabel = `About ${topic}`;
  return (
    <>
      <Pressable
        style={styles.touchArea}
        onPress={() => setIsVisible(true)}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
      >
        <View style={styles.icon}>
          <Text style={styles.letter}>i</Text>
        </View>
      </Pressable>
      <InfoModal isVisible={isVisible} onClose={() => setIsVisible(false)}>
        <Text style={styles.title}>{topic}</Text>
        <Text style={styles.text}>{text}</Text>
      </InfoModal>
    </>
  );
}

const styles = StyleSheet.create({
  touchArea: {
    minWidth: MINIMUM_TOUCH_SIZE,
    minHeight: MINIMUM_TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    width: ICON_SIZE,
    height: ICON_SIZE,
    borderRadius: ICON_SIZE / 2,
    borderWidth: ICON_BORDER_WIDTH,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letter: {
    fontFamily: ENGLISH_FONT_FAMILY,
    fontSize: fontSizes.small,
    fontWeight: '700',
    color: colors.primary,
    includeFontPadding: false,
  },
  title: {
    fontSize: fontSizes.title,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  text: {
    fontSize: fontSizes.body,
    color: colors.textPrimary,
  },
});
