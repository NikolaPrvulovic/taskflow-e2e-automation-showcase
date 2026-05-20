# Prompt: Generate Test Cases from User Story

## Purpose
Use this prompt to convert a product user story and acceptance criteria into a
comprehensive set of E2E test scenarios, edge cases, API tests, and risk areas.

## When to Use
- Immediately after a new feature ticket is written
- During sprint planning to estimate testing scope
- When reviewing a PR for missing test coverage

---

## Prompt Template

```
You are a senior SDET working with Playwright + TypeScript.

Given the following user story and acceptance criteria, generate:
1. Happy-path E2E test scenarios (UI)
2. Negative / error-state test scenarios
3. Edge cases (boundary values, special characters, empty states)
4. API-layer test scenarios
5. Permission / role-based test scenarios (if applicable)
6. Potential risk areas and flakiness concerns

Format each test as:
  - Test name (descriptive, starting with "should" or a verb)
  - Precondition
  - Steps
  - Expected result
  - Priority (P0/P1/P2)
  - Tags (@smoke, @regression, @api, @permissions, etc.)

---

USER STORY:
[Paste user story here]

ACCEPTANCE CRITERIA:
[Paste acceptance criteria here]

ROLES INVOLVED:
[admin / manager / viewer / public]

EXISTING PAGE OBJECTS AVAILABLE:
[List page objects or paste their interface signatures]

---

Additional constraints:
- Prefer getByRole and getByLabel locators over data-testid
- Tests must be parallelisation-safe
- Avoid hard-coded waits; use expect.poll or awaited assertions
- Flag any scenario that requires API setup/teardown in beforeEach
```

---

## Post-Processing Checklist
- [ ] Remove scenarios that duplicate existing coverage
- [ ] Assign owners for each test group
- [ ] Verify all required `data-testid` attributes exist in the UI
- [ ] Add to the appropriate test file and tag correctly
