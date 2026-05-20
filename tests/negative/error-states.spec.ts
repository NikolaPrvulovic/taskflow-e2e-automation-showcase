import { adminTest as test, expect } from '../../fixtures/base-test';

test.describe('@negative @regression > Error states and edge cases', () => {
  test('navigating to an unknown route shows the 404 page', async ({ page }) => {
    await page.goto('/this-page-does-not-exist-at-all');
    await expect(page.getByTestId('not-found-page')).toBeVisible();
    await expect(page.getByText('404')).toBeVisible();
    await expect(page.getByText('Page not found')).toBeVisible();
  });

  test('navigating to a non-existent project id shows error state', async ({ page }) => {
    await page.goto('/projects/prj-nonexistent-99999');
    await expect(page.getByTestId('project-error')).toBeVisible({ timeout: 10_000 });
  });

  test('search for very long string does not crash the app', async ({ projectListPage }) => {
    await projectListPage.goto();
    await projectListPage.waitForTableLoaded();
    await projectListPage.search('A'.repeat(200));
    // App should still be responsive
    await expect(projectListPage.$container).toBeVisible();
  });

  test('form rejects project name exceeding 100 characters', async ({ projectFormPage }) => {
    await projectFormPage.goto();
    await projectFormPage.$nameInput.fill('A'.repeat(101));
    await projectFormPage.submit();
    await projectFormPage.assertNameError();
  });

  test('simulate server error endpoint returns 500', async ({ request }) => {
    const res = await request.post(`${process.env.API_URL ?? 'http://localhost:3001'}/api/simulate/error`);
    expect(res.status()).toBe(500);
    const body = await res.json();
    expect(body.error).toBe('Internal Server Error');
  });

  test('keyboard navigation: pressing Escape closes an open modal', async ({
    projectListPage, modal, page
  }) => {
    await projectListPage.goto();
    await projectListPage.waitForTableLoaded();
    // Trigger delete modal on first row
    await projectListPage.clickDeleteOnRow(0);
    await modal.waitForOpen('Delete project');
    // Press Escape
    await page.keyboard.press('Escape');
    await modal.assertClosed();
  });

  test('settings page can be saved and shows success toast', async ({ settingsPage, toast }) => {
    await settingsPage.goto();
    await settingsPage.toggleNotifications();
    await settingsPage.save();
    await toast.assertSuccessToast('Settings saved');
  });
});

test.describe('@negative @regression > API + UI hybrid: data consistency', () => {
  test('project created via API appears in the UI list', async ({
    adminProjectApi, projectListPage
  }) => {
    await adminProjectApi.reset();
    const project = await adminProjectApi.create({
      name: `API Created ${Date.now()}`,
      description: 'Created via API for hybrid test',
      status: 'active',
      priority: 'high',
      tags: ['api', 'hybrid'],
    });

    await projectListPage.goto();
    await projectListPage.waitForTableLoaded();
    await projectListPage.search(project.name);
    expect(await projectListPage.getRowCount()).toBe(1);
    await expect(projectListPage.$table).toContainText(project.name);
  });

  test('project deleted via API disappears from the UI list', async ({
    adminProjectApi, projectListPage
  }) => {
    await adminProjectApi.reset();
    const project = await adminProjectApi.create(
      { name: `To Delete ${Date.now()}`, status: 'active', priority: 'low' }
    );

    await adminProjectApi.delete(project.id);

    await projectListPage.goto();
    await projectListPage.waitForTableLoaded();
    await projectListPage.search(project.name);
    // Either no rows or empty state
    const count = await projectListPage.getRowCount();
    if (count > 0) {
      await expect(projectListPage.$table).not.toContainText(project.name);
    } else {
      await expect(projectListPage.$emptyState).toBeVisible();
    }
  });
});
