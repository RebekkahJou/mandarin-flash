/**
 * @jest-environment node
 */
import { ComponentsWordList } from '../../domain/componentsWordList';
import { CardFront } from '../../domain/cardFront';
import { CardTextSize } from '../../domain/cardTextFit';
import { FrequencyTier } from '../../domain/frequencyTier';
import { NEW_WORDS_NO_SEEN_LIMIT } from '../../domain/newWordsList';
import { GameKind, GameWinner } from '../../domain/gamePlayers';
import { GeneralWordList } from '../../domain/generalWordList';
import { LanguageId } from '../../domain/language';
import { PartOfSpeech } from '../../domain/partOfSpeech';
import { distinctPracticeCards } from '../../domain/practiceCard';
import { PartOfSpeechWordList } from '../../domain/partOfSpeechWordList';
import { ReviewAnswer } from '../../domain/reviewEvent';
import { WordListKind } from '../../domain/wordList';
import { WordSort } from '../../domain/wordSort';
import { migrateUserDatabase } from '../migrations/userDatabaseMigrations';
import { createGameResultRepository } from '../repositories/gameResultRepository';
import { createInstalledPackRepository } from '../repositories/installedPackRepository';
import { createPracticeSessionRepository } from '../repositories/practiceSessionRepository';
import { createProfileRepository } from '../repositories/profileRepository';
import { createReviewEventRepository } from '../repositories/reviewEventRepository';
import { PhoneticDisplay, createSettingsRepository } from '../repositories/settingsRepository';
import { createWordListRepository } from '../repositories/wordListRepository';
import { createWordRepository } from '../repositories/wordRepository';
import { createWordSetRepository } from '../repositories/wordSetRepository';
import type { SqlDatabase } from '../sqlDatabase';
import { createInMemoryDatabase } from '../testing/nodeSqlDatabase';

async function setUp() {
  const database: SqlDatabase = createInMemoryDatabase();
  await migrateUserDatabase(database);
  const profile = await createProfileRepository(database).createProfile(
    'Me',
    LanguageId.MandarinTraditional,
  );
  const wordRepository = createWordRepository(database);
  const wordListRepository = createWordListRepository(database);
  const summaries = await wordListRepository.listSummaries(profile.id);
  const listIdByName = (name: string) => {
    const summary = summaries.find((candidate) => candidate.list.name === name);
    if (!summary) throw new Error(`Missing default list ${name}`);
    return summary.list.id;
  };
  return { database, profile, wordRepository, wordListRepository, listIdByName };
}

const walkWord = { headword: '走', reading: 'zou3', definitions: ['to walk'] };

describe('user database', () => {
  it('migrates idempotently', async () => {
    const database = createInMemoryDatabase();
    await migrateUserDatabase(database);
    await expect(migrateUserDatabase(database)).resolves.toBeUndefined();
  });

  it("creates the default lists plus the language's own, with the right list types", async () => {
    const { profile, wordListRepository } = await setUp();
    const summaries = await wordListRepository.listSummaries(profile.id);
    expect(summaries.map((summary) => summary.list.name)).toEqual([
      'New Words',
      'General Vocabulary',
      'Focus Vocabulary',
      'Nouns',
      'Verbs',
      'Adjectives',
      'Adverbs',
      'Phrases',
      'Components',
    ]);
    const verbs = summaries.find((summary) => summary.list.name === 'Verbs')?.list;
    expect(verbs).toBeInstanceOf(PartOfSpeechWordList);
    const components = summaries.find((summary) => summary.list.name === 'Components')?.list;
    expect(components).toBeInstanceOf(ComponentsWordList);
  });

  it('stores a word once even when it is added to several lists', async () => {
    const { profile, wordRepository, wordListRepository, listIdByName } = await setUp();
    const first = await wordRepository.findOrCreateWord({ profileId: profile.id, ...walkWord });
    const second = await wordRepository.findOrCreateWord({ profileId: profile.id, ...walkWord });
    expect(second.id).toBe(first.id);
    await wordListRepository.addWordToLists(first.id, [
      { wordListId: listIdByName('General Vocabulary') },
      { wordListId: listIdByName('Verbs') },
    ]);
    const summaries = await wordListRepository.listSummaries(profile.id);
    const lengths = Object.fromEntries(
      summaries.map((summary) => [summary.list.name, summary.length]),
    );
    expect(lengths['General Vocabulary']).toBe(1);
    expect(lengths.Verbs).toBe(1);
  });

  it('starts a new word at a given level but keeps an existing word at its own', async () => {
    const { profile, wordRepository } = await setUp();
    const created = await wordRepository.findOrCreateWord({
      profileId: profile.id,
      ...walkWord,
      frequencyTier: FrequencyTier.Retention,
    });
    const reused = await wordRepository.findOrCreateWord({
      profileId: profile.id,
      ...walkWord,
      frequencyTier: FrequencyTier.MemoryReinforcement,
    });
    expect(created.frequencyTier).toBe(FrequencyTier.Retention);
    expect(reused.frequencyTier).toBe(FrequencyTier.Retention);
  });

  it('applies a "learned" downgrade to the word in every list', async () => {
    const { profile, wordRepository, wordListRepository, listIdByName } = await setUp();
    const word = await wordRepository.findOrCreateWord({ profileId: profile.id, ...walkWord });
    await wordListRepository.addWordToLists(word.id, [
      { wordListId: listIdByName('General Vocabulary') },
      { wordListId: listIdByName('Verbs') },
    ]);

    await wordRepository.markWordLearned(word.id);

    for (const listName of ['General Vocabulary', 'Verbs']) {
      const list = await wordListRepository.getListWithEntries(listIdByName(listName));
      expect(list?.words[0].word.frequencyTier).toBe(FrequencyTier.MemoryReinforcement);
    }
  });

  it('allows duplicate entries but practices each word once', async () => {
    const { profile, wordRepository, wordListRepository, listIdByName } = await setUp();
    const generalListId = listIdByName('General Vocabulary');
    const word = await wordRepository.findOrCreateWord({ profileId: profile.id, ...walkWord });
    await wordListRepository.addWordToLists(word.id, [{ wordListId: generalListId }]);
    await wordListRepository.addWordToLists(word.id, [{ wordListId: generalListId }]);
    const list = await wordListRepository.getListWithEntries(generalListId);
    expect(list?.length).toBe(2);
    expect(distinctPracticeCards(list?.words ?? [])).toHaveLength(1);
  });

  it('finds which selected lists already contain a character', async () => {
    const { profile, wordRepository, wordListRepository, listIdByName } = await setUp();
    const word = await wordRepository.findOrCreateWord({ profileId: profile.id, ...walkWord });
    await wordListRepository.addWordToLists(word.id, [{ wordListId: listIdByName('Verbs') }]);
    const containing = await wordListRepository.listIdsContainingHeadword(
      [listIdByName('Verbs'), listIdByName('Nouns')],
      '走',
    );
    expect(containing).toEqual([listIdByName('Verbs')]);
  });

  it('keeps per-list definition overrides separate from the word', async () => {
    const { profile, wordRepository, wordListRepository, listIdByName } = await setUp();
    const word = await wordRepository.findOrCreateWord({ profileId: profile.id, ...walkWord });
    await wordListRepository.addWordToLists(word.id, [
      { wordListId: listIdByName('Verbs') },
      { wordListId: listIdByName('Phrases') },
    ]);
    const verbs = await wordListRepository.getListWithEntries(listIdByName('Verbs'));
    const verbEntryId = verbs?.words[0].entryId ?? -1;
    await wordListRepository.setEntryDefinitions(verbEntryId, ['to go']);

    const updatedVerbs = await wordListRepository.getListWithEntries(listIdByName('Verbs'));
    const phrases = await wordListRepository.getListWithEntries(listIdByName('Phrases'));
    expect(updatedVerbs?.words[0].definitionsOverride).toEqual(['to go']);
    expect(phrases?.words[0].definitionsOverride).toBeUndefined();
  });

  it('lists every word with each of its lists once, including words in no list', async () => {
    const { profile, wordRepository, wordListRepository, listIdByName } = await setUp();
    const walk = await wordRepository.findOrCreateWord({ profileId: profile.id, ...walkWord });
    const good = await wordRepository.findOrCreateWord({
      profileId: profile.id,
      headword: '好',
      reading: 'hao3',
      definitions: ['good'],
    });
    await wordListRepository.addWordToLists(walk.id, [
      { wordListId: listIdByName('Verbs') },
      { wordListId: listIdByName('Verbs') },
      { wordListId: listIdByName('General Vocabulary') },
    ]);

    const words = await wordRepository.listWordsWithListIds(profile.id);
    const listIdsByCharacter = Object.fromEntries(
      words.map(({ word, listIds }) => [word.headword, [...listIds].sort()]),
    );
    expect(listIdsByCharacter).toEqual({
      走: [listIdByName('General Vocabulary'), listIdByName('Verbs')].sort(),
      好: [],
    });
    expect(await wordRepository.countWords(profile.id)).toBe(2);
    const levels = await wordRepository.listWordLevelsWithListIds(profile.id);
    expect(levels.map(({ listIds }) => listIds.length).sort()).toEqual([0, 2]);
    expect(words.find(({ word }) => word.id === good.id)?.word.definitions).toEqual(['good']);
  });

  it('lists a word with every meaning its lists show, its own first', async () => {
    const { profile, wordRepository, wordListRepository, listIdByName } = await setUp();
    const car = await wordRepository.findOrCreateWord({
      profileId: profile.id,
      headword: '車',
      reading: 'che1',
      definitions: ['car', 'vehicle', 'machine'],
    });
    await wordListRepository.addWordToLists(car.id, [
      { wordListId: listIdByName('General Vocabulary') },
      { wordListId: listIdByName('Verbs'), definitionsOverride: ['to shape with a lathe'] },
      { wordListId: listIdByName('Nouns'), definitionsOverride: ['car', 'vehicle'] },
    ]);

    const [listed] = await wordRepository.listWordsWithListIds(profile.id);
    expect(listed.meanings).toEqual(['car', 'vehicle', 'machine', 'to shape with a lathe']);
    expect(listed.word.definitions).toEqual(['car', 'vehicle', 'machine']);
  });

  it('sets a word tier directly', async () => {
    const { profile, wordRepository } = await setUp();
    const word = await wordRepository.findOrCreateWord({ profileId: profile.id, ...walkWord });
    await wordRepository.setFrequencyTier(word.id, FrequencyTier.Retention);
    expect((await wordRepository.getWord(word.id))?.frequencyTier).toBe(FrequencyTier.Retention);
  });

  it('removes a word from one list, duplicates included, and keeps the word', async () => {
    const { profile, wordRepository, wordListRepository, listIdByName } = await setUp();
    const word = await wordRepository.findOrCreateWord({ profileId: profile.id, ...walkWord });
    await wordListRepository.addWordToLists(word.id, [
      { wordListId: listIdByName('Verbs') },
      { wordListId: listIdByName('Verbs') },
      { wordListId: listIdByName('Phrases') },
    ]);

    await wordListRepository.removeWordFromList(word.id, listIdByName('Verbs'));

    expect(await wordListRepository.listIdsContainingWord(word.id)).toEqual([
      listIdByName('Phrases'),
    ]);
    expect(await wordRepository.getWord(word.id)).not.toBeNull();
  });

  it('deletes words with their list entries and practice history, keeping other words', async () => {
    const { database, profile, wordRepository, wordListRepository, listIdByName } = await setUp();
    const walk = await wordRepository.findOrCreateWord({ profileId: profile.id, ...walkWord });
    const eat = await wordRepository.findOrCreateWord({
      profileId: profile.id,
      headword: '吃',
      reading: 'chi1',
      definitions: ['to eat'],
    });
    const run = await wordRepository.findOrCreateWord({
      profileId: profile.id,
      headword: '跑',
      reading: 'pao3',
      definitions: ['to run'],
    });
    for (const word of [walk, eat, run]) {
      await wordListRepository.addWordToLists(word.id, [{ wordListId: listIdByName('Verbs') }]);
    }
    await createReviewEventRepository(database).recordReviewEvent({
      profileId: profile.id,
      wordId: walk.id,
      answer: ReviewAnswer.Gotten,
      answeredAtMs: 1,
    });

    await wordRepository.deleteWords([walk.id, eat.id]);

    expect(await wordRepository.getWord(walk.id)).toBeNull();
    expect(await wordRepository.getWord(eat.id)).toBeNull();
    expect(await wordRepository.getWord(run.id)).not.toBeNull();
    const verbs = await wordListRepository.getListWithEntries(listIdByName('Verbs'));
    expect(verbs?.words.map((entry) => entry.word.id)).toEqual([run.id]);
    const events = await database.getAll('SELECT id FROM review_events');
    expect(events).toEqual([]);
  });

  it('fills New Words with the newest High practice words never marked Learned', async () => {
    const { database, profile, wordRepository, wordListRepository, listIdByName } = await setUp();
    const addWord = (headword: string, addedAtMs: number) =>
      wordRepository.findOrCreateWord({
        profileId: profile.id,
        headword,
        reading: 'zi4',
        definitions: [headword],
        addedAtMs,
      });
    const words = [];
    for (let index = 0; index < 12; index++) words.push(await addWord(`字${index}`, index));
    const newWordsListId = listIdByName('New Words');
    const headwordsInNewWords = async () =>
      (await wordListRepository.getListWithEntries(newWordsListId))?.words.map(
        (entry) => entry.word.headword,
      );

    expect(await headwordsInNewWords()).toEqual([
      '字11',
      '字10',
      '字9',
      '字8',
      '字7',
      '字6',
      '字5',
      '字4',
      '字3',
      '字2',
    ]);

    await wordRepository.markWordLearned(words[11].id);
    await createReviewEventRepository(database).recordReviewEvent({
      profileId: profile.id,
      wordId: words[11].id,
      answer: ReviewAnswer.Learned,
      answeredAtMs: 1,
    });
    await wordRepository.setFrequencyTier(words[11].id, FrequencyTier.HighIncidence);
    const afterLearning = await headwordsInNewWords();
    expect(afterLearning).not.toContain('字11');
    expect(afterLearning?.[afterLearning.length - 1]).toBe('字1');

    await createSettingsRepository(database).saveSetting(profile.id, 'newWordsListSize', 20);
    expect(await headwordsInNewWords()).toHaveLength(11);
    const summaries = await wordListRepository.listSummaries(profile.id);
    expect(summaries.find(({ list }) => list.name === 'New Words')?.length).toBe(11);
  });

  it('takes words out of New Words, but not High practice, once seen enough times', async () => {
    const { database, profile, wordRepository, wordListRepository, listIdByName } = await setUp();
    const word = await wordRepository.findOrCreateWord({
      profileId: profile.id,
      headword: '書',
      reading: 'shu1',
      definitions: ['book'],
    });
    await createSettingsRepository(database).saveSetting(profile.id, 'newWordsSeenLimit', 10);
    const reviewEvents = createReviewEventRepository(database);
    for (let answeredAtMs = 0; answeredAtMs < 9; answeredAtMs++) {
      await reviewEvents.recordReviewEvent({
        profileId: profile.id,
        wordId: word.id,
        answer: ReviewAnswer.Missed,
        answeredAtMs,
      });
    }
    const newWordsLength = async () =>
      (await wordListRepository.getListWithEntries(listIdByName('New Words')))?.length;
    expect(await newWordsLength()).toBe(1);

    await reviewEvents.recordReviewEvent({
      profileId: profile.id,
      wordId: word.id,
      answer: ReviewAnswer.PartlyCorrect,
      answeredAtMs: 9,
    });
    expect(await newWordsLength()).toBe(0);
    expect((await wordRepository.getWord(word.id))?.frequencyTier).toBe(
      FrequencyTier.HighIncidence,
    );

    await createSettingsRepository(database).saveSetting(
      profile.id,
      'newWordsSeenLimit',
      NEW_WORDS_NO_SEEN_LIMIT,
    );
    expect(await newWordsLength()).toBe(1);
  });

  it('leaves study cards such as components out of New Words', async () => {
    const { profile, wordRepository, wordListRepository, listIdByName } = await setUp();
    const component = await wordRepository.findOrCreateWord({
      profileId: profile.id,
      headword: '氵',
      reading: 'shui3',
      definitions: ['water'],
    });
    await wordListRepository.addWordToLists(component.id, [
      { wordListId: listIdByName('Components') },
    ]);
    const newWords = await wordListRepository.getListWithEntries(listIdByName('New Words'));
    expect(newWords?.length).toBe(0);
  });

  it('keeps one paused practice set per list, replaced by the next pause', async () => {
    const { database, profile, listIdByName } = await setUp();
    const repository = createPracticeSessionRepository(database);
    const state = (queue: number[]) => ({
      session: {
        wordIds: [1, 2],
        queue,
        completedWordIds: [],
        learnedWordIds: [],
        missedCounts: [],
      },
      timer: { startedAtMs: 0, elapsedMs: 1000 },
    });
    const verbsId = listIdByName('Verbs');
    await repository.savePausedSet(profile.id, {
      wordListId: verbsId,
      setSize: 20,
      state: state([1, 2]),
    });
    await repository.savePausedSet(profile.id, {
      wordListId: verbsId,
      setSize: 20,
      state: state([2]),
    });

    expect((await repository.loadPausedSet(verbsId))?.state.session.queue).toEqual([2]);
    expect(await repository.listPausedSets(profile.id)).toHaveLength(1);
    await repository.deletePausedSet(verbsId);
    expect(await repository.loadPausedSet(verbsId)).toBeNull();
  });

  it('keeps one saved set per list with its times, cleared when the set is replaced', async () => {
    const { database, profile, listIdByName } = await setUp();
    const repository = createPracticeSessionRepository(database);
    const verbsId = listIdByName('Verbs');
    await repository.saveSavedSet(profile.id, verbsId, [3, 1, 2]);
    await repository.recordSavedSetTime(verbsId, 90_000);
    await repository.recordSavedSetTime(verbsId, 80_000);

    expect(await repository.loadSavedSet(verbsId)).toEqual({
      wordListId: verbsId,
      wordIds: [3, 1, 2],
      timesMs: [80_000, 90_000],
    });

    await repository.saveSavedSet(profile.id, verbsId, [4, 5]);
    expect(await repository.loadSavedSet(verbsId)).toEqual({
      wordListId: verbsId,
      wordIds: [4, 5],
      timesMs: [],
    });
    expect(await repository.listSavedSets(profile.id)).toHaveLength(1);
  });

  it('adds a new general list after the existing ones', async () => {
    const { profile, wordListRepository } = await setUp();
    const newListId = await wordListRepository.createList(profile.id, { name: 'Food' });
    const summaries = await wordListRepository.listSummaries(profile.id);
    const lastSummary = summaries[summaries.length - 1];
    expect(lastSummary.list.id).toBe(newListId);
    expect(lastSummary.list).toBeInstanceOf(GeneralWordList);
    expect(lastSummary.length).toBe(0);
  });

  it('creates a suggested list with its part of speech', async () => {
    const { profile, wordListRepository } = await setUp();
    const listId = await wordListRepository.createList(profile.id, {
      name: 'Pronouns',
      partOfSpeech: PartOfSpeech.Pronoun,
    });
    const list = await wordListRepository.getListWithEntries(listId);
    expect(list).toBeInstanceOf(PartOfSpeechWordList);
  });

  it('renames a list', async () => {
    const { profile, wordListRepository, listIdByName } = await setUp();
    await wordListRepository.renameList(listIdByName('Phrases'), 'Sayings');
    const list = await wordListRepository.getListWithEntries(listIdByName('Phrases'));
    expect(list?.name).toBe('Sayings');
    expect((await wordListRepository.listSummaries(profile.id)).length).toBe(9);
  });

  it('deletes a list and its entries but keeps the words', async () => {
    const { profile, wordRepository, wordListRepository, listIdByName } = await setUp();
    const word = await wordRepository.findOrCreateWord({ profileId: profile.id, ...walkWord });
    await wordListRepository.addWordToLists(word.id, [
      { wordListId: listIdByName('Verbs') },
      { wordListId: listIdByName('General Vocabulary') },
    ]);

    await wordListRepository.deleteList(listIdByName('Verbs'));

    const names = (await wordListRepository.listSummaries(profile.id)).map(({ list }) => list.name);
    expect(names).not.toContain('Verbs');
    expect(await wordListRepository.listIdsContainingWord(word.id)).toEqual([
      listIdByName('General Vocabulary'),
    ]);
    expect(await wordRepository.getWord(word.id)).not.toBeNull();
  });

  it('saves a new list order', async () => {
    const { profile, wordListRepository } = await setUp();
    const summaries = await wordListRepository.listSummaries(profile.id);
    const reversedIds = summaries.map(({ list }) => list.id).reverse();
    await wordListRepository.setListOrder(reversedIds);
    const reordered = await wordListRepository.listSummaries(profile.id);
    expect(reordered.map(({ list }) => list.id)).toEqual(reversedIds);
  });

  it('removes an entry and recalculates length', async () => {
    const { profile, wordRepository, wordListRepository, listIdByName } = await setUp();
    const generalListId = listIdByName('General Vocabulary');
    const word = await wordRepository.findOrCreateWord({ profileId: profile.id, ...walkWord });
    await wordListRepository.addWordToLists(word.id, [{ wordListId: generalListId }]);
    const list = await wordListRepository.getListWithEntries(generalListId);
    await wordListRepository.removeEntry(list?.words[0].entryId ?? -1);
    expect((await wordListRepository.getListWithEntries(generalListId))?.length).toBe(0);
  });
});

describe('profiles', () => {
  it('stores the language a profile is created with', async () => {
    const database = createInMemoryDatabase();
    await migrateUserDatabase(database);
    const created = await createProfileRepository(database).createProfile(
      'Kid',
      LanguageId.MandarinSimplified,
    );
    const stored = await database.getFirst<{ language_id: string }>(
      'SELECT language_id FROM profiles WHERE id = ?',
      [created.id],
    );
    expect(stored?.language_id).toBe(LanguageId.MandarinSimplified);
  });

  it('reads an unknown stored language as the default language', async () => {
    const { database, profile } = await setUp();
    await database.run('UPDATE profiles SET language_id = ? WHERE id = ?', ['xx', profile.id]);
    const [reloaded] = await createProfileRepository(database).listProfiles();
    expect(reloaded).toMatchObject({
      id: profile.id,
      name: 'Me',
      languageId: LanguageId.MandarinTraditional,
    });
  });

  it('lists profiles most recently used first', async () => {
    const { database, profile } = await setUp();
    const profileRepository = createProfileRepository(database);
    const kid = await profileRepository.createProfile('Kid', LanguageId.MandarinTraditional);
    await profileRepository.markProfileUsed(profile.id, kid.lastUsedAtMs + 1);

    const listed = await profileRepository.listProfiles();
    expect(listed.map(({ name }) => name)).toEqual(['Me', 'Kid']);
    expect(listed[0].lastUsedAtMs).toBe(kid.lastUsedAtMs + 1);
  });

  it('starts a new profile as never used, after profiles someone has picked', async () => {
    const { database, profile } = await setUp();
    const profileRepository = createProfileRepository(database);
    await profileRepository.markProfileUsed(profile.id, 1000);
    const kid = await profileRepository.createProfile('Kid', LanguageId.MandarinSimplified);
    expect(kid.lastUsedAtMs).toBe(0);
    expect((await profileRepository.listProfiles()).map(({ name }) => name)).toEqual(['Me', 'Kid']);
  });

  it('renames a profile', async () => {
    const { database, profile } = await setUp();
    const profileRepository = createProfileRepository(database);
    await profileRepository.renameProfile(profile.id, 'Rebekkah');
    expect((await profileRepository.listProfiles())[0].name).toBe('Rebekkah');
  });

  it('deletes a profile with its lists and words, leaving other profiles alone', async () => {
    const { database, profile, wordRepository, wordListRepository } = await setUp();
    const profileRepository = createProfileRepository(database);
    const kid = await profileRepository.createProfile('Kid', LanguageId.MandarinTraditional);
    await wordRepository.findOrCreateWord({ profileId: kid.id, ...walkWord });
    await wordRepository.findOrCreateWord({ profileId: profile.id, ...walkWord });

    await profileRepository.deleteProfile(kid.id);
    expect((await profileRepository.listProfiles()).map(({ id }) => id)).toEqual([profile.id]);
    expect(await wordRepository.countWords(kid.id)).toBe(0);
    expect(await wordListRepository.listSummaries(kid.id)).toEqual([]);
    expect(await wordRepository.countWords(profile.id)).toBe(1);
  });

  it('gives a new profile its own default lists', async () => {
    const { database, wordListRepository } = await setUp();
    const kid = await createProfileRepository(database).createProfile(
      'Kid',
      LanguageId.MandarinTraditional,
    );
    const summaries = await wordListRepository.listSummaries(kid.id);
    expect(summaries.map((summary) => summary.list.name)).toContain('General Vocabulary');
    expect(summaries.every((summary) => summary.list.profileId === kid.id)).toBe(true);
  });
});

describe('review events', () => {
  it('records each answer in order with its time', async () => {
    const { database, profile, wordRepository } = await setUp();
    const word = await wordRepository.findOrCreateWord({ profileId: profile.id, ...walkWord });
    const reviewEventRepository = createReviewEventRepository(database);
    const answers = [ReviewAnswer.Missed, ReviewAnswer.Gotten, ReviewAnswer.Learned];
    for (const [index, answer] of answers.entries()) {
      await reviewEventRepository.recordReviewEvent({
        profileId: profile.id,
        wordId: word.id,
        answer,
        answeredAtMs: 1000 + index,
      });
    }
    const rows = await database.getAll(
      'SELECT word_id, answer, answered_at FROM review_events ORDER BY id',
    );
    expect(rows).toEqual([
      { word_id: word.id, answer: 'missed', answered_at: 1000 },
      { word_id: word.id, answer: 'gotten', answered_at: 1001 },
      { word_id: word.id, answer: 'learned', answered_at: 1002 },
    ]);
  });

  it('deletes one answer by the id it was recorded with, keeping the others', async () => {
    const { database, profile, wordRepository } = await setUp();
    const word = await wordRepository.findOrCreateWord({ profileId: profile.id, ...walkWord });
    const reviewEventRepository = createReviewEventRepository(database);
    const record = (answer: ReviewAnswer) =>
      reviewEventRepository.recordReviewEvent({
        profileId: profile.id,
        wordId: word.id,
        answer,
        answeredAtMs: 1000,
      });
    await record(ReviewAnswer.Gotten);
    const missedId = await record(ReviewAnswer.Missed);
    await reviewEventRepository.deleteReviewEvent(missedId);
    const rows = await database.getAll('SELECT answer FROM review_events');
    expect(rows).toEqual([{ answer: 'gotten' }]);
  });
});

describe('word level state', () => {
  it('puts back a level and its stats start time exactly', async () => {
    const { profile, wordRepository } = await setUp();
    const word = await wordRepository.findOrCreateWord({ profileId: profile.id, ...walkWord });
    await wordRepository.setFrequencyTier(word.id, FrequencyTier.MemoryReinforcement, 500);
    const before = await wordRepository.levelStateOf(word.id);
    await wordRepository.markWordLearned(word.id);
    if (!before) throw new Error('The word should have a level.');
    await wordRepository.restoreLevelState(word.id, before);
    expect(await wordRepository.levelStateOf(word.id)).toEqual({
      frequencyTier: FrequencyTier.MemoryReinforcement,
      statsSinceMs: 500,
    });
  });
});

describe('word practice stats', () => {
  async function setUpAnsweredWord(answers: readonly [ReviewAnswer, number][]) {
    const { database, profile, wordRepository } = await setUp();
    const word = await wordRepository.findOrCreateWord({ profileId: profile.id, ...walkWord });
    const reviewEventRepository = createReviewEventRepository(database);
    for (const [answer, answeredAtMs] of answers) {
      await reviewEventRepository.recordReviewEvent({
        profileId: profile.id,
        wordId: word.id,
        answer,
        answeredAtMs,
      });
    }
    return { word, wordRepository, reviewEventRepository };
  }

  it('counts gotten, partly correct and missed answers, but not learned', async () => {
    const { word, reviewEventRepository } = await setUpAnsweredWord([
      [ReviewAnswer.Gotten, 100],
      [ReviewAnswer.Gotten, 200],
      [ReviewAnswer.PartlyCorrect, 300],
      [ReviewAnswer.Missed, 400],
      [ReviewAnswer.Learned, 500],
    ]);
    expect(await reviewEventRepository.practiceStatsForWord(word.id)).toEqual({
      gottenCount: 2,
      partlyCorrectCount: 1,
      missedCount: 1,
    });
  });

  it('starts over when the learning level changes, but not when it is set to the same', async () => {
    const { word, wordRepository, reviewEventRepository } = await setUpAnsweredWord([
      [ReviewAnswer.Missed, 100],
      [ReviewAnswer.Gotten, 300],
    ]);
    await wordRepository.setFrequencyTier(word.id, word.frequencyTier, 200);
    expect((await reviewEventRepository.practiceStatsForWord(word.id)).missedCount).toBe(1);
    await wordRepository.setFrequencyTier(word.id, FrequencyTier.Retention, 200);
    expect(await reviewEventRepository.practiceStatsForWord(word.id)).toEqual({
      gottenCount: 1,
      partlyCorrectCount: 0,
      missedCount: 0,
    });
  });

  it('starts over when cleared, keeping the answers themselves', async () => {
    const { word, wordRepository, reviewEventRepository } = await setUpAnsweredWord([
      [ReviewAnswer.Missed, 100],
    ]);
    await wordRepository.clearPracticeStats(word.id, 200);
    expect((await reviewEventRepository.practiceStatsForWord(word.id)).missedCount).toBe(0);
  });
});

describe('settings', () => {
  it('returns defaults, saves values and ignores invalid stored values', async () => {
    const { database, profile } = await setUp();
    const settingsRepository = createSettingsRepository(database);
    expect((await settingsRepository.loadSettings(profile.id)).phoneticDisplay).toBe(
      PhoneticDisplay.Pinyin,
    );
    await settingsRepository.saveSetting(profile.id, 'phoneticDisplay', PhoneticDisplay.Zhuyin);
    await database.run('INSERT INTO settings (profile_id, key, value) VALUES (?, ?, ?)', [
      profile.id,
      'defaultPracticeSetSize',
      '33',
    ]);
    const settings = await settingsRepository.loadSettings(profile.id);
    expect(settings.phoneticDisplay).toBe(PhoneticDisplay.Zhuyin);
    expect(settings.defaultPracticeSetSize).toBe(40);
  });

  it('starts cards at the default text size, allowing smaller text, and remembers changes', async () => {
    const { database, profile } = await setUp();
    const settingsRepository = createSettingsRepository(database);
    const defaults = await settingsRepository.loadSettings(profile.id);
    expect(defaults.cardTextSize).toBe(CardTextSize.Default);
    expect(defaults.allowsSmallerCardText).toBe(true);
    await settingsRepository.saveSetting(profile.id, 'cardTextSize', CardTextSize.Largest);
    await settingsRepository.saveSetting(profile.id, 'allowsSmallerCardText', false);
    const saved = await settingsRepository.loadSettings(profile.id);
    expect(saved.cardTextSize).toBe(CardTextSize.Largest);
    expect(saved.allowsSmallerCardText).toBe(false);
  });

  it('shows the word first by default and remembers a chosen card front', async () => {
    const { database, profile } = await setUp();
    const settingsRepository = createSettingsRepository(database);
    expect((await settingsRepository.loadSettings(profile.id)).defaultCardFront).toBe(
      CardFront.Word,
    );
    await settingsRepository.saveSetting(profile.id, 'defaultCardFront', CardFront.Meanings);
    expect((await settingsRepository.loadSettings(profile.id)).defaultCardFront).toBe(
      CardFront.Meanings,
    );
  });

  it('keeps Learn zhuyin off by default and remembers it', async () => {
    const { database, profile } = await setUp();
    const settingsRepository = createSettingsRepository(database);
    expect((await settingsRepository.loadSettings(profile.id)).learnZhuyin).toBe(false);
    await settingsRepository.saveSetting(profile.id, 'learnZhuyin', true);
    expect((await settingsRepository.loadSettings(profile.id)).learnZhuyin).toBe(true);
  });

  it('keeps the photo text add-on off by default and remembers it', async () => {
    const { database, profile } = await setUp();
    const settingsRepository = createSettingsRepository(database);
    expect((await settingsRepository.loadSettings(profile.id)).isPhotoTextAddOnEnabled).toBe(false);
    await settingsRepository.saveSetting(profile.id, 'isPhotoTextAddOnEnabled', true);
    expect((await settingsRepository.loadSettings(profile.id)).isPhotoTextAddOnEnabled).toBe(true);
  });

  it('sorts All words newest first by default and remembers a chosen sort', async () => {
    const { database, profile } = await setUp();
    const settingsRepository = createSettingsRepository(database);
    expect((await settingsRepository.loadSettings(profile.id)).allWordsSort).toBe(WordSort.Newest);
    await settingsRepository.saveSetting(profile.id, 'allWordsSort', WordSort.LearningLevel);
    await settingsRepository.saveSetting(profile.id, 'allWordsSubSort', WordSort.Pinyin);
    const settings = await settingsRepository.loadSettings(profile.id);
    expect(settings.allWordsSort).toBe(WordSort.LearningLevel);
    expect(settings.allWordsSubSort).toBe(WordSort.Pinyin);
  });

  it('keeps internal values beside the settings without disturbing them', async () => {
    const { database, profile } = await setUp();
    const settingsRepository = createSettingsRepository(database);
    expect(await settingsRepository.loadInternalValue(profile.id, 'marker')).toBeNull();
    await settingsRepository.saveInternalValue(profile.id, 'marker', 'mandarin:3');
    expect(await settingsRepository.loadInternalValue(profile.id, 'marker')).toBe('mandarin:3');
    expect((await settingsRepository.loadSettings(profile.id)).learnZhuyin).toBe(false);
  });

  it('shows everything in All words by default and remembers each option', async () => {
    const { database, profile } = await setUp();
    const settingsRepository = createSettingsRepository(database);
    const defaults = await settingsRepository.loadSettings(profile.id);
    expect(defaults.allWordsShowsComponents).toBe(true);
    expect(defaults.allWordsShowsLearningLevel).toBe(true);
    await settingsRepository.saveSetting(profile.id, 'allWordsShowsRetentionWords', false);
    await database.run('INSERT INTO settings (profile_id, key, value) VALUES (?, ?, ?)', [
      profile.id,
      'allWordsShowsComponents',
      '"no"',
    ]);
    const settings = await settingsRepository.loadSettings(profile.id);
    expect(settings.allWordsShowsRetentionWords).toBe(false);
    expect(settings.allWordsShowsComponents).toBe(true);
  });
});

describe('hidden lists and learning levels', () => {
  it('moves every word of a list to one learning level, in every list', async () => {
    const { profile, wordRepository, wordListRepository, listIdByName } = await setUp();
    const word = await wordRepository.findOrCreateWord({ profileId: profile.id, ...walkWord });
    await wordListRepository.addWordToLists(word.id, [{ wordListId: listIdByName('Verbs') }]);
    await wordRepository.setFrequencyTierForList(listIdByName('Verbs'), FrequencyTier.Retention);
    expect((await wordRepository.getWord(word.id))?.frequencyTier).toBe(FrequencyTier.Retention);
  });

  it('lists hidden lists with their kind and finds them by name', async () => {
    const { profile, wordListRepository, listIdByName } = await setUp();
    const componentsId = listIdByName('Components');
    await wordListRepository.setListHidden(componentsId, true);
    const infos = await wordListRepository.listInfos(profile.id);
    expect(infos.find((info) => info.id === componentsId)).toEqual({
      id: componentsId,
      name: 'Components',
      kind: 'components',
      isHidden: true,
    });
    expect(await wordListRepository.findHiddenListIdByName(profile.id, 'components')).toBe(
      componentsId,
    );
    expect(await wordListRepository.findHiddenListIdByName(profile.id, 'Nouns')).toBeNull();
  });
});

describe('installed packs', () => {
  it('records a pack, replaces an older version and removes it', async () => {
    const { database } = await setUp();
    const repository = createInstalledPackRepository(database);
    const record = {
      packId: 'mandarin',
      packVersion: 2,
      databaseName: 'pack-mandarin-v2.db',
      installedAtMs: 10,
    };
    await repository.saveInstalledPack(record);
    await repository.saveInstalledPack({
      ...record,
      packVersion: 3,
      databaseName: 'pack-mandarin-v3.db',
    });
    expect(await repository.listInstalledPacks()).toEqual([
      { ...record, packVersion: 3, databaseName: 'pack-mandarin-v3.db' },
    ]);
    await repository.removeInstalledPack('mandarin');
    expect(await repository.listInstalledPacks()).toEqual([]);
  });
});

describe('added word sets', () => {
  it("remembers each profile's sets per pack, once each", async () => {
    const { database, profile } = await setUp();
    const repository = createWordSetRepository(database);
    await repository.recordAddedSets(profile.id, 'mandarin', ['doctor', 'dental']);
    await repository.recordAddedSets(profile.id, 'mandarin', ['doctor']);
    await repository.recordAddedSets(profile.id, 'german', ['doctor']);
    expect(await repository.addedSetIds(profile.id, 'mandarin')).toEqual(
      new Set(['doctor', 'dental']),
    );
    const other = await createProfileRepository(database).createProfile(
      'You',
      LanguageId.MandarinTraditional,
    );
    expect(await repository.addedSetIds(other.id, 'mandarin')).toEqual(new Set());
  });

  it('lists game words without component or script study cards', async () => {
    const { profile, wordRepository, wordListRepository, listIdByName } = await setUp();
    const walk = await wordRepository.findOrCreateWord({ profileId: profile.id, ...walkWord });
    const water = await wordRepository.findOrCreateWord({
      profileId: profile.id,
      headword: '氵',
      reading: 'shui3',
      definitions: ['water'],
    });
    const zhuyinListId = await wordListRepository.createList(profile.id, {
      name: 'Zhuyin',
      kind: WordListKind.ScriptStudy,
    });
    const symbol = await wordRepository.findOrCreateWord({
      profileId: profile.id,
      headword: 'ㄅ',
      reading: 'b',
      definitions: ['b'],
    });
    await wordListRepository.addWordToLists(walk.id, [{ wordListId: listIdByName('Verbs') }]);
    await wordListRepository.addWordToLists(water.id, [{ wordListId: listIdByName('Components') }]);
    await wordListRepository.addWordToLists(symbol.id, [{ wordListId: zhuyinListId }]);
    const gameWords = await wordRepository.listGameWords(profile.id);
    expect(gameWords.map((word) => word.headword)).toEqual(['走']);
  });

  it('keeps game results for both players, newest first', async () => {
    const { database, profile } = await setUp();
    const other = await createProfileRepository(database).createProfile(
      'Kid',
      LanguageId.MandarinSimplified,
    );
    const repository = createGameResultRepository(database);
    const result = {
      game: GameKind.MeaningMatch,
      firstProfileId: profile.id,
      secondProfileId: other.id,
      options: { roundCount: 5 },
      firstScore: 4,
      secondScore: 3,
      winner: GameWinner.First,
      playedAtMs: 1_000,
    };
    await repository.saveGameResult(result);
    await repository.saveGameResult({ ...result, winner: GameWinner.Tie, playedAtMs: 2_000 });
    const forOther = await repository.listRecentGameResults(other.id, 10);
    expect(forOther.map((saved) => saved.winner)).toEqual([GameWinner.Tie, GameWinner.First]);
    expect(forOther[1]).toEqual(result);
  });

  it('saves a profile icon from the set and clears it again', async () => {
    const { database, profile } = await setUp();
    const repository = createProfileRepository(database);
    await repository.setProfileIcon(profile.id, '🐼');
    expect((await repository.listProfiles())[0].icon).toBe('🐼');
    await repository.setProfileIcon(profile.id, '💀');
    expect((await repository.listProfiles())[0].icon).toBeUndefined();
    await repository.setProfileIcon(profile.id, '🦊');
    await repository.setProfileIcon(profile.id, null);
    expect((await repository.listProfiles())[0].icon).toBeUndefined();
  });
});
