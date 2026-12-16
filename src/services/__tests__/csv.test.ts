import { FrequencyTier } from '../../domain/frequencyTier';
import { GeneralWordList } from '../../domain/generalWordList';
import { PartOfSpeech } from '../../domain/partOfSpeech';
import { PartOfSpeechWordList } from '../../domain/partOfSpeechWordList';
import { makeWord } from '../../domain/__tests__/testWords';
import { buildWordListCsv, csvFileNameForList, escapeFormulaCell } from '../csvExport';
import {
  CsvTooLargeError,
  MAX_CSV_BYTES,
  describeImportPlans,
  describeSavedImport,
  parseWordCsv,
  planCsvImport,
} from '../csvImport';
import { csvImportHelp } from '../csvFormat';
import type { DictionaryEntry } from '../dictionaryLookup';
import { UNKNOWN_ADDED_AT_MS } from '../../domain/word';
import { mandarinTraditionalBundle as mandarin } from '../languages/mandarinTraditionalBundle';

const RELIABLE = [PartOfSpeech.Noun, PartOfSpeech.Verb, PartOfSpeech.Adjective];

const generalList = new GeneralWordList({ id: 1, profileId: 1, name: 'General vocabulary' });

const dictionary: Record<string, DictionaryEntry[]> = {
  軟體: [
    {
      headword: '軟體',
      variant: '软体',
      reading: 'ruan3 ti3',
      definitionCandidates: [{ text: '(Tw) software', partsOfSpeech: ['noun'] }],
    },
  ],
};
const lookUp = async (headword: string) => dictionary[headword] ?? [];

describe('parseWordCsv', () => {
  it('reads columns by header name in any order', () => {
    const parsed = parseWordCsv('pinyin,character,meaning\nnǐ hǎo,你好,hello', mandarin);
    expect(parsed.rows).toEqual([
      {
        rowNumber: 2,
        headword: '你好',
        meanings: ['hello'],
        reading: 'ni3 hao3',
        frequencyTier: FrequencyTier.HighIncidence,
      },
    ]);
  });

  it('accepts the generic word and reading headers, in any case', () => {
    for (const header of ['word,meaning,reading', 'Headword,Meaning,Reading']) {
      const parsed = parseWordCsv(
        `${header}
走,to walk,zou3`,
        mandarin,
      );
      expect(parsed.rows).toEqual([
        {
          rowNumber: 2,
          headword: '走',
          meanings: ['to walk'],
          reading: 'zou3',
          frequencyTier: FrequencyTier.HighIncidence,
        },
      ]);
    }
  });

  it('treats a first row that names no headword column as data', () => {
    const parsed = parseWordCsv('走,meaning,reading', mandarin);
    expect(parsed.rows).toHaveLength(1);
    expect(parsed.rows[0].headword).toBe('走');
  });

  it('uses the export order (character, meaning, pinyin) when there is no header', () => {
    const parsed = parseWordCsv('走,to walk / to go,zou3', mandarin);
    expect(parsed.rows[0]).toMatchObject({ meanings: ['to walk', 'to go'], reading: 'zou3' });
  });

  it('reports rows without Chinese characters as invalid', () => {
    const parsed = parseWordCsv('character,meaning\nhello,world\n好,good', mandarin);
    expect(parsed.invalidRowNumbers).toEqual([2]);
    expect(parsed.rows).toHaveLength(1);
  });

  it('rejects files over the size limit', () => {
    expect(() => parseWordCsv('好', mandarin, MAX_CSV_BYTES + 1)).toThrow(CsvTooLargeError);
  });
});

describe('time added', () => {
  it('reads dates and dates with times, and ignores empty or unreadable cells', () => {
    const csv = 'character,added\n我,2026-11-20\n你,2026-11-20T08:15:00Z\n他,\n她,soon';
    const times = parseWordCsv(csv, mandarin).rows.map((row) => row.addedAtMs);
    expect(times).toEqual([
      Date.UTC(2026, 10, 20),
      Date.UTC(2026, 10, 20, 8, 15),
      undefined,
      undefined,
    ]);
  });

  it('gives imported words without a time added an old time', async () => {
    const parsed = parseWordCsv('character,meaning,added\n軟體,software,\n', mandarin);
    const plan = await planCsvImport(parsed, generalList, new Set(), lookUp, RELIABLE);
    expect(plan.wordsToAdd[0].addedAtMs).toBe(UNKNOWN_ADDED_AT_MS);
  });
});

describe('planCsvImport', () => {
  it('converts to Traditional, fills missing meanings and skips duplicates', async () => {
    const parsed = parseWordCsv('character\n软件\n學生\n軟體', mandarin);
    const plan = await planCsvImport(parsed, generalList, new Set(['學生']), lookUp, RELIABLE);
    expect(plan.wordsToAdd).toEqual([
      {
        headword: '軟體',
        variant: '软体',
        reading: 'ruan3 ti3',
        definitions: ['(Tw) software'],
        addedAtMs: UNKNOWN_ADDED_AT_MS,
        frequencyTier: FrequencyTier.HighIncidence,
      },
    ]);
    expect(plan.skippedDuplicates).toEqual(['學生', '軟體']);
  });

  it('reports words with no meaning in the file or the dictionary', async () => {
    const plan = await planCsvImport(
      parseWordCsv('character\n㐀', mandarin),
      generalList,
      new Set(),
      lookUp,
      RELIABLE,
    );
    expect(plan.unknownCharacters).toEqual(['㐀']);
    expect(plan.wordsToAdd).toHaveLength(0);
  });
});

describe('describeImportPlans', () => {
  it('summarizes each list once and the shared problems once', async () => {
    const parsed = parseWordCsv('character\nhello\n軟體\n學生\n㐀', mandarin);
    const generalPlan = await planCsvImport(parsed, generalList, new Set(), lookUp, RELIABLE);
    const focusPlan = await planCsvImport(parsed, generalList, new Set(['軟體']), lookUp, RELIABLE);
    expect(
      describeImportPlans([
        { listName: 'General vocabulary', plan: generalPlan },
        { listName: 'Focus vocabulary', plan: focusPlan },
      ]).split('\n'),
    ).toEqual([
      'General vocabulary: 1 word to add.',
      'Focus vocabulary: 0 words to add, 1 already there (skipped).',
      '2 not found and had no meaning: 學生, 㐀',
      'Rows without Chinese characters (skipped): 2',
    ]);
  });
});

describe('describeSavedImport', () => {
  it('says what each list gained, leaving out lists that gained nothing', async () => {
    const parsed = parseWordCsv('character\n軟體\n學生', mandarin);
    const generalPlan = await planCsvImport(parsed, generalList, new Set(), lookUp, RELIABLE);
    const focusPlan = await planCsvImport(parsed, generalList, new Set(['軟體']), lookUp, RELIABLE);
    const listPlans = [
      { listName: 'General vocabulary', plan: generalPlan },
      { listName: 'Focus vocabulary', plan: focusPlan },
      { listName: 'Verbs', plan: generalPlan },
    ];
    expect(describeSavedImport(listPlans, 'imported').split('\n')).toEqual([
      'General vocabulary: 1 word imported.',
      'Verbs: 1 word imported.',
    ]);
  });
});

describe('part-of-speech mismatches', () => {
  const verbs = new PartOfSpeechWordList({
    id: 3,
    profileId: 1,
    name: 'Verbs',
    partOfSpeech: PartOfSpeech.Verb,
  });

  it('flags words with no meaning of the list type, even when the file has every column', async () => {
    const parsed = parseWordCsv(
      'character,meaning,pinyin\n軟體,software,ruan3 ti3\n㐀,odd,qiu1',
      mandarin,
    );
    const plan = await planCsvImport(parsed, verbs, new Set(), lookUp, RELIABLE);
    expect(plan.wordsToAdd.map((draft) => draft.headword)).toEqual(['軟體', '㐀']);
    // 㐀 is not in the dictionary, so it can't be judged and isn't flagged.
    expect(plan.partOfSpeechMismatches).toEqual(['軟體']);
    expect(describeImportPlans([{ listName: 'Verbs', plan }]).split('\n')).toEqual([
      'Verbs: 2 words to add.',
      '  Not a usual fit for Verbs: 軟體',
    ]);
  });

  it('never flags words for general lists', async () => {
    const plan = await planCsvImport(
      parseWordCsv('軟體', mandarin),
      generalList,
      new Set(),
      lookUp,
      RELIABLE,
    );
    expect(plan.partOfSpeechMismatches).toEqual([]);
  });
});

describe('buildWordListCsv', () => {
  it('exports character, per-list meaning and tone-marked pinyin', () => {
    const word = makeWord(1, { headword: '你好', reading: 'ni3 hao3', definitions: ['hi'] });
    const csv = buildWordListCsv(
      [{ entryId: 1, word, definitionsOverride: ['hello', 'hi'] }],
      mandarin,
    );
    expect(csv.split('\r\n')).toEqual([
      'character,meaning,pinyin,added,level',
      '你好,hello / hi,nǐ hǎo,1970-01-01T00:00:00.000Z,High practice',
    ]);
  });

  it('round-trips through import, including escaped formula cells and the time added', () => {
    const addedAtMs = Date.UTC(2026, 10, 20, 8, 15);
    const word = makeWord(1, {
      headword: '加',
      reading: 'jia1',
      definitions: ['+1'],
      addedAtMs,
      frequencyTier: FrequencyTier.Retention,
    });
    const parsed = parseWordCsv(buildWordListCsv([{ entryId: 1, word }], mandarin), mandarin);
    expect(parsed.rows[0]).toMatchObject({
      headword: '加',
      meanings: ['+1'],
      reading: 'jia1',
      addedAtMs,
      frequencyTier: FrequencyTier.Retention,
    });
  });
});

describe('learning level', () => {
  it('reads level names in any capitals and stored values', () => {
    const csv = 'character,learning level\n我,reinforcement\n你,RETENTION\n他,high_incidence';
    const tiers = parseWordCsv(csv, mandarin).rows.map((row) => row.frequencyTier);
    expect(tiers).toEqual([
      FrequencyTier.MemoryReinforcement,
      FrequencyTier.Retention,
      FrequencyTier.HighIncidence,
    ]);
  });

  it('gives High practice without a level column or with an unreadable level', () => {
    const withoutColumn = parseWordCsv('character\n我', mandarin).rows[0];
    const unreadable = parseWordCsv('character,level\n我,expert', mandarin).rows[0];
    expect(withoutColumn.frequencyTier).toBe(FrequencyTier.HighIncidence);
    expect(unreadable.frequencyTier).toBe(FrequencyTier.HighIncidence);
  });
});

describe('escapeFormulaCell', () => {
  it('neutralizes cells that spreadsheets would run as formulas', () => {
    expect(escapeFormulaCell('=HYPERLINK("x")')).toBe('\'=HYPERLINK("x")');
    expect(escapeFormulaCell('hello')).toBe('hello');
  });
});

describe('csvFileNameForList', () => {
  it('keeps letters and replaces unsafe characters', () => {
    expect(csvFileNameForList('My Verbs/../x')).toBe('My-Verbs-x.csv');
    expect(csvFileNameForList('動詞')).toBe('動詞.csv');
  });
});

describe('csvImportHelp', () => {
  it('names the language columns in export order and what may be left out', () => {
    const help = csvImportHelp(mandarin.csvHeaders);
    expect(help).toContain('character, meaning, pinyin, added, level');
    expect(help).toContain('Only the character is needed');
    expect(help).toContain('"/"');
  });
});
