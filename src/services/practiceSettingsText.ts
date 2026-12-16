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
  '"All levels" mixes "High practice", "Reinforcement" and "Retention" words. "Reinforcement only" practices the words you are still reinforcing. "New words" always uses all levels.';

export const NO_REINFORCEMENT_WORDS_MESSAGE =
  'This list has no "Reinforcement" words yet. Choose "All levels" in "Practice settings" to practice it.';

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
