import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import type { WordListSummary } from '../../data/repositories/wordListRepository';
import { hasNoAddedWords } from '../../domain/starterVocabulary';
import { LIST_SECTION_TITLES, ListSection, canAddListsIn } from '../../domain/listSections';
import { CompactButton } from '../../ui/components/CompactButton';
import { DraggableReorderList } from '../../ui/components/DraggableReorderList';
import { ListNameModal } from '../../ui/components/ListNameModal';
import { PrimaryButton } from '../../ui/components/PrimaryButton';
import { ScreenContainer } from '../../ui/components/ScreenContainer';
import { SectionNav } from '../../ui/components/SectionNav';
import { SectionTitle } from '../../ui/components/SectionTitle';
import { StarterVocabularyCard } from '../../ui/components/StarterVocabularyCard';
import { WordListRow } from '../../ui/components/WordListRow';
import { WordSetsModal } from '../../ui/components/WordSetsModal';
import { useListSections } from '../../ui/hooks/useListSections';
import { useStarterVocabulary } from '../../ui/hooks/useStarterVocabulary';
import { useWordListManagement } from '../../ui/hooks/useWordListManagement';
import { useWordListSummaries } from '../../ui/hooks/useWordListSummaries';
import { useWordSets } from '../../ui/hooks/useWordSets';
import { spacing, textStyles } from '../../ui/theme';

/** With one list there's nothing to reorder, so Reorder is left out. */
const MINIMUM_LISTS_TO_REORDER = 2;

function openList(wordListId: number) {
  router.push({ pathname: '/lists/[listId]', params: { listId: String(wordListId) } });
}

export default function WordListsScreen() {
  const { summaries, shownWordCount, refresh } = useWordListSummaries();
  const sections = useListSections(summaries);
  const sectionLists = sections.itemsInSection.map((summary) => summary.list);
  const management = useWordListManagement(
    summaries.map((summary) => summary.list),
    refresh,
    sections.section,
  );
  const wordSets = useWordSets(() => void refresh());
  const openWordSets = () => {
    management.closeCreator();
    wordSets.open();
  };
  const isTopicSection = sections.section === ListSection.TopicWords;
  const wordSetsAction = isTopicSection
    ? { label: 'Add topic word sets', onPress: openWordSets }
    : undefined;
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
  // Filled while reordering, so it's clear the screen is in a mode.
  const isReorderButtonOutlined = !management.isReordering;
  // Done stays while reordering, even after switching to a section with one list.
  const canReorder = management.isReordering || sectionLists.length >= MINIMUM_LISTS_TO_REORDER;
  const reorderButton = canReorder ? (
    <View style={styles.reorderRow}>
      <CompactButton
        label={reorderLabel}
        onPress={management.toggleReordering}
        isOutlined={isReorderButtonOutlined}
      />
    </View>
  ) : null;
  const reorderHint = management.isReordering ? (
    <Text style={styles.hint}>Drag ☰ to reorder the lists in this section.</Text>
  ) : null;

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
      items={sectionLists}
      onReorder={(orderedIds) => void management.saveListOrder(orderedIds)}
      onDragStateChange={management.setIsDragging}
    />
  ) : (
    <View style={styles.lists}>{sections.itemsInSection.map(renderListRow)}</View>
  );
  const sectionTitle = sections.section ? LIST_SECTION_TITLES[sections.section] : '';
  const sectionNav =
    sections.hasSeveralSections && sections.section ? (
      <SectionNav
        items={sections.navItems}
        selectedSection={sections.section}
        onSelect={sections.selectSection}
      />
    ) : null;
  const newListButton =
    sections.section && canAddListsIn(sections.section) ? (
      <CompactButton
        label="+ New list"
        accessibilityLabel="New word list"
        onPress={management.openCreator}
      />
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
      <View style={styles.sectionArea}>
        {sectionNav}
        <View style={styles.sectionLists}>
          {reorderButton}
          <View style={styles.listsHeader}>
            <View style={styles.listsTitle}>
              <SectionTitle title={sectionTitle} />
            </View>
            {newListButton}
          </View>
          {reorderHint}
          {listRows}
        </View>
      </View>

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
        isNameEntryShown={management.canNameLists}
        extraAction={wordSetsAction}
      />
      <WordSetsModal {...wordSets.modal} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  buttonRow: {
    flexDirection: 'row',
  },
  sectionArea: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.medium,
  },
  sectionLists: {
    flex: 1,
    gap: spacing.small,
  },
  listsHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.small,
  },
  hint: textStyles.hint,
  reorderRow: {
    flexDirection: 'row',
  },
  // Grows but never shrinks below its text, so at large text "+ New list" wraps underneath
  // instead of squeezing the title mid-word.
  listsTitle: {
    flexGrow: 1,
  },
  lists: {
    gap: spacing.small,
  },
});
