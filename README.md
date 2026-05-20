# TaskFlow Portal — Playwright TypeScript E2E Automation Showcase

A self-contained SDET portfolio project demonstrating a production-style Playwright + TypeScript E2E automation framework on a realistic local demo application.

> **Note:** This is a portfolio/demo project. It is not built for a real client. It uses fake data, fake users, and no private code or credentials.

---

## Why This Project Exists

This project was created as a portfolio showcase to demonstrate how a maintainable QA automation framework can be structured for a modern web application.

The goal is not only to show Playwright syntax, but also real-world QA engineering practices:

- Stable locators that survive refactors
- Role-based authentication with storage state
- API-assisted setup and verification
- Clean test data strategies for parallel execution
- CI execution with artifact uploads
- Professional reporting and debugging workflows
- Maintainable documentation

---

## What I Can Do for a Client

| Service | Description |
|---------|-------------|
| Manual QA & Exploratory Testing | Structured exploratory sessions, bug reports, regression checklists |
| Regression & Smoke Test Suites | Prioritized test sets for release confidence |
| Playwright + TypeScript Automation | Build frameworks from scratch or extend existing ones |
| Stabilize Flaky Tests | Investigate and fix unreliable Playwright tests |
| Page Object Model Structure | Maintainable abstractions for complex UIs |
| API-Assisted Test Setup | Fast, reliable test data creation via HTTP |
| CI Integration | GitHub Actions, GitLab CI, or other platforms |
| Reports & Artifacts | HTML, JUnit XML, JSON reports; traces, screenshots, videos |
| Test Strategy & Documentation | Written debugging guides, architecture docs, runbooks |

---

## Overview

This project contains:

- **A local demo web application** — React + TypeScript SPA with an Express REST API backend
- **A complete Playwright + TypeScript E2E framework** — page objects, fixtures, API clients, test data factories
- **A comprehensive test suite** — auth, CRUD, permissions, wizard, API, and negative tests
- **AI-assisted QA workflows** — prompt templates and artifact collection scripts
- **Professional tooling** — HTML reports, JUnit XML, trace viewer, failure artifacts
- **CI/CD configuration** — GitHub Actions workflow ready to use

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, TypeScript, Vite, React Router |
| Backend | Express 4, TypeScript, ts-node |
| E2E Framework | Playwright 1.50+, TypeScript |
| Package Manager | Yarn 1.22 |
| CI | GitHub Actions |
| Reports | HTML, JUnit XML, JSON |

---

## Folder Structure

```
taskflow-e2e-automation-showcase/
├── demo-app/               Local demo web application
│   ├── server/             Express API server (TypeScript)
│   └── src/                React frontend (TypeScript)
├── tests/                  E2E test suites by feature
│   ├── auth/
│   ├── dashboard/
│   ├── projects/
│   ├── permissions/
│   ├── wizard/
│   ├── api/
│   └── negative/
├── fixtures/               Playwright test fixtures + global setup
├── pages/                  Page Object Model classes
├── components/             Reusable UI component abstractions
├── api/                    Typed API clients for direct HTTP testing
├── test-data/              Factories and seed data
├── utils/                  Shared utilities
├── scripts/                Reporting and artifact scripts
├── docs/                   Framework documentation
├── ai-prompts/             AI prompt templates for QA workflows
└── .github/workflows/      CI/CD configuration
```

---

## Quick Start

```bash
# 1. Install dependencies
yarn install

# 2. Install Playwright browsers
yarn playwright install chromium

# 3. Copy the environment file
cp .env.example .env

# 4. Start the demo application
yarn app:start
# → API server: http://localhost:3001
# → Frontend:   http://localhost:3000

# 5. Run all tests (app starts automatically via webServer config)
yarn test

# 6. Open the HTML report
yarn report
```

---

## Running Tests

```bash
# All tests
yarn test

# Headed mode (watch the browser)
yarn test:headed

# Interactive Playwright UI
yarn test:ui

# Debug mode (step-through)
yarn test:debug

# Specific groups
yarn test:smoke
yarn test:regression
yarn test:api
yarn test:auth
yarn test:permissions

# Specific project
yarn playwright test --project=chromium
yarn playwright test --project=api
```

---

## Demo Credentials

| Role | Email | Password | Permissions |
|------|-------|----------|-------------|
| Admin | `admin@showcase.dev` | `Admin123!` | Full CRUD |
| Manager | `manager@showcase.dev` | `Manager123!` | Create, Edit (no delete) |
| Viewer | `viewer@showcase.dev` | `Viewer123!` | Read-only |

These are fake credentials for the local demo app only. No real accounts or services are involved.

---

## Authentication Strategy

The global setup (`fixtures/global.setup.ts`) logs in as each role once and saves Playwright storage states to `playwright-auth/*.json`. All tests restore these states without re-logging in, saving 2–3 seconds per test and keeping auth tested separately in `tests/auth/`.

```
playwright-auth/
  admin.json    ← session cookies + localStorage for admin
  manager.json
  viewer.json
```

Role-scoped tests use dedicated test factories:

```typescript
import { adminTest } from '../../fixtures/base-test';

adminTest('admin can create a project', async ({ projectFormPage }) => { ... });
```

---

## Test Data Strategy

- **Factories** (`test-data/factories/`) generate unique data per test using `Date.now()` + a sequence counter
- **Seeds** (`test-data/seeds/`) describe the initial app state; the API `/api/test/reset` endpoint restores it
- Tests that depend on clean state call the reset endpoint in `beforeEach`
- Parallel-safe: unique names prevent cross-test interference

```typescript
const project = createProject({ name: `Test ${Date.now()}`, priority: 'high' });
await projectApi.create(project);
```

---

## Locator Strategy

Priority order (best → worst):

1. `getByRole` — semantic, accessible, robust
2. `getByLabel` — for form inputs
3. `getByText` — for stable visible text
4. `getByPlaceholder` — for unlabelled inputs
5. `getByTestId` (`data-testid`) — when no semantic locator works
6. CSS selectors / XPath — **not used** in this framework

All `data-testid` attributes are defined in the React components and documented per page object.

---

## Page Object / Component Object Pattern

Pages encapsulate all locators and interactions for a specific route:

```typescript
// pages/ProjectListPage.ts
export class ProjectListPage extends BasePage {
  readonly $searchInput: Locator;
  readonly $rows: Locator;

  async search(query: string): Promise<void> {
    await this.$searchInput.fill(query);
    await this.$searchBtn.click();
    await this.waitForTableLoaded();
  }
}
```

Components encapsulate reusable UI elements (Toast, Modal, DataTable, Sidebar).

---

## API + UI Hybrid Testing

API clients (`api/`) enable:

- **Setup via API** — create test data in milliseconds, no UI flow
- **Verify via API** — assert backend state after a UI action
- **Direct API tests** — test HTTP layer independently of the browser
- **Role-based API tests** — verify 401/403 responses directly

```typescript
// Create via API → verify in UI
const project = await adminProjectApi.create(createProject());
await projectListPage.goto();
await projectListPage.search(project.name);
expect(await projectListPage.getRowCount()).toBe(1);
```

---

## Reporting

| Report | Location | Command |
|--------|----------|---------|
| HTML (visual) | `playwright-report/index.html` | `yarn report` |
| JUnit XML | `test-results/results.xml` | Used by CI |
| JSON | `test-results/results.json` | Used by summary script |
| Summary | stdout | `yarn summary` |

Failure artifacts (traces, screenshots, videos) are saved to `test-results/artifacts/`.

```bash
# Generate AI-ready failure summary
yarn ai:failure-summary
# → test-results/ai-failure-summary.md
```

---

## CI/CD

See `.github/workflows/showcase-e2e.yml`.

The workflow:

1. Installs dependencies and Playwright browsers
2. Copies `.env.example` → `.env`
3. Runs all tests with the app started automatically by Playwright `webServer`
4. Uploads the HTML report, JUnit XML, and failure artifacts

---

## AI-Assisted QA

See `ai-prompts/` for ready-to-use prompt templates and [docs/ai-assisted-qa.md](docs/ai-assisted-qa.md) for the full workflow.

**AI assists humans; it does not replace assertions. No LLM calls occur during test execution.**

AI is used offline for:
- Generating test scenario lists from user stories
- Analyzing failure artifacts and traces
- Reviewing locator stability
- Drafting bug reports and page object scaffolds

---

## Screenshots

| Screenshot | Description |
|------------|-------------|
| ![Dashboard](docs/assets/app-dashboard.png) | Demo app dashboard |
| ![Report](docs/assets/playwright-report.png) | Playwright HTML report |
| ![CI](docs/assets/github-actions.png) | GitHub Actions run |
| ![Trace](docs/assets/trace-viewer.png) | Trace viewer debugging |

> Screenshots should be added manually to `docs/assets/` after running the project locally. See [docs/assets/README.md](docs/assets/README.md) for instructions.

---

## Documentation

| Doc | Description |
|-----|-------------|
| [docs/architecture.md](docs/architecture.md) | System diagram, design principles, folder responsibilities |
| [docs/debugging.md](docs/debugging.md) | Trace viewer, common failures, flakiness investigation |
| [docs/ai-assisted-qa.md](docs/ai-assisted-qa.md) | AI workflow, sanitization rules, examples |
| [docs/presentation-guide.md](docs/presentation-guide.md) | How to demo this project, Q&A answers |
| [docs/future-improvements.md](docs/future-improvements.md) | Roadmap |

---

## Portfolio Usage

This repository is designed to be linked from freelance profiles (Upwork, LinkedIn, personal site) as a self-contained QA automation showcase.

It demonstrates:
- Framework architecture decisions
- Test implementation quality
- Documentation habits
- CI/CD awareness
- Debugging methodology

Potential clients can clone the repo, run it locally, and evaluate the code without needing access to any external systems.

---

## Disclaimer

This is a **demo/portfolio project**. It is not a real client engagement.

- All data is fake and generated for demonstration purposes
- All user accounts are fictional demo credentials
- No private company code is included
- No real credentials, tokens, or API keys are present
- No internal URLs or company-specific dependencies exist
- The demo application is purpose-built for this showcase

---

## License

MIT — see [LICENSE](LICENSE).
