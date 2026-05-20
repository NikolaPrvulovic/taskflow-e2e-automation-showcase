# Prompt: Review Test Architecture

## Purpose
Get an expert review of the E2E framework architecture to identify gaps, anti-patterns,
and improvement opportunities.

---

## Prompt Template

```
You are a principal SDET reviewing the architecture of a Playwright + TypeScript E2E framework.

Framework context:
- App: [describe the app]
- Tech stack: Playwright, TypeScript, [your app stack]
- Team size: [N engineers]
- Test count: [N tests]
- CI: [GitHub Actions / GitLab / Jenkins]
- Execution time (current): [Xmin]

---

FOLDER STRUCTURE:
[Paste your tree output here]

SAMPLE PAGE OBJECT:
[Paste a representative page object]

SAMPLE TEST:
[Paste a representative test]

PLAYWRIGHT CONFIG:
[Paste playwright.config.ts]

FIXTURE FILE:
[Paste base-test.ts]

---

Please review and provide:
1. **Architecture assessment** (overall score 1–10 with rationale)
2. **Anti-patterns identified** (with examples from the pasted code)
3. **Missing best practices** (what should be added)
4. **Test isolation concerns** (shared state, cleanup, parallel safety)
5. **Maintenance risk areas** (what will break as the team grows)
6. **Top 5 actionable improvements** (prioritized by impact)
7. **Quick wins** (improvements that take < 1 day)
8. **Long-term investments** (improvements that take > 1 week)
```
