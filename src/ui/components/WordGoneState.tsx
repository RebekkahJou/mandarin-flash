import { EmptyState } from './EmptyState';
import { LoadingView } from './LoadingView';

interface WordGoneStateProps {
  isLoaded: boolean;
  onBack: () => void;
}

/** A word page while its word loads, or once it turns out the word was deleted. */
export function WordGoneState({ isLoaded, onBack }: WordGoneStateProps) {
  if (!isLoaded) return <LoadingView message="Loading the word…" />;
  return (
    <EmptyState
      title="This word was deleted"
      hint="It's no longer in any of your lists."
      primaryAction={{ label: 'Back', onPress: onBack }}
    />
  );
}
