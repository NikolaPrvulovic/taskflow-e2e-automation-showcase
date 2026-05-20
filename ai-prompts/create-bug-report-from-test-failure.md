# Prompt: Create Bug Report from Test Failure

## Purpose
Transform a failed test result into a professional bug report ready for Jira/Linear/GitHub Issues.

---

## Prompt Template

```
You are a QA engineer writing a professional bug report from a Playwright test failure.

--- FAILED TEST ---
Test: [test name]
File: [path/to/spec.ts]
Environment: [local / staging / CI]
Date: [ISO date]
Build/commit: [git SHA or version]

--- ERROR ---
[Paste sanitized error message]

--- STEPS REPRODUCED BY TEST ---
[Paste the test steps or describe what the test was doing]

--- SCREENSHOT DESCRIPTION ---
[Describe what the screenshot shows]

--- EXPECTED BEHAVIOR ---
[What should happen]

--- ACTUAL BEHAVIOR ---
[What happened]

---

Generate a bug report with the following sections:
1. **Title** (clear, concise, starts with affected area, e.g. "[Projects] Delete button visible for Manager role")
2. **Severity** (Critical / High / Medium / Low) with justification
3. **Priority** (P0 / P1 / P2 / P3)
4. **Environment** details
5. **Steps to reproduce** (numbered, precise)
6. **Expected result**
7. **Actual result**
8. **Potential root cause** (hypothesis from the stack trace)
9. **Attachments list** (screenshot, trace, video paths)
10. **Suggested assignee team** (frontend / backend / QA)
11. **Labels/tags** suggested
```
