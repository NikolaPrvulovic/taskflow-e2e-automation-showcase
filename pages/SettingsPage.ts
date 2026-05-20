import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class SettingsPage extends BasePage {
  readonly $container: Locator;
  readonly $profileName: Locator;
  readonly $profileEmail: Locator;
  readonly $profileRole: Locator;
  readonly $notificationsToggle: Locator;
  readonly $themeSelect: Locator;
  readonly $saveBtn: Locator;

  constructor(page: Page) {
    super(page);
    this.$container = page.getByTestId('settings-page');
    this.$profileName = page.getByTestId('profile-name');
    this.$profileEmail = page.getByTestId('profile-email');
    this.$profileRole = page.getByTestId('profile-role');
    this.$notificationsToggle = page.getByTestId('notifications-toggle');
    this.$themeSelect = page.getByTestId('theme-select');
    this.$saveBtn = page.getByTestId('save-settings-btn');
  }

  async goto(): Promise<void> {
    await this.page.goto('/settings');
  }

  async save(): Promise<void> {
    await this.$saveBtn.click();
  }

  async toggleNotifications(): Promise<void> {
    await this.$notificationsToggle.check({ force: true });
  }

  async assertProfileDisplayed(name: string, email: string, role: string): Promise<void> {
    await expect(this.$profileName).toContainText(name);
    await expect(this.$profileEmail).toContainText(email);
    await expect(this.$profileRole).toContainText(role);
  }
}
