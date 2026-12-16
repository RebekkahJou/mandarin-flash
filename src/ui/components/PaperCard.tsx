import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '../theme';
import { CardCornerTab } from './CardCornerTab';
import { CardShadow } from './CardShadow';

/** Room above the content for the corner badges (e.g. learning level, variant form). */
export const PAPER_CARD_TOP_SPACE = 56;
const COMPACT_TOP_SPACE = spacing.large;
const CARD_RULE_WIDTH = 1.5;

interface PaperCardProps {
  children: ReactNode;
  /** A small, fixed-height card for previews (e.g. Settings, the welcome screen), not a full one. */
  isCompact?: boolean;
}

/**
 * A white index card: a soft shadow, an orange rule near the top and a folded-up corner. The
 * corner is a drag handle inside a SwipeableCard and only decoration elsewhere.
 */
export function PaperCard({ children, isCompact = false }: PaperCardProps) {
  const topSpace = isCompact ? COMPACT_TOP_SPACE : PAPER_CARD_TOP_SPACE;
  const paperStyle = isCompact ? styles.compactPaper : styles.paper;
  const cardStyle = [styles.card, { paddingTop: topSpace }, !isCompact && styles.fill];
  const ruleStyle = [styles.topRule, { top: topSpace - spacing.small }];
  return (
    <View style={paperStyle}>
      <CardShadow />
      <View style={cardStyle}>
        <View style={ruleStyle} />
        {children}
        <CardCornerTab />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  paper: {
    flex: 1,
  },
  compactPaper: {
    alignSelf: 'stretch',
  },
  fill: {
    flex: 1,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.large,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    paddingHorizontal: spacing.large,
    paddingBottom: spacing.medium,
  },
  topRule: {
    position: 'absolute',
    left: spacing.medium,
    right: spacing.medium,
    height: CARD_RULE_WIDTH,
    backgroundColor: colors.cardRule,
  },
});
