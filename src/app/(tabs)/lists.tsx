import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import type { WordListSummary } from '../../data/repositories/wordListRepository';
import { hasNoAddedWords } from '../../domain/starterVocabulary';
import { WORD_BASICS_TITLE, isWordBasicsList } from '../../domain/wordList';
import { CompactButton } from '../../ui/components/CompactButton';
import { DraggableReorderList } from '../../ui/components/DraggableReorderList';
import { ListNameModal } from '../../ui/components/ListNameModal';
import { PrimaryButton } from '../../ui/components/PrimaryButton';
import { ScreenContainer } from '../../ui/components/ScreenContainer';
import { SectionTitle } from '../../ui/components/SectionTitle';
import { StarterVocabularyCard } from '../../ui/components/StarterVocabularyCard';
import { WordListRow } from '../../ui/components/WordListRow';
import { useStarterVocabulary } from '../../ui/hooks/useStarterVocabulary';
import { useWordListManagement } from '../../ui/hooks/useWordListManagement';
import { useWordListSummaries } from '../../ui/hooks/useWordListSummaries';
import { spacing } from '../../ui/theme';

function openList(wordListId: number) {
  router.push({ pathname: '/lists/[listId]', params: { listId: String(wordListId) } });
}

export default function WordListsScreen() {
  const { summaries, shownWordCount, refresh } = useWordListSummaries();
  const wordBasics = summaries.filter((summary) => isWordBasicsList(summary.list));
  const ownSummaries = summaries.filter((summary) => !isWordBasicsList(summary.list));
  const ownLists = ownSummaries.map((summary) => summary.list);
  const management = useWordListManagement(
    summaries.map((summary) => summary.list),
    refresh,
  );
  const starterVocabulary = useStarterVocabulary(() => void refresh());
  // Summaries are empty until they load; a profile always has lists, so that isn't "no words".
  const isProfileEmpty = summaries.length > 0 && hasNoAddedWords(summaries);
  const starterCard =
    isProfileEmpty && starterVocabulary.cardText ? (
      <StarterVocabularyCard
        text={starterVocabulary.cardText}
        isAdding={starterVocabulary.isAdding}
        onAdd={() => void starterVocabulary.addNextSet()}
      />
    ) : null;
  const reorderLabel = management.isReordering ? 'Done' : 'Reorder';

  const renderListRow = ({ list, length }: WordListSummary) => (
    <WordListRow
      key={list.id}
      name={list.name}
      wordCount={length}
      onPress={() => openList(list.id)}
    />
  );
  const listRows = management.isReordering ? (
    <DraggableReorderList
      items={ownLists}
      onReorder={(orderedIds) => void management.saveListOrder(orderedIds)}
      onDragStateChange={management.setIsDragging}
    />
  ) : (
    <View style={styles.lists}>{ownSummaries.map(renderListRow)}</View>
  );
  const wordBasicsSection =
    wordBasics.length > 0 ? (
      <>
        <SectionTitle title={WORD_BASICS_TITLE} />
        <View style={styles.lists}>{wordBasics.map(renderListRow)}</View>
      </>
    ) : null;
  const isScrollEnabled = !management.isDragging;

  return (
    <ScreenContainer isScrollable isScrollEnabled={isScrollEnabled}>
      <View style={styles.buttonRow}>
        <PrimaryButton label="Add words" onPress={() => router.push('/words/add-words')} />
      </View>
      <WordListRow
        name="All words"
        wordCount={shownWordCount}
        isFeatured
        onPress={() => router.push('/words')}
      />
      {starterCard}
      {wordBasicsSection}
      <View style={styles.listsHeader}>
        <View style={styles.listsTitle}>
          <SectionTitle title="Your lists" />
        </View>
        <CompactButton label={reorderLabel} onPress={management.toggleReordering} isOutlined />
        <CompactButton
          label="+"
          accessibilityLabel="New word list"
          onPress={management.openCreator}
        />
      </View>
      {listRows}

      <ListNameModal
        isVisible={management.isCreatorVisible}
        title="New word list"
        confirmLabel="Create list"
        name={management.newListName}
        onChangeName={management.setNewListName}
        onConfirm={() => void management.createList()}
        onCancel={management.closeCreator}
        suggestedNames={management.suggestedListNames}
        onPickSuggestion={(name) => void management.createSuggestedList(name)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  buttonRow: {
    flexDirection: 'row',
  },
  listsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.small,
  },
  listsTitle: {
    flex: 1,
  },
  lists: {
    gap: spacing.small,
  },
});
