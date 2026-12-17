import { View } from 'react-native';

import {
  CARD_TEXT_SIZES_IN_ORDER,
  CARD_TEXT_SIZE_SCALES,
  CardTextSize,
} from '../../../domain/cardTextFit';
import { phoneticText } from '../../../services/phoneticText';
import { useAppServices, useSettings } from '../../AppServicesContext';
import { CardPreview } from '../CardPreview';
import { Checkboxes } from '../Checkboxes';
import type { Choice } from '../ChoiceChips';
import { ChoiceChips } from '../ChoiceChips';
import { TitleWithInfo } from '../TitleWithInfo';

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
  const { languageBundle } = useAppServices();
  const sample = languageBundle.sampleWord;
  const sampleReading = phoneticText(sample.reading, settings.phoneticDisplay);
  return (
    <>
      <TitleWithInfo title="Card text size" hint={CARD_TEXT_SIZE_HINT} />
      <ChoiceChips
        choices={CARD_TEXT_SIZE_CHOICES}
        selectedValue={cardTextSize}
        onSelect={onSelectCardTextSize}
      />
      {/* Decorative: the chips above are the control, and their labels say the size. */}
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <CardPreview
          character={sample.headword}
          readingText={sampleReading}
          caption={sample.meaning}
          textSizeScale={CARD_TEXT_SIZE_SCALES[cardTextSize]}
        />
      </View>
      <TitleWithInfo title="Long cards" hint={SMALLER_TEXT_HINT} />
      <Checkboxes
        options={SMALLER_TEXT_OPTIONS}
        selectedValues={smallerTextSelection}
        onToggle={onToggleSmallerCardText}
      />
    </>
  );
}
