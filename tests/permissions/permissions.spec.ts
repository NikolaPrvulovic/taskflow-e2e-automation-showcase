import { adminTest, managerTest, viewerTest, expect } from '../../fixtures/base-test';

/**
 * Permission matrix:
 *   admin   → full CRUD
 *   manager → create, edit (no delete)
 *   viewer  → read-only
 */

adminTest.describe('@permissions @smoke > Admin permissions', () => {
  adminTest('admin sees "New Project" button on projects list', async ({ projectListPage }) => {
    await projectListPage.goto();
    await projectListPage.waitForTableLoaded();
    await expect(projectListPage.$createBtn).toBeVisible();
  });

  adminTest('admin sees delete button on project rows', async ({ projectListPage }) => {
    await projectListPage.goto();
    await projectListPage.waitForTableLoaded();
    const count = await projectListPage.$rows.count();
    if (count > 0) {
      await expect(projectListPage.$rows.first().getByTestId('delete-project-btn')).toBeVisible();
    }
  });

  adminTest('admin can access /projects/new', async ({ page }) => {
    await page.goto('/projects/new');
    await expect(page.getByTestId('project-form-page')).toBeVisible();
  });

  adminTest('admin can access /projects/wizard', async ({ page }) => {
    await page.goto('/projects/wizard');
    await expect(page.getByTestId('wizard-page')).toBeVisible();
  });
});

managerTest.describe('@permissions @smoke > Manager permissions', () => {
  managerTest('manager sees "New Project" button', async ({ projectListPage }) => {
    await projectListPage.goto();
    await projectListPage.waitForTableLoaded();
    await expect(projectListPage.$createBtn).toBeVisible();
  });

  managerTest('manager does NOT see delete button on project rows', async ({ projectListPage }) => {
    await projectListPage.goto();
    await projectListPage.waitForTableLoaded();
    const count = await projectListPage.$rows.count();
    if (count > 0) {
      await expect(projectListPage.$rows.first().getByTestId('delete-project-btn')).toBeHidden();
    }
  });

  managerTest('manager can access create form', async ({ page }) => {
    await page.goto('/projects/new');
    await expect(page.getByTestId('project-form-page')).toBeVisible();
  });

  managerTest('manager sidebar shows role badge', async ({ sidebar, page }) => {
    await page.goto('/dashboard');
    await sidebar.$sidebar.waitFor({ state: 'visible' });
    await expect(sidebar.$userRole).toContainText('manager');
  });
});

viewerTest.describe('@permissions @smoke > Viewer permissions', () => {
  viewerTest('viewer does NOT see "New Project" button', async ({ projectListPage }) => {
    await projectListPage.goto();
    await projectListPage.waitForTableLoaded();
    await expect(projectListPage.$createBtn).toBeHidden();
  });

  viewerTest('viewer does NOT see delete button', async ({ projectListPage }) => {
    await projectListPage.goto();
    await projectListPage.waitForTableLoaded();
    const count = await projectListPage.$rows.count();
    if (count > 0) {
      await expect(projectListPage.$rows.first().getByTestId('delete-project-btn')).toBeHidden();
    }
  });

  viewerTest('viewer is redirected when accessing /projects/new', async ({ page }) => {
    await page.goto('/projects/new');
    // Should be redirected away (unauthorized)
    await expect(page).not.toHaveURL(/\/projects\/new/);
  });

  viewerTest('viewer is redirected when accessing /projects/wizard', async ({ page }) => {
    await page.goto('/projects/wizard');
    await expect(page).not.toHaveURL(/\/projects\/wizard/);
  });

  viewerTest('viewer can view project details (read-only)', async ({ projectListPage, page }) => {
    await projectListPage.goto();
    await projectListPage.waitForTableLoaded();
    await projectListPage.$rows.first().getByTestId('view-project-btn').click();
    await expect(page.getByTestId('project-details-page')).toBeVisible();
    // Edit and delete buttons should not be present
    await expect(page.getByTestId('edit-btn')).toBeHidden();
    await expect(page.getByTestId('delete-btn')).toBeHidden();
  });

  viewerTest('viewer sidebar shows viewer role badge', async ({ sidebar, page }) => {
    await page.goto('/dashboard');
    await sidebar.$sidebar.waitFor({ state: 'visible' });
    await expect(sidebar.$userRole).toContainText('viewer');
  });
});
