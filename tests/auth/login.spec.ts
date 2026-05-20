import { test, expect } from '../../fixtures/base-test';
import { createAdminUser, createInvalidUser } from '../../test-data/factories/user.factory';

test.describe('@auth @smoke > Authentication', () => {
  test('shows the login form on the login page', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.assertFormVisible();
    await expect(loginPage.$emailInput).toBeVisible();
    await expect(loginPage.$passwordInput).toBeVisible();
    await expect(loginPage.$submitBtn).toBeVisible();
  });

  test('admin can log in and is redirected to dashboard', async ({ loginPage, page }) => {
    const user = createAdminUser();
    await loginPage.goto();
    await loginPage.login(user.email, user.password);
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15_000 });
    await expect(page.getByTestId('dashboard-page')).toBeVisible();
  });

  test('manager can log in and is redirected to dashboard', async ({ loginPage, page }) => {
    await loginPage.goto();
    await loginPage.login('manager@showcase.dev', 'Manager123!');
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15_000 });
  });

  test('viewer can log in and is redirected to dashboard', async ({ loginPage, page }) => {
    await loginPage.goto();
    await loginPage.login('viewer@showcase.dev', 'Viewer123!');
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15_000 });
  });

  test('shows error message for invalid credentials', async ({ loginPage }) => {
    const invalid = createInvalidUser();
    await loginPage.goto();
    await loginPage.login(invalid.email, invalid.password);
    await loginPage.assertErrorVisible('Invalid email or password');
  });

  test('shows error when email is empty', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login('', 'somepassword');
    await loginPage.assertErrorVisible('Email is required');
  });

  test('shows error when password is empty', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.$emailInput.fill('someone@example.com');
    await loginPage.$submitBtn.click();
    await loginPage.assertErrorVisible('Password is required');
  });

  test('unauthenticated user is redirected to login from protected page', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login/);
  });

  test('unauthenticated user is redirected to login from projects page', async ({ page }) => {
    await page.goto('/projects');
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe('@auth @regression > Logout', () => {
  test.use({ storageState: { cookies: [], origins: [] } }); // unauthenticated base

  test('authenticated user can log out via sidebar', async ({ loginPage, sidebar, page }) => {
    // Login first
    await loginPage.goto();
    await loginPage.login('admin@showcase.dev', 'Admin123!');
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15_000 });

    // Logout
    await sidebar.logout();
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByTestId('login-form')).toBeVisible();
  });

  test('after logout, accessing /dashboard redirects to login', async ({ loginPage, sidebar, page }) => {
    await loginPage.goto();
    await loginPage.login('admin@showcase.dev', 'Admin123!');
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15_000 });
    await sidebar.logout();
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login/);
  });
});
