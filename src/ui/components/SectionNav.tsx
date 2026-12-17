import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { MINIMUM_TOUCH_SIZE, colors, fontSizes, radii, ripples, spacing } from '../theme';

/**
 * Wide enough for the longest single word ("Accessibility") on one line up to the font scale
 * below; names wrap between words.
 */
const NAV_WIDTH = 124;
/** The largest phone font scale at which NAV_WIDTH still fits "Accessibility" (checked on a Pixel). */
const NAV_WIDTH_FONT_SCALE = 1.15;
/**
 * Above that font scale the menu widens with it, up to this many times, so the page beside it
 * keeps room; past that, long words are hyphenated rather than broken without a mark.
 */
const MAX_NAV_GROWTH = 1.4;

/** One entry in the side menu: its value and the name shown for it. */
export interface SectionNavItem<Section extends string> {
  section: Section;
  title: string;
}

interface SectionNavProps<Section extends string> {
  items: readonly SectionNavItem<Section>[];
  selectedSection: Section;
  onSelect: (section: Section) => void;
}

/** A side menu of sections (word lists, Settings pages); the chosen one is filled in. */
export function SectionNav<Section extends string>({
  items,
  selectedSection,
  onSelect,
}: SectionNavProps<Section>) {
  const { fontScale } = useWindowDimensions();
  const navGrowth = Math.min(Math.max(fontScale / NAV_WIDTH_FONT_SCALE, 1), MAX_NAV_GROWTH);
  const navStyle = [styles.nav, { width: NAV_WIDTH * navGrowth }];
  const entries = items.map(({ section, title }) => {
    const isSelected = section === selectedSection;
    const itemStyle = isSelected ? [styles.item, styles.selectedItem] : styles.item;
    const labelStyle = isSelected ? [styles.label, styles.selectedLabel] : styles.label;
    const accessibilityState = { selected: isSelected };
    const ripple = isSelected ? ripples.onFilled : ripples.onSurface;
    return (
      <Pressable
        key={section}
        style={itemStyle}
        android_ripple={ripple}
        onPress={() => onSelect(section)}
        accessibilityRole="tab"
        accessibilityState={accessibilityState}
      >
        <Text style={labelStyle} android_hyphenationFrequency="normal">
          {title}
        </Text>
      </Pressable>
    );
  });
  return (
    <View style={navStyle} accessibilityRole="tablist">
      {entries}
    </View>
  );
}

const styles = StyleSheet.create({
  nav: {
    gap: spacing.small,
  },
  item: {
    minHeight: MINIMUM_TOUCH_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radii.medium,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.extraSmall,
    paddingVertical: spacing.small,
    overflow: 'hidden',
  },
  selectedItem: {
    backgroundColor: colors.primary,
  },
  label: {
    textAlign: 'center',
    fontSize: fontSizes.body,
    fontWeight: '600',
    color: colors.primary,
  },
  selectedLabel: {
    color: colors.onPrimary,
  },
});
