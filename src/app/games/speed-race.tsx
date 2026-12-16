import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';

import type { SpeedRaceOptions } from '../../domain/speedRace';
import { parseSpeedRaceOptions } from '../../domain/speedRace';
import { GameHandoff } from '../../ui/components/GameHandoff';
import { LoadingView } from '../../ui/components/LoadingView';
import { GameResultsView } from '../../ui/components/GameResultsView';
import { ScreenContainer } from '../../ui/components/ScreenContainer';
import { SpeedRaceTurnView } from '../../ui/components/SpeedRaceTurnView';
import type { LoadedGamePlayers } from '../../ui/hooks/useGamePlayers';
import { useGamePlayers } from '../../ui/hooks/useGamePlayers';
import { useLeaveChallengeConfirmation } from '../../ui/hooks/useLeaveChallengeConfirmation';
import { SpeedRaceStage, useSpeedRace } from '../../ui/hooks/useSpeedRace';
import { useSpeedRaceText } from '../../ui/hooks/useSpeedRaceText';

type SpeedRaceParams = {
  opponentId: string;
  wordCount: string;
  roundCount: string;
  cardFront: string;
};

export default function SpeedRaceScreen() {
  const params = useLocalSearchParams<SpeedRaceParams>();
  const { wordCount, roundCount, cardFront } = params;
  const options = useMemo(
    () => parseSpeedRaceOptions({ wordCount, roundCount, cardFront }),
    [wordCount, roundCount, cardFront],
  );
  const players = useGamePlayers(Number(params.opponentId));
  if (!players) {
    return (
      <ScreenContainer>
        <LoadingView />
      </ScreenContainer>
    );
  }
  // Replacing the screen starts a fresh race with the same players and options.
  const playAgain = () => router.replace({ pathname: '/games/speed-race', params });
  return <SpeedRace players={players} options={options} onPlayAgain={playAgain} />;
}

interface SpeedRaceProps {
  players: LoadedGamePlayers;
  options: SpeedRaceOptions;
  onPlayAgain: () => void;
}

/** The race itself, started once both players and their shared words have loaded. */
function SpeedRace({ players, options, onPlayAgain }: SpeedRaceProps) {
  const race = useSpeedRace(players, options);
  const text = useSpeedRaceText(race, players);
  useLeaveChallengeConfirmation(race.stage !== SpeedRaceStage.Finished);

  if (race.stage === SpeedRaceStage.Finished) {
    return (
      <ScreenContainer>
        <GameResultsView
          title={text.resultTitle}
          rows={text.resultRows}
          notes={text.resultNotes}
          winners={text.winners}
          onPlayAgain={onPlayAgain}
          onDone={() => router.back()}
        />
      </ScreenContainer>
    );
  }
  if (race.stage === SpeedRaceStage.Ready || !race.currentWord) {
    return (
      <ScreenContainer>
        <GameHandoff
          stepLabel={text.stepLabel}
          title={text.handoffTitle}
          icon={text.handoffIcon}
          note={text.handoffNote}
          startLabel={text.startLabel}
          onStart={race.startTurn}
        />
      </ScreenContainer>
    );
  }
  return (
    <ScreenContainer>
      <SpeedRaceTurnView
        heading={text.turnHeading}
        progressText={text.progressText}
        elapsedMs={race.elapsedMs}
        word={race.currentWord}
        front={options.cardFront}
        phoneticDisplay={race.currentPlayer.phoneticDisplay}
        font={race.font}
        isRevealed={race.isRevealed}
        onReveal={race.reveal}
        onMissed={race.markMissed}
        onGotten={race.markGotten}
      />
    </ScreenContainer>
  );
}
