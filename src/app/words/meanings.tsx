import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { mayNeedScrolling } from '../../domain/meaningsEditing';
import { ChineseText } from '../../ui/components/ChineseText';
import { CompactButton } from '../../ui/components/CompactButton';
import { MeaningsEditor } from '../../ui/components/MeaningsEditor';
import { PhoneticText } from '../../ui/components/PhoneticText';
import { PrimaryButton } from '../../ui/components/PrimaryButton';
import { ScreenContainer } from '../../ui/components/ScreenContainer';
import { SectionTitle } from '../../ui/components/SectionTitle';
import { useWordMeaningsEditor } from '../../ui/hooks/useWordMeaningsEditor';
import {
  ENGLISH_FONT_FAMILY,
  MINIMUM_TOUCH_SIZE,
  colors,
  fontSizes,
  radii,
  spacing,
} from '../../ui/theme';

const SHOWN_MEANINGS_HINT =
  'Cards show these meanings in this order. Drag ☰ to reorder, ✕ to remove, or type your own.';
const SCROLLING_NOTE =
  'More than three meanings may not fit on a card, so some cards will need scrolling.';
const OTHER_MEANINGS_HINT = 'Tap + to show a meaning on cards too.';

export default function EditMeaningsScreen() {
  const { wordId } = useLocalSearchParams<{ wordId: string }>();
  const editor = useWordMeaningsEditor(Number(wordId));
  const [isDragging, setIsDragging] = useState(false);
  if (!editor.word) return <ScreenContainer>{null}</ScreenContainer>;

  const scrollingNote = mayNeedScrolling(editor.meanings) ? (
    <Text style={styles.note}>{SCROLLING_NOTE}</Text>
  ) : null;
  const otherMeaningRows = editor.otherMeanings.map((meaning) => {
    const addLabel = `Show ${meaning} on cards`;
    return (
      <View key={meaning} style={styles.otherRow}>
        <Text style={styles.otherMeaning}>{meaning}</Text>
        <CompactButton
          label="+"
          accessibilityLabel={addLabel}
          onPress={() => editor.addMeaning(meaning)}
          isOutlined
        />
      </View>
    );
  });
  const isScrollEnabled = !isDragging;
  const isSaveDisabled = !editor.canSave;
  const otherMeaningsSection =
    editor.otherMeanings.length > 0 ? (
      <>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitle}>
            <SectionTitle title="More from the dictionary" />
          </View>
          <CompactButton label="Add all" onPress={editor.addAllMeanings} isOutlined />
        </View>
        <Text style={styles.hint}>{OTHER_MEANINGS_HINT}</Text>
        {otherMeaningRows}
      </>
    ) : null;

  return (
    <ScreenContainer isScrollable isScrollEnabled={isScrollEnabled}>
      <ChineseText text={editor.word.headword} style={styles.character} />
      <PhoneticText numberedPinyin={editor.word.reading} style={styles.phonetic} />

      <SectionTitle title="Shown on cards" />
      <Text style={styles.hint}>{SHOWN_MEANINGS_HINT}</Text>
      <MeaningsEditor
        meanings={editor.meanings}
        onChange={editor.setMeanings}
        onDragStateChange={setIsDragging}
      />
      {scrollingNote}

      {otherMeaningsSection}

      <View style={styles.buttonRow}>
        <PrimaryButton
          label="Save meanings"
          onPress={() => void editor.save()}
          isDisabled={isSaveDisabled}
        />
        <PrimaryButton label="Cancel" onPress={() => router.back()} isOutlined />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  character: {
    fontSize: fontSizes.flashcardPhrase,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  phonetic: {
    fontSize: fontSizes.title,
    color: colors.phonetic,
    textAlign: 'center',
  },
  hint: {
    fontSize: fontSizes.body,
    color: colors.textSecondary,
  },
  note: {
    fontSize: fontSizes.body,
    color: colors.textPrimary,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.small,
  },
  sectionTitle: {
    flex: 1,
  },
  otherRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.small,
    minHeight: MINIMUM_TOUCH_SIZE,
    borderRadius: radii.small,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingLeft: spacing.medium,
    paddingRight: spacing.small,
    paddingVertical: spacing.extraSmall,
  },
  otherMeaning: {
    flex: 1,
    fontFamily: ENGLISH_FONT_FAMILY,
    fontSize: fontSizes.body,
    color: colors.textPrimary,
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.small,
  },
});
