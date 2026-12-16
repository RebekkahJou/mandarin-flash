import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import type { ListRenderItemInfo } from 'react-native';
import { FlatList, StyleSheet, Text } from 'react-native';

import type { WordListEntry } from '../../domain/wordList';
import { definitionsForEntry } from '../../domain/wordList';
import { formatWordCount, removeSelectedButtonLabel } from '../../services/wordCount';
import { ChineseText } from '../../ui/components/ChineseText';
import { InfoModal } from '../../ui/components/InfoModal';
import { LevelPickerModal } from '../../ui/components/LevelPickerModal';
import { ListNameModal } from '../../ui/components/ListNameModal';
import { MeaningsEditor } from '../../ui/components/MeaningsEditor';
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
import { colors, fontSizes, spacing } from '../../ui/theme';

const entryKey = (entry: WordListEntry) => String(entry.entryId);

const NEW_WORDS_NOTE =
  'Your newest "High practice" words that you haven’t marked "Learned" yet. Marking one "Learned" brings in the next newest. Change how many it holds in "Settings", under "New words".';

const SORT_HINT = 'Every word list uses this order. "All words" keeps its own.';

const SELECT_WORD_HINT = 'Selects this word to change its level or remove it from the list';

function openWord(wordId: number) {
  router.push({ pathname: '/words/[wordId]', params: { wordId: String(wordId) } });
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
    setEntryMeanings,
    exportCsv,
    importCsv,
    reload,
    isFilledAutomatically,
  } = useWordListDetail(Number(listId));
  const renameDelete = useWordListRenameDelete(list, reload);
  const listHiding = useListHiding(list);
  const [editingEntry, setEditingEntry] = useState<WordListEntry | null>(null);
  const [editedMeanings, setEditedMeanings] = useState<string[]>([]);
  const [isSortVisible, setIsSortVisible] = useState(false);
  const selection = useWordSelection(reload);

  const startEditing = (entry: WordListEntry) => {
    setEditingEntry(entry);
    setEditedMeanings(definitionsForEntry(entry));
  };

  const finishEditing = async () => {
    if (editingEntry) await setEntryMeanings(editingEntry, editedMeanings);
    setEditingEntry(null);
  };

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
          { label: 'Remove list', onPress: () => void deleteList() },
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
  const automaticNote = isFilledAutomatically ? (
    <Text style={styles.empty}>{NEW_WORDS_NOTE}</Text>
  ) : null;
  const isEditorVisible = editingEntry !== null;
  const editorContent = editingEntry ? (
    <>
      <ChineseText
        text={editingEntry.word.headword}
        style={styles.editingCharacter}
        spokenReading={editingEntry.word.reading}
      />
      <Text style={styles.empty}>Meanings in this list only</Text>
      <MeaningsEditor meanings={editedMeanings} onChange={setEditedMeanings} />
    </>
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
    // New Words has no entries to edit or remove, so its rows open the word instead.
    const onPress = isFilledAutomatically ? () => openWord(item.word.id) : () => startEditing(item);
    const pressHint = isFilledAutomatically
      ? "Change this word's lists and learning level"
      : 'Edit meanings in this list';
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
        ListEmptyComponent={<Text style={styles.empty}>No words in this list yet.</Text>}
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
        <Text style={styles.sortTitle}>Sort word lists</Text>
        <Text style={styles.empty}>{SORT_HINT}</Text>
        <WordSortPicker {...sortChoices} />
      </InfoModal>
      <InfoModal isVisible={isEditorVisible} onClose={finishEditing} closeLabel="Save">
        {editorContent}
      </InfoModal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  sortTitle: {
    fontSize: fontSizes.title,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  entries: {
    gap: spacing.small,
    paddingBottom: spacing.large,
  },
  mismatchSummary: {
    fontSize: fontSizes.small,
    color: colors.warning,
  },
  empty: {
    fontSize: fontSizes.body,
    color: colors.textSecondary,
  },
  editingCharacter: {
    fontSize: fontSizes.flashcardPhrase,
    color: colors.textPrimary,
    textAlign: 'center',
  },
});
