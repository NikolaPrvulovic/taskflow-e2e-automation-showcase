import { Page, Locator, expect } from '@playwright/test';

export class ModalComponent {
  readonly $modal: Locator;
  readonly $title: Locator;
  readonly $body: Locator;
  readonly $confirmBtn: Locator;
  readonly $cancelBtn: Locator;
  readonly $closeBtn: Locator;

  constructor(private readonly page: Page) {
    this.$modal = page.getByTestId('modal');
    this.$title = page.getByTestId('modal-title');
    this.$body = page.getByTestId('modal-body');
    this.$confirmBtn = page.getByTestId('confirm-ok-btn');
    this.$cancelBtn = page.getByTestId('confirm-cancel-btn');
    this.$closeBtn = page.locator('[aria-label="Close dialog"]');
  }

  async waitForOpen(title?: string): Promise<void> {
    await expect(this.$modal).toBeVisible({ timeout: 5_000 });
    if (title) await expect(this.$title).toContainText(title);
  }

  async confirm(): Promise<void> {
    await this.$confirmBtn.click();
    await expect(this.$modal).toBeHidden({ timeout: 5_000 });
  }

  async cancel(): Promise<void> {
    await this.$cancelBtn.click();
    await expect(this.$modal).toBeHidden({ timeout: 5_000 });
  }

  async close(): Promise<void> {
    await this.$closeBtn.click();
    await expect(this.$modal).toBeHidden({ timeout: 5_000 });
  }

  async assertClosed(): Promise<void> {
    await expect(this.$modal).toBeHidden();
  }
}
