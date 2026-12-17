import { StyleSheet, Text, View } from 'react-native';

import { PackKind } from '../../domain/packMetadata';
import { InfoButton } from '../../ui/components/InfoButton';
import { LanguagePackRow } from '../../ui/components/LanguagePackRow';
import { PrimaryButton } from '../../ui/components/PrimaryButton';
import { ScreenContainer } from '../../ui/components/ScreenContainer';
import { SectionTitle } from '../../ui/components/SectionTitle';
import type { LanguagePackRowData } from '../../ui/hooks/useLanguagePackList';
import { useLanguagePackList } from '../../ui/hooks/useLanguagePackList';
import type { StorePackRowData } from '../../ui/hooks/useStorePacks';
import { useStorePacks } from '../../ui/hooks/useStorePacks';
import { spacing, textStyles } from '../../ui/theme';

const HINT = "A language pack holds a language's dictionary and example sentences.";
const MORE_INFO =
  'To add one, tap Open on a downloaded .mfpack file and choose Mandarin Flash, or pick the file here with "Install a pack file". Packs are checked before they are installed, and the app never goes online to get them.';
const MORE_INFO_WITH_STORE_PACKS =
  'Get one from Google Play below, tap Open on a downloaded .mfpack file and choose Mandarin Flash, or pick the file here with "Install a pack file". Packs are checked before they are installed, and the app itself never goes online.';

export default function LanguagePacksScreen() {
  const { rows, isInstalling, chooseAndInstall, remove } = useLanguagePackList();
  const { rows: storeRows, getPack } = useStorePacks(PackKind.Language);
  const hasStorePacks = storeRows.length > 0;
  const moreInfo = hasStorePacks ? MORE_INFO_WITH_STORE_PACKS : MORE_INFO;
  const installLabel = isInstalling ? 'Installing…' : 'Install a pack file';

  const renderRow = (row: LanguagePackRowData) => {
    const removeAction = {
      label: 'Remove',
      onPress: () => void remove(row.pack),
      isDestructive: true,
    };
    const action = row.canRemove ? removeAction : null;
    return (
      <LanguagePackRow key={row.key} title={row.title} details={row.details} action={action} />
    );
  };

  const renderStoreRow = (row: StorePackRowData) => {
    const getAction = row.actionLabel
      ? { label: row.actionLabel, onPress: () => void getPack(row.storePack), isDestructive: false }
      : null;
    return (
      <LanguagePackRow key={row.key} title={row.title} details={row.details} action={getAction} />
    );
  };

  const storeSection = hasStorePacks ? (
    <>
      <SectionTitle title="Available from Google Play" />
      <View style={styles.rows}>{storeRows.map(renderStoreRow)}</View>
    </>
  ) : null;

  return (
    <ScreenContainer isScrollable>
      <View style={styles.hintRow}>
        <Text style={styles.hint}>{HINT}</Text>
        <InfoButton topic="Getting language packs" text={moreInfo} />
      </View>
      <View style={styles.buttonRow}>
        <PrimaryButton
          label={installLabel}
          onPress={() => void chooseAndInstall()}
          isDisabled={isInstalling}
        />
      </View>
      {storeSection}
      <SectionTitle title="Installed" />
      <View style={styles.rows}>{rows.map(renderRow)}</View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.extraSmall,
  },
  hint: {
    ...textStyles.hint,
    flexShrink: 1,
  },
  buttonRow: {
    flexDirection: 'row',
  },
  rows: {
    gap: spacing.small,
  },
});
