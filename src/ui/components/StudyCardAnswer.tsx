import type { TextStyle } from 'react-native';
import { StyleSheet, Text, View } from 'react-native';

import { PhoneticDisplay } from '../../data/repositories/settingsRepository';
import type { StudyCardDetails, StudyCardExample } from '../../domain/studyCardDetails';
import { ENGLISH_FONT_FAMILY, colors, fontSizes, spacing } from '../theme';
import { ChineseText } from './ChineseText';
import { PhoneticText } from './PhoneticText';

interface StudyCardAnswerProps {
  details: StudyCardDetails;
  /** The card's font size for a text: its base size at the user's card text size, shrunk to fit. */
  fontSizeFor: (baseSize: number, minimumSize: number) => number;
}

/** The smallest each text may shrink to when a long card is fitted (see useCardTextFit). */
const MINIMUM_FONT_SIZES = {
  meaning: fontSizes.body,
  chinese: fontSizes.body,
  phonetic: fontSizes.small,
  label: fontSizes.small,
} as const;

/** Font sizes for one card, so every row uses the same fitted sizes. */
interface AnswerTextStyles {
  meaning: TextStyle;
  chinese: TextStyle;
  phonetic: TextStyle;
  label: TextStyle;
}

interface LabeledRowProps {
  label: string;
  item: StudyCardExample;
  textStyles: AnswerTextStyles;
  /** Shows pinyin and zhuyin together whatever the setting, e.g. for a component's own sound. */
  phoneticDisplay?: PhoneticDisplay;
}

function LabeledRow({ label, item, textStyles, phoneticDisplay }: LabeledRowProps) {
  return (
    <View style={styles.row}>
      <Text style={textStyles.label}>{label}</Text>
      <ChineseText text={item.text} style={textStyles.chinese} />
      <PhoneticText
        numberedPinyin={item.reading}
        style={textStyles.phonetic}
        phoneticDisplay={phoneticDisplay}
      />
    </View>
  );
}

/** The revealed side of a special practice card: a component's or a zhuyin symbol's details. */
export function StudyCardAnswer({ details, fontSizeFor }: StudyCardAnswerProps) {
  const textStyles: AnswerTextStyles = {
    meaning: {
      ...styles.meaning,
      fontSize: fontSizeFor(fontSizes.title, MINIMUM_FONT_SIZES.meaning),
    },
    chinese: {
      ...styles.chinese,
      fontSize: fontSizeFor(fontSizes.title, MINIMUM_FONT_SIZES.chinese),
    },
    phonetic: {
      ...styles.phonetic,
      fontSize: fontSizeFor(fontSizes.body, MINIMUM_FONT_SIZES.phonetic),
    },
    label: { ...styles.label, fontSize: fontSizeFor(fontSizes.small, MINIMUM_FONT_SIZES.label) },
  };
  const meaning = details.meaning ? (
    <Text style={textStyles.meaning}>{details.meaning}</Text>
  ) : null;
  const soundLabel = details.soundLabel ? `Pinyin: ${details.soundLabel}` : '';
  const sound = details.soundLabel ? <Text style={textStyles.meaning}>{soundLabel}</Text> : null;
  const fullForm = details.fullForm ? (
    <LabeledRow
      label="Sounds like"
      item={details.fullForm}
      textStyles={textStyles}
      phoneticDisplay={PhoneticDisplay.Both}
    />
  ) : null;
  const description = details.description ? (
    <LabeledRow label="Name" item={details.description} textStyles={textStyles} />
  ) : null;
  const examples = details.examples.map((example) => (
    <View key={example.text} style={styles.example}>
      <ChineseText text={example.text} style={textStyles.chinese} />
      <PhoneticText numberedPinyin={example.reading} style={textStyles.phonetic} />
    </View>
  ));
  return (
    <View style={styles.container}>
      {meaning}
      {sound}
      {fullForm}
      {description}
      <Text style={textStyles.label}>Examples</Text>
      <View style={styles.examples}>{examples}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.small,
  },
  meaning: {
    fontFamily: ENGLISH_FONT_FAMILY,
    fontSize: fontSizes.title,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.small,
  },
  label: {
    fontFamily: ENGLISH_FONT_FAMILY,
    fontSize: fontSizes.small,
    color: colors.textSecondary,
  },
  chinese: {
    fontSize: fontSizes.title,
    color: colors.textPrimary,
  },
  phonetic: {
    fontSize: fontSizes.body,
    color: colors.phonetic,
  },
  examples: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.medium,
  },
  example: {
    alignItems: 'center',
  },
});
