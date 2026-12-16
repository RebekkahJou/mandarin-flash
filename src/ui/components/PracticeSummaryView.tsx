import type { PracticeSummary } from '../hooks/usePracticeSession';
import { formatDuration } from '../../services/savedPracticeText';
import type { ModalAction } from './InfoModal';
import type { SummaryRow } from './RoundSummary';
import { RoundSummary } from './RoundSummary';
import { Celebration } from './Celebration';
import { CelebrationCheck } from './CelebrationCheck';

interface PracticeSummaryViewProps {
  summary: PracticeSummary;
  onDone: () => void;
  /** Starts a new set from the same list, with the same settings. */
  onAnotherSet: () => void;
  /** Saves the set to practice again; the button is left out when undefined (already saved). */
  onSave?: () => void;
}

function summaryRows(summary: PracticeSummary): SummaryRow[] {
  const hasSeparateDeckTime =
    summary.deckCompletedMs !== undefined && summary.deckCompletedMs !== summary.totalElapsedMs;
  const deckTimeRow = hasSeparateDeckTime
    ? [
        {
          key: 'deck',
          label: 'Time to get through every card',
          value: formatDuration(summary.deckCompletedMs ?? 0),
        },
      ]
    : [];
  return [
    { key: 'total', label: 'Total time', value: formatDuration(summary.totalElapsedMs) },
    ...deckTimeRow,
    { key: 'cards', label: 'Cards in set', value: String(summary.cardCount) },
    { key: 'learned', label: 'Marked learned', value: String(summary.learnedCount) },
  ];
}

/** "Set complete" with a short celebration; Done is the main button. */
export function PracticeSummaryView({
  summary,
  onDone,
  onAnotherSet,
  onSave,
}: PracticeSummaryViewProps) {
  const saveAction = onSave ? [{ label: 'Save this set', onPress: onSave }] : [];
  const otherActions: ModalAction[] = [
    { label: 'Another set', onPress: onAnotherSet },
    ...saveAction,
  ];
  const celebration = (
    <Celebration>
      <CelebrationCheck />
    </Celebration>
  );
  return (
    <RoundSummary
      title="Set complete"
      header={celebration}
      rows={summaryRows(summary)}
      primaryAction={{ label: 'Done', onPress: onDone }}
      otherActions={otherActions}
    />
  );
}
