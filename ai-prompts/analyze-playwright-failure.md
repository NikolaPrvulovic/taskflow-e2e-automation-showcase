# Prompt: Analyze Playwright Test Failure

## Purpose
Use this prompt to get a root-cause analysis and remediation plan from a failed Playwright test.
Run `yarn ai:failure-summary` first to generate a structured artifact file.

## ⚠ Data Sanitization Checklist (before pasting to AI)
- [ ] Remove all real credentials, tokens, API keys
- [ ] Remove internal hostnames or IPs
- [ ] Replace real user names/emails with placeholders
- [ ] Strip any PII from screenshots or error messages
- [ ] Do not paste full database dumps or full network logs

---

## Prompt Template

```
You are a senior SDET specializing in Playwright test stability.
I have a failing test. Please analyze and help me fix it.

--- TEST DETAILS ---
Test file: [path/to/test.spec.ts]
Test name: "[Describe > test name]"
Status: failed (after N retries)
Browser: Chromium
Duration: Xs

--- ERROR MESSAGE ---
[Paste error message here — sanitize first]

--- STACK TRACE ---
[Paste relevant stack trace lines — sanitize first]

--- SCREENSHOT ---
[Describe what the screenshot shows, or paste base64 if small]

--- TRACE SUMMARY ---
[Paste relevant trace actions — "click on button X", "expect Y", etc.]

--- CODE (relevant section) ---
[Paste the failing test block and the relevant page object methods]

--- ENVIRONMENT ---
Playwright version: X.X.X
Node version: XX
CI: [yes/no]
Retries enabled: [yes/no]

--- MY HYPOTHESIS ---
[Optional: what do you think caused it?]

---

Please:
1. Identify the most likely root cause (test code issue vs app bug vs timing issue)
2. Categorize: deterministic failure, flaky test, or environment issue
3. Suggest a specific fix with code
4. Rate flakiness risk after the fix (low/medium/high)
5. Recommend any additional defensive assertions
```
