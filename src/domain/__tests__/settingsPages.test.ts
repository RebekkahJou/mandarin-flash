import { SettingsPage, settingsPagesFor } from '../settingsPages';

describe('settingsPagesFor', () => {
  it('starts with Profile and ends with About for everyone', () => {
    const pages = settingsPagesFor({ isOwner: false, hasAddOnLists: false });
    expect(pages[0]).toBe(SettingsPage.Profile);
    expect(pages[pages.length - 1]).toBe(SettingsPage.About);
  });

  it('shows Other profiles only to the owner, and Add-on lists only when the language has them', () => {
    const owner = settingsPagesFor({ isOwner: true, hasAddOnLists: true });
    const other = settingsPagesFor({ isOwner: false, hasAddOnLists: false });
    expect(owner).toContain(SettingsPage.OtherProfiles);
    expect(owner).toContain(SettingsPage.AddOnLists);
    expect(other).not.toContain(SettingsPage.OtherProfiles);
    expect(other).not.toContain(SettingsPage.AddOnLists);
  });
});
