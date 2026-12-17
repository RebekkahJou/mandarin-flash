import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { listsForAddingWords } from '../../domain/newWordsList';
import { useAppServices } from '../../ui/AppServicesContext';
import type { Choice } from '../../ui/components/ChoiceChips';
import { ChoiceChips } from '../../ui/components/ChoiceChips';
import { ChineseText } from '../../ui/components/ChineseText';
import { CompactButton } from '../../ui/components/CompactButton';
import { ListPickerModal } from '../../ui/components/ListPickerModal';
import { MeaningsEditor } from '../../ui/components/MeaningsEditor';
import { PhoneticText } from '../../ui/components/PhoneticText';
import { PrimaryButton } from '../../ui/components/PrimaryButton';
import { ScreenContainer } from '../../ui/components/ScreenContainer';
import { SectionTitle } from '../../ui/components/SectionTitle';
import { CharacterPartsModal } from '../../ui/components/CharacterPartsModal';
import { TextField, TextFieldSize } from '../../ui/components/TextField';
import { useAddWord } from '../../ui/hooks/useAddWord';
import { useCharacterSplit } from '../../ui/hooks/useCharacterSplit';
import { useWordListSummaries } from '../../ui/hooks/useWordListSummaries';
import { colors, fontSizes, spacing, textStyles } from '../../ui/theme';

export default function AddWordScreen() {
  const { languageBundle } = useAppServices();
  const { summaries } = useWordListSummaries();
  const lists = listsForAddingWords(summaries.map((summary) => summary.list));
  const addWord = useAddWord(lists);
  const characterSplit = useCharacterSplit();
  const splitModal = characterSplit.modal;
  const [characterInput, setCharacterInput] = useState('');
  const [isListPickerVisible, setIsListPickerVisible] = useState(false);
  const hasLookedUp = addWord.headword.length > 0;
  const selectedListNames = lists
    .filter((list) => addWord.selectedListIds.has(list.id))
    .map((list) => list.name)
    .join(', ');
  const readingChoices: Choice<number>[] = addWord.readings.map((reading, index) => ({
    value: index,
    label: languageBundle.formatReading(reading.reading),
  }));

  const saveWord = async () => {
    const saved = await addWord.save();
    if (!saved) return;
    await characterSplit.offerForWord(saved.word, saved.partsOfSpeech, () => router.back());
  };
  const lookUpInput = () => addWord.lookUpCharacters(characterInput);

  const selectedReading = addWord.readings[addWord.selectedReadingIndex];
  const readingChooser =
    addWord.readings.length > 1 ? (
      <ChoiceChips
        choices={readingChoices}
        selectedValue={addWord.selectedReadingIndex}
        onSelect={addWord.selectReading}
      />
    ) : null;
  const pronunciation = selectedReading ? (
    <PhoneticText numberedPinyin={selectedReading.reading} style={styles.phonetic} />
  ) : (
    <>
      <Text style={styles.hint}>
        Not in the dictionary. Enter the pinyin (tone marks or numbers) and a meaning.
      </Text>
      <TextField
        label="Pinyin"
        value={addWord.manualPinyin}
        onChangeText={addWord.setManualPinyin}
        placeholder="e.g. xué shēng or xue2 sheng1"
        autoCapitalize="none"
        autoCorrect={false}
      />
    </>
  );
  const listsLabel = selectedListNames || 'No list selected';
  const wordDetails = hasLookedUp ? (
    <>
      <ChineseText text={addWord.headword} style={styles.preview} />
      {readingChooser}
      {pronunciation}

      <SectionTitle title="Meanings" />
      <MeaningsEditor meanings={addWord.meanings} onChange={addWord.setMeanings} />

      <SectionTitle title="Lists" />
      <Text style={styles.hint}>{listsLabel}</Text>
      <View style={styles.buttonRow}>
        <PrimaryButton
          label="Choose lists"
          onPress={() => setIsListPickerVisible(true)}
          isOutlined
        />
        <PrimaryButton label="Save word" onPress={saveWord} />
      </View>
    </>
  ) : null;

  return (
    <ScreenContainer isScrollable>
      <View style={styles.lookUpRow}>
        <View style={styles.characterField}>
          <TextField
            label="Chinese characters"
            size={TextFieldSize.Characters}
            value={characterInput}
            onChangeText={setCharacterInput}
            onSubmitEditing={lookUpInput}
            onBlur={lookUpInput}
            placeholder="e.g. 學生 or 学生"
            autoCorrect={false}
            returnKeyType="search"
          />
        </View>
        <CompactButton label="Look up" onPress={lookUpInput} />
      </View>

      {wordDetails}

      <ListPickerModal
        isVisible={isListPickerVisible}
        lists={lists}
        selectedListIds={addWord.selectedListIds}
        onToggle={addWord.toggleList}
        onClose={() => setIsListPickerVisible(false)}
      />
      <CharacterPartsModal
        isVisible={splitModal.isVisible}
        compound={splitModal.compound}
        options={splitModal.options}
        selectedCharacters={splitModal.selectedCharacters}
        alreadyAddedNote={splitModal.alreadyAddedNote}
        onToggle={splitModal.onToggle}
        onConfirm={splitModal.onConfirm}
        onSkip={splitModal.onSkip}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  // The button lines up with the field, under the field's label.
  lookUpRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.small,
  },
  characterField: {
    flex: 1,
  },
  preview: {
    fontSize: fontSizes.flashcardPhrase,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  phonetic: {
    fontSize: fontSizes.title,
    color: colors.phonetic,
    textAlign: 'center',
  },
  hint: textStyles.hint,
  buttonRow: {
    flexDirection: 'row',
    gap: spacing.small,
  },
});
