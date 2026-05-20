import { test, expect } from '../../fixtures/base-test';
import { createProject } from '../../test-data/factories/project.factory';
import { ENV } from '../../utils/env';

/**
 * API-layer tests — no browser rendering, direct HTTP assertions.
 * These run in the 'api' Playwright project (see playwright.config.ts).
 */

test.describe('@api @smoke > Projects API', () => {
  test.beforeEach(async ({ authApi, projectApi }) => {
    await authApi.login(ENV.admin.email, ENV.admin.password);
    await projectApi.reset();
  });

  test.afterEach(async ({ authApi }) => {
    await authApi.logout();
  });

  test('GET /api/projects returns paginated data', async ({ projectApi }) => {
    const res = await projectApi.list();
    expect(res.data).toBeInstanceOf(Array);
    expect(res.total).toBeGreaterThan(0);
    expect(typeof res.page).toBe('number');
    expect(typeof res.limit).toBe('number');
    expect(res.data.length).toBeLessThanOrEqual(res.limit);
  });

  test('GET /api/projects supports search filter', async ({ projectApi }) => {
    const res = await projectApi.list({ search: 'Website' });
    expect(res.data.every(p => p.name.toLowerCase().includes('website'))).toBe(true);
  });

  test('GET /api/projects supports status filter', async ({ projectApi }) => {
    const res = await projectApi.list({ status: 'archived' });
    expect(res.data.every(p => p.status === 'archived')).toBe(true);
  });

  test('POST /api/projects creates a project', async ({ projectApi }) => {
    const payload = createProject();
    const project = await projectApi.create(payload);
    expect(project.id).toBeTruthy();
    expect(project.name).toBe(payload.name);
    expect(project.status).toBe(payload.status);
    expect(project.priority).toBe(payload.priority);
  });

  test('GET /api/projects/:id returns single project', async ({ projectApi }) => {
    const created = await projectApi.create(createProject());
    const fetched = await projectApi.get(created.id);
    expect(fetched.id).toBe(created.id);
    expect(fetched.name).toBe(created.name);
  });

  test('PUT /api/projects/:id updates a project', async ({ projectApi }) => {
    const created = await projectApi.create(createProject());
    const updated = await projectApi.update(created.id, { name: 'Updated Name', priority: 'high' });
    expect(updated.name).toBe('Updated Name');
    expect(updated.priority).toBe('high');
  });

  test('DELETE /api/projects/:id removes the project', async ({ projectApi }) => {
    const created = await projectApi.create(createProject());
    const res = await projectApi.delete(created.id);
    expect(res.id).toBe(created.id);
    const list = await projectApi.list({ search: created.name });
    expect(list.data.find(p => p.id === created.id)).toBeUndefined();
  });
});

test.describe('@api @regression > API validation', () => {
  test.beforeEach(async ({ authApi }) => {
    await authApi.login(ENV.admin.email, ENV.admin.password);
  });

  test('POST /api/projects returns 422 for missing name', async ({ projectApi }) => {
    const res = await projectApi.rawCreate({ description: 'no name here' });
    expect(res.status()).toBe(422);
    const body = await res.json();
    expect(body.error).toBe('Validation Error');
    expect(body.fields).toEqual(expect.arrayContaining([
      expect.objectContaining({ field: 'name' }),
    ]));
  });

  test('GET /api/projects/:id returns 404 for unknown id', async ({ apiClient }) => {
    const res = await apiClient.raw('GET', '/projects/prj-nonexistent-99999');
    expect(res!.status()).toBe(404);
  });

  test('Unauthenticated request returns 401', async ({ request }) => {
    const res = await request.get(`${ENV.apiUrl}/api/projects`);
    expect(res.status()).toBe(401);
  });

  test('Manager cannot delete — returns 403', async ({ authApi, projectApi, apiClient }) => {
    // Login as admin to create a project
    await authApi.login(ENV.admin.email, ENV.admin.password);
    const project = await projectApi.create(createProject());

    // Switch to manager
    const managerApiClient = apiClient;
    const managerAuth = new (await import('../../api/AuthApi')).AuthApi(managerApiClient);
    await managerAuth.login(ENV.manager.email, ENV.manager.password);
    const managerProjectApi = new (await import('../../api/ProjectApi')).ProjectApi(managerApiClient);

    const res = await managerProjectApi.rawDelete(project.id);
    expect(res!.status()).toBe(403);
  });
});

test.describe('@api @regression > Health endpoint', () => {
  test('GET /api/health returns 200 ok', async ({ request }) => {
    const res = await request.get(`${ENV.apiUrl}/api/health`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.status).toBe('ok');
  });
});
