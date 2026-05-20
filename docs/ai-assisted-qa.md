# AI-Assisted QA Workflows

This document explains how AI tools are used within this framework and the guardrails that keep the approach safe and deterministic.

## Philosophy

AI accelerates SDET workflows but never replaces engineering judgment. Every AI-generated output must be reviewed, tested, and verified before it reaches production.

The framework uses AI for:
- **Test design**: generating scenario lists from user stories
- **Debugging**: analyzing traces, screenshots, and error messages
- **Review**: identifying fragile locators and anti-patterns
- **Documentation**: generating initial page objects and bug reports

AI is **not** used for:
- Making assertions non-deterministic
- Calling external APIs during test execution
- Auto-generating tests without human review
- Replacing proper architecture decisions

## Prompt Templates

See the `ai-prompts/` directory for ready-to-use prompt templates:

| Prompt file | Use case |
|---|---|
| `generate-test-cases-from-user-story.md` | Convert user stories to test scenarios |
| `analyze-playwright-failure.md` | Root-cause analysis of failed tests |
| `review-flaky-test.md` | Hardening unstable tests |
| `generate-page-object-from-dom.md` | Scaffold page objects from HTML |
| `create-bug-report-from-test-failure.md` | Write professional bug reports |
| `review-test-architecture.md` | Framework architecture audit |
| `improve-locators.md` | Locator stability review |

## Artifact Collection for AI Analysis

Run the failure summary script after a test run:

```bash
yarn test
yarn ai:failure-summary
```

This generates `test-results/ai-failure-summary.md` containing:
- Failed test names and error messages
- Stack traces
- Paths to screenshots, traces, and videos
- A pre-filled AI prompt for each failure

**Important:** Always sanitize this file before sharing with external AI services. Remove credentials, tokens, internal hostnames, and any PII.

## Data Sanitization Rules

Before sending logs, screenshots, or traces to an AI tool:

1. **Credentials**: Replace all passwords, tokens, and API keys with `[REDACTED]`
2. **Internal URLs**: Replace with `https://app.example.com`
3. **User PII**: Replace real names and emails with `User Name <user@example.com>`
4. **Environment variables**: Do not paste `.env` files
5. **Screenshots**: Blur or crop any sensitive business data visible in screenshots
6. **Traces**: Export only the failing action sequence, not the full session

## Workflow Examples

### Example 1: New feature arrives

1. PM shares user story + acceptance criteria
2. SDET pastes into `generate-test-cases-from-user-story.md` prompt
3. AI generates 15–20 test scenarios in 30 seconds
4. SDET reviews, removes duplicates, assigns priorities
5. SDET implements the top P0 scenarios manually

**Time saved**: 1–2 hours of scenario brainstorming

### Example 2: CI failure at 2am

1. CI alert fires with JUnit XML attached
2. SDET runs `yarn ai:failure-summary` on the results
3. Pastes the summary into `analyze-playwright-failure.md` prompt
4. AI identifies a race condition and suggests `expect.poll` fix
5. SDET validates the hypothesis in trace viewer, applies fix

**Time saved**: 30–60 minutes of manual trace analysis

### Example 3: New page, no page object

1. Developer shares HTML of new page
2. SDET pastes into `generate-page-object-from-dom.md` prompt
3. AI generates scaffold with locators, actions, and assertions
4. SDET reviews each locator, runs the class against the real page
5. Adjustments take 20 minutes instead of 90

**Time saved**: 1 hour of scaffolding

## Why Final Assertions Must Remain Deterministic

AI suggestions may include `waitForTimeout` or other anti-patterns. Always replace these with:
- `await expect(locator).toBeVisible({ timeout: N })`
- `await expect.poll(async () => ...).toBe(value)`
- Explicit API state verification

A test that randomly passes is worse than a test that consistently fails.
