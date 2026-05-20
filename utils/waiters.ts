import { Page, Locator, expect } from '@playwright/test';

/** Wait until a loading spinner/skeleton inside a container disappears. */
export async function waitForLoaderHidden(page: Page, testId = 'table-loading'): Promise<void> {
  const loader = page.getByTestId(testId);
  const hasLoader = (await loader.count()) > 0;
  if (!hasLoader) return;
  await expect(loader).toBeHidden({ timeout: 15_000 });
}

/** Wait until the toast container shows a toast matching a given title. */
export async function waitForToast(page: Page, title: string): Promise<void> {
  await expect(
    page.getByTestId('toast-container').getByTestId('toast-title').filter({ hasText: title })
  ).toBeVisible({ timeout: 8_000 });
}

/** Poll until a locator count satisfies a predicate. */
export async function waitForRowCount(
  locator: Locator,
  predicate: (count: number) => boolean,
  timeout = 10_000
): Promise<void> {
  await expect.poll(async () => predicate(await locator.count()), { timeout }).toBeTruthy();
}

/** Wait for a modal to appear with the given title. */
export async function waitForModal(page: Page, title: string): Promise<void> {
  await expect(page.getByTestId('modal')).toBeVisible({ timeout: 5_000 });
  await expect(page.getByTestId('modal-title')).toContainText(title);
}

/** Wait for the page to fully load (no skeleton/loading containers). */
export async function waitForPageReady(page: Page): Promise<void> {
  await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {});
}
