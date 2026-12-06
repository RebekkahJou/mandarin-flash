/** "1 word", "2 words". */
export function formatWordCount(count: number): string {
  return `${count} ${count === 1 ? 'word' : 'words'}`;
}

/** The All words button for adding the selected words to lists, e.g. "Add 3 words to lists". */
export function addSelectedToListsLabel(selectedCount: number): string {
  return `Add ${formatWordCount(selectedCount)} to lists`;
}
