import { StyleSheet, Text, View } from 'react-native';

import { PhoneticDisplay } from '../../data/repositories/settingsRepository';
import type { StudyCardDetails, StudyCardExample } from '../../domain/studyCardDetails';
import { ENGLISH_FONT_FAMILY, colors, fontSizes, spacing } from '../theme';
import { ChineseText } from './ChineseText';
import { PhoneticText } from './PhoneticText';

interface StudyCardAnswerProps {
  details: StudyCardDetails;
}

interface LabeledRowProps {
  label: string;
  item: StudyCardExample;
  /** Shows pinyin and zhuyin together whatever the setting, e.g. for a component's own sound. */
  phoneticDisplay?: PhoneticDisplay;
}

function LabeledRow({ label, item, phoneticDisplay }: LabeledRowProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <ChineseText text={item.text} style={styles.chinese} />
      <PhoneticText
        numberedPinyin={item.reading}
        style={styles.phonetic}
        phoneticDisplay={phoneticDisplay}
      />
    </View>
  );
}

/** The revealed side of a special practice card: a component's or a zhuyin symbol's details. */
export function StudyCardAnswer({ details }: StudyCardAnswerProps) {
  const meaning = details.meaning ? <Text style={styles.meaning}>{details.meaning}</Text> : null;
  const soundLabel = details.soundLabel ? `Pinyin: ${details.soundLabel}` : '';
  const sound = details.soundLabel ? <Text style={styles.meaning}>{soundLabel}</Text> : null;
  const fullForm = details.fullForm ? (
    <LabeledRow
      label="Sounds like"
      item={details.fullForm}
      phoneticDisplay={PhoneticDisplay.Both}
    />
  ) : null;
  const description = details.description ? (
    <LabeledRow label="Name" item={details.description} />
  ) : null;
  const examples = details.examples.map((example) => (
    <View key={example.text} style={styles.example}>
      <ChineseText text={example.text} style={styles.chinese} />
      <PhoneticText numberedPinyin={example.reading} style={styles.phonetic} />
    </View>
  ));
  return (
    <View style={styles.container}>
      {meaning}
      {sound}
      {fullForm}
      {description}
      <Text style={styles.label}>Examples</Text>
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
