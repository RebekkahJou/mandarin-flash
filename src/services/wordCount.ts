/** "1 word", "2 words". */
export function formatWordCount(count: number): string {
  return `${count} ${count === 1 ? 'word' : 'words'}`;
}

/** The All words button for adding the selected words to lists, e.g. "Add 3 words to lists". */
export function addSelectedToListsLabel(selectedCount: number): string {
  return `Add ${formatWordCount(selectedCount)} to lists`;
}

/** The button for moving the selected words to another learning level, e.g. "Change level of 3 words". */
export function changeLevelButtonLabel(selectedCount: number): string {
  return `Change level of ${formatWordCount(selectedCount)}`;
}

/** The word list button for taking the selected words out of it, e.g. "Remove 3 words". */
export function removeSelectedButtonLabel(selectedCount: number): string {
  return `Remove ${formatWordCount(selectedCount)}`;
}
