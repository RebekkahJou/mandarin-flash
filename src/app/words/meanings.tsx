import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { mayNeedScrolling } from '../../domain/meaningsEditing';
import { ChineseText } from '../../ui/components/ChineseText';
import { CompactButton } from '../../ui/components/CompactButton';
import { MeaningsEditor } from '../../ui/components/MeaningsEditor';
import { PhoneticText } from '../../ui/components/PhoneticText';
import { PrimaryButton } from '../../ui/components/PrimaryButton';
import { ScreenContainer } from '../../ui/components/ScreenContainer';
import { SectionTitle } from '../../ui/components/SectionTitle';
import { WordGoneState } from '../../ui/components/WordGoneState';
import { useWordMeaningsEditor } from '../../ui/hooks/useWordMeaningsEditor';
import {
  ENGLISH_FONT_FAMILY,
  MINIMUM_TOUCH_SIZE,
  colors,
  fontSizes,
  radii,
  ripples,
  spacing,
  textStyles,
} from '../../ui/theme';

const SHOWN_MEANINGS_HINT =
  'Cards show these meanings in this order. Drag ☰ to reorder, ✕ to remove, or type your own.';
const SCROLLING_NOTE =
  'More than three meanings may not fit on a card, so some cards will need scrolling.';
const OTHER_MEANINGS_HINT = 'Tap a meaning to show it on cards too.';

export default function EditMeaningsScreen() {
  const { wordId } = useLocalSearchParams<{ wordId: string }>();
  const editor = useWordMeaningsEditor(Number(wordId));
  const [isDragging, setIsDragging] = useState(false);
  if (!editor.word) {
    return (
      <ScreenContainer>
        <WordGoneState isLoaded={editor.isLoaded} onBack={() => router.back()} />
      </ScreenContainer>
    );
  }

  const scrollingNote = mayNeedScrolling(editor.meanings) ? (
    <Text style={styles.note}>{SCROLLING_NOTE}</Text>
  ) : null;
  // The whole row adds the meaning; the "+" is its visible sign.
  const otherMeaningRows = editor.otherMeanings.map((meaning) => {
    const addLabel = `Show ${meaning} on cards`;
    return (
      <Pressable
        key={meaning}
        style={styles.otherRow}
        onPress={() => editor.addMeaning(meaning)}
        android_ripple={ripples.onSurface}
        accessibilityRole="button"
        accessibilityLabel={addLabel}
      >
        <Text style={styles.otherMeaning}>{meaning}</Text>
        <Text style={styles.addSign}>+</Text>
      </Pressable>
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
    <ScreenContainer>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        scrollEnabled={isScrollEnabled}
      >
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
      </ScrollView>

      {/* Pinned, so Save stays in reach after "Add all" makes the list long. */}
      <View style={styles.footer}>
        <PrimaryButton label="Cancel" onPress={() => router.back()} isOutlined />
        <PrimaryButton
          label="Save meanings"
          onPress={() => void editor.save()}
          isDisabled={isSaveDisabled}
        />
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
  hint: textStyles.hint,
  note: textStyles.body,
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.small,
  },
  sectionTitle: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    gap: spacing.medium,
    paddingBottom: spacing.medium,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.small,
    paddingTop: spacing.small,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  addSign: {
    minWidth: MINIMUM_TOUCH_SIZE,
    textAlign: 'center',
    fontSize: fontSizes.title,
    fontWeight: '700',
    color: colors.primary,
  },
  // Cerulean-edged, since the whole row is a button.
  otherRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.small,
    minHeight: MINIMUM_TOUCH_SIZE,
    borderRadius: radii.small,
    borderWidth: 1,
    borderColor: colors.primary,
    overflow: 'hidden',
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
});
