import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { WordLevelState } from '../../data/repositories/wordRepository';
import type { PracticeCard } from '../../domain/practiceCard';
import type { PracticeLevels } from '../../domain/practiceLevels';
import { canMarkLearned } from '../../domain/frequencyTier';
import { ReviewAnswer } from '../../domain/reviewEvent';
import { sameMeaningCards } from '../../domain/sameMeaningCards';
import { markLearnedMessage } from '../../services/learningLevelText';
import type { CardAnswerResult, PracticeSession } from '../../domain/practiceSession';
import type { SessionTimes } from '../../domain/sessionTimer';
import type { CardFontFamily } from '../../services/fontRotation';
import { pickNextCardFont } from '../../services/fontRotation';
import type { LoadedPracticeSet, PracticeStart } from '../../services/practiceSetLoading';
import { loadPracticeSet } from '../../services/practiceSetLoading';
import {
  REPLACE_SAVED_LABEL,
  REPLACE_SAVED_MESSAGE,
  REPLACE_SAVED_TITLE,
} from '../../services/savedPracticeText';
import { useAppServices } from '../AppServicesContext';
import { confirm } from '../confirm';

const TIMER_TICK_MS = 1000;

export interface PracticeSummary extends SessionTimes {
  cardCount: number;
  learnedCount: number;
}

/** What Previous card has to put back for one answer, besides the card order. */
interface AnswerUndo {
  wordId: number;
  /** The saved answer's id; null for a skip, which saves nothing. */
  reviewEventId: Promise<number> | null;
  /** The level before Learned moved the word down; null for every other answer. */
  levelBefore: WordLevelState | null;
  hasCompletedDeck: boolean;
}

/**
 * Runs one practice set: card order, reveal state, font rotation, timers and saving results. A
 * set can be paused and resumed later, and saved to practice again; finishing the saved set
 * records its time to get every word. A card can be skipped the first time it comes up, and
 * Previous card undoes answers one at a time, saved results included.
 */
export function usePracticeSession(
  wordListId: number,
  setSize: number,
  start: PracticeStart,
  levels: PracticeLevels,
) {
  const {
    profileId,
    wordListRepository,
    wordRepository,
    practiceSessionRepository,
    reviewEventRepository,
    cardFonts,
  } = useAppServices();
  const loadedRef = useRef<LoadedPracticeSet | null>(null);
  const [currentCard, setCurrentCard] = useState<PracticeCard | null>(null);
  /** Every card in the list, not just this set, for finding words with the same meanings. */
  const [listCards, setListCards] = useState<PracticeCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRevealed, setIsRevealed] = useState(false);
  const [font, setFont] = useState<CardFontFamily>(() => pickNextCardFont(cardFonts, undefined));
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isDeckCompletePromptVisible, setIsDeckCompletePromptVisible] = useState(false);
  const [summary, setSummary] = useState<PracticeSummary | null>(null);
  const [progress, setProgress] = useState({ completed: 0, total: 0 });
  const [isSavedSet, setIsSavedSet] = useState(false);
  const [cardActions, setCardActions] = useState({ canGoBack: false, canSkip: false });
  const undoStackRef = useRef<AnswerUndo[]>([]);

  const updateProgress = (session: PracticeSession) => {
    setProgress({ completed: session.completedCardCount, total: session.cardCount });
    setCardActions({ canGoBack: session.canGoBack, canSkip: session.canSkipCurrentCard });
  };

  useEffect(() => {
    let isCancelled = false;
    void (async () => {
      const sources = { wordListRepository, wordRepository, practiceSessionRepository };
      const loaded = await loadPracticeSet(sources, wordListId, setSize, start, levels);
      if (isCancelled) return;
      loadedRef.current = loaded;
      setListCards([...loaded.cardsByWordId.values()]);
      setIsSavedSet(loaded.isSavedSet);
      setCurrentCard(loaded.cardsByWordId.get(loaded.session.currentWordId ?? -1) ?? null);
      setElapsedMs(loaded.timer.elapsedMs());
      updateProgress(loaded.session);
      setIsLoading(false);
    })();
    return () => {
      isCancelled = true;
    };
  }, [
    wordListId,
    setSize,
    start,
    levels,
    wordListRepository,
    wordRepository,
    practiceSessionRepository,
  ]);

  useEffect(() => {
    if (isLoading || summary) return undefined;
    const interval = setInterval(() => {
      setElapsedMs(loadedRef.current?.timer.elapsedMs() ?? 0);
    }, TIMER_TICK_MS);
    return () => clearInterval(interval);
  }, [isLoading, summary]);

  const endSession = useCallback(async () => {
    const loaded = loadedRef.current;
    if (!loaded || summary) return;
    const times = loaded.timer.end();
    setSummary({
      ...times,
      cardCount: loaded.session.cardCount,
      learnedCount: loaded.session.learnedWordIdList.length,
    });
    setIsDeckCompletePromptVisible(false);
    await practiceSessionRepository.deletePausedSet(wordListId);
    if (loaded.isSavedSet && times.deckCompletedMs !== undefined) {
      await practiceSessionRepository.recordSavedSetTime(wordListId, times.deckCompletedMs);
    }
    await practiceSessionRepository.saveCompletedSession({
      ...times,
      profileId,
      wordListId,
      setSize,
    });
  }, [practiceSessionRepository, profileId, setSize, summary, wordListId]);

  /**
   * Keeps this set as the list's saved set, asking before it replaces another. Saved from the
   * summary, the run just finished counts as its first time.
   */
  const saveSet = useCallback(async () => {
    const loaded = loadedRef.current;
    if (!loaded || loaded.isSavedSet) return;
    const existing = await practiceSessionRepository.loadSavedSet(wordListId);
    if (existing) {
      const isConfirmed = await confirm(
        REPLACE_SAVED_TITLE,
        REPLACE_SAVED_MESSAGE,
        REPLACE_SAVED_LABEL,
      );
      if (!isConfirmed) return;
    }
    const { wordIds } = loaded.session.toSnapshot();
    await practiceSessionRepository.saveSavedSet(profileId, wordListId, wordIds);
    loaded.isSavedSet = true;
    setIsSavedSet(true);
    if (summary?.deckCompletedMs !== undefined) {
      await practiceSessionRepository.recordSavedSetTime(wordListId, summary.deckCompletedMs);
    }
  }, [practiceSessionRepository, profileId, summary, wordListId]);

  /** Saves the set for this list so it can be resumed from the Practice tab; time stops. */
  const pauseSession = useCallback(async () => {
    const loaded = loadedRef.current;
    if (!loaded || summary) return;
    loaded.timer.pause();
    await practiceSessionRepository.savePausedSet(profileId, {
      wordListId,
      setSize,
      state: {
        session: loaded.session.toSnapshot(),
        timer: loaded.timer.toSnapshot(),
        isSavedSet: loaded.isSavedSet,
      },
    });
  }, [practiceSessionRepository, profileId, setSize, summary, wordListId]);

  const showNextCard = useCallback(
    (result: CardAnswerResult) => {
      const loaded = loadedRef.current;
      if (!loaded) return;
      updateProgress(loaded.session);
      if (result.hasJustCompletedDeck) {
        loaded.timer.markDeckCompleted();
        setIsDeckCompletePromptVisible(true);
      }
      if (result.isAllLearned) {
        void endSession();
        return;
      }
      setCurrentCard(loaded.cardsByWordId.get(loaded.session.currentWordId ?? -1) ?? null);
      setIsRevealed(false);
      setFont((previousFont) => pickNextCardFont(cardFonts, previousFont));
    },
    [endSession, cardFonts],
  );

  /**
   * Applies an answer (or a skip, with no answer to save) to the current card and moves on. The
   * answer is saved in the background so a slow write never holds up the next card.
   */
  const answerCurrentCard = useCallback(
    (
      answer: ReviewAnswer | null,
      applyToSession: (session: PracticeSession) => CardAnswerResult,
      levelBefore: WordLevelState | null = null,
    ) => {
      const loaded = loadedRef.current;
      const wordId = loaded?.session.currentWordId;
      if (!loaded || wordId === undefined) return;
      const reviewEventId =
        answer === null
          ? null
          : reviewEventRepository.recordReviewEvent({
              profileId,
              wordId,
              answer,
              answeredAtMs: Date.now(),
            });
      const result = applyToSession(loaded.session);
      undoStackRef.current.push({
        wordId,
        reviewEventId,
        levelBefore,
        hasCompletedDeck: result.hasJustCompletedDeck,
      });
      showNextCard(result);
    },
    [profileId, reviewEventRepository, showNextCard],
  );

  const markMissed = useCallback(
    () => answerCurrentCard(ReviewAnswer.Missed, (session) => session.markMissed()),
    [answerCurrentCard],
  );

  const markPartlyCorrect = useCallback(
    () => answerCurrentCard(ReviewAnswer.PartlyCorrect, (session) => session.markPartlyCorrect()),
    [answerCurrentCard],
  );

  const markGotten = useCallback(
    () => answerCurrentCard(ReviewAnswer.Gotten, (session) => session.markGotten()),
    [answerCurrentCard],
  );

  const skipCard = useCallback(() => {
    if (!loadedRef.current?.session.canSkipCurrentCard) return;
    answerCurrentCard(null, (session) => session.markSkipped());
  }, [answerCurrentCard]);

  const markLearned = useCallback(async () => {
    const loaded = loadedRef.current;
    const wordId = loaded?.session.currentWordId;
    if (!loaded || wordId === undefined) return;
    const card = loaded.cardsByWordId.get(wordId);
    if (!card || !canMarkLearned(card.word.frequencyTier)) return;
    const message = markLearnedMessage(card.word.frequencyTier);
    const isConfirmed = await confirm('Mark as learned?', message, 'Mark learned');
    if (!isConfirmed) return;
    const levelBefore = await wordRepository.levelStateOf(wordId);
    await wordRepository.markWordLearned(wordId);
    answerCurrentCard(ReviewAnswer.Learned, (session) => session.markLearned(), levelBefore);
  }, [answerCurrentCard, wordRepository]);

  /** Brings the previous card back, revealed, and takes back the answer it was given. */
  const goToPreviousCard = useCallback(async () => {
    const loaded = loadedRef.current;
    const undo = undoStackRef.current.pop();
    if (!loaded || !undo) return;
    const wordId = loaded.session.goBack();
    if (undo.hasCompletedDeck) loaded.timer.clearDeckCompleted();
    updateProgress(loaded.session);
    setCurrentCard(loaded.cardsByWordId.get(wordId ?? -1) ?? null);
    setIsRevealed(true);
    if (undo.reviewEventId) {
      await reviewEventRepository.deleteReviewEvent(await undo.reviewEventId);
    }
    if (undo.levelBefore) await wordRepository.restoreLevelState(undo.wordId, undo.levelBefore);
  }, [reviewEventRepository, wordRepository]);

  const currentSameMeaningCards = useMemo(
    () => (currentCard ? sameMeaningCards(currentCard, listCards) : []),
    [currentCard, listCards],
  );

  return {
    isLoading,
    /** Loaded, but the set is empty, e.g. Reinforcement only on a list with no such words. */
    hasNoCards: !isLoading && progress.total === 0,
    currentCard,
    /** Other words in the list whose meanings all match the current card's. */
    sameMeaningCards: currentSameMeaningCards,
    isRevealed,
    reveal: () => setIsRevealed(true),
    font,
    elapsedMs,
    progress,
    isDeckCompletePromptVisible,
    keepGoing: () => setIsDeckCompletePromptVisible(false),
    markMissed,
    markPartlyCorrect,
    markGotten,
    markLearned,
    skipCard,
    canSkip: cardActions.canSkip,
    goToPreviousCard,
    canGoBack: cardActions.canGoBack,
    endSession,
    pauseSession,
    saveSet,
    isSavedSet,
    summary,
  };
}
