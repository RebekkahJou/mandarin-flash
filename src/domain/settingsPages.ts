/** The pages of the Settings tab, picked from its side menu, and which ones a profile sees. */

export enum SettingsPage {
  Profile = 'profile',
  /** Pronunciation and the other written form on cards. */
  CardDisplay = 'card_display',
  Accessibility = 'accessibility',
  PracticeDefaults = 'practice_defaults',
  NewWords = 'new_words',
  /** Lists the user can turn on, such as Radicals and Zhuyin. */
  AddOnLists = 'add_on_lists',
  /** Challenges, Read text in photos and language packs. */
  AddOns = 'add_ons',
  OtherProfiles = 'other_profiles',
  Privacy = 'privacy',
  About = 'about',
}

export const SETTINGS_PAGE_TITLES: Readonly<Record<SettingsPage, string>> = {
  [SettingsPage.Profile]: 'Profile',
  [SettingsPage.CardDisplay]: 'Card display',
  [SettingsPage.Accessibility]: 'Accessibility',
  [SettingsPage.PracticeDefaults]: 'Practice defaults',
  [SettingsPage.NewWords]: 'New words',
  [SettingsPage.AddOnLists]: 'Add-on lists',
  [SettingsPage.AddOns]: 'Add-ons',
  [SettingsPage.OtherProfiles]: 'Other profiles',
  [SettingsPage.Privacy]: 'Privacy',
  [SettingsPage.About]: 'About & licenses',
};

const SETTINGS_PAGES_IN_ORDER: readonly SettingsPage[] = Object.values(SettingsPage);

export interface SettingsPageAvailability {
  /** Only the phone's owner decides what other profiles may do. */
  isOwner: boolean;
  /** The language offers lists to turn on (Mandarin: Radicals and Zhuyin). */
  hasAddOnLists: boolean;
}

export function settingsPagesFor({
  isOwner,
  hasAddOnLists,
}: SettingsPageAvailability): SettingsPage[] {
  return SETTINGS_PAGES_IN_ORDER.filter((page) => {
    if (page === SettingsPage.OtherProfiles) return isOwner;
    if (page === SettingsPage.AddOnLists) return hasAddOnLists;
    return true;
  });
}
