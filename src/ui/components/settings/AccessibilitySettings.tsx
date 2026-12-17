import { StyleSheet, Text } from 'react-native';

import { CARD_TEXT_SIZES_IN_ORDER, CardTextSize } from '../../../domain/cardTextFit';
import { useSettings } from '../../AppServicesContext';
import { colors, fontSizes } from '../../theme';
import { Checkboxes } from '../Checkboxes';
import type { Choice } from '../ChoiceChips';
import { ChoiceChips } from '../ChoiceChips';
import { SectionTitle } from '../SectionTitle';

const CARD_TEXT_SIZE_LABELS: Readonly<Record<CardTextSize, string>> = {
  [CardTextSize.Smaller]: 'Smaller',
  [CardTextSize.Default]: 'Default',
  [CardTextSize.Larger]: 'Larger',
  [CardTextSize.Largest]: 'Largest',
};

const CARD_TEXT_SIZE_CHOICES: Choice<CardTextSize>[] = CARD_TEXT_SIZES_IN_ORDER.map((size) => ({
  value: size,
  label: CARD_TEXT_SIZE_LABELS[size],
}));

const SMALLER_TEXT_OPTION = 'allowsSmallerCardText';
const SMALLER_TEXT_OPTIONS = [
  { value: SMALLER_TEXT_OPTION, label: 'Allow smaller font for longer text on cards' },
];

const CARD_TEXT_SIZE_HINT =
  'The size of the character, pronunciation and meanings on practice cards. The rest of the app follows your phone’s font size setting.';
const SMALLER_TEXT_HINT =
  'Long cards shrink their text, down to a readable minimum, before they scroll. Turn this off to keep your chosen size and scroll instead.';

/** The Accessibility page of Settings: card text size and shrinking long cards. */
export function AccessibilitySettings() {
  const { settings, updateSetting } = useSettings();
  const { cardTextSize, allowsSmallerCardText } = settings;
  const onSelectCardTextSize = (size: CardTextSize) => updateSetting('cardTextSize', size);
  const onToggleSmallerCardText = () =>
    updateSetting('allowsSmallerCardText', !allowsSmallerCardText);
  const smallerTextSelection = new Set(allowsSmallerCardText ? [SMALLER_TEXT_OPTION] : []);
  return (
    <>
      <SectionTitle title="Card text size" />
      <Text style={styles.hint}>{CARD_TEXT_SIZE_HINT}</Text>
      <ChoiceChips
        choices={CARD_TEXT_SIZE_CHOICES}
        selectedValue={cardTextSize}
        onSelect={onSelectCardTextSize}
      />
      <Checkboxes
        options={SMALLER_TEXT_OPTIONS}
        selectedValues={smallerTextSelection}
        onToggle={onToggleSmallerCardText}
      />
      <Text style={styles.hint}>{SMALLER_TEXT_HINT}</Text>
    </>
  );
}

const styles = StyleSheet.create({
  hint: {
    fontSize: fontSizes.body,
    color: colors.textSecondary,
  },
});
