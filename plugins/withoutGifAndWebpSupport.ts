import { AndroidConfig, type ConfigPlugin, withGradleProperties } from 'expo/config-plugins';

/**
 * Turns off GIF and WebP support in React Native's <Image> on Android. The app shows neither
 * format, and leaving out their decoders makes the download about 0.3 MB smaller.
 */

type GradleProperties = AndroidConfig.Properties.PropertiesItem[];

export const DISABLED_IMAGE_FORMAT_PROPERTIES = ['expo.gif.enabled', 'expo.webp.enabled'];

export function disableImageFormats(properties: GradleProperties): GradleProperties {
  const others = properties.filter(
    (item) => item.type !== 'property' || !DISABLED_IMAGE_FORMAT_PROPERTIES.includes(item.key),
  );
  const disabled: GradleProperties = DISABLED_IMAGE_FORMAT_PROPERTIES.map((key) => ({
    type: 'property',
    key,
    value: 'false',
  }));
  return [...others, ...disabled];
}

const withoutGifAndWebpSupport: ConfigPlugin = (config) =>
  withGradleProperties(config, (modConfig) => {
    modConfig.modResults = disableImageFormats(modConfig.modResults);
    return modConfig;
  });

export default withoutGifAndWebpSupport;
