import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '.env') });

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';
const API_URL = process.env.API_URL ?? 'http://localhost:3001';

export { BASE_URL, API_URL };

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 10_000 },

  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : 1,

  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['junit', { outputFile: 'test-results/results.xml' }],
    ['json', { outputFile: 'test-results/results.json' }],
  ],

  outputDir: 'test-results/artifacts',

  use: {
    baseURL: BASE_URL,
    headless: process.env.HEADLESS !== 'false',
    viewport: { width: 1440, height: 900 },
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    ignoreHTTPSErrors: true,
  },

  projects: [
    // ── Auth setup: runs once, saves storage states ──────────────────────
    {
      name: 'setup',
      testDir: '.',
      testMatch: 'fixtures/global.setup.ts',
      use: { ...devices['Desktop Chrome'] },
    },

    // ── Main test project: depends on auth setup ─────────────────────────
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      testIgnore: ['**/fixtures/**', '**/tests/api/**'],
    },

    // ── API-only tests: no browser, no storage state needed ──────────────
    {
      name: 'api',
      testMatch: '**/tests/api/**/*.spec.ts',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['chromium'],
    },
  ],

  // Auto-start the demo app when running tests locally
  webServer: [
    {
      command: 'yarn app:api',
      url: `${API_URL}/api/health`,
      reuseExistingServer: !process.env.CI,
      timeout: 15_000,
      stdout: 'pipe',
      stderr: 'pipe',
    },
    {
      command: 'yarn app:frontend',
      url: BASE_URL,
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
      stdout: 'pipe',
      stderr: 'pipe',
    },
  ],
});
