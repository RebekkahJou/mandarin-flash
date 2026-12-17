import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { withAddedMeaning } from '../../domain/meaningsEditing';
import {
  ENGLISH_FONT_FAMILY,
  MINIMUM_TOUCH_SIZE,
  colors,
  fontSizes,
  radii,
  spacing,
} from '../theme';
import { DraggableReorderList } from './DraggableReorderList';

interface MeaningsEditorProps {
  meanings: readonly string[];
  onChange: (meanings: string[]) => void;
  /** When given, meanings can be dragged into a new order; the screen stops scrolling meanwhile. */
  onDragStateChange?: (isDragging: boolean) => void;
}

/** An editable list of English meanings: remove any, type a new one, and maybe reorder them. */
export function MeaningsEditor({ meanings, onChange, onDragStateChange }: MeaningsEditorProps) {
  const [newMeaning, setNewMeaning] = useState('');

  const addMeaning = () => {
    const updated = withAddedMeaning(meanings, newMeaning);
    if (updated.length === meanings.length) return;
    onChange(updated);
    setNewMeaning('');
  };

  const removeMeaning = (meaning: string) => {
    onChange(meanings.filter((existing) => existing !== meaning));
  };

  // Rows are keyed by position, since a meaning's text is its only identity.
  const reorderItems = meanings.map((meaning, index) => ({ id: index, name: meaning }));
  const reorder = (orderedIds: number[]) =>
    onChange(orderedIds.flatMap((id) => meanings[id] ?? []));
  const removeAt = (id: number) => onChange(meanings.filter((_meaning, index) => index !== id));
  const reorderableRows = onDragStateChange ? (
    <DraggableReorderList
      items={reorderItems}
      onReorder={reorder}
      onDragStateChange={onDragStateChange}
      onRemove={removeAt}
      areNamesWrapped
    />
  ) : null;
  const fixedRows = onDragStateChange ? null : (
    <FixedMeaningRows meanings={meanings} onRemove={removeMeaning} />
  );

  return (
    <View style={styles.container}>
      {reorderableRows}
      {fixedRows}
      <TextInput
        value={newMeaning}
        onChangeText={setNewMeaning}
        onSubmitEditing={addMeaning}
        onBlur={addMeaning}
        placeholder="Add a meaning"
        placeholderTextColor={colors.textSecondary}
        returnKeyType="done"
        style={styles.input}
      />
    </View>
  );
}

interface FixedMeaningRowsProps {
  meanings: readonly string[];
  onRemove: (meaning: string) => void;
}

function FixedMeaningRows({ meanings, onRemove }: FixedMeaningRowsProps) {
  return (
    <>
      {meanings.map((meaning) => {
        const removeLabel = `Remove meaning ${meaning}`;
        return (
          <View key={meaning} style={styles.meaningRow}>
            <Text style={styles.meaning}>{meaning}</Text>
            <Pressable
              onPress={() => onRemove(meaning)}
              accessibilityRole="button"
              accessibilityLabel={removeLabel}
              style={styles.removeButton}
            >
              <Text style={styles.remove}>✕</Text>
            </Pressable>
          </View>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.small,
  },
  meaningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radii.small,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.medium,
    paddingVertical: spacing.small,
  },
  meaning: {
    flex: 1,
    fontFamily: ENGLISH_FONT_FAMILY,
    fontSize: fontSizes.body,
    color: colors.textPrimary,
  },
  removeButton: {
    minWidth: MINIMUM_TOUCH_SIZE,
    minHeight: MINIMUM_TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  remove: {
    fontSize: fontSizes.body,
    color: colors.textSecondary,
  },
  input: {
    fontFamily: ENGLISH_FONT_FAMILY,
    fontSize: fontSizes.body,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.controlBorder,
    borderRadius: radii.small,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.medium,
    paddingVertical: spacing.small,
  },
});
