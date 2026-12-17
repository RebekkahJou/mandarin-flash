import { Text } from 'react-native';

import { PRACTICE_SET_SIZES } from '../../../domain/practiceSetBuilder';
import {
  PRACTICE_LEVELS_HINT,
  cardFrontChoices,
  practiceLevelsChoices,
} from '../../../services/practiceSettingsText';
import { useAppServices, useSettings } from '../../AppServicesContext';
import { ChoiceChips } from '../ChoiceChips';
import { SectionTitle } from '../SectionTitle';
import { TitleWithInfo } from '../TitleWithInfo';
import { settingsStyles } from './settingsStyles';

const SET_SIZE_CHOICES = PRACTICE_SET_SIZES.map((size) => ({ value: size, label: `${size}` }));
const PRACTICE_LEVELS_CHOICES = practiceLevelsChoices();
const DEFAULTS_HINT =
  '"Practice settings" on the "Practice" tab start from these, and can be changed there for the next sets.';

/** Settings' Practice defaults page: where each new set's choices start. */
export function PracticeDefaultsSettings() {
  const { settings, updateSetting } = useSettings();
  const { headwordName } = useAppServices().languageBundle.definition;
  const frontChoices = cardFrontChoices(headwordName);
  return (
    <>
      <Text style={settingsStyles.hint}>{DEFAULTS_HINT}</Text>
      <SectionTitle title="Default cards per set" />
      <ChoiceChips
        choices={SET_SIZE_CHOICES}
        selectedValue={settings.defaultPracticeSetSize}
        onSelect={(value) => updateSetting('defaultPracticeSetSize', value)}
      />
      <SectionTitle title="Default language shown first" />
      <ChoiceChips
        choices={frontChoices}
        selectedValue={settings.defaultCardFront}
        onSelect={(value) => updateSetting('defaultCardFront', value)}
      />
      <TitleWithInfo title="Default words to practice" hint={PRACTICE_LEVELS_HINT} />
      <ChoiceChips
        choices={PRACTICE_LEVELS_CHOICES}
        selectedValue={settings.defaultPracticeLevels}
        onSelect={(value) => updateSetting('defaultPracticeLevels', value)}
      />
    </>
  );
}
