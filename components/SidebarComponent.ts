import { Page, Locator, expect } from '@playwright/test';

export class SidebarComponent {
  readonly $sidebar: Locator;
  readonly $userSection: Locator;
  readonly $userName: Locator;
  readonly $userRole: Locator;
  readonly $logoutBtn: Locator;

  constructor(private readonly page: Page) {
    this.$sidebar = page.getByTestId('sidebar');
    this.$userSection = page.getByTestId('sidebar-user');
    this.$userName = page.getByTestId('sidebar-user-name');
    this.$userRole = page.getByTestId('sidebar-user-role');
    this.$logoutBtn = page.getByTestId('logout-btn');
  }

  async navigateTo(label: string): Promise<void> {
    await this.page.getByTestId(`nav-${label.toLowerCase().replace(/\s+/g, '-')}`).click();
  }

  async logout(): Promise<void> {
    await this.$logoutBtn.click();
  }

  async assertUserDisplayed(name: string, role: string): Promise<void> {
    await expect(this.$userName).toContainText(name);
    await expect(this.$userRole).toContainText(role);
  }

  async assertVisible(): Promise<void> {
    await expect(this.$sidebar).toBeVisible();
  }
}
