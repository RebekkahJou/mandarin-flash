import { CardFront } from '../../domain/cardFront';
import { PracticeLevels } from '../../domain/practiceLevels';
import {
  cardFrontChoices,
  emptyPracticeText,
  practiceLevelsChoices,
  practiceSettingsSummary,
} from '../practiceSettingsText';

describe('practice settings text', () => {
  it('names the word side after the language', () => {
    expect(cardFrontChoices('character')).toEqual([
      { value: CardFront.Word, label: 'Show character first' },
      { value: CardFront.Meanings, label: 'Show English meanings first' },
    ]);
    expect(cardFrontChoices('German word')[0].label).toBe('Show German word first');
  });

  it('sums up the set size and card front', () => {
    expect(practiceSettingsSummary(20, CardFront.Word, 'character')).toBe(
      '20 cards, character first',
    );
    expect(practiceSettingsSummary(40, CardFront.Meanings, 'character')).toBe(
      '40 cards, English meanings first',
    );
  });

  it('offers all levels or Reinforcement only, and names a narrowed set in the summary', () => {
    expect(practiceLevelsChoices().map((choice) => choice.label)).toEqual([
      'All levels',
      'Reinforcement only',
    ]);
    expect(
      practiceSettingsSummary(20, CardFront.Word, 'character', PracticeLevels.ReinforcementOnly),
    ).toBe('20 cards, character first, Reinforcement only');
    expect(practiceSettingsSummary(20, CardFront.Word, 'character', PracticeLevels.All)).toBe(
      '20 cards, character first',
    );
  });

  it('offers all levels when Reinforcement only finds nothing', () => {
    expect(emptyPracticeText(PracticeLevels.ReinforcementOnly).canPracticeAllLevels).toBe(true);
    expect(emptyPracticeText(PracticeLevels.ReinforcementOnly).title).toContain('Reinforcement');
  });

  it('asks for words when a list has none to practice', () => {
    const text = emptyPracticeText(PracticeLevels.All);
    expect(text.canPracticeAllLevels).toBe(false);
    expect(text.message).toBe('Add words to this list to practice it.');
  });
});
