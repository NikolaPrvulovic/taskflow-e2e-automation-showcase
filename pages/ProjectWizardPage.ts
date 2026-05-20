import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProjectWizardPage extends BasePage {
  readonly $container: Locator;
  readonly $steps: Locator;
  readonly $content: Locator;
  readonly $nextBtn: Locator;
  readonly $backBtn: Locator;
  readonly $submitBtn: Locator;
  // Step 0
  readonly $nameInput: Locator;
  readonly $descriptionInput: Locator;
  readonly $prioritySelect: Locator;
  readonly $nameError: Locator;
  // Step 1
  readonly $startDate: Locator;
  readonly $endDate: Locator;
  readonly $budget: Locator;
  // Step 2
  readonly $tagsInput: Locator;
  // Step 3 (summary)
  readonly $summary: Locator;

  constructor(page: Page) {
    super(page);
    this.$container = page.getByTestId('wizard-page');
    this.$steps = page.getByTestId('wizard-steps');
    this.$content = page.getByTestId('wizard-content');
    this.$nextBtn = page.getByTestId('wizard-next-btn');
    this.$backBtn = page.getByTestId('wizard-back-btn');
    this.$submitBtn = page.getByTestId('wizard-submit-btn');
    this.$nameInput = page.getByTestId('wizard-name-input');
    this.$descriptionInput = page.getByTestId('wizard-description-input');
    this.$prioritySelect = page.getByTestId('wizard-priority-select');
    this.$nameError = page.getByTestId('wizard-error-name');
    this.$startDate = page.getByTestId('wizard-start-date');
    this.$endDate = page.getByTestId('wizard-end-date');
    this.$budget = page.getByTestId('wizard-budget-input');
    this.$tagsInput = page.getByTestId('wizard-tags-input');
    this.$summary = page.getByTestId('wizard-summary');
  }

  async goto(): Promise<void> {
    await this.page.goto('/projects/wizard');
  }

  async next(): Promise<void> { await this.$nextBtn.click(); }
  async back(): Promise<void> { await this.$backBtn.click(); }
  async submit(): Promise<void> { await this.$submitBtn.click(); }

  stepContent(index: number): Locator {
    return this.page.getByTestId(`wizard-step-${index}`);
  }

  stepCircle(index: number): Locator {
    return this.page.getByTestId(`step-circle-${index}`);
  }

  summaryValue(label: string): Locator {
    return this.$summary.getByTestId(`summary-${label.toLowerCase().replace(/\s/g, '-')}`);
  }

  async assertOnStep(index: number): Promise<void> {
    await expect(this.stepContent(index)).toBeVisible();
  }

  async assertStepCompleted(index: number): Promise<void> {
    await expect(this.stepCircle(index)).toContainText('✓');
  }
}
