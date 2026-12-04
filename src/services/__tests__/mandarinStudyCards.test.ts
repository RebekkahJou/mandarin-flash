/**
 * @jest-environment node
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';

import { WordListKind } from '../../domain/wordList';
import { toMainlandSimplified } from '../chineseConverter';
import { MANDARIN_COMPONENT_DETAILS } from '../languages/mandarinComponentDetails';
import { mandarinStudyCardDetails } from '../languages/mandarinStudyCards';
import { ZHUYIN_STUDY_CARDS } from '../languages/zhuyinStudyCards';

const asIs = (text: string) => text;
const NUMBERED_SYLLABLES = /^([a-z]+(:)?[1-5])( [a-z]+(:)?[1-5])*$/;

function componentCard(headword: string, reading: string, name: string, variant?: string) {
  return { headword, variant, reading, definitions: ['meaning', name] };
}

describe('Components cards', () => {
  it('reveal a short meaning, the full form, the name and examples', () => {
    const details = mandarinStudyCardDetails(
      componentCard('艹', 'cao3 zi4 tou2', '草字頭'),
      WordListKind.Components,
      asIs,
    );
    expect(details).toEqual({
      meaning: 'grass',
      fullForm: { text: '草', reading: 'cao3' },
      description: { text: '草字頭', reading: 'cao3 zi4 tou2' },
      examples: [
        { text: '花', reading: 'hua1' },
        { text: '草', reading: 'cao3' },
        { text: '茶', reading: 'cha2' },
      ],
    });
  });

  it('tell apart components that share a name reading or a character', () => {
    const lookUp = (headword: string, reading: string) =>
      mandarinStudyCardDetails(componentCard(headword, reading, ''), WordListKind.Components, asIs)
        ?.meaning;
    expect(lookUp('木', 'mu4 zi4 pang2')).toBe('tree');
    expect(lookUp('目', 'mu4 zi4 pang2')).toBe('eye');
    expect(lookUp('阝', 'zuo3 er3 pang2')).toBe('hill');
    expect(lookUp('阝', 'you4 er3 pang2')).toBe('city');
  });

  it('find a Simplified card through its Traditional variant and convert the examples', () => {
    const details = mandarinStudyCardDetails(
      componentCard('钅', 'jin1 zi4 pang2', '金字旁', '金'),
      WordListKind.Components,
      toMainlandSimplified,
    );
    expect(details?.meaning).toBe('metal');
    expect(details?.examples.map((example) => example.text)).toEqual(['钱', '银', '铁']);
  });

  it('have details for every curated component, with readings and 2–3 examples', () => {
    const file = readFileSync(
      path.join(__dirname, '..', '..', '..', 'scripts', 'data', 'mandarin-components.tsv'),
      'utf8',
    );
    const rows = file.trim().split(/\r?\n/).slice(1);
    expect(Object.keys(MANDARIN_COMPONENT_DETAILS)).toHaveLength(rows.length);
    for (const row of rows) {
      const [component, , , reading] = row.split('\t');
      const detail = MANDARIN_COMPONENT_DETAILS[`${component}|${reading}`];
      expect(detail).toBeDefined();
      expect(detail.fullFormReading).toMatch(NUMBERED_SYLLABLES);
      expect(detail.examples.length).toBeGreaterThanOrEqual(2);
      expect(detail.examples.length).toBeLessThanOrEqual(3);
      for (const [, exampleReading] of detail.examples) {
        expect(exampleReading).toMatch(NUMBERED_SYLLABLES);
      }
    }
  });
});

describe('Zhuyin cards', () => {
  it('reveal the sound and everyday example words', () => {
    const details = mandarinStudyCardDetails(
      { headword: 'ㄅ', reading: 'ba1', definitions: [] },
      WordListKind.ScriptStudy,
      asIs,
    );
    expect(details?.soundLabel).toBe('b');
    expect(details?.examples[1]).toEqual({ text: '爸爸', reading: 'ba4 ba5' });
  });

  it('give every symbol and tone 2–3 examples with readings', () => {
    for (const card of ZHUYIN_STUDY_CARDS) {
      expect(card.examples.length).toBeGreaterThanOrEqual(2);
      expect(card.examples.length).toBeLessThanOrEqual(3);
      for (const [, reading] of card.examples) expect(reading).toMatch(NUMBERED_SYLLABLES);
    }
  });
});

describe('other cards', () => {
  it('have no special details', () => {
    expect(
      mandarinStudyCardDetails(
        { headword: '走', reading: 'zou3', definitions: ['to walk'] },
        WordListKind.General,
        asIs,
      ),
    ).toBeNull();
  });
});
