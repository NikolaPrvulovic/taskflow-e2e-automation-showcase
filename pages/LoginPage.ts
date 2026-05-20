import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly $form: Locator;
  readonly $emailInput: Locator;
  readonly $passwordInput: Locator;
  readonly $submitBtn: Locator;
  readonly $errorAlert: Locator;

  constructor(page: Page) {
    super(page);
    this.$form = page.getByTestId('login-form');
    this.$emailInput = page.getByTestId('email-input');
    this.$passwordInput = page.getByTestId('password-input');
    this.$submitBtn = page.getByTestId('login-submit-btn');
    this.$errorAlert = page.getByTestId('login-error');
  }

  async goto(): Promise<void> {
    await this.page.goto('/login');
  }

  async login(email: string, password: string): Promise<void> {
    await this.$emailInput.fill(email);
    await this.$passwordInput.fill(password);
    await this.$submitBtn.click();
  }

  async assertErrorVisible(message?: string): Promise<void> {
    await expect(this.$errorAlert).toBeVisible({ timeout: 5_000 });
    if (message) await expect(this.$errorAlert).toContainText(message);
  }

  async assertFormVisible(): Promise<void> {
    await expect(this.$form).toBeVisible();
  }

  async assertOnLoginPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/login/);
    await this.assertFormVisible();
  }
}
