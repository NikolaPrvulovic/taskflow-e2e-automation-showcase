import { test as base, expect, APIRequestContext } from '@playwright/test';
import { STORAGE_STATE } from '../utils/env';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { ProjectListPage } from '../pages/ProjectListPage';
import { ProjectFormPage } from '../pages/ProjectFormPage';
import { ProjectWizardPage } from '../pages/ProjectWizardPage';
import { SettingsPage } from '../pages/SettingsPage';
import { ToastComponent } from '../components/ToastComponent';
import { ModalComponent } from '../components/ModalComponent';
import { SidebarComponent } from '../components/SidebarComponent';
import { DataTableComponent } from '../components/DataTableComponent';
import { ApiClient } from '../api/ApiClient';
import { AuthApi } from '../api/AuthApi';
import { ProjectApi } from '../api/ProjectApi';

// ── Page object fixtures ───────────────────────────────────────────────────────
interface PageFixtures {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  projectListPage: ProjectListPage;
  projectFormPage: ProjectFormPage;
  projectWizardPage: ProjectWizardPage;
  settingsPage: SettingsPage;
  toast: ToastComponent;
  modal: ModalComponent;
  sidebar: SidebarComponent;
  dataTable: DataTableComponent;
}

// ── API fixtures ───────────────────────────────────────────────────────────────
interface ApiFixtures {
  apiClient: ApiClient;
  authApi: AuthApi;
  projectApi: ProjectApi;
  adminApiClient: ApiClient;
  adminProjectApi: ProjectApi;
}

type Fixtures = PageFixtures & ApiFixtures;

export const test = base.extend<Fixtures>({
  // Page objects
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  dashboardPage: async ({ page }, use) => use(new DashboardPage(page)),
  projectListPage: async ({ page }, use) => use(new ProjectListPage(page)),
  projectFormPage: async ({ page }, use) => use(new ProjectFormPage(page)),
  projectWizardPage: async ({ page }, use) => use(new ProjectWizardPage(page)),
  settingsPage: async ({ page }, use) => use(new SettingsPage(page)),
  toast: async ({ page }, use) => use(new ToastComponent(page)),
  modal: async ({ page }, use) => use(new ModalComponent(page)),
  sidebar: async ({ page }, use) => use(new SidebarComponent(page)),
  dataTable: async ({ page }, use) => use(new DataTableComponent(page)),

  // API client (unauthenticated by default — authenticate inside tests as needed)
  apiClient: async ({ request }, use) => use(new ApiClient(request)),
  authApi: async ({ apiClient }, use) => use(new AuthApi(apiClient)),
  projectApi: async ({ apiClient }, use) => use(new ProjectApi(apiClient)),

  // Pre-authenticated admin API client (for setup/teardown helpers)
  adminApiClient: async ({ request }, use) => {
    const client = new ApiClient(request);
    const auth = new AuthApi(client);
    await auth.login(
      process.env.ADMIN_EMAIL ?? 'admin@showcase.dev',
      process.env.ADMIN_PASSWORD ?? 'Admin123!'
    );
    await use(client);
    await auth.logout();
  },
  adminProjectApi: async ({ adminApiClient }, use) => use(new ProjectApi(adminApiClient)),
});

// ── Role-scoped test variants ──────────────────────────────────────────────────

/** Test context where the browser is already authenticated as admin */
export const adminTest = test.extend<object>({
  storageState: STORAGE_STATE.admin,
});

/** Test context where the browser is already authenticated as manager */
export const managerTest = test.extend<object>({
  storageState: STORAGE_STATE.manager,
});

/** Test context where the browser is already authenticated as viewer */
export const viewerTest = test.extend<object>({
  storageState: STORAGE_STATE.viewer,
});

export { expect } from '@playwright/test';
