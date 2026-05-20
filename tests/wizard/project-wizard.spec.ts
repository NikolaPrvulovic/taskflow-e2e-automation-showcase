import { adminTest as test, expect } from '../../fixtures/base-test';
import { today, daysFromNow } from '../../utils/date-utils';

test.describe('@wizard @smoke > Project Wizard', () => {
  test.beforeEach(async ({ projectWizardPage }) => {
    await projectWizardPage.goto();
    await expect(projectWizardPage.$container).toBeVisible();
  });

  test('wizard starts on step 0 (Project Info)', async ({ projectWizardPage }) => {
    await projectWizardPage.assertOnStep(0);
    await expect(projectWizardPage.$nameInput).toBeVisible();
  });

  test('step 0: required field blocks moving to next step', async ({ projectWizardPage }) => {
    await projectWizardPage.next();
    await expect(projectWizardPage.$nameError).toBeVisible();
    await expect(projectWizardPage.$nameError).toContainText('Project name is required');
    // Still on step 0
    await projectWizardPage.assertOnStep(0);
  });

  test('step 0: filling name allows proceeding to step 1', async ({ projectWizardPage }) => {
    await projectWizardPage.$nameInput.fill('Wizard Test Project');
    await projectWizardPage.next();
    await projectWizardPage.assertOnStep(1);
  });

  test('step 1: invalid date range shows error', async ({ projectWizardPage }) => {
    await projectWizardPage.$nameInput.fill('Wizard Test Project');
    await projectWizardPage.next();
    await projectWizardPage.$startDate.fill(daysFromNow(10));
    await projectWizardPage.$endDate.fill(today());
    await projectWizardPage.next();
    await expect(projectWizardPage.page.getByTestId('wizard-error-end-date')).toBeVisible();
  });

  test('back button returns to previous step and preserves data', async ({ projectWizardPage }) => {
    const name = `Wizard ${Date.now()}`;
    await projectWizardPage.$nameInput.fill(name);
    await projectWizardPage.next();
    await projectWizardPage.assertOnStep(1);
    await projectWizardPage.back();
    await projectWizardPage.assertOnStep(0);
    await expect(projectWizardPage.$nameInput).toHaveValue(name);
  });

  test('user can complete the full wizard and create a project', async ({
    projectWizardPage, toast, page
  }) => {
    const name = `Full Wizard ${Date.now()}`;

    // Step 0
    await projectWizardPage.$nameInput.fill(name);
    await projectWizardPage.$descriptionInput.fill('Created via wizard E2E test');
    await projectWizardPage.$prioritySelect.selectOption('high');
    await projectWizardPage.next();

    // Step 1
    await projectWizardPage.assertOnStep(1);
    await projectWizardPage.$startDate.fill(today());
    await projectWizardPage.$endDate.fill(daysFromNow(60));
    await projectWizardPage.$budget.fill('25000');
    await projectWizardPage.next();

    // Step 2
    await projectWizardPage.assertOnStep(2);
    await projectWizardPage.$tagsInput.fill('wizard, e2e');
    await projectWizardPage.next();

    // Step 3 (review)
    await projectWizardPage.assertOnStep(3);
    await expect(projectWizardPage.summaryValue('name')).toContainText(name);
    await expect(projectWizardPage.summaryValue('priority')).toContainText('high');
    await expect(projectWizardPage.summaryValue('budget')).toContainText('25,000');

    // Submit
    await projectWizardPage.submit();
    await expect(page).toHaveURL(/\/projects$/, { timeout: 15_000 });
    await toast.assertSuccessToast('Project created');
  });

  test('step circles show completed state for finished steps', async ({ projectWizardPage }) => {
    await projectWizardPage.$nameInput.fill('Step indicator test');
    await projectWizardPage.next();
    await projectWizardPage.assertStepCompleted(0);
  });
});
