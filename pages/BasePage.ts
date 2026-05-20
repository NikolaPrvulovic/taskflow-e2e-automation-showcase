import { Page, Locator, expect } from '@playwright/test';

export abstract class BasePage {
  constructor(readonly page: Page) {}

  /** Navigate to the page's canonical URL. */
  abstract goto(): Promise<void>;

  /** Assert the page heading is visible. */
  async assertHeadingVisible(text: string): Promise<void> {
    await expect(this.page.getByRole('heading', { name: text })).toBeVisible();
  }

  /** Wait until no loading indicators are visible. */
  async waitForReady(): Promise<void> {
    await this.page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {});
  }

  /** Click a button identified by its accessible label or visible text. */
  protected async clickButton(name: string | RegExp): Promise<void> {
    await this.page.getByRole('button', { name }).click();
  }

  /** Fill a form field by its label text. */
  protected async fillByLabel(label: string | RegExp, value: string): Promise<void> {
    await this.page.getByLabel(label).fill(value);
  }
}
