import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProjectFormPage extends BasePage {
  readonly $container: Locator;
  readonly $nameInput: Locator;
  readonly $descriptionInput: Locator;
  readonly $statusSelect: Locator;
  readonly $prioritySelect: Locator;
  readonly $startDateInput: Locator;
  readonly $endDateInput: Locator;
  readonly $budgetInput: Locator;
  readonly $tagsInput: Locator;
  readonly $submitBtn: Locator;
  readonly $cancelBtn: Locator;
  readonly $nameError: Locator;
  readonly $endDateError: Locator;
  readonly $globalError: Locator;

  constructor(page: Page) {
    super(page);
    this.$container = page.getByTestId('project-form-page');
    this.$nameInput = page.getByTestId('field-name');
    this.$descriptionInput = page.getByTestId('field-description');
    this.$statusSelect = page.getByTestId('field-status');
    this.$prioritySelect = page.getByTestId('field-priority');
    this.$startDateInput = page.getByTestId('field-start-date');
    this.$endDateInput = page.getByTestId('field-end-date');
    this.$budgetInput = page.getByTestId('field-budget');
    this.$tagsInput = page.getByTestId('field-tags');
    this.$submitBtn = page.getByTestId('submit-btn');
    this.$cancelBtn = page.getByTestId('cancel-btn');
    this.$nameError = page.getByTestId('error-name');
    this.$endDateError = page.getByTestId('error-end-date');
    this.$globalError = page.getByTestId('form-global-error');
  }

  async goto(): Promise<void> {
    await this.page.goto('/projects/new');
  }

  async fill(data: {
    name?: string;
    description?: string;
    status?: string;
    priority?: string;
    startDate?: string;
    endDate?: string;
    budget?: string;
    tags?: string;
  }): Promise<void> {
    if (data.name !== undefined) await this.$nameInput.fill(data.name);
    if (data.description !== undefined) await this.$descriptionInput.fill(data.description);
    if (data.status !== undefined) await this.$statusSelect.selectOption(data.status);
    if (data.priority !== undefined) await this.$prioritySelect.selectOption(data.priority);
    if (data.startDate !== undefined) await this.$startDateInput.fill(data.startDate);
    if (data.endDate !== undefined) await this.$endDateInput.fill(data.endDate);
    if (data.budget !== undefined) await this.$budgetInput.fill(data.budget);
    if (data.tags !== undefined) await this.$tagsInput.fill(data.tags);
  }

  async submit(): Promise<void> {
    await this.$submitBtn.click();
  }

  async assertNameError(message?: string): Promise<void> {
    await expect(this.$nameError).toBeVisible();
    if (message) await expect(this.$nameError).toContainText(message);
  }

  async assertEndDateError(message?: string): Promise<void> {
    await expect(this.$endDateError).toBeVisible();
    if (message) await expect(this.$endDateError).toContainText(message);
  }
}
