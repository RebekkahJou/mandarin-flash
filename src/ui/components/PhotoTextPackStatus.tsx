import { StyleSheet, Text, View } from 'react-native';

import type { StorePack } from '../../domain/storePacks';
import type { StorePackRowData } from '../hooks/useStorePacks';
import { spacing, textStyles } from '../theme';
import { LanguagePackRow } from './LanguagePackRow';
import { PrimaryButton } from './PrimaryButton';

interface PhotoTextPackStatusProps {
  isPackInstalled: boolean;
  /** The OCR pack from Google Play, when Play can deliver it and it isn't installed. */
  storeRows: readonly StorePackRowData[];
  onGet: (storePack: StorePack) => void;
  isInstalling: boolean;
  onInstallFile: () => void;
}

const READY_HINT = 'The photo text pack is installed. "Add words" now has "Find words in a photo".';
const NEEDS_PACK_HINT =
  'Reading photos needs the photo text pack. Install its .mfpack file. Photos are read on this phone and never leave it.';
const NEEDS_PACK_WITH_STORE_HINT =
  'Reading photos needs the photo text pack. Get it from Google Play or install its .mfpack file. Photos are read on this phone and never leave it.';

/** Under the "Read text in photos" switch: whether its pack is installed, and ways to get it. */
export function PhotoTextPackStatus({
  isPackInstalled,
  storeRows,
  onGet,
  isInstalling,
  onInstallFile,
}: PhotoTextPackStatusProps) {
  if (isPackInstalled) return <Text style={styles.hint}>{READY_HINT}</Text>;

  const hint = storeRows.length > 0 ? NEEDS_PACK_WITH_STORE_HINT : NEEDS_PACK_HINT;
  const installLabel = isInstalling ? 'Installing…' : 'Install a pack file';
  const renderStoreRow = (row: StorePackRowData) => {
    const getAction = row.actionLabel
      ? { label: row.actionLabel, onPress: () => onGet(row.storePack), isDestructive: false }
      : null;
    return (
      <LanguagePackRow key={row.key} title={row.title} details={row.details} action={getAction} />
    );
  };
  return (
    <View style={styles.container}>
      <Text style={styles.hint}>{hint}</Text>
      {storeRows.map(renderStoreRow)}
      <View style={styles.buttonRow}>
        <PrimaryButton
          label={installLabel}
          onPress={onInstallFile}
          isDisabled={isInstalling}
          isOutlined
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.small,
  },
  hint: textStyles.hint,
  buttonRow: {
    flexDirection: 'row',
  },
});
