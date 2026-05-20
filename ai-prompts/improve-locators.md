# Prompt: Improve Fragile Locators

## Purpose
Audit Playwright locators for brittleness and get recommendations for more stable alternatives.

---

## Prompt Template

```
You are a senior SDET auditing Playwright locators for stability and maintainability.

Locator preference order (best → worst):
1. getByRole (semantic, accessible)
2. getByLabel (form inputs)
3. getByText (stable visible text)
4. getByPlaceholder (inputs with placeholder)
5. getByTestId (data-testid) — use only when semantic locators are unavailable
6. CSS class selectors — fragile, avoid
7. XPath — avoid entirely
8. nth(n) index locators — avoid unless the index is semantically meaningful

---

LOCATORS TO REVIEW:
[Paste your current locators, one per line, with context]

HTML CONTEXT (optional):
[Paste the relevant HTML or describe the element's role and position]

---

For each locator:
1. Rate stability: Stable / At Risk / Fragile
2. Explain why it may break
3. Provide a better alternative with code
4. If data-testid is needed, specify the attribute name to request from developers
5. Note any locators that accidentally match multiple elements
```
