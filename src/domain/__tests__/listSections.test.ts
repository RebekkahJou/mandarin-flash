import { ComponentsWordList } from '../componentsWordList';
import { GeneralWordList } from '../generalWordList';
import {
  ListSection,
  allowsNamedLists,
  canAddListsIn,
  kindForNamedList,
  sectionOf,
  sectionOfDefinition,
  sectionsWithLists,
  shownSection,
} from '../listSections';
import { PartOfSpeech } from '../partOfSpeech';
import { PartOfSpeechWordList } from '../partOfSpeechWordList';
import { TopicWordList } from '../topicWordList';
import { WordListKind } from '../wordList';

const props = (id: number, name: string) => ({ id, profileId: 1, name });
const GENERAL = new GeneralWordList(props(1, 'General vocabulary'));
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
const COMPONENTS = new ComponentsWordList(props(6, 'Radicals'));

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

describe('sections for new lists', () => {
  it('places ready-made lists in their section', () => {
    expect(sectionOfDefinition({ name: 'Pronouns', partOfSpeech: PartOfSpeech.Pronoun })).toBe(
      ListSection.PartsOfSpeech,
    );
    expect(sectionOfDefinition({ name: 'Numbers', partOfSpeech: PartOfSpeech.Numeral })).toBe(
      ListSection.TopicWords,
    );
    expect(sectionOfDefinition({ name: 'Time words', kind: WordListKind.Topic })).toBe(
      ListSection.TopicWords,
    );
    expect(sectionOfDefinition({ name: 'Focus vocabulary' })).toBe(ListSection.YourLists);
  });

  it('lets the user name lists only in Your lists and Topic words, and add none in Word Basics', () => {
    expect(allowsNamedLists(ListSection.YourLists)).toBe(true);
    expect(allowsNamedLists(ListSection.TopicWords)).toBe(true);
    expect(allowsNamedLists(ListSection.PartsOfSpeech)).toBe(false);
    expect(kindForNamedList(ListSection.TopicWords)).toBe(WordListKind.Topic);
    expect(kindForNamedList(ListSection.YourLists)).toBe(WordListKind.General);
    expect(canAddListsIn(ListSection.WordBasics)).toBe(false);
    expect(canAddListsIn(ListSection.PartsOfSpeech)).toBe(true);
  });
});
