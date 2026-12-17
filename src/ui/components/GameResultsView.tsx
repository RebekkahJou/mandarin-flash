import { StyleSheet, Text, View } from 'react-native';

import type { PlayerResultRow, ResultPlayer } from '../../services/gameText';
import { spacing, textStyles } from '../theme';
import { Celebration } from './Celebration';
import { RoundSummary } from './RoundSummary';

/** Big enough to be the screen's celebration. */
const WINNER_BADGE_SIZE = 72;

interface GameResultsViewProps {
  /** Who won, e.g. "Kid wins!". */
  title: string;
  /** Each player's score, the winner marked. */
  rows: readonly PlayerResultRow[];
  /** Extra detail under the scores, e.g. each round's times. */
  notes?: readonly string[];
  /** The winner, or both players in a tie, shown big with stars. */
  winners: readonly ResultPlayer[];
  onPlayAgain: () => void;
  onDone: () => void;
}

function WinnerBadge({ player }: { player: ResultPlayer }) {
  const badge = player.icon ? (
    <Text style={styles.badgeIcon} accessibilityElementsHidden importantForAccessibility="no">
      {player.icon}
    </Text>
  ) : null;
  return (
    <View style={styles.winner}>
      {badge}
      <Text style={styles.winnerName}>{player.name}</Text>
    </View>
  );
}

/** The end of a challenge: the winner, everyone's scores, a celebration and a rematch. */
export function GameResultsView({
  title,
  rows,
  notes = [],
  winners,
  onPlayAgain,
  onDone,
}: GameResultsViewProps) {
  const noteLines = notes.map((note, index) => (
    <Text key={index} style={styles.note}>
      {note}
    </Text>
  ));
  const celebration = (
    <View style={styles.footer}>
      {noteLines}
      <Celebration isLarge>
        <View style={styles.winners}>
          {winners.map((player) => (
            <WinnerBadge key={player.name} player={player} />
          ))}
        </View>
      </Celebration>
    </View>
  );
  return (
    <RoundSummary
      title={title}
      rows={rows}
      footer={celebration}
      primaryAction={{ label: 'Play again', onPress: onPlayAgain }}
      otherActions={[{ label: 'Done', onPress: onDone }]}
    />
  );
}

const styles = StyleSheet.create({
  footer: {
    gap: spacing.large,
  },
  note: {
    ...textStyles.hint,
    textAlign: 'center',
  },
  winners: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.large,
  },
  winner: {
    alignItems: 'center',
  },
  badgeIcon: {
    fontSize: WINNER_BADGE_SIZE,
  },
  winnerName: textStyles.title,
});
