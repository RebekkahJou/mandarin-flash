import { GamePlayer } from '../../domain/gamePlayers';
import {
  gameProgressText,
  passPhoneText,
  playerTurnTitle,
  roundText,
  playerResultRows,
  speedRaceRoundLine,
  speedRaceStartLabel,
  speedRaceTotalScores,
  turnTimeNote,
  winnerText,
  winningPlayers,
} from '../../services/gameText';
import type { LoadedGamePlayers } from './useGamePlayers';
import type { useSpeedRace } from './useSpeedRace';

type SpeedRace = ReturnType<typeof useSpeedRace>;

function resultText(race: SpeedRace, players: LoadedGamePlayers) {
  const firstName = players.first.name;
  const secondName = players.second.name;
  if (!race.outcome) return { resultTitle: '', resultRows: [], resultNotes: [], winners: [] };
  const resultPlayers = [players.first, players.second] as const;
  // With one round, the totals already say it all.
  const roundLines = race.roundTimes.map((times, index) =>
    speedRaceRoundLine(index, times, firstName, secondName),
  );
  return {
    resultTitle: winnerText(race.outcome.winner, firstName, secondName),
    resultRows: playerResultRows(
      resultPlayers,
      speedRaceTotalScores(race.outcome),
      race.outcome.winner,
    ),
    resultNotes: roundLines.length > 1 ? roundLines : [],
    winners: winningPlayers(resultPlayers, race.outcome.winner),
  };
}

/** Everything the speed race screen says, worked out from the race's state. */
export function useSpeedRaceText(race: SpeedRace, players: LoadedGamePlayers) {
  const firstName = players.first.name;
  const secondName = players.second.name;
  const playerName = race.currentPlayer.name;
  const previousName = race.turn.player === GamePlayer.First ? secondName : firstName;
  const stepLabel = roundText(race.turn.roundIndex, race.roundCount);
  const isFirstTurn = race.lastTurnMs === null;
  return {
    stepLabel,
    handoffIcon: race.currentPlayer.icon,
    handoffTitle: isFirstTurn ? playerTurnTitle(playerName) : passPhoneText(playerName),
    handoffNote: isFirstTurn ? null : turnTimeNote(previousName, race.lastTurnMs ?? 0),
    startLabel: speedRaceStartLabel(race.setSize),
    turnHeading: `${stepLabel} · ${playerName}`,
    progressText: gameProgressText(race.progress.completed, race.progress.total),
    ...resultText(race, players),
  };
}
