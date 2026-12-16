import type { MeaningFeedback, MeaningOption } from '../components/MeaningQuestionView';
import { MeaningOptionState } from '../components/MeaningQuestionView';
import type { PickableWord } from '../components/MeaningPickView';
import {
  MEANING_QUESTION_PROMPT,
  answerFeedbackTitle,
  meaningMatchScores,
  meaningOptionLabel,
  passPhoneText,
  pickWordHint,
  playerResultRows,
  pickWordTitle,
  turnText,
  winnerText,
  winningPlayers,
} from '../../services/gameText';
import { phoneticText } from '../../services/phoneticText';
import type { LoadedGamePlayers } from './useGamePlayers';
import type { useMeaningMatch } from './useMeaningMatch';

type MeaningMatch = ReturnType<typeof useMeaningMatch>;

const NEXT_TURN_LABEL = 'Next';
const SEE_RESULTS_LABEL = 'See results';

function feedbackFor(match: MeaningMatch): MeaningFeedback | null {
  if (match.selectedWordId === null || !match.answerWord) return null;
  const reading = phoneticText(match.answerWord.reading, match.answerer.phoneticDisplay);
  const isLastTurn = match.turn.turnIndex + 1 >= match.turnCount;
  return {
    title: answerFeedbackTitle(match.isAnswerCorrect),
    answerText: `${match.answerWord.headword}  ${reading}`,
    onNext: match.next,
    nextLabel: isLastTurn ? SEE_RESULTS_LABEL : NEXT_TURN_LABEL,
  };
}

function optionState(isAnswered: boolean, isRight: boolean, isPicked: boolean) {
  if (!isAnswered) return MeaningOptionState.Open;
  if (isRight) return MeaningOptionState.Right;
  return isPicked ? MeaningOptionState.WrongPick : MeaningOptionState.Other;
}

function optionsFor(match: MeaningMatch): MeaningOption[] {
  const isAnswered = match.selectedWordId !== null;
  return match.options.map((word) => {
    const isRight = word.id === match.answerWord?.id;
    const isPicked = word.id === match.selectedWordId;
    return {
      key: word.id,
      label: meaningOptionLabel(word.headword, isAnswered, isRight, isPicked),
      state: optionState(isAnswered, isRight, isPicked),
      onChoose: () => match.answer(word),
    };
  });
}

/** What each stage of the meaning match screen shows, worked out from the match's state. */
export function useMeaningMatchView(match: MeaningMatch, players: LoadedGamePlayers) {
  const firstName = players.first.name;
  const secondName = players.second.name;
  const resultPlayers = [players.first, players.second] as const;
  const stepLabel = turnText(match.turn.turnIndex, match.turnCount);
  const pickWords: PickableWord[] = match.pickWords.map(({ pair, word }) => ({
    key: word.id,
    word,
    onPick: () => match.pick(pair),
  }));
  return {
    stepLabel,
    pickTitle: pickWordTitle(match.picker.name),
    pickHint: pickWordHint(match.answerer.name),
    pickWords,
    handoffTitle: passPhoneText(match.answerer.name),
    handoffIcon: match.answerer.icon,
    questionHeading: `${stepLabel} · ${match.answerer.name}`,
    questionPrompt: MEANING_QUESTION_PROMPT,
    options: optionsFor(match),
    feedback: feedbackFor(match),
    resultTitle: winnerText(match.winner, firstName, secondName),
    resultRows: playerResultRows(resultPlayers, meaningMatchScores(match.scores), match.winner),
    winners: winningPlayers(resultPlayers, match.winner),
  };
}
