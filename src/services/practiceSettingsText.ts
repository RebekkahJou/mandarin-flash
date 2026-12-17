/** Text for Practice settings: card front and level choices, and the summary beside the button. */
import { CARD_FRONTS_IN_ORDER, CardFront } from '../domain/cardFront';
import { PRACTICE_LEVELS_IN_ORDER, PracticeLevels } from '../domain/practiceLevels';

const MEANINGS_NAME = 'English meanings';

function frontName(front: CardFront, headwordName: string): string {
  return front === CardFront.Word ? headwordName : MEANINGS_NAME;
}

/** "Show character first" and "Show English meanings first"; headwordName comes from the language. */
export function cardFrontChoices(headwordName: string): { value: CardFront; label: string }[] {
  return CARD_FRONTS_IN_ORDER.map((front) => ({
    value: front,
    label: `Show ${frontName(front, headwordName)} first`,
  }));
}

const PRACTICE_LEVELS_LABELS: Readonly<Record<PracticeLevels, string>> = {
  [PracticeLevels.All]: 'All levels',
  [PracticeLevels.ReinforcementOnly]: 'Reinforcement only',
};

export const PRACTICE_LEVELS_HINT =
  '"All levels" mixes "High practice", "Reinforcement" and "Retention" words. "Reinforcement only" practices the words you are still reinforcing. "New words" only has "High practice" words, so it is hidden with "Reinforcement only".';

export const PRACTICE_ALL_LEVELS_LABEL = 'Practice all levels';
export const CHOOSE_A_LIST_HINT = 'Choose a list to practice.';

/** What a practice set with no cards says, and whether practicing all levels would help. */
export interface EmptyPracticeText {
  title: string;
  message: string;
  canPracticeAllLevels: boolean;
}

/** With "Reinforcement only", other levels may still have words; otherwise the list is empty. */
export function emptyPracticeText(levels: PracticeLevels): EmptyPracticeText {
  if (levels === PracticeLevels.ReinforcementOnly) {
    return {
      title: 'No "Reinforcement" words in this list',
      message: 'Practice every level of this list instead, or go back and choose another list.',
      canPracticeAllLevels: true,
    };
  }
  return {
    title: 'No words to practice',
    message: 'Add words to this list to practice it.',
    canPracticeAllLevels: false,
  };
}

export function practiceLevelsChoices(): { value: PracticeLevels; label: string }[] {
  return PRACTICE_LEVELS_IN_ORDER.map((levels) => ({
    value: levels,
    label: PRACTICE_LEVELS_LABELS[levels],
  }));
}

/** e.g. "20 cards, English meanings first", then ", Reinforcement only" when narrowed. */
export function practiceSettingsSummary(
  setSize: number,
  front: CardFront,
  headwordName: string,
  levels: PracticeLevels = PracticeLevels.All,
): string {
  const summary = `${setSize} cards, ${frontName(front, headwordName)} first`;
  if (levels === PracticeLevels.All) return summary;
  return `${summary}, ${PRACTICE_LEVELS_LABELS[levels]}`;
}
