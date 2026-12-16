import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MINIMUM_TOUCH_SIZE, colors, fontSizes, radii, ripples, spacing } from '../theme';

/**
 * Wide enough for the longest single word ("Accessibility") on one line at the default font size;
 * names wrap between words, and further at large text.
 */
const NAV_WIDTH = 124;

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
        <Text style={labelStyle}>{title}</Text>
      </Pressable>
    );
  });
  return (
    <View style={styles.nav} accessibilityRole="tablist">
      {entries}
    </View>
  );
}

const styles = StyleSheet.create({
  nav: {
    width: NAV_WIDTH,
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
