import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { CardTextFit } from '../hooks/useCardTextFit';
import { ENGLISH_FONT_FAMILY, colors, fontSizes, radii, spacing } from '../theme';

/** How often the card reports its scroll position, for the "More" hint. */
const SCROLL_EVENT_INTERVAL_MS = 32;
/** Room under the last line, so it can scroll clear of the "More" hint. */
const MORE_HINT_CLEARANCE = 32;

interface CardScrollAreaProps {
  textFit: CardTextFit;
  onPress: () => void;
  /** Read out on the card before it's revealed, e.g. "Reveals the answer". */
  accessibilityHint?: string;
  children: ReactNode;
}

/**
 * A card's text: tapping it reveals the answer, and long text shrinks then scrolls (with a
 * "More ▾" hint while more is below), as worked out by useCardTextFit.
 */
export function CardScrollArea({
  textFit,
  onPress,
  accessibilityHint,
  children,
}: CardScrollAreaProps) {
  const moreBelowHint = textFit.hasMoreBelow ? (
    <View style={styles.moreBelow} pointerEvents="none">
      <Text style={styles.moreBelowLabel}>More ▾</Text>
    </View>
  ) : null;
  const contentStyle = textFit.isScrollEnabled
    ? [styles.scrollContent, styles.clearOfHint]
    : styles.scrollContent;
  return (
    <View style={styles.scrollArea}>
      <ScrollView
        key={textFit.fitKey}
        style={styles.scroll}
        contentContainerStyle={contentStyle}
        scrollEnabled={textFit.isScrollEnabled}
        persistentScrollbar
        onLayout={textFit.onScrollLayout}
        onContentSizeChange={textFit.onContentSizeChange}
        onScroll={textFit.onScroll}
        scrollEventThrottle={SCROLL_EVENT_INTERVAL_MS}
      >
        <Pressable
          style={styles.content}
          onPress={onPress}
          accessibilityRole="button"
          accessibilityHint={accessibilityHint}
        >
          {children}
        </Pressable>
      </ScrollView>
      {moreBelowHint}
    </View>
  );
}

const styles = StyleSheet.create({
  scrollArea: {
    flex: 1,
    alignSelf: 'stretch',
  },
  scroll: {
    flex: 1,
    alignSelf: 'stretch',
  },
  scrollContent: {
    flexGrow: 1,
  },
  clearOfHint: {
    paddingBottom: MORE_HINT_CLEARANCE,
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.large,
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
});
