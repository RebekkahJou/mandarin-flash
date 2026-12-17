import { router, Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { listsForAddingWords } from '../../domain/newWordsList';
import { csvImportHelp } from '../../services/csvFormat';
import { FIND_IN_PHOTO } from '../../services/sharedText';
import { useAppServices } from '../../ui/AppServicesContext';
import { HeaderBackButton } from '../../ui/components/HeaderBackButton';
import { ListPickerModal } from '../../ui/components/ListPickerModal';
import { PrimaryButton } from '../../ui/components/PrimaryButton';
import { ScreenContainer } from '../../ui/components/ScreenContainer';
import { StarterVocabularyCard } from '../../ui/components/StarterVocabularyCard';
import { WordSetsModal } from '../../ui/components/WordSetsModal';
import { useAddWordsImport } from '../../ui/hooks/useAddWordsImport';
import { useBackToWordListsTab } from '../../ui/hooks/useBackToWordListsTab';
import { usePhotoTextAvailability } from '../../ui/hooks/usePhotoTextReader';
import { useStarterVocabulary } from '../../ui/hooks/useStarterVocabulary';
import { useWordLists } from '../../ui/hooks/useWordLists';
import { useWordSets } from '../../ui/hooks/useWordSets';
import { spacing } from '../../ui/theme';

/**
 * Every way to add words: one at a time, a CSV file, words found in text or a photo, topic word
 * sets and starter vocabulary.
 */
export default function AddWordsScreen() {
  const { lists, refresh } = useWordLists();
  const importableLists = listsForAddingWords(lists);
  const csvImport = useAddWordsImport(lists, () => void refresh());
  const starterVocabulary = useStarterVocabulary(() => void refresh());
  const wordSets = useWordSets(() => void refresh());
  const back = useBackToWordListsTab();
  const { languageBundle } = useAppServices();
  const csvInfo = { topic: 'CSV files', text: csvImportHelp(languageBundle.csvHeaders) };
  const photoText = usePhotoTextAvailability();

  const ownBackButton = () => <HeaderBackButton onPress={back.goToWordListsTab} />;
  const screenOptions = { headerLeft: back.needsOwnBackButton ? ownBackButton : undefined };
  const findInPhotoButton = photoText.canRead ? (
    <View style={styles.buttonRow}>
      <PrimaryButton
        label="Find words in a photo"
        onPress={() =>
          router.push({ pathname: '/words/find-in-text', params: { source: FIND_IN_PHOTO } })
        }
        isOutlined
      />
    </View>
  ) : null;
  const wordSetsButton = wordSets.isOffered ? (
    <View style={styles.buttonRow}>
      <PrimaryButton
        label="Add topic word sets"
        onPress={wordSets.open}
        isOutlined
        isDisabled={wordSets.isAdding}
      />
    </View>
  ) : null;
  const starterCard = starterVocabulary.cardText ? (
    <StarterVocabularyCard
      text={starterVocabulary.cardText}
      isAdding={starterVocabulary.isAdding}
      onAdd={() => void starterVocabulary.addNextSet()}
    />
  ) : null;

  return (
    <ScreenContainer isScrollable>
      <Stack.Screen options={screenOptions} />
      <View style={styles.buttonRow}>
        <PrimaryButton label="Enter a word" onPress={() => router.push('/words/add')} isOutlined />
      </View>
      <View style={styles.buttonRow}>
        <PrimaryButton label="Import CSV" onPress={csvImport.openPicker} isOutlined />
      </View>
      <View style={styles.buttonRow}>
        <PrimaryButton
          label="Find words in text"
          onPress={() => router.push('/words/find-in-text')}
          isOutlined
        />
      </View>
      {findInPhotoButton}
      {wordSetsButton}
      {starterCard}

      <ListPickerModal
        isVisible={csvImport.isPickerVisible}
        title="Import into which lists?"
        lists={importableLists}
        selectedListIds={csvImport.selectedListIds}
        onToggle={csvImport.toggleList}
        onClose={csvImport.chooseFileAndImport}
        onDismiss={csvImport.cancel}
        closeLabel="Choose CSV file"
        info={csvInfo}
      />
      <WordSetsModal {...wordSets.modal} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  buttonRow: {
    flexDirection: 'row',
    gap: spacing.small,
  },
});
