import { Page, expect } from '@playwright/test';

/** Assert the current URL matches a path. */
export async function assertPath(page: Page, path: string): Promise<void> {
  await expect(page).toHaveURL(new RegExp(path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
}

/** Assert a toast notification with the given title is visible. */
export async function assertToastVisible(page: Page, title: string): Promise<void> {
  const toast = page.getByTestId('toast-container').getByTestId('toast-title').filter({ hasText: title });
  await expect(toast).toBeVisible({ timeout: 8_000 });
}

/** Assert an element has a specific accessible role and name. */
export async function assertAriaLabel(page: Page, role: Parameters<typeof page.getByRole>[0], name: string): Promise<void> {
  await expect(page.getByRole(role, { name })).toBeVisible();
}

/** Assert a form field has an error message. */
export async function assertFieldError(page: Page, testId: string, message?: string): Promise<void> {
  const el = page.getByTestId(testId);
  await expect(el).toBeVisible();
  if (message) await expect(el).toContainText(message);
}

/** Assert the projects table has at least N rows. */
export async function assertTableRowCount(page: Page, min: number): Promise<void> {
  const rows = page.getByTestId('project-row');
  await expect.poll(async () => await rows.count()).toBeGreaterThanOrEqual(min);
}

/** Assert empty state is visible with optional text. */
export async function assertEmptyState(page: Page, text?: string): Promise<void> {
  const el = page.getByTestId('empty-state');
  await expect(el).toBeVisible();
  if (text) await expect(el).toContainText(text);
}
