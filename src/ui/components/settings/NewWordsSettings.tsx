import { Text } from 'react-native';

import {
  NEW_WORDS_LIST_SIZES,
  NEW_WORDS_NO_SEEN_LIMIT,
  NEW_WORDS_SEEN_LIMITS,
} from '../../../domain/newWordsList';
import { useSettings } from '../../AppServicesContext';
import { ChoiceChips } from '../ChoiceChips';
import { SectionTitle } from '../SectionTitle';
import { settingsStyles } from './settingsStyles';

const NEW_WORDS_SIZE_CHOICES = NEW_WORDS_LIST_SIZES.map((size) => ({
  value: size,
  label: `${size}`,
}));

const NEW_WORDS_SEEN_LIMIT_CHOICES = NEW_WORDS_SEEN_LIMITS.map((limit) => ({
  value: limit,
  label: limit === NEW_WORDS_NO_SEEN_LIMIT ? 'Until learned' : `${limit}`,
}));

const NEW_WORDS_HINT =
  'How many of your newest "High practice" words the "New words" list holds. Marking one "Learned" brings in the next newest.';

const NEW_WORDS_SEEN_LIMIT_HINT =
  'After a word has been seen this many times in practice, it leaves "New words" to make room for newer words. It stays in "High practice".';

/** Settings' New words page: how the New words list fills and empties. */
export function NewWordsSettings() {
  const { settings, updateSetting } = useSettings();
  return (
    <>
      <SectionTitle title="List size" />
      <Text style={settingsStyles.hint}>{NEW_WORDS_HINT}</Text>
      <ChoiceChips
        choices={NEW_WORDS_SIZE_CHOICES}
        selectedValue={settings.newWordsListSize}
        onSelect={(value) => updateSetting('newWordsListSize', value)}
      />
      <SectionTitle title="Times seen before leaving" />
      <Text style={settingsStyles.hint}>{NEW_WORDS_SEEN_LIMIT_HINT}</Text>
      <ChoiceChips
        choices={NEW_WORDS_SEEN_LIMIT_CHOICES}
        selectedValue={settings.newWordsSeenLimit}
        onSelect={(value) => updateSetting('newWordsSeenLimit', value)}
      />
    </>
  );
}
