# Prompt: Review Flaky Test

## Purpose
Submit a flaky Playwright test for analysis and receive concrete hardening suggestions.

---

## Prompt Template

```
You are a senior SDET reviewing a Playwright test that passes sometimes and fails others.

Flakiness profile:
- Failure rate: approximately [X]% of runs
- Failure pattern: [always on CI / only locally / random / first run only]
- Known conditions: [network slow, concurrent tests, DB state]

--- FLAKY TEST CODE ---
[Paste the full test, including beforeEach / afterEach hooks]

--- RELEVANT PAGE OBJECT METHODS ---
[Paste the methods called in this test]

--- RECENT FAILURE EXAMPLES (last 3) ---
Run 1: [error message]
Run 2: [error message]
Run 3: [error message]

--- TRACE OBSERVATIONS ---
[Describe what you see in the Playwright trace: timing differences, element state, race conditions]

---

Please:
1. Identify all potential flakiness causes (timing, state leakage, race conditions, locator brittleness)
2. Rate severity of each cause (high/medium/low)
3. Provide specific code changes to harden the test
4. Suggest if the test should be:
   - Kept as-is after hardening
   - Restructured to a different approach
   - Moved to serial mode
   - Replaced by an API-level test
5. Add any missing explicit waits or retry strategies
```
