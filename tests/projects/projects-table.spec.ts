import { adminTest as test, expect } from '../../fixtures/base-test';

test.describe('@projects @smoke > Projects table', () => {
  test.beforeEach(async ({ projectListPage, adminProjectApi }) => {
    await adminProjectApi.reset();
    await projectListPage.goto();
    await projectListPage.waitForTableLoaded();
  });

  test('projects table loads with rows', async ({ projectListPage }) => {
    expect(await projectListPage.getRowCount()).toBeGreaterThan(0);
  });

  test('search filters visible rows by name', async ({ projectListPage }) => {
    await projectListPage.search('Website');
    expect(await projectListPage.getRowCount()).toBeGreaterThan(0);
    await expect(projectListPage.$table).toContainText('Website');
  });

  test('search with no matching results shows empty state', async ({ projectListPage }) => {
    await projectListPage.search('zzz_no_match_xyz');
    await projectListPage.assertEmptyState();
  });

  test('clear filters restores full results', async ({ projectListPage }) => {
    await projectListPage.search('Website');
    const filtered = await projectListPage.getRowCount();
    await projectListPage.clearFilters();
    const full = await projectListPage.getRowCount();
    expect(full).toBeGreaterThan(filtered);
  });

  test('status filter shows only matching rows', async ({ projectListPage }) => {
    await projectListPage.filterByStatus('archived');
    // Each visible row badge should say "archived"
    const rows = projectListPage.$rows;
    const count = await rows.count();
    if (count > 0) {
      for (let i = 0; i < count; i++) {
        await expect(rows.nth(i).locator('.badge-archived')).toBeVisible();
      }
    }
  });

  test('priority filter shows only matching rows', async ({ projectListPage }) => {
    await projectListPage.filterByPriority('high');
    const rows = projectListPage.$rows;
    const count = await rows.count();
    if (count > 0) {
      for (let i = 0; i < count; i++) {
        await expect(rows.nth(i).locator('.badge-high')).toBeVisible();
      }
    }
  });

  test('table row links to project details', async ({ projectListPage, page }) => {
    await projectListPage.$rows.first().getByTestId('view-project-btn').click();
    await expect(page).toHaveURL(/\/projects\//);
    await expect(page.getByTestId('project-details-page')).toBeVisible();
  });
});

test.describe('@projects @regression > Projects pagination', () => {
  test('pagination controls are present when there are multiple pages', async ({
    projectListPage, adminProjectApi
  }) => {
    await adminProjectApi.reset();
    // Create extra projects to ensure >1 page (page size = 5, seed has 6)
    await projectListPage.goto();
    await projectListPage.waitForTableLoaded();
    // With 6 seed projects and page size 5, we should have 2 pages
    await expect(projectListPage.$pagination).toBeVisible();
    await expect(projectListPage.$nextPageBtn).toBeEnabled();
  });

  test('clicking next page loads new rows', async ({ projectListPage, adminProjectApi }) => {
    await adminProjectApi.reset();
    await projectListPage.goto();
    await projectListPage.waitForTableLoaded();
    const firstRowText = await projectListPage.$rows.first().textContent();
    await projectListPage.$nextPageBtn.click();
    await projectListPage.waitForTableLoaded();
    const newFirstRowText = await projectListPage.$rows.first().textContent();
    expect(firstRowText).not.toEqual(newFirstRowText);
  });
});
