import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, fontSizes, spacing, textStyles } from '../theme';
import type { ModalAction } from './InfoModal';
import { PrimaryButton } from './PrimaryButton';

/** One line of a summary, e.g. "Total time" and "4:12". */
export interface SummaryRow {
  key: string;
  label: string;
  value: string;
  /** A short mark after the label, e.g. "★ Winner"; the words carry the meaning, not a color. */
  mark?: string;
}

interface RoundSummaryProps {
  title: string;
  rows: readonly SummaryRow[];
  /** Shown above the title, e.g. a celebration. */
  header?: ReactNode;
  /** Shown under the rows, e.g. the winner's badge. */
  footer?: ReactNode;
  /** The main button, filled (e.g. "Done"). */
  primaryAction: ModalAction;
  /** Other choices, outlined (e.g. "Another set", "Save this set"). */
  otherActions?: readonly ModalAction[];
}

/** The end of a practice set or a challenge: how it went, then what to do next. */
export function RoundSummary({
  title,
  rows,
  header,
  footer,
  primaryAction,
  otherActions = [],
}: RoundSummaryProps) {
  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      {header}
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      <View style={styles.rows}>
        {rows.map((row) => (
          <SummaryLine key={row.key} row={row} />
        ))}
      </View>
      {footer}
      <View style={styles.buttonRow}>
        <PrimaryButton label={primaryAction.label} onPress={primaryAction.onPress} />
      </View>
      {otherActions.map((action) => (
        <View key={action.label} style={styles.buttonRow}>
          <PrimaryButton label={action.label} onPress={action.onPress} isOutlined />
        </View>
      ))}
    </ScrollView>
  );
}

function SummaryLine({ row }: { row: SummaryRow }) {
  const mark = row.mark ? <Text style={styles.mark}>{row.mark}</Text> : null;
  return (
    <View style={styles.line}>
      <View style={styles.labelArea}>
        <Text style={styles.label}>{row.label}</Text>
        {mark}
      </View>
      <Text style={styles.value}>{row.value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: spacing.large,
    paddingVertical: spacing.medium,
  },
  title: {
    ...textStyles.screenHeading,
    textAlign: 'center',
  },
  rows: {
    gap: spacing.small,
  },
  // Label left and value right, so the lines read as a table.
  line: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.medium,
  },
  labelArea: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing.small,
  },
  label: {
    fontSize: fontSizes.title,
    color: colors.textPrimary,
  },
  mark: {
    fontSize: fontSizes.body,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  value: {
    fontSize: fontSizes.title,
    fontWeight: '600',
    color: colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  buttonRow: {
    flexDirection: 'row',
  },
});
