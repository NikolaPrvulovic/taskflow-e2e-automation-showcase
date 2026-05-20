# Debugging Guide

How to investigate and resolve failed Playwright tests.

---

## Opening the Trace Viewer

```bash
yarn playwright show-trace test-results/artifacts/<test-name>/trace.zip
```

Or open the HTML report and click on a failed test — the trace is embedded:

```bash
yarn report
```

The trace viewer shows:
- Timeline of actions (click, fill, navigate)
- DOM snapshots before and after each action
- Network requests and responses
- Console logs
- Screenshots at each step

---

## Running Tests in Debug Mode

```bash
# Interactive debugger (opens DevTools + Inspector)
yarn test:debug

# Headed mode — watch the browser
yarn test:headed

# Playwright UI mode — step through tests visually
yarn test:ui
```

---

## Common Failure Categories

### 1. Locator Failure

**Symptoms:** `strict mode violation: resolved to N elements`, `locator not found`

**Causes:**
- Locator matches multiple elements (e.g., multiple buttons with same text)
- Element was removed or renamed in a UI update
- Dynamic content changed the DOM structure

**Investigation:**
- Open the trace, find the failing action, inspect the DOM snapshot
- Check if `.filter()` or a more specific parent scope is needed
- Verify the `data-testid` still exists in the React component

---

### 2. Timeout

**Symptoms:** `TimeoutError: locator.click: Timeout 15000ms exceeded`

**Causes:**
- Element exists but is hidden, disabled, or off-screen
- Loading spinner is still visible
- Navigation did not complete
- API server is slow or unresponsive

**Investigation:**
- Check the trace for the last successful action before the timeout
- Look for loading states that didn't resolve
- Check network tab for pending/failed API calls
- Verify the API server is running: `curl http://localhost:3001/api/health`

---

### 3. Authentication / Session State Issue

**Symptoms:** Redirected to login page, 401 errors, `Session expired`

**Causes:**
- Storage state file is stale or corrupted
- The `setup` project didn't run before the test
- Session expired between setup and test execution

**Fix:**
```bash
rm -rf playwright-auth/
yarn test --project=setup
yarn test
```

---

### 4. Test Data Issue

**Symptoms:** `Expected 1, received 0`, missing rows, wrong values

**Causes:**
- Previous test left dirty state
- Factory generated duplicate data
- Reset endpoint was not called in `beforeEach`
- Parallel tests created conflicting data

**Investigation:**
- Check if the test uses unique factory-generated names
- Verify the reset endpoint is called before state-sensitive tests
- Run the test in isolation: `yarn test tests/path/to/test.spec.ts`

---

### 5. API State Mismatch

**Symptoms:** UI shows stale data, API returns unexpected response

**Causes:**
- The in-memory store was modified by another parallel test
- The API response was cached
- The UI did not refresh after an API call

**Investigation:**
- Check the network tab in the trace viewer
- Verify the API response matches expected state
- Add `await page.reload()` or use `expect.poll()` for eventual consistency

---

### 6. Flaky Test

**Symptoms:** Test passes sometimes, fails other times with no code change

**Causes:**
- Race condition between UI render and assertion
- Animation or transition timing
- Network latency variance
- Non-deterministic data ordering

**Investigation:**
1. Run the test 5× in a loop:
   ```bash
   for i in {1..5}; do yarn test tests/path/to/test.spec.ts; done
   ```
2. Compare traces between passing and failing runs
3. Look for timing differences in action sequences
4. Use `yarn ai:failure-summary` and review with the `review-flaky-test.md` prompt

**Common fixes:**
- Replace `waitForTimeout` with `expect(locator).toBeVisible()`
- Add `await expect.poll(...)` for dynamic content
- Use `waitForTableLoaded()` patterns (loader gone AND content visible)
- Add explicit wait for animations: `await expect(element).toHaveCSS('opacity', '1')`

---

## Regenerating Auth State

If multiple tests fail with auth errors, regenerate all storage states:

```bash
rm -rf playwright-auth/
yarn test --project=setup
```

---

## Checking Server Health

```bash
# API server
curl http://localhost:3001/api/health

# Frontend
curl -s http://localhost:3000 | head -5
```

If either is down:

```bash
yarn app:start
```

---

## Artifacts Location

After a test failure, artifacts are saved to:

```
test-results/artifacts/
  <test-title>/
    trace.zip        ← full action trace
    screenshot.png   ← final state on failure
    video.webm       ← full test recording
```

Open the HTML report for the easiest access to all artifacts:

```bash
yarn report
```
