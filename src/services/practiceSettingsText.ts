/** Text for Practice settings: the card front choices and the summary beside the button. */
import { CARD_FRONTS_IN_ORDER, CardFront } from '../domain/cardFront';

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

/** e.g. "20 cards, English meanings first". */
export function practiceSettingsSummary(
  setSize: number,
  front: CardFront,
  headwordName: string,
): string {
  return `${setSize} cards, ${frontName(front, headwordName)} first`;
}
