import { adminTest as test, expect } from '../../fixtures/base-test';
import { createProject } from '../../test-data/factories/project.factory';
import { today, daysFromNow } from '../../utils/date-utils';

test.describe('@projects @smoke > Projects CRUD', () => {
  test.describe.configure({ mode: 'serial' });

  let createdProjectName: string;

  test('admin can create a project via the form', async ({ projectFormPage, projectListPage, toast, page }) => {
    const project = createProject({ name: `E2E Project ${Date.now()}`, tags: ['e2e', 'test'] });
    createdProjectName = project.name;

    await projectFormPage.goto();
    await expect(projectFormPage.$container).toBeVisible();

    await projectFormPage.fill({
      name: project.name,
      description: project.description,
      status: project.status,
      priority: project.priority,
      startDate: project.startDate,
      endDate: project.endDate,
      budget: String(project.budget),
      tags: project.tags.join(', '),
    });

    await projectFormPage.submit();

    await expect(page).toHaveURL(/\/projects$/, { timeout: 10_000 });
    await toast.assertSuccessToast('Project created');

    await projectListPage.waitForTableLoaded();
    await projectListPage.search(createdProjectName);
    await expect(projectListPage.$table).toContainText(createdProjectName);
  });

  test('created project appears in the list', async ({ projectListPage }) => {
    await projectListPage.goto();
    await projectListPage.waitForTableLoaded();
    await projectListPage.search(createdProjectName);
    expect(await projectListPage.getRowCount()).toBeGreaterThan(0);
    await expect(projectListPage.$table).toContainText(createdProjectName);
  });

  test('admin can edit the created project', async ({ projectListPage, projectFormPage, toast, page }) => {
    await projectListPage.goto();
    await projectListPage.waitForTableLoaded();
    await projectListPage.search(createdProjectName);

    await projectListPage.$rows.first().getByTestId('edit-project-btn').click();
    await expect(page).toHaveURL(/\/edit$/);

    const newName = `${createdProjectName} (updated)`;
    await projectFormPage.$nameInput.clear();
    await projectFormPage.$nameInput.fill(newName);
    await projectFormPage.submit();

    await expect(page).toHaveURL(/\/projects$/, { timeout: 10_000 });
    await toast.assertSuccessToast('Project updated');
    createdProjectName = newName;
  });

  test('admin can view project details', async ({ projectListPage, page }) => {
    await projectListPage.goto();
    await projectListPage.waitForTableLoaded();
    await projectListPage.search(createdProjectName);
    await projectListPage.$rows.first().getByTestId('view-project-btn').click();

    await expect(page.getByTestId('project-details-page')).toBeVisible();
    await expect(page.getByTestId('project-title')).toContainText(createdProjectName);
  });

  test('admin can delete the created project', async ({ projectListPage, modal, toast }) => {
    await projectListPage.goto();
    await projectListPage.waitForTableLoaded();
    await projectListPage.search(createdProjectName);
    expect(await projectListPage.getRowCount()).toBe(1);

    await projectListPage.clickDeleteOnRow(0);
    await modal.waitForOpen('Delete project');
    await modal.confirm();

    await toast.assertSuccessToast('Project deleted');
    await projectListPage.waitForTableLoaded();
    await expect(projectListPage.$table.or(projectListPage.$emptyState)).toBeVisible();
  });
});

test.describe('@projects @regression > Project form validation', () => {
  test.beforeEach(async ({ projectFormPage }) => {
    await projectFormPage.goto();
  });

  test('shows error when name is empty on submit', async ({ projectFormPage }) => {
    await projectFormPage.submit();
    await projectFormPage.assertNameError('Name is required');
  });

  test('shows error when end date is before start date', async ({ projectFormPage }) => {
    await projectFormPage.fill({
      name: 'Valid Project',
      startDate: daysFromNow(10),
      endDate: today(),
    });
    await projectFormPage.submit();
    await projectFormPage.assertEndDateError('End date must be after start date');
  });

  test('cancel button returns to projects list', async ({ projectFormPage, page }) => {
    // Navigate to projects first so history.back() has a valid entry
    await page.goto('/projects');
    await projectFormPage.goto();
    await projectFormPage.$cancelBtn.click();
    await expect(page).toHaveURL(/\/projects/);
  });
});
