import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ListSection } from '../../domain/listSections';
import { LIST_SECTION_TITLES } from '../../domain/listSections';
import { MINIMUM_TOUCH_SIZE, colors, fontSizes, radii, spacing } from '../theme';

/** Wide enough for "Parts of speech" on two lines; longer names wrap further at large text. */
const NAV_WIDTH = 112;

interface SectionNavProps {
  sections: readonly ListSection[];
  selectedSection: ListSection;
  onSelect: (section: ListSection) => void;
}

/** A side menu of word list sections; the chosen one is filled in. */
export function SectionNav({ sections, selectedSection, onSelect }: SectionNavProps) {
  const items = sections.map((section) => {
    const isSelected = section === selectedSection;
    const itemStyle = isSelected ? [styles.item, styles.selectedItem] : styles.item;
    const labelStyle = isSelected ? [styles.label, styles.selectedLabel] : styles.label;
    const accessibilityState = { selected: isSelected };
    const title = LIST_SECTION_TITLES[section];
    return (
      <Pressable
        key={section}
        style={itemStyle}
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
      {items}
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
    borderRadius: radii.medium,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.small,
    paddingVertical: spacing.small,
  },
  selectedItem: {
    backgroundColor: colors.primary,
  },
  label: {
    fontSize: fontSizes.body,
    fontWeight: '600',
    color: colors.primary,
  },
  selectedLabel: {
    color: colors.onPrimary,
  },
});
