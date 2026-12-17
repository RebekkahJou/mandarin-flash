import { StyleSheet, View } from 'react-native';

import type { WordList } from '../../domain/wordList';
import { spacing } from '../theme';
import { InfoButton } from './InfoButton';
import { InfoModal } from './InfoModal';
import { ListCheckboxes } from './ListCheckboxes';
import { PopupTitle } from './PopupTitle';

const DEFAULT_TITLE = 'Add to which lists?';

interface ListPickerModalProps {
  isVisible: boolean;
  lists: readonly WordList[];
  selectedListIds: ReadonlySet<number>;
  onToggle: (wordListId: number) => void;
  onClose: () => void;
  title?: string;
  closeLabel?: string;
  onDismiss?: () => void;
  /** An explanation behind an info button beside the title, e.g. what a CSV file holds. */
  info?: { topic: string; text: string };
}

/** Multi-select of the lists new words should be added to. */
export function ListPickerModal({
  isVisible,
  lists,
  selectedListIds,
  onToggle,
  onClose,
  title = DEFAULT_TITLE,
  closeLabel = 'Done',
  onDismiss,
  info,
}: ListPickerModalProps) {
  const titleRow = info ? (
    <View style={styles.titleRow}>
      <View style={styles.title}>
        <PopupTitle title={title} />
      </View>
      <InfoButton topic={info.topic} text={info.text} />
    </View>
  ) : (
    <PopupTitle title={title} />
  );
  return (
    <InfoModal
      isVisible={isVisible}
      onClose={onClose}
      closeLabel={closeLabel}
      onDismiss={onDismiss}
    >
      {titleRow}
      <ListCheckboxes
        lists={lists}
        selectedListIds={selectedListIds}
        onToggle={(list) => onToggle(list.id)}
      />
    </InfoModal>
  );
}

const styles = StyleSheet.create({
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.extraSmall,
  },
  title: {
    flexShrink: 1,
  },
});
