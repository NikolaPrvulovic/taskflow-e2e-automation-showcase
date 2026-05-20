import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProjectListPage extends BasePage {
  readonly $container: Locator;
  readonly $createBtn: Locator;
  readonly $searchInput: Locator;
  readonly $searchBtn: Locator;
  readonly $clearBtn: Locator;
  readonly $statusFilter: Locator;
  readonly $priorityFilter: Locator;
  readonly $table: Locator;
  readonly $rows: Locator;
  readonly $emptyState: Locator;
  readonly $loading: Locator;
  readonly $error: Locator;
  readonly $pagination: Locator;
  readonly $prevPageBtn: Locator;
  readonly $nextPageBtn: Locator;

  constructor(page: Page) {
    super(page);
    this.$container = page.getByTestId('projects-page');
    this.$createBtn = page.getByTestId('create-project-btn');
    this.$searchInput = page.getByTestId('search-input');
    this.$searchBtn = page.getByTestId('search-btn');
    this.$clearBtn = page.getByTestId('clear-filters-btn');
    this.$statusFilter = page.getByTestId('status-filter');
    this.$priorityFilter = page.getByTestId('priority-filter');
    this.$table = page.getByTestId('projects-table');
    this.$rows = page.getByTestId('project-row');
    this.$emptyState = page.getByTestId('empty-state');
    this.$loading = page.getByTestId('table-loading');
    this.$error = page.getByTestId('table-error');
    this.$pagination = page.getByTestId('pagination');
    this.$prevPageBtn = page.getByTestId('prev-page-btn');
    this.$nextPageBtn = page.getByTestId('next-page-btn');
  }

  async goto(): Promise<void> {
    await this.page.goto('/projects');
  }

  async waitForTableLoaded(): Promise<void> {
    await expect(this.$loading).toBeHidden({ timeout: 15_000 });
    // Either table or empty state should be visible
    await expect(this.$table.or(this.$emptyState)).toBeVisible({ timeout: 5_000 });
  }

  async search(query: string): Promise<void> {
    await this.$searchInput.fill(query);
    await this.$searchBtn.click();
    await this.waitForTableLoaded();
  }

  async clearFilters(): Promise<void> {
    await this.$clearBtn.click();
    await this.waitForTableLoaded();
  }

  async filterByStatus(status: string): Promise<void> {
    await this.$statusFilter.selectOption(status);
    await this.waitForTableLoaded();
  }

  async filterByPriority(priority: string): Promise<void> {
    await this.$priorityFilter.selectOption(priority);
    await this.waitForTableLoaded();
  }

  async getRowCount(): Promise<number> {
    return this.$rows.count();
  }

  async clickDeleteOnRow(index: number): Promise<void> {
    await this.$rows.nth(index).getByTestId('delete-project-btn').click();
  }

  async clickEditOnRow(index: number): Promise<void> {
    await this.$rows.nth(index).getByTestId('edit-project-btn').click();
  }

  async clickViewOnRow(index: number): Promise<void> {
    await this.$rows.nth(index).getByTestId('view-project-btn').click();
  }

  async sortBy(columnHeader: string): Promise<void> {
    await this.page.getByRole('columnheader', { name: new RegExp(columnHeader, 'i') }).click();
    await this.waitForTableLoaded();
  }

  async assertEmptyState(text?: string): Promise<void> {
    await expect(this.$emptyState).toBeVisible();
    if (text) await expect(this.$emptyState).toContainText(text);
  }

  async assertCreateButtonHidden(): Promise<void> {
    await expect(this.$createBtn).toBeHidden();
  }

  async assertDeleteButtonHiddenOnRow(index: number): Promise<void> {
    await expect(this.$rows.nth(index).getByTestId('delete-project-btn')).toBeHidden();
  }
}
