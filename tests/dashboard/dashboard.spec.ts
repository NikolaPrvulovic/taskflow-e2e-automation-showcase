import { adminTest as test, expect } from '../../fixtures/base-test';

test.describe('@dashboard @smoke > Dashboard', () => {
  test.beforeEach(async ({ dashboardPage }) => {
    await dashboardPage.goto();
    await dashboardPage.waitForStatsLoaded();
  });

  test('shows stats cards after loading', async ({ dashboardPage }) => {
    await dashboardPage.assertStatsVisible();
    await expect(dashboardPage.$statTotal).toBeVisible();
    await expect(dashboardPage.$statActive).toBeVisible();
    await expect(dashboardPage.$statHighPriority).toBeVisible();
    await expect(dashboardPage.$statAvgProgress).toBeVisible();
  });

  test('stats card values are numeric', async ({ dashboardPage }) => {
    const totalText = await dashboardPage.$statTotal.locator('.stat-card-value').textContent();
    expect(parseInt(totalText ?? '0', 10)).toBeGreaterThan(0);
  });

  test('recent projects panel is visible with rows', async ({ dashboardPage }) => {
    await expect(dashboardPage.$recentActivity).toBeVisible();
    const rows = dashboardPage.$recentProjectRows;
    await expect.poll(async () => await rows.count()).toBeGreaterThan(0);
  });

  test('displays a greeting with the logged-in user name', async ({ page }) => {
    await expect(page.getByText('Welcome back, Alex Admin')).toBeVisible();
  });

  test('admin can navigate to projects list from dashboard link', async ({ page }) => {
    await page.getByRole('link', { name: 'View all →' }).click();
    await expect(page).toHaveURL(/\/projects/);
    await expect(page.getByTestId('projects-page')).toBeVisible();
  });
});
