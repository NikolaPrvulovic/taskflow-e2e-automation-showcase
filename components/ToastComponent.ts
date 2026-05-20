import { Page, Locator, expect } from '@playwright/test';

export class ToastComponent {
  private readonly $container: Locator;
  private readonly $toasts: Locator;

  constructor(private readonly page: Page) {
    this.$container = page.getByTestId('toast-container');
    this.$toasts = page.getByTestId('toast');
  }

  async assertVisible(title: string, timeout = 8_000): Promise<void> {
    await expect(
      this.$container.getByTestId('toast-title').filter({ hasText: title })
    ).toBeVisible({ timeout });
  }

  async assertSuccessToast(title: string): Promise<void> {
    await this.assertVisible(title);
    const toast = this.$container.locator('.toast-success');
    await expect(toast.filter({ hasText: title })).toBeVisible();
  }

  async assertErrorToast(title: string): Promise<void> {
    await this.assertVisible(title);
    const toast = this.$container.locator('.toast-error');
    await expect(toast.filter({ hasText: title })).toBeVisible();
  }

  async count(): Promise<number> {
    return this.$toasts.count();
  }

  async dismissAll(): Promise<void> {
    const count = await this.$toasts.count();
    for (let i = 0; i < count; i++) {
      const closeBtn = this.$toasts.nth(0).getByRole('button', { name: 'Dismiss notification' });
      if (await closeBtn.isVisible()) await closeBtn.click();
    }
  }
}
