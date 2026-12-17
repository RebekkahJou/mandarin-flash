import { WordList, WordListKind } from './wordList';

/** Phrases, Time words and the lists topic word sets fill, e.g. Health-related words. */
export class TopicWordList extends WordList {
  readonly kind = WordListKind.Topic;
}
