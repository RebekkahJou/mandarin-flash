import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import type { ListRenderItemInfo } from 'react-native';
import { FlatList, StyleSheet, Text } from 'react-native';

import type { WordListEntry } from '../../domain/wordList';
import { definitionsForEntry } from '../../domain/wordList';
import { formatWordCount, removeSelectedButtonLabel } from '../../services/wordCount';
import { EmptyState } from '../../ui/components/EmptyState';
import { InfoModal } from '../../ui/components/InfoModal';
import { LevelPickerModal } from '../../ui/components/LevelPickerModal';
import { ListNameModal } from '../../ui/components/ListNameModal';
import { PopupTitle } from '../../ui/components/PopupTitle';
import { PrimaryButton } from '../../ui/components/PrimaryButton';
import { ScreenContainer } from '../../ui/components/ScreenContainer';
import type { WordListTool } from '../../ui/components/WordListToolsMenu';
import { WordListToolsMenu } from '../../ui/components/WordListToolsMenu';
import { WordRow } from '../../ui/components/WordRow';
import { WordSelectionBar } from '../../ui/components/WordSelectionBar';
import { WordSortPicker } from '../../ui/components/WordSortPicker';
import {
  ListDeletionResult,
  useWordListRenameDelete,
} from '../../ui/hooks/useWordListRenameDelete';
import { useListHiding } from '../../ui/hooks/useListHiding';
import { useWordListDetail } from '../../ui/hooks/useWordListDetail';
import { useWordSelection } from '../../ui/hooks/useWordSelection';
import { colors, fontSizes, spacing, textStyles } from '../../ui/theme';

const entryKey = (entry: WordListEntry) => String(entry.entryId);

const NEW_WORDS_NOTE =
  'Your newest "High practice" words that you haven’t marked "Learned" yet. Marking one "Learned" brings in the next newest. Change how many it holds in "Settings", under "New words".';

const SORT_HINT = 'Every word list uses this order. "All words" keeps its own.';

const SELECT_WORD_HINT = 'Selects this word to change its level or remove it from the list';

/** With the list's entry, the word page shows and edits the meanings this list uses. */
function openWord(wordId: number, entry?: { listId: number; entryId: number }) {
  const listParams = entry ? { listId: String(entry.listId), entryId: String(entry.entryId) } : {};
  router.push({ pathname: '/words/[wordId]', params: { wordId: String(wordId), ...listParams } });
}

export default function WordListScreen() {
  const { listId } = useLocalSearchParams<{ listId: string }>();
  const {
    list,
    sortedEntries,
    sortChoices,
    mismatchedWordIds,
    mismatchWarning,
    removeEntry,
    removeWords,
    exportCsv,
    importCsv,
    reload,
    isFilledAutomatically,
  } = useWordListDetail(Number(listId));
  const renameDelete = useWordListRenameDelete(list, reload);
  const listHiding = useListHiding(list);
  const [isSortVisible, setIsSortVisible] = useState(false);
  const selection = useWordSelection(reload);

  const deleteList = async () => {
    if ((await renameDelete.deleteList()) === ListDeletionResult.Deleted) router.back();
  };
  const hideList = async () => {
    if (await listHiding.hideList()) router.back();
  };
  const removeSelected = async () => {
    if (!selection.selectedWordIds) return;
    await removeWords(selection.selectedWordIds);
    selection.stopSelecting();
  };

  const isEmpty = !list || list.length === 0;
  const tools: WordListTool[] = [
    ...(isFilledAutomatically ? [] : [{ label: 'Import CSV', onPress: importCsv }]),
    ...(isEmpty ? [] : [{ label: 'Export CSV', onPress: exportCsv }]),
    ...(renameDelete.canRenameOrDelete
      ? [
          { label: 'Rename', onPress: renameDelete.openRename },
          { label: 'Remove list', onPress: () => void deleteList(), isDestructive: true },
        ]
      : []),
    ...(listHiding.canHide ? [{ label: 'Hide list', onPress: () => void hideList() }] : []),
    ...(isEmpty ? [] : [{ label: 'Select', onPress: selection.toggleSelecting }]),
  ];

  const removeSelectedButton = isFilledAutomatically ? null : (
    <PrimaryButton
      label={removeSelectedButtonLabel(selection.selectedCount)}
      onPress={() => void removeSelected()}
    />
  );
  const selectionActions = selection.hasSelection ? (
    <>
      <PrimaryButton
        label={selection.levelPicker.buttonLabel}
        onPress={selection.levelPicker.open}
        isOutlined
      />
      {removeSelectedButton}
    </>
  ) : null;
  const selectionCountText = `${formatWordCount(selection.selectedCount)} selected`;
  const selectionBar = selection.isSelecting ? (
    <WordSelectionBar
      countText={selectionCountText}
      onCancel={selection.stopSelecting}
      actions={selectionActions}
    />
  ) : null;

  const screenOptions = { title: list ? `${list.name} (${list.length})` : 'Word list' };
  const mismatchCount = formatWordCount(mismatchedWordIds.size);
  const mismatchSummary =
    mismatchedWordIds.size > 0 ? (
      <Text style={styles.mismatchSummary}>
        {mismatchCount} highlighted below may not belong here. Tap ✕ to remove one, or tap the word
        to edit its meanings.
      </Text>
    ) : null;
  // New Words fills itself, so it offers no way to add words.
  const importAction = isFilledAutomatically
    ? undefined
    : { label: 'Import CSV', onPress: importCsv };
  const addWordsAction = isFilledAutomatically
    ? undefined
    : { label: 'Add words', onPress: () => router.push('/words/add-words') };
  const emptyState = (
    <EmptyState
      title="No words in this list yet"
      primaryAction={addWordsAction}
      secondaryAction={importAction}
      isCentered={false}
    />
  );
  const automaticNote = isFilledAutomatically ? (
    <Text style={styles.empty}>{NEW_WORDS_NOTE}</Text>
  ) : null;

  const renderEntry = ({ item }: ListRenderItemInfo<WordListEntry>) => {
    const warning = mismatchedWordIds.has(item.word.id) ? mismatchWarning : undefined;
    const meanings = definitionsForEntry(item);
    // Kept while selecting: without it, lifting the finger after the long press counts as a tap.
    const onLongPress = () => selection.startSelectingWith(item.word.id);
    if (selection.isSelecting) {
      return (
        <WordRow
          word={item.word}
          meanings={meanings}
          onPress={() => selection.toggleWord(item.word.id)}
          pressHint={SELECT_WORD_HINT}
          onLongPress={onLongPress}
          isSelected={selection.selectedWordIds?.has(item.word.id)}
          warning={warning}
        />
      );
    }
    // New Words has no entries of its own, so its words open without list meanings.
    const listEntry = isFilledAutomatically
      ? undefined
      : { listId: Number(listId), entryId: item.entryId };
    const onPress = () => openWord(item.word.id, listEntry);
    const pressHint = isFilledAutomatically
      ? "Change this word's lists and learning level"
      : 'Opens the word: its meanings in this list, lists and learning level';
    const onRemove = isFilledAutomatically
      ? undefined
      : () => removeEntry(item.entryId, item.word.headword);
    return (
      <WordRow
        word={item.word}
        meanings={meanings}
        onPress={onPress}
        pressHint={pressHint}
        onLongPress={onLongPress}
        onRemove={onRemove}
        warning={warning}
      />
    );
  };

  return (
    <ScreenContainer>
      <Stack.Screen options={screenOptions} />
      <WordListToolsMenu tools={tools} onSort={() => setIsSortVisible(true)} />
      {selectionBar}
      {automaticNote}
      {mismatchSummary}
      <FlatList
        data={sortedEntries}
        extraData={selection.selectedWordIds}
        keyExtractor={entryKey}
        contentContainerStyle={styles.entries}
        ListEmptyComponent={emptyState}
        renderItem={renderEntry}
      />

      <ListNameModal
        isVisible={renameDelete.isRenameVisible}
        title="Rename list"
        confirmLabel="Save name"
        name={renameDelete.nameDraft}
        onChangeName={renameDelete.setNameDraft}
        onConfirm={() => void renameDelete.saveRename()}
        onCancel={renameDelete.closeRename}
      />
      <LevelPickerModal
        isVisible={selection.levelPicker.isVisible}
        title={selection.levelPicker.buttonLabel}
        onChoose={selection.levelPicker.setLevel}
        onClose={selection.levelPicker.close}
      />
      <InfoModal
        isVisible={isSortVisible}
        onClose={() => setIsSortVisible(false)}
        closeLabel="Done"
      >
        <PopupTitle title="Sort word lists" />
        <Text style={styles.empty}>{SORT_HINT}</Text>
        <WordSortPicker {...sortChoices} />
      </InfoModal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  entries: {
    gap: spacing.small,
    paddingBottom: spacing.large,
  },
  mismatchSummary: {
    fontSize: fontSizes.small,
    color: colors.warning,
  },
  empty: textStyles.hint,
});
