import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import type { LayoutChangeEvent, ScrollViewInstance } from 'react-native';
import { AccessibilityInfo, ScrollView, StyleSheet, Text, View } from 'react-native';

import { listsForAddingWords } from '../../domain/newWordsList';
import { PhotoSource } from '../../services/photoTextReader';
import { FIND_IN_PHOTO } from '../../services/sharedText';
import { MAX_SEARCHED_TEXT_LENGTH } from '../../services/textWordFinder';
import {
  addFoundWordsButtonLabel,
  foundWordsNotes,
  foundWordsSummary,
} from '../../services/textWordFinderText';
import { CheckableWordRows } from '../../ui/components/CheckableWordRows';
import { ListPickerModal } from '../../ui/components/ListPickerModal';
import { PrimaryButton } from '../../ui/components/PrimaryButton';
import { ScreenContainer } from '../../ui/components/ScreenContainer';
import { TextField, TextFieldSize } from '../../ui/components/TextField';
import { useIsReduceMotionEnabled } from '../../ui/hooks/useIsReduceMotionEnabled';
import { useFindWordsInText } from '../../ui/hooks/useFindWordsInText';
import { usePhotoTextReader } from '../../ui/hooks/usePhotoTextReader';
import { useWordLists } from '../../ui/hooks/useWordLists';
import { colors, spacing, textStyles } from '../../ui/theme';

const INTRO =
  'Paste or type text, such as a menu, a sign or a message, to see the dictionary words in it.';
const PHOTO_INTRO =
  'Choose or take a photo of a menu, a sign or a page to see the dictionary words in it. Check the text read from the photo, and fix any mistakes, before finding words.';
const PHOTO_TITLE = 'Find words in a photo';
const TEXT_INPUT_LINES = 4;
const TEXT_INPUT_MIN_HEIGHT = 120;
/** Long pasted text scrolls inside the box, so the results below stay near. */
const TEXT_INPUT_MAX_HEIGHT = 200;

function summaryTextFor(search: Parameters<typeof foundWordsSummary>[0] | null): string | null {
  return search ? foundWordsSummary(search) : null;
}

/**
 * Brings new results into view (they start below the text box) and reads their summary out, since
 * on a phone they'd otherwise appear off screen.
 */
function useScrollToResults(hasResults: boolean, summary: string | null) {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [resultsTop, setResultsTop] = useState<number | null>(null);
  const isReduceMotionEnabled = useIsReduceMotionEnabled();
  useEffect(() => {
    if (!hasResults || resultsTop === null) return;
    scrollRef.current?.scrollTo({ y: resultsTop, animated: !isReduceMotionEnabled });
    if (summary) AccessibilityInfo.announceForAccessibility(summary);
  }, [hasResults, resultsTop, summary, isReduceMotionEnabled]);
  return {
    scrollRef,
    onResultsLayout: (event: LayoutChangeEvent) => setResultsTop(event.nativeEvent.layout.y),
  };
}

/**
 * Finds the dictionary words in pasted text, or in text read from a photo (with the source param),
 * so the user can add the ones they need.
 */
export default function FindInTextScreen() {
  const { source } = useLocalSearchParams<{ source?: string }>();
  const { lists } = useWordLists();
  const addableLists = listsForAddingWords(lists);
  const finder = useFindWordsInText(addableLists);
  const photoReader = usePhotoTextReader(finder.changeText);
  const isFromPhoto = source === FIND_IN_PHOTO && photoReader.canRead;
  const { scrollRef, onResultsLayout } = useScrollToResults(
    finder.search !== null,
    summaryTextFor(finder.search),
  );
  const intro = isFromPhoto ? PHOTO_INTRO : INTRO;
  const screenOptions = isFromPhoto ? { title: PHOTO_TITLE } : {};
  const photoButtons = isFromPhoto ? (
    <View style={styles.buttonRow}>
      <PrimaryButton
        label="Choose a photo"
        onPress={() => void photoReader.readFrom(PhotoSource.Library)}
        isDisabled={photoReader.isReading}
        isOutlined
      />
      <PrimaryButton
        label="Take a photo"
        onPress={() => void photoReader.readFrom(PhotoSource.Camera)}
        isDisabled={photoReader.isReading}
        isOutlined
      />
    </View>
  ) : null;
  const readingNote = photoReader.isReading ? (
    <Text style={styles.hint}>Reading the photo…</Text>
  ) : null;
  const isFindDisabled = finder.isBusy || finder.text.trim().length === 0;
  const findLabel = finder.isFinding ? 'Finding words…' : 'Find words';
  const isAddDisabled = finder.isBusy || finder.checkedCount === 0;
  const addLabel = addFoundWordsButtonLabel(finder.checkedCount);
  const summary = finder.search ? foundWordsSummary(finder.search) : '';
  const notes = finder.search ? foundWordsNotes(finder.search) : [];
  const noteLines = notes.map((note) => (
    <Text key={note} style={styles.hint}>
      {note}
    </Text>
  ));
  const resultsSection = finder.search ? (
    <View style={styles.results} onLayout={onResultsLayout}>
      <Text style={styles.summary}>{summary}</Text>
      {noteLines}
      <CheckableWordRows
        words={finder.words}
        uncheckedKeys={finder.uncheckedKeys}
        onToggle={finder.toggleWord}
      />
    </View>
  ) : null;
  // Pinned while there are results, so Add is in reach however long the list is.
  const addFooter = finder.search ? (
    <View style={styles.footer}>
      <PrimaryButton label={addLabel} onPress={finder.listPicker.open} isDisabled={isAddDisabled} />
    </View>
  ) : null;

  return (
    <ScreenContainer>
      <Stack.Screen options={screenOptions} />
      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.hint}>{intro}</Text>
        {photoButtons}
        {readingNote}
        <TextField
          label="Text to search"
          size={TextFieldSize.Large}
          fieldStyle={styles.textInput}
          value={finder.text}
          onChangeText={finder.changeText}
          placeholder="e.g. 我要一碗牛肉麵"
          maxLength={MAX_SEARCHED_TEXT_LENGTH}
          numberOfLines={TEXT_INPUT_LINES}
          textAlignVertical="top"
          multiline
          scrollEnabled
          autoCorrect={false}
        />
        <View style={styles.buttonRow}>
          <PrimaryButton
            label={findLabel}
            onPress={() => void finder.findWords()}
            isDisabled={isFindDisabled}
          />
        </View>
        {resultsSection}
      </ScrollView>
      {addFooter}

      <ListPickerModal
        isVisible={finder.listPicker.isVisible}
        lists={addableLists}
        selectedListIds={finder.listPicker.selectedListIds}
        onToggle={finder.listPicker.toggleList}
        onClose={finder.listPicker.confirm}
        onDismiss={finder.listPicker.cancel}
        closeLabel="Add words"
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  scrollContent: {
    gap: spacing.medium,
    paddingBottom: spacing.medium,
  },
  results: {
    gap: spacing.medium,
  },
  footer: {
    flexDirection: 'row',
    paddingTop: spacing.small,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  textInput: {
    minHeight: TEXT_INPUT_MIN_HEIGHT,
    maxHeight: TEXT_INPUT_MAX_HEIGHT,
  },
  summary: textStyles.body,
  hint: textStyles.hint,
  buttonRow: {
    flexDirection: 'row',
    gap: spacing.small,
  },
});
