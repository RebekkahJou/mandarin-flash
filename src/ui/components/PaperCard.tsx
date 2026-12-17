import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '../theme';
import { CardCorner, CardCornerTab } from './CardCornerTab';
import { CardShadow } from './CardShadow';

/** Room above the content for the corner badges (e.g. learning level, variant form). */
const PAPER_CARD_TOP_SPACE = 56;
const COMPACT_TOP_SPACE = spacing.large;
const CARD_RULE_WIDTH = 1.5;
/** The rule and the header reach this far into the card's side padding. */
const RULE_INSET = spacing.large - spacing.medium;

interface PaperCardProps {
  children: ReactNode;
  /** A small, fixed-height card for previews (e.g. Settings, the welcome screen), not a full one. */
  isCompact?: boolean;
  /**
   * Shown above the orange rule, e.g. the learning level tag and the variant button. The rule
   * moves down when large text makes them taller, so it never crosses them.
   */
  header?: ReactNode;
}

/**
 * A white index card: a soft shadow, an orange rule near the top and two folded-up bottom
 * corners. The corners are drag handles inside a SwipeableCard and only decoration elsewhere.
 */
export function PaperCard({ children, isCompact = false, header = null }: PaperCardProps) {
  const topSpace = isCompact ? COMPACT_TOP_SPACE : PAPER_CARD_TOP_SPACE;
  const paperStyle = isCompact ? styles.compactPaper : styles.paper;
  const cardStyle = [styles.card, !isCompact && styles.fill];
  const headerStyle = [
    styles.header,
    { minHeight: topSpace - spacing.small },
    !isCompact && styles.fullHeader,
  ];
  return (
    <View style={paperStyle}>
      <CardShadow />
      <View style={cardStyle}>
        <View style={headerStyle}>{header}</View>
        <View style={styles.topRule} />
        {children}
        <CardCornerTab corner={CardCorner.Left} />
        <CardCornerTab corner={CardCorner.Right} />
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
  // Level tag on the left, variant form on the right; they wrap at very large text.
  header: {
    alignSelf: 'stretch',
    marginHorizontal: -RULE_INSET,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.small,
  },
  fullHeader: {
    alignItems: 'center',
    paddingTop: spacing.small,
    paddingBottom: spacing.extraSmall,
  },
  topRule: {
    alignSelf: 'stretch',
    marginHorizontal: -RULE_INSET,
    marginBottom: spacing.small - CARD_RULE_WIDTH,
    height: CARD_RULE_WIDTH,
    backgroundColor: colors.cardRule,
  },
});
