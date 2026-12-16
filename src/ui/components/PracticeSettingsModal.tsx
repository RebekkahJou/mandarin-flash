import { StyleSheet, View } from 'react-native';

import type { CardFront } from '../../domain/cardFront';
import type { PracticeLevels } from '../../domain/practiceLevels';
import type { PracticeSetSize } from '../../domain/practiceSetBuilder';
import { PRACTICE_SET_SIZES } from '../../domain/practiceSetBuilder';
import { spacing } from '../theme';
import type { Choice } from './ChoiceChips';
import { ChoiceChips } from './ChoiceChips';
import { InfoButton } from './InfoButton';
import { InfoModal } from './InfoModal';
import { SectionTitle } from './SectionTitle';

const SET_SIZE_CHOICES: Choice<PracticeSetSize>[] = PRACTICE_SET_SIZES.map((size) => ({
  value: size,
  label: `${size}`,
}));

const SET_SIZE_TITLE = 'Cards per set';
const SET_SIZE_HINT =
  'How many cards a new practice set has. Each choice here starts from your defaults in "Settings" and changes the next sets only.';
const CARD_FRONT_TITLE = 'Language shown first';
const CARD_FRONT_HINT =
  'Showing English meanings first asks you to recall the word; tap the card to see it and its pronunciation. "Radicals" and "Zhuyin" cards always show their symbol first.';
const LEVELS_TITLE = 'Words to practice';

interface PracticeSettingsModalProps {
  isVisible: boolean;
  onClose: () => void;
  setSize: PracticeSetSize;
  onSelectSetSize: (size: PracticeSetSize) => void;
  cardFront: CardFront;
  /** Labelled for the language, e.g. "Show character first". */
  cardFrontChoices: readonly Choice<CardFront>[];
  onSelectCardFront: (front: CardFront) => void;
  levels: PracticeLevels;
  levelsChoices: readonly Choice<PracticeLevels>[];
  /** Explains the level choices. */
  levelsHint: string;
  onSelectLevels: (levels: PracticeLevels) => void;
}

/**
 * Cards per set, which language the card shows first and which levels, for the next set. Each
 * explanation sits behind an info button to keep the card short.
 */
export function PracticeSettingsModal({
  isVisible,
  onClose,
  setSize,
  onSelectSetSize,
  cardFront,
  cardFrontChoices,
  onSelectCardFront,
  levels,
  levelsChoices,
  levelsHint,
  onSelectLevels,
}: PracticeSettingsModalProps) {
  return (
    <InfoModal isVisible={isVisible} onClose={onClose} closeLabel="Done">
      <TitleWithInfo title={SET_SIZE_TITLE} hint={SET_SIZE_HINT} />
      <ChoiceChips choices={SET_SIZE_CHOICES} selectedValue={setSize} onSelect={onSelectSetSize} />
      <TitleWithInfo title={CARD_FRONT_TITLE} hint={CARD_FRONT_HINT} />
      <ChoiceChips
        choices={cardFrontChoices}
        selectedValue={cardFront}
        onSelect={onSelectCardFront}
      />
      <TitleWithInfo title={LEVELS_TITLE} hint={levelsHint} />
      <ChoiceChips choices={levelsChoices} selectedValue={levels} onSelect={onSelectLevels} />
    </InfoModal>
  );
}

interface TitleWithInfoProps {
  title: string;
  hint: string;
}

/** A section title with its explanation behind an info button. */
function TitleWithInfo({ title, hint }: TitleWithInfoProps) {
  return (
    <View style={styles.titleRow}>
      <SectionTitle title={title} />
      <InfoButton topic={title} text={hint} />
    </View>
  );
}

const styles = StyleSheet.create({
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.extraSmall,
  },
});
