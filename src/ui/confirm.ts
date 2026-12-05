import { Alert } from 'react-native';

import type { PlannedListAddition } from '../services/wordAdditionPlanner';

/** Promise-based confirmation dialog, so several warnings can be asked one after another. */
export function confirm(
  title: string,
  message: string,
  confirmLabel = 'Continue',
  cancelLabel = 'Cancel',
): Promise<boolean> {
  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: cancelLabel, style: 'cancel', onPress: () => resolve(false) },
        { text: confirmLabel, onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}

export interface ChoiceOption<Value> {
  label: string;
  value: Value;
}

/** Asks the user to pick one option (Android shows at most two next to Cancel); null if none. */
export function choose<Value>(
  title: string,
  message: string,
  options: readonly ChoiceOption<Value>[],
): Promise<Value | null> {
  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: 'Cancel', style: 'cancel', onPress: () => resolve(null) },
        ...options.map((option) => ({ text: option.label, onPress: () => resolve(option.value) })),
      ],
      { cancelable: true, onDismiss: () => resolve(null) },
    );
  });
}

export function showMessage(title: string, message: string): void {
  Alert.alert(title, message);
}

/** Shows a message and resolves once it is closed, for a notice to read before going on. */
export function acknowledge(title: string, message: string, okLabel = 'OK'): Promise<void> {
  return new Promise((resolve) => {
    Alert.alert(title, message, [{ text: okLabel, onPress: () => resolve() }], {
      cancelable: true,
      onDismiss: () => resolve(),
    });
  });
}

/** Asks the user about each warning; a list is skipped if any of its warnings is declined. */
export async function confirmPlannedAdditions(
  plan: readonly PlannedListAddition[],
): Promise<PlannedListAddition[]> {
  const confirmed: PlannedListAddition[] = [];
  for (const addition of plan) {
    let isAccepted = true;
    for (const warning of addition.warnings) {
      isAccepted = isAccepted && (await confirm('Please confirm', warning.message, 'Add anyway'));
    }
    if (isAccepted) confirmed.push(addition);
  }
  return confirmed;
}
