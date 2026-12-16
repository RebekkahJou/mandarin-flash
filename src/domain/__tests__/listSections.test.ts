import { ComponentsWordList } from '../componentsWordList';
import { GeneralWordList } from '../generalWordList';
import { ListSection, sectionOf, sectionsWithLists, shownSection } from '../listSections';
import { PartOfSpeech } from '../partOfSpeech';
import { PartOfSpeechWordList } from '../partOfSpeechWordList';
import { TopicWordList } from '../topicWordList';

const props = (id: number, name: string) => ({ id, profileId: 1, name });
const GENERAL = new GeneralWordList(props(1, 'General Vocabulary'));
const NOUNS = new PartOfSpeechWordList({ ...props(2, 'Nouns'), partOfSpeech: PartOfSpeech.Noun });
const NUMBERS = new PartOfSpeechWordList({
  ...props(3, 'Numbers'),
  partOfSpeech: PartOfSpeech.Numeral,
});
const QUESTION_WORDS = new PartOfSpeechWordList({
  ...props(4, 'Question words'),
  partOfSpeech: PartOfSpeech.QuestionWord,
});
const PHRASES = new TopicWordList(props(5, 'Phrases'));
const COMPONENTS = new ComponentsWordList(props(6, 'Components'));

describe('sectionOf', () => {
  it('puts each list in its section', () => {
    expect(sectionOf(GENERAL)).toBe(ListSection.YourLists);
    expect(sectionOf(NOUNS)).toBe(ListSection.PartsOfSpeech);
    expect(sectionOf(COMPONENTS)).toBe(ListSection.WordBasics);
    expect(sectionOf(PHRASES)).toBe(ListSection.TopicWords);
  });

  it('treats question words and numbers as topics', () => {
    expect(sectionOf(NUMBERS)).toBe(ListSection.TopicWords);
    expect(sectionOf(QUESTION_WORDS)).toBe(ListSection.TopicWords);
  });
});

describe('sectionsWithLists', () => {
  it('lists only sections that have lists, in display order', () => {
    expect(sectionsWithLists([PHRASES, NOUNS, GENERAL])).toEqual([
      ListSection.YourLists,
      ListSection.PartsOfSpeech,
      ListSection.TopicWords,
    ]);
    expect(sectionsWithLists([])).toEqual([]);
  });
});

describe('shownSection', () => {
  const available = [ListSection.YourLists, ListSection.TopicWords];

  it('keeps the chosen section while it has lists, else falls back to the first', () => {
    expect(shownSection(ListSection.TopicWords, available)).toBe(ListSection.TopicWords);
    expect(shownSection(ListSection.WordBasics, available)).toBe(ListSection.YourLists);
    expect(shownSection(null, available)).toBe(ListSection.YourLists);
    expect(shownSection(null, [])).toBeUndefined();
  });
});
