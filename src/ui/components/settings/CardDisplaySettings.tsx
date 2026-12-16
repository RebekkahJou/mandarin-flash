import { Text } from 'react-native';

import { PhoneticDisplay, SimplifiedDisplay } from '../../../data/repositories/settingsRepository';
import { useAppServices, useSettings } from '../../AppServicesContext';
import { ChoiceChips } from '../ChoiceChips';
import { SectionTitle } from '../SectionTitle';
import { settingsStyles } from './settingsStyles';

const PHONETIC_CHOICES = [
  { value: PhoneticDisplay.Pinyin, label: 'Pinyin' },
  { value: PhoneticDisplay.Zhuyin, label: 'Zhuyin ㄅㄆㄇ' },
  { value: PhoneticDisplay.Both, label: 'Both' },
];

const SIMPLIFIED_CHOICES = [
  { value: SimplifiedDisplay.Hidden, label: 'Hidden' },
  { value: SimplifiedDisplay.CornerBadge, label: 'In the corner' },
  { value: SimplifiedDisplay.ModalButton, label: 'Button' },
];

/** Settings' Card display page: the pronunciation shown and the word's other written form. */
export function CardDisplaySettings() {
  const { settings, updateSetting } = useSettings();
  const { variantName } = useAppServices().languageBundle.definition;
  const variantTitle = `${variantName} characters`;
  const variantHint = `How to show the ${variantName.toLowerCase()} form on flashcards, when one exists.`;
  return (
    <>
      <SectionTitle title="Pronunciation" />
      <ChoiceChips
        choices={PHONETIC_CHOICES}
        selectedValue={settings.phoneticDisplay}
        onSelect={(value) => updateSetting('phoneticDisplay', value)}
      />
      <SectionTitle title={variantTitle} />
      <Text style={settingsStyles.hint}>{variantHint}</Text>
      <ChoiceChips
        choices={SIMPLIFIED_CHOICES}
        selectedValue={settings.simplifiedDisplay}
        onSelect={(value) => updateSetting('simplifiedDisplay', value)}
      />
    </>
  );
}
