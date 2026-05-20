# Presentation Guide

How to present this project to a potential client, hiring manager, or technical reviewer.

---

## 1-Minute Pitch

> "This is a self-contained portfolio project that shows how I structure end-to-end automation for web applications. It includes a local React + Express demo app, a Playwright + TypeScript framework with page objects, role-based auth, API clients, and CI execution. Everything runs locally — you can clone it and see all tests pass in under a minute. The goal is to show not just test code, but engineering practices: stable locators, parallel-safe data, debugging artifacts, and documentation."

---

## 3-Minute Technical Walkthrough

### Minute 1: Architecture

- Open the folder structure. Point out the separation: `demo-app/` (system under test), `tests/` (specs), `pages/` + `components/` (abstractions), `api/` (HTTP layer), `fixtures/` (auth setup).
- Explain: each layer has one responsibility. Tests describe *what* to verify, page objects handle *how* to interact, API clients handle *backend communication*.

### Minute 2: Test Execution

- Run `yarn test:smoke --headed` and show the browser.
- Point out: no re-login (storage state), no hard waits, assertions using `expect` with auto-retry.
- Show the HTML report: `yarn report`. Click a passed test to show the trace timeline.

### Minute 3: CI and Reporting

- Open `.github/workflows/showcase-e2e.yml`. Show the pipeline: install → test → upload artifacts.
- Explain: on failure, CI uploads traces, screenshots, and videos. The JUnit XML integrates with any CI dashboard.
- Briefly show `ai-prompts/` — templates for failure analysis, not runtime AI.

---

## Client Q&A

### "Is this a real client project?"

No. This is a self-contained demo I built to showcase my QA automation skills. The app, data, and users are all fictional. I use this to demonstrate the same patterns and practices I would apply to a real client project.

### "Can you build something like this for my app?"

Yes. The framework structure — page objects, fixtures, API clients, factories, CI workflow — transfers directly to any web application. I would adapt the page objects to your UI, connect the API clients to your backend, and configure CI for your platform.

### "Can you work with an existing framework?"

Absolutely. I regularly join projects with existing Playwright or Cypress setups. I can audit the current framework, stabilize flaky tests, improve the page object structure, add missing coverage, and integrate CI reporting.

### "Can you do only manual QA?"

Yes. I do structured exploratory testing, write detailed bug reports, create regression checklists, and document test plans. Automation is one part of my skill set, not the only part.

### "Can you fix flaky Playwright tests?"

Yes. I investigate flakiness using traces, screenshots, and timing analysis. Common fixes include replacing hard waits with proper assertions, narrowing locators, adding explicit wait conditions, and isolating test data.

### "Can you integrate tests into CI?"

Yes. I have experience with GitHub Actions, GitLab CI, Jenkins, and Azure DevOps. I configure parallel execution, artifact uploads, JUnit integration, Slack notifications, and failure triage workflows.

---

## Full Demo Order (20 minutes)

### 1. Start the app (2 min)

```bash
yarn install
yarn app:start
```

Open http://localhost:3000. Log in as admin. Walk through the UI briefly.

### 2. Show the project structure (3 min)

Open the folder tree. Highlight:

- `demo-app/` — self-contained React + Express app
- `tests/` — feature-grouped test suites
- `fixtures/` — role-scoped auth fixtures
- `pages/` + `components/` — Page Object / Component Object pattern
- `api/` — typed API client for backend testing
- `test-data/factories/` — deterministic data builders

### 3. Run smoke tests (3 min)

```bash
yarn test:smoke --headed
```

Watch the browser. Point out: no hard-coded waits, semantic locators, storage state reuse.

### 4. Show the HTML report (2 min)

```bash
yarn report
```

Point out: traces, screenshots on failure, JUnit XML for CI.

### 5. Walk through a test (3 min)

Open a CRUD test file. Walk through:

- Role-scoped fixture (`adminTest`)
- Factory call (`createProject()`)
- Page object methods
- Toast assertion
- Serial mode for dependent steps

### 6. Show permissions test (2 min)

Highlight: three role contexts in one file, same assertions per role, `storageState` avoids repeated login.

### 7. Show API tests (2 min)

Highlight: no browser, pure HTTP, status code assertions, role-based 403 tests.

### 8. Show AI prompts (1 min)

Open a prompt template. Explain: user story → AI generates scenarios → SDET reviews and implements.

### 9. Show CI workflow (1 min)

Open the workflow file. Point out: simple setup, artifact upload, JUnit report.

### 10. Q&A (1 min)
