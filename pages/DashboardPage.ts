import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  readonly $container: Locator;
  readonly $statsGrid: Locator;
  readonly $statTotal: Locator;
  readonly $statActive: Locator;
  readonly $statHighPriority: Locator;
  readonly $statAvgProgress: Locator;
  readonly $recentActivity: Locator;
  readonly $recentProjectRows: Locator;
  readonly $loading: Locator;
  readonly $error: Locator;

  constructor(page: Page) {
    super(page);
    this.$container = page.getByTestId('dashboard-page');
    this.$statsGrid = page.getByTestId('stats-grid');
    this.$statTotal = page.getByTestId('stat-total');
    this.$statActive = page.getByTestId('stat-active');
    this.$statHighPriority = page.getByTestId('stat-high-priority');
    this.$statAvgProgress = page.getByTestId('stat-avg-progress');
    this.$recentActivity = page.getByTestId('recent-activity');
    this.$recentProjectRows = page.getByTestId('recent-project-row');
    this.$loading = page.getByTestId('dashboard-loading');
    this.$error = page.getByTestId('dashboard-error');
  }

  async goto(): Promise<void> {
    await this.page.goto('/dashboard');
  }

  async waitForStatsLoaded(): Promise<void> {
    await expect(this.$loading).toBeHidden({ timeout: 15_000 });
    await expect(this.$statsGrid).toBeVisible();
  }

  async assertStatsVisible(): Promise<void> {
    await expect(this.$statTotal).toBeVisible();
    await expect(this.$statActive).toBeVisible();
    await expect(this.$statHighPriority).toBeVisible();
  }

  async getTotalCount(): Promise<number> {
    const text = await this.$statTotal.locator('.stat-card-value').textContent();
    return parseInt(text ?? '0', 10);
  }
}
