import { StyleSheet, Text } from 'react-native';

import type { CardFront } from '../../domain/cardFront';
import type { PracticeSetSize } from '../../domain/practiceSetBuilder';
import { PRACTICE_SET_SIZES } from '../../domain/practiceSetBuilder';
import { colors, fontSizes } from '../theme';
import type { Choice } from './ChoiceChips';
import { ChoiceChips } from './ChoiceChips';
import { InfoModal } from './InfoModal';
import { SectionTitle } from './SectionTitle';

const SET_SIZE_CHOICES: Choice<PracticeSetSize>[] = PRACTICE_SET_SIZES.map((size) => ({
  value: size,
  label: `${size}`,
}));

const CARD_FRONT_HINT =
  'Showing English meanings first asks you to recall the word; tap the card to see it and its pronunciation. Components and Zhuyin cards always show their symbol first.';
const DEFAULTS_HINT = 'The starting choices come from Settings.';

interface PracticeSettingsModalProps {
  isVisible: boolean;
  onClose: () => void;
  setSize: PracticeSetSize;
  onSelectSetSize: (size: PracticeSetSize) => void;
  cardFront: CardFront;
  /** Labelled for the language, e.g. "Show character first". */
  cardFrontChoices: readonly Choice<CardFront>[];
  onSelectCardFront: (front: CardFront) => void;
}

/** Cards per set and which side of the card shows first, for the next practice set. */
export function PracticeSettingsModal({
  isVisible,
  onClose,
  setSize,
  onSelectSetSize,
  cardFront,
  cardFrontChoices,
  onSelectCardFront,
}: PracticeSettingsModalProps) {
  return (
    <InfoModal isVisible={isVisible} onClose={onClose} closeLabel="Done">
      <SectionTitle title="Cards per set" />
      <ChoiceChips choices={SET_SIZE_CHOICES} selectedValue={setSize} onSelect={onSelectSetSize} />
      <SectionTitle title="Card front" />
      <Text style={styles.hint}>{CARD_FRONT_HINT}</Text>
      <ChoiceChips
        choices={cardFrontChoices}
        selectedValue={cardFront}
        onSelect={onSelectCardFront}
      />
      <Text style={styles.hint}>{DEFAULTS_HINT}</Text>
    </InfoModal>
  );
}

const styles = StyleSheet.create({
  hint: {
    fontSize: fontSizes.body,
    color: colors.textSecondary,
  },
});
