import { test as setup, expect } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';
import { ENV, STORAGE_STATE } from '../utils/env';
import { logger } from '../utils/logger';

const AUTH_DIR = path.resolve(__dirname, '../playwright-auth');

async function loginAndSave(
  browser: import('@playwright/test').Browser,
  email: string,
  password: string,
  stateFile: string,
  label: string
): Promise<void> {
  logger.step(`Setting up auth state for: ${label}`);

  // Use a fresh context per role to avoid sessionStorage bleeding between logins
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto('/login');
  // Clear any leftover state and reload to ensure clean login page
  await page.evaluate(() => localStorage.clear());
  await page.goto('/login');
  await expect(page.getByTestId('login-form')).toBeVisible({ timeout: 15_000 });

  await page.getByTestId('email-input').fill(email);
  await page.getByTestId('password-input').fill(password);
  await page.getByTestId('login-submit-btn').click();

  await expect(page).toHaveURL(/\/dashboard/, { timeout: 15_000 });
  await context.storageState({ path: stateFile });
  logger.success(`Saved → ${path.relative(process.cwd(), stateFile)}`);

  await context.close();
}

setup('Save auth state for all roles', async ({ browser }) => {
  if (!fs.existsSync(AUTH_DIR)) fs.mkdirSync(AUTH_DIR, { recursive: true });

  await loginAndSave(browser, ENV.admin.email, ENV.admin.password, STORAGE_STATE.admin, 'admin');
  await loginAndSave(browser, ENV.manager.email, ENV.manager.password, STORAGE_STATE.manager, 'manager');
  await loginAndSave(browser, ENV.viewer.email, ENV.viewer.password, STORAGE_STATE.viewer, 'viewer');
});
