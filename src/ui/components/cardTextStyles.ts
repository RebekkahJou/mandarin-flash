/** The sizes of a card's character, pronunciation and meanings, fitted to the card. */
import type { CardTextFit } from '../hooks/useCardTextFit';
import { fontSizes } from '../theme';

const SINGLE_CHARACTER_LENGTH = 1;
/**
 * The character's line height, as a share of its size. Fonts differ a lot in their own line
 * height (some leave a large gap below the character), so a fixed one keeps the character and
 * its answer spaced and centred the same way in every font.
 */
const CHARACTER_LINE_HEIGHT_RATIO = 1.2;
/**
 * The smallest each card text may shrink to at the Default card text size (larger text sizes
 * raise them), so long cards stay readable; past these the card scrolls.
 */
const MINIMUM_CARD_FONT_SIZES = {
  character: 40,
  phonetic: 20,
  meaning: fontSizes.body,
} as const;

export interface CardTextSizes {
  character: { fontSize: number; lineHeight: number };
  phonetic: { fontSize: number; letterSpacing: number };
  meaning: { fontSize: number; letterSpacing: number };
}

/** A single character shows bigger than a phrase; everything follows the card text size. */
export function cardTextSizes(textFit: CardTextFit, headword: string): CardTextSizes {
  const baseCharacterSize =
    [...headword].length <= SINGLE_CHARACTER_LENGTH
      ? fontSizes.flashcardCharacter
      : fontSizes.flashcardPhrase;
  const characterSize = textFit.fontSizeFor(baseCharacterSize, MINIMUM_CARD_FONT_SIZES.character);
  const phoneticSize = textFit.fontSizeFor(fontSizes.heading, MINIMUM_CARD_FONT_SIZES.phonetic);
  const meaningSize = textFit.fontSizeFor(fontSizes.cardMeaning, MINIMUM_CARD_FONT_SIZES.meaning);
  return {
    character: {
      fontSize: characterSize,
      lineHeight: Math.round(characterSize * CHARACTER_LINE_HEIGHT_RATIO),
    },
    phonetic: { fontSize: phoneticSize, letterSpacing: textFit.letterSpacingFor(phoneticSize) },
    meaning: { fontSize: meaningSize, letterSpacing: textFit.letterSpacingFor(meaningSize) },
  };
}
