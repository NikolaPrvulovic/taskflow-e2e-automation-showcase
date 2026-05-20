import { Page, Locator, expect } from '@playwright/test';

export class DataTableComponent {
  readonly $table: Locator;
  readonly $rows: Locator;
  readonly $emptyState: Locator;
  readonly $loading: Locator;

  constructor(private readonly page: Page, tableTestId = 'projects-table', rowTestId = 'project-row') {
    this.$table = page.getByTestId(tableTestId);
    this.$rows = page.getByTestId(rowTestId);
    this.$emptyState = page.getByTestId('empty-state');
    this.$loading = page.getByTestId('table-loading');
  }

  async waitForLoaded(): Promise<void> {
    await expect(this.$loading).toBeHidden({ timeout: 15_000 });
    await expect(this.$table.or(this.$emptyState)).toBeVisible({ timeout: 5_000 });
  }

  async rowCount(): Promise<number> {
    return this.$rows.count();
  }

  rowAt(index: number): Locator {
    return this.$rows.nth(index);
  }

  async firstRowText(): Promise<string> {
    return (await this.$rows.first().textContent()) ?? '';
  }

  async assertRowCount(min: number): Promise<void> {
    await expect.poll(async () => await this.$rows.count(), { timeout: 5_000 }).toBeGreaterThanOrEqual(min);
  }

  async assertContainsText(text: string): Promise<void> {
    await expect(this.$table).toContainText(text);
  }

  async assertNotContainsText(text: string): Promise<void> {
    await expect(this.$table).not.toContainText(text);
  }
}
