import { Stack, router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import type { FrequencyTier } from '../../domain/frequencyTier';
import { FREQUENCY_TIERS_IN_ORDER } from '../../domain/frequencyTier';
import { ChineseText } from '../../ui/components/ChineseText';
import type { Choice } from '../../ui/components/ChoiceChips';
import { ChoiceChips } from '../../ui/components/ChoiceChips';
import { ListCheckboxes } from '../../ui/components/ListCheckboxes';
import { PhoneticText } from '../../ui/components/PhoneticText';
import { PrimaryButton } from '../../ui/components/PrimaryButton';
import { ScreenContainer } from '../../ui/components/ScreenContainer';
import { SectionTitle } from '../../ui/components/SectionTitle';
import { LEARNING_LEVEL_LABELS, learningLevelShareNote } from '../../services/learningLevelText';
import { practiceStatsBreakdown, practiceStatsSummary } from '../../services/wordPracticeStatsText';
import { useWordEditor } from '../../ui/hooks/useWordEditor';
import { ENGLISH_FONT_FAMILY, colors, fontSizes } from '../../ui/theme';

const LEARNING_LEVEL_HINT = `How often this word comes up in practice sets, in every list. ${learningLevelShareNote()}`;

const TIER_CHOICES: Choice<FrequencyTier>[] = FREQUENCY_TIERS_IN_ORDER.map((tier) => ({
  value: tier,
  label: LEARNING_LEVEL_LABELS[tier],
}));

export default function EditWordScreen() {
  const { wordId } = useLocalSearchParams<{ wordId: string }>();
  const {
    word,
    stats,
    lists,
    memberListIds,
    setFrequencyTier,
    toggleList,
    clearStats,
    deleteWord,
  } = useWordEditor(Number(wordId));
  if (!word) return <ScreenContainer>{null}</ScreenContainer>;

  const screenOptions = { title: word.headword };
  const openMeaningsEditor = () =>
    router.push({ pathname: '/words/meanings', params: { wordId: String(word.id) } });
  const meaningsText = word.definitions.join('; ');
  const levelLabel = LEARNING_LEVEL_LABELS[word.frequencyTier];
  const statsSummary = stats ? practiceStatsSummary(stats, levelLabel) : '';
  const statsBreakdown = stats ? practiceStatsBreakdown(stats) : '';
  const statsSection = stats ? (
    <>
      <SectionTitle title="Practice at this level" />
      <Text style={styles.statsSummary}>{statsSummary}</Text>
      <Text style={styles.hint}>{statsBreakdown}</Text>
      <View style={styles.buttonRow}>
        <PrimaryButton label="Clear stats" onPress={() => void clearStats()} isOutlined />
      </View>
    </>
  ) : null;
  return (
    <ScreenContainer isScrollable>
      <Stack.Screen options={screenOptions} />
      <ChineseText text={word.headword} style={styles.character} />
      <PhoneticText numberedPinyin={word.reading} style={styles.phonetic} />
      <Text style={styles.meanings}>{meaningsText}</Text>
      <View style={styles.centeredButtonRow}>
        <PrimaryButton label="Edit meanings" onPress={openMeaningsEditor} isOutlined />
      </View>

      <SectionTitle title="Learning level" />
      <Text style={styles.hint}>{LEARNING_LEVEL_HINT}</Text>
      <ChoiceChips
        choices={TIER_CHOICES}
        selectedValue={word.frequencyTier}
        onSelect={setFrequencyTier}
      />
      {statsSection}

      <SectionTitle title="Lists" />
      <ListCheckboxes lists={lists} selectedListIds={memberListIds} onToggle={toggleList} />

      <View style={styles.buttonRow}>
        <PrimaryButton label="Delete word" onPress={() => void deleteWord()} isOutlined />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  character: {
    fontSize: fontSizes.flashcardPhrase,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  phonetic: {
    fontSize: fontSizes.title,
    color: colors.phonetic,
    textAlign: 'center',
  },
  meanings: {
    fontFamily: ENGLISH_FONT_FAMILY,
    fontSize: fontSizes.body,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  hint: {
    fontSize: fontSizes.body,
    color: colors.textSecondary,
  },
  statsSummary: {
    fontSize: fontSizes.body,
    color: colors.textPrimary,
  },
  buttonRow: {
    flexDirection: 'row',
  },
  centeredButtonRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
});
