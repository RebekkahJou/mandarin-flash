import { StyleSheet, Text } from 'react-native';

import type { FrequencyTier } from '../../domain/frequencyTier';
import { FREQUENCY_TIERS_IN_ORDER } from '../../domain/frequencyTier';
import { LEARNING_LEVEL_LABELS } from '../../services/learningLevelText';
import { textStyles } from '../theme';
import { InfoModal } from './InfoModal';
import { PrimaryButton } from './PrimaryButton';
import { PopupTitle } from './PopupTitle';

interface LevelPickerModalProps {
  isVisible: boolean;
  /** Says which words move, e.g. "Change level of 3 words". */
  title: string;
  onChoose: (tier: FrequencyTier) => void;
  onClose: () => void;
}

const LEVEL_NOTE = 'Moving a word to another level restarts its practice stats.';

/** One button per learning level, for moving several selected words at once. */
export function LevelPickerModal({ isVisible, title, onChoose, onClose }: LevelPickerModalProps) {
  return (
    <InfoModal isVisible={isVisible} onClose={onClose} closeLabel="Cancel">
      <PopupTitle title={title} />
      <Text style={styles.note}>{LEVEL_NOTE}</Text>
      {FREQUENCY_TIERS_IN_ORDER.map((tier) => (
        <PrimaryButton
          key={tier}
          label={LEARNING_LEVEL_LABELS[tier]}
          onPress={() => onChoose(tier)}
        />
      ))}
    </InfoModal>
  );
}

const styles = StyleSheet.create({
  note: textStyles.hint,
});
