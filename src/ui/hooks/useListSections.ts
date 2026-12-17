import { useState } from 'react';

import type { ListSection } from '../../domain/listSections';
import {
  LIST_SECTION_TITLES,
  sectionOf,
  sectionsWithLists,
  shownSection,
} from '../../domain/listSections';
import type { WordList } from '../../domain/wordList';

/**
 * Which word list section a tab shows. The choice lives as long as the tab, so coming back from
 * a list or a practice set returns to the same section.
 */
export function useListSections<Item extends { list: WordList }>(items: readonly Item[]) {
  const [chosenSection, setChosenSection] = useState<ListSection | null>(null);
  const sections = sectionsWithLists(items.map((item) => item.list));
  const section = shownSection(chosenSection, sections);
  return {
    sections,
    /** The side menu's entries, named for display. */
    navItems: sections.map((listSection) => ({
      section: listSection,
      title: LIST_SECTION_TITLES[listSection],
    })),
    /** Undefined until the profile has lists. */
    section,
    selectSection: setChosenSection,
    /** The items whose list is in the shown section, in their order. */
    itemsInSection: items.filter((item) => sectionOf(item.list) === section),
    /** The side menu is only worth showing with more than one section. */
    hasSeveralSections: sections.length > 1,
  };
}
