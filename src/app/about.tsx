import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import type { PackLicense } from '../domain/packMetadata';
import { distinctLicensesOf } from '../domain/packMetadata';
import { LicenseNotices } from '../ui/components/LicenseNotices';
import { PrimaryButton } from '../ui/components/PrimaryButton';
import { ScreenContainer } from '../ui/components/ScreenContainer';
import { SectionTitle } from '../ui/components/SectionTitle';
import { useLanguagePacks } from '../ui/LanguagePacksContext';
import { PROFANITY_NOTICE, PROFANITY_NOTICE_TITLE } from '../services/profanityNoticeText';
import { colors, fontSizes } from '../ui/theme';

/**
 * Fonts and code inside the app itself. Each language pack lists its own data sources, shown
 * above these. Keep in sync with docs/THIRD_PARTY.md.
 */
const APP_THIRD_PARTY_NOTICES: readonly PackLicense[] = [
  {
    name: 'Noto Serif TC',
    usage: 'Flashcard font (subset)',
    license: 'SIL Open Font License 1.1',
    source: 'github.com/notofonts/noto-cjk',
  },
  {
    name: 'LXGW WenKai TC',
    usage: 'Flashcard font (subset)',
    license: 'SIL Open Font License 1.1',
    source: 'github.com/lxgw/LxgwWenkaiTC',
  },
  {
    name: 'jf open-huninn (jf open 粉圓)',
    usage: 'Flashcard font (subset)',
    license: 'SIL Open Font License 1.1',
    source: 'github.com/justfont/open-huninn-font',
  },
  {
    name: 'OpenCC (opencc-js)',
    usage: 'Conversion between Simplified and Traditional characters',
    license: 'Apache License 2.0 / MIT',
    source: 'github.com/nk2028/opencc-js',
  },
  {
    name: 'noble-ed25519',
    usage: 'Checking that language packs are genuine',
    license: 'MIT License',
    source: 'github.com/paulmillr/noble-ed25519',
  },
  {
    name: 'SQLCipher',
    usage: 'Keeping your words and progress in an encrypted database',
    license: 'BSD 3-Clause License',
    source: 'github.com/sqlcipher/sqlcipher',
  },
  {
    name: 'OpenSSL',
    usage: "SQLCipher's encryption",
    license: 'Apache License 2.0',
    source: 'github.com/openssl/openssl',
  },
  {
    name: 'ncnn',
    usage: 'Reading text in photos on this phone',
    license: 'BSD 3-Clause License',
    source: 'github.com/Tencent/ncnn',
  },
  {
    name: 'Play Asset Delivery (Android)',
    usage: 'Asking Google Play to download language packs',
    license: 'Play Core Software Development Kit Terms of Service',
    source: 'developer.android.com/guide/playcore',
  },
];

export default function AboutScreen() {
  const { packs } = useLanguagePacks();
  const languageDataLicenses = distinctLicensesOf(packs.map((pack) => pack.metadata));
  return (
    <ScreenContainer isScrollable>
      <SectionTitle title="Mandarin Flash" />
      <Text style={styles.body}>
        Flashcards for learning Mandarin in Traditional or Simplified characters. All data stays on
        this device.
      </Text>
      <SectionTitle title={PROFANITY_NOTICE_TITLE} />
      <Text style={styles.body}>{PROFANITY_NOTICE}</Text>
      <SectionTitle title="Language data" />
      <LicenseNotices licenses={languageDataLicenses} />
      <SectionTitle title="Fonts and code" />
      <LicenseNotices licenses={APP_THIRD_PARTY_NOTICES} />
      <View style={styles.buttonRow}>
        <PrimaryButton
          label="Full license texts"
          onPress={() => router.push('/license-texts')}
          isOutlined
        />
      </View>
      <View style={styles.buttonRow}>
        <PrimaryButton
          label="Open-source libraries"
          onPress={() => router.push('/open-source-libraries')}
          isOutlined
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  body: {
    fontSize: fontSizes.body,
    color: colors.textPrimary,
  },
  buttonRow: {
    flexDirection: 'row',
  },
});
