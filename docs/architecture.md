# Architecture Overview

## System Diagram

```
┌──────────────────────────────────────────────────────────┐
│                    Test Execution Layer                  │
│  tests/auth/  tests/projects/  tests/api/  tests/...    │
│  ↓ use                                                   │
│  fixtures/base-test.ts  (role-scoped test factories)     │
│  ↓ compose                                               │
│  pages/*        components/*       api/*                 │
│  (Page Objects) (Component Objects) (API Clients)        │
│  ↓ target                          ↓ target              │
│  Demo App (React + Vite)   Express API Server            │
│  http://localhost:3000     http://localhost:3001          │
└──────────────────────────────────────────────────────────┘
```

## Design Principles

1. **Single Responsibility** — each layer has one job: tests describe intent, page objects abstract UI interactions, API clients handle HTTP
2. **DRY through fixtures** — shared setup lives in fixtures, not in `beforeEach` blocks that get copy-pasted
3. **Stable locators** — prefer `getByRole`, `getByLabel`, `getByText` over CSS selectors or XPath
4. **Parallel-safe by default** — tests create isolated data via unique names/IDs; the API server is stateless per request
5. **API-first where possible** — use direct API calls for setup/teardown to avoid slow UI flows

## Folder Responsibilities

| Folder | Responsibility |
|---|---|
| `tests/` | Test scenarios grouped by feature domain |
| `fixtures/` | Playwright test extensions, global setup |
| `pages/` | Page Object Model classes |
| `components/` | Reusable UI component abstractions |
| `api/` | Typed API clients for direct HTTP testing |
| `test-data/` | Factory functions and seed data |
| `utils/` | Shared utilities (waiters, assertions, env, logging) |
| `demo-app/` | Local React app + Express API server |
| `scripts/` | Reporting and artifact collection scripts |
| `docs/` | Framework documentation |
| `ai-prompts/` | Reusable AI prompt templates |
| `.github/` | CI/CD workflow definitions |

## Data Flow

1. **Global setup** (`fixtures/global.setup.ts`) logs in as each role and saves storage states to `playwright-auth/*.json`
2. **Role-scoped tests** (`adminTest`, `managerTest`, `viewerTest`) restore the correct session without re-logging in
3. **Page objects** receive `page: Page` from Playwright fixtures — they never create pages themselves
4. **API clients** receive `request: APIRequestContext` — they never use `page.evaluate` or browser methods
5. **Test data factories** generate unique data per test run — no hardcoded IDs that could collide in parallel
6. **After each test** the storage state is preserved (tests don't log out) to avoid unnecessary auth round-trips
