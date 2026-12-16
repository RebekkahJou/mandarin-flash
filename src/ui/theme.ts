/** Shared design tokens. Components use these instead of hard-coded colors or sizes. */
const palette = {
  orange: '#EC6A37',
  darkOrange: '#B8431A',
  cream: '#FFF9EC',
  deepCream: '#EADFC9',
  stone: '#D9D2C3',
  cerulean: '#247BA0',
  deepCerulean: '#1B5E7A',
  taupeGrey: '#7C6367',
  // Smoky rose and deep teal are nearly indistinguishable with protanopia and achromatopsia.
  // Don't use them as a pair the user must tell apart. See CLAUDE.md.
  smokyRose: '#825E64',
  teal: '#52796F',
  deepTeal: '#3F5F57',
  nearBlack: '#1C1C1C',
  softBlack: '#5C5852',
  white: '#FFFFFF',
  amber: '#8A5A00',
  paleAmber: '#FDF0D5',
  paleCerulean: '#DCEBF2',
  paleOrange: '#FCE4D9',
  paleTeal: '#DEE8E5',
  paleRose: '#EEE3E5',
} as const;

/**
 * Text pairings meet WCAG AA (4.5:1). Cerulean marks everything tappable. Orange is never
 * behind text, because no text color is easy to read on it: it is only for highlights,
 * decorations and icons, and accentStrong is used where orange appears as text or a thin line.
 */
export const colors = {
  background: palette.cream,
  surface: palette.white,
  textPrimary: palette.nearBlack,
  textSecondary: palette.softBlack,
  border: palette.deepCream,
  /** Outline of text fields and unticked checkboxes. Meets the 3:1 non-text contrast minimum. */
  controlBorder: palette.softBlack,
  primary: palette.cerulean,
  onPrimary: palette.white,
  accent: palette.orange,
  accentStrong: palette.darkOrange,
  phonetic: palette.cerulean,
  missed: palette.smokyRose,
  /** Amber, lighter than smoky rose and teal, and labelled, so it isn't told apart by hue. */
  partlyCorrect: palette.amber,
  gotten: palette.teal,
  learned: palette.deepCerulean,
  /** Marks rows that work differently from their neighbours, such as All words. */
  feature: palette.deepTeal,
  onFeature: palette.white,
  disabled: palette.stone,
  warning: palette.amber,
  warningSurface: palette.paleAmber,
  overlay: 'rgba(28, 28, 28, 0.45)',
  /** The underside of a flashcard's folded-up corner. */
  cardFold: palette.deepCream,
  /** The thin rule across the top of a flashcard, like an index card's. */
  cardRule: palette.darkOrange,
  /** A flashcard's shadow, drawn as a layer so it can follow the folded corner. */
  cardShadow: 'rgba(28, 28, 28, 0.12)',
  /** Android's pressed ripple on a filled cerulean (or other dark) button. No text sits on it. */
  rippleOnFilled: 'rgba(255, 255, 255, 0.3)',
  /** Android's pressed ripple on a white or cream button. No text sits on it. */
  rippleOnSurface: 'rgba(36, 123, 160, 0.2)',
} as const;

/** Android's ripple settings for Pressable's android_ripple, by what the button is filled with. */
export const ripples = {
  onFilled: { color: colors.rippleOnFilled },
  onSurface: { color: colors.rippleOnSurface },
} as const;

/**
 * The welcome screen's language tabs take these in turn, repeating after the last: a strong edge
 * and a pale fill behind dark text (the fill also sits behind that language's profiles). Each tab
 * is labelled with its language, so the colors never have to be told apart.
 */
export const languageTabColors = [
  { edge: palette.cerulean, fill: palette.paleCerulean },
  { edge: palette.darkOrange, fill: palette.paleOrange },
  { edge: palette.teal, fill: palette.paleTeal },
  { edge: palette.smokyRose, fill: palette.paleRose },
] as const;

export const spacing = {
  extraSmall: 4,
  small: 8,
  medium: 16,
  large: 24,
  extraLarge: 32,
} as const;

export const fontSizes = {
  small: 14,
  body: 16,
  title: 20,
  tabIcon: 20,
  heading: 28,
  /** Meanings on a flashcard: a little smaller than the pinyin above them. */
  cardMeaning: 18,
  flashcardCharacter: 96,
  flashcardPhrase: 56,
} as const;

/** Android's smallest comfortable tap target (Material Design), in density-independent pixels. */
export const MINIMUM_TOUCH_SIZE = 48;

export const radii = {
  small: 6,
  medium: 12,
  large: 20,
  /** Fully rounded ends, whatever the height. */
  pill: 999,
} as const;

/**
 * Shared text styles, so the same kind of text looks the same on every screen: a screen's one
 * heading, section and popup titles, body text, hints (secondary) and small notes.
 */
export const textStyles = {
  screenHeading: { fontSize: fontSizes.heading, fontWeight: '600', color: colors.textPrimary },
  title: { fontSize: fontSizes.title, fontWeight: '600', color: colors.textPrimary },
  body: { fontSize: fontSizes.body, color: colors.textPrimary },
  hint: { fontSize: fontSizes.body, color: colors.textSecondary },
  note: { fontSize: fontSizes.small, color: colors.textSecondary },
} as const;

/** English text never rotates fonts; the platform sans-serif is used throughout. */
export const ENGLISH_FONT_FAMILY = 'sans-serif';
