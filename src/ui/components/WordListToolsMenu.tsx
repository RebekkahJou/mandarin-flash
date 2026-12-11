import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { spacing } from '../theme';
import { CompactButton } from './CompactButton';

/** One tool in the menu. */
export interface WordListTool {
  label: string;
  onPress: () => void;
}

interface WordListToolsMenuProps {
  /** The tools this list offers, in menu order; lists that can't be renamed leave some out. */
  tools: readonly WordListTool[];
  onSort: () => void;
}

/** "List tools" opens and closes a row of tools; Sort stays visible beside it. */
export function WordListToolsMenu({ tools, onSort }: WordListToolsMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const toggleLabel = isOpen ? 'List tools ▴' : 'List tools ▾';
  const runTool = (tool: WordListTool) => {
    setIsOpen(false);
    tool.onPress();
  };
  const menu = isOpen ? (
    <View style={styles.menu}>
      {tools.map((tool) => (
        <CompactButton
          key={tool.label}
          label={tool.label}
          onPress={() => runTool(tool)}
          isOutlined
        />
      ))}
    </View>
  ) : null;
  return (
    <View style={styles.container}>
      <View style={styles.toggleRow}>
        <CompactButton
          label={toggleLabel}
          accessibilityLabel="List tools"
          onPress={() => setIsOpen(!isOpen)}
          isExpanded={isOpen}
          isOutlined
        />
        <CompactButton label="Sort" onPress={onSort} isOutlined />
      </View>
      {menu}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.small,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  menu: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.small,
  },
});
