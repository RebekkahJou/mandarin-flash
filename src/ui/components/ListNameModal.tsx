import { StyleSheet, Text, View } from 'react-native';

import { MAX_WORD_LIST_NAME_LENGTH } from '../../domain/wordListName';
import { spacing, textStyles } from '../theme';
import { CompactButton } from './CompactButton';
import { InfoModal } from './InfoModal';
import { PrimaryButton } from './PrimaryButton';
import { TextField } from './TextField';
import { PopupTitle } from './PopupTitle';

interface ListNameModalProps {
  isVisible: boolean;
  title: string;
  confirmLabel: string;
  name: string;
  onChangeName: (name: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
  /** Ready-made lists offered when creating one, e.g. Pronouns. Tapping one creates it. */
  suggestedNames?: readonly string[];
  onPickSuggestion?: (name: string) => void;
  /** False where only ready-made lists can be added (e.g. Parts of speech). */
  isNameEntryShown?: boolean;
  /** One more way to add lists, e.g. "Add topic word sets". */
  extraAction?: { label: string; onPress: () => void };
}

/** Asks for a word list name, when creating or renaming a list. */
export function ListNameModal({
  isVisible,
  title,
  confirmLabel,
  name,
  onChangeName,
  onConfirm,
  onCancel,
  suggestedNames = [],
  onPickSuggestion,
  isNameEntryShown = true,
  extraAction,
}: ListNameModalProps) {
  const hasSuggestions = suggestedNames.length > 0 && onPickSuggestion !== undefined;
  const suggestionsTitle = isNameEntryShown ? 'Or add a suggested list' : 'Add a suggested list';
  const suggestions = hasSuggestions ? (
    <View style={styles.suggestions}>
      <Text style={styles.suggestionsTitle}>{suggestionsTitle}</Text>
      <View style={styles.suggestionRow}>
        {suggestedNames.map((suggestedName) => (
          <CompactButton
            key={suggestedName}
            label={suggestedName}
            onPress={() => onPickSuggestion?.(suggestedName)}
            isOutlined
          />
        ))}
      </View>
    </View>
  ) : null;
  const nameEntry = isNameEntryShown ? (
    <>
      <TextField
        label="List name"
        value={name}
        onChangeText={onChangeName}
        onSubmitEditing={onConfirm}
        placeholder="e.g. Food, Travel, Chapter 3"
        maxLength={MAX_WORD_LIST_NAME_LENGTH}
        autoFocus
        returnKeyType="done"
      />
      <View style={styles.buttonRow}>
        <PrimaryButton label={confirmLabel} onPress={onConfirm} />
      </View>
    </>
  ) : null;
  const extraActionButton = extraAction ? (
    <View style={styles.buttonRow}>
      <PrimaryButton label={extraAction.label} onPress={extraAction.onPress} isOutlined />
    </View>
  ) : null;
  return (
    <InfoModal isVisible={isVisible} onClose={onCancel} closeLabel="Cancel">
      <PopupTitle title={title} />
      {nameEntry}
      {suggestions}
      {extraActionButton}
    </InfoModal>
  );
}

const styles = StyleSheet.create({
  buttonRow: {
    flexDirection: 'row',
  },
  suggestions: {
    gap: spacing.small,
  },
  suggestionsTitle: textStyles.hint,
  suggestionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.small,
  },
});
