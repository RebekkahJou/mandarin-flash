import { Stack, router } from 'expo-router';
import type { ListRenderItemInfo } from 'react-native';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import type { WordWithListIds } from '../../data/repositories/wordRepository';
import { formatWordCount } from '../../services/wordCount';
import { Checkboxes } from '../../ui/components/Checkboxes';
import { DeleteButton } from '../../ui/components/DeleteButton';
import { EmptyState } from '../../ui/components/EmptyState';
import { CompactButton } from '../../ui/components/CompactButton';
import { InfoModal } from '../../ui/components/InfoModal';
import { LevelPickerModal } from '../../ui/components/LevelPickerModal';
import { ListPickerModal } from '../../ui/components/ListPickerModal';
import { PopupTitle } from '../../ui/components/PopupTitle';
import { PrimaryButton } from '../../ui/components/PrimaryButton';
import { ScreenContainer } from '../../ui/components/ScreenContainer';
import { WordRow } from '../../ui/components/WordRow';
import { WordSelectionBar } from '../../ui/components/WordSelectionBar';
import { WordSortPicker } from '../../ui/components/WordSortPicker';
import { useAllWords } from '../../ui/hooks/useAllWords';
import { colors, fontSizes, spacing, textStyles } from '../../ui/theme';
import { TextField } from '../../ui/components/TextField';

const wordKey = ({ word }: WordWithListIds) => String(word.id);

const OPEN_WORD_HINT = "Change this word's lists and learning level";
const SELECT_WORD_HINT = 'Selects this word to add to lists, change its level or delete';

function openAddWords() {
  router.push('/words/add-words');
}

/** No words at all offers adding some; a search or view with no matches offers clearing it. */
function allWordsEmptyState(totalWordCount: number, searchQuery: string, clearSearch: () => void) {
  if (totalWordCount === 0) {
    return (
      <EmptyState
        title="No words yet"
        hint="Words you add to any list show here."
        primaryAction={{ label: 'Add words', onPress: openAddWords }}
        isCentered={false}
      />
    );
  }
  const clearAction =
    searchQuery.length > 0 ? { label: 'Clear search', onPress: clearSearch } : undefined;
  return (
    <EmptyState
      title="No matching words"
      hint="Nothing matches your search or view options."
      primaryAction={clearAction}
      isCentered={false}
    />
  );
}

export default function AllWordsScreen() {
  const {
    totalWordCount,
    matchingWords,
    searchQuery,
    setSearchQuery,
    describeLists,
    showsLearningLevel,
    countText,
    selection,
    listAddition,
    options,
    sortChoices,
  } = useAllWords();
  const screenOptions = { title: 'All words' };
  const emptyState = allWordsEmptyState(totalWordCount, searchQuery, () => setSearchQuery(''));
  // While selecting, the selection bar's Cancel takes Select's place.
  const selectButton = selection.isSelecting ? null : (
    <CompactButton label="Select" onPress={selection.toggleSelecting} isOutlined />
  );
  // Delete is set apart and never the loudest button, so it isn't pressed by mistake.
  const selectionActions = selection.hasSelection ? (
    <View style={styles.selectionActions}>
      <View style={styles.selectionRow}>
        <PrimaryButton label="Add to lists" onPress={listAddition.open} isOutlined />
        <PrimaryButton label="Change level" onPress={selection.levelPicker.open} isOutlined />
      </View>
      <DeleteButton label="Delete" onPress={selection.deleteSelected} />
    </View>
  ) : null;
  const selectionCountText = `${formatWordCount(selection.selectedCount)} selected`;
  const selectionBar = selection.isSelecting ? (
    <WordSelectionBar
      countText={selectionCountText}
      onCancel={selection.stopSelecting}
      actions={selectionActions}
    />
  ) : null;
  const renderWord = ({ item }: ListRenderItemInfo<WordWithListIds>) => {
    const openWord = () =>
      router.push({ pathname: '/words/[wordId]', params: { wordId: String(item.word.id) } });
    const listNames = describeLists(item.listIds);
    const onPress = selection.isSelecting ? () => selection.toggleWord(item.word.id) : openWord;
    const pressHint = selection.isSelecting ? SELECT_WORD_HINT : OPEN_WORD_HINT;
    const isSelected = selection.selectedWordIds?.has(item.word.id);
    return (
      <WordRow
        word={item.word}
        meanings={item.meanings}
        showsEveryMeaning
        detail={listNames}
        showsLearningLevel={showsLearningLevel}
        onPress={onPress}
        pressHint={pressHint}
        onLongPress={() => selection.startSelectingWith(item.word.id)}
        isSelected={isSelected}
      />
    );
  };
  return (
    <ScreenContainer>
      <Stack.Screen options={screenOptions} />
      <TextField
        label="Search words"
        isLabelHidden
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Search characters, pinyin or meaning"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
      />
      {/* Options on the left and Select on the right, nearer the thumb. */}
      <View style={styles.toolbar}>
        <CompactButton label="Options" onPress={options.open} isOutlined />
        {selectButton}
      </View>
      <Text style={styles.note}>{countText}</Text>
      {selectionBar}
      <FlatList
        data={matchingWords}
        extraData={selection.selectedWordIds}
        keyExtractor={wordKey}
        contentContainerStyle={styles.words}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={emptyState}
        renderItem={renderWord}
      />

      <LevelPickerModal
        isVisible={selection.levelPicker.isVisible}
        title={selection.levelPicker.buttonLabel}
        onChoose={selection.levelPicker.setLevel}
        onClose={selection.levelPicker.close}
      />
      <ListPickerModal
        isVisible={listAddition.isPickerVisible}
        title="Add to which lists?"
        lists={listAddition.lists}
        selectedListIds={listAddition.chosenListIds}
        onToggle={listAddition.toggleList}
        onClose={listAddition.confirm}
        onDismiss={listAddition.cancel}
        closeLabel="Add words"
      />
      <InfoModal isVisible={options.isVisible} onClose={options.close} closeLabel="Done">
        <PopupTitle title="View options" />
        <WordSortPicker {...sortChoices} />
        <Text style={styles.optionsHeading}>Show</Text>
        <Checkboxes
          options={options.choices}
          selectedValues={options.selected}
          onToggle={options.toggle}
        />
      </InfoModal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.small,
  },
  selectionActions: {
    flex: 1,
    gap: spacing.medium,
  },
  words: {
    gap: spacing.small,
    paddingBottom: spacing.large,
  },
  selectionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.small,
  },
  note: textStyles.note,
  optionsHeading: {
    fontSize: fontSizes.body,
    fontWeight: '600',
    color: colors.textPrimary,
  },
});
