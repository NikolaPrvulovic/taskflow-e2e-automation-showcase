# Prompt: Generate Page Object from DOM

## Purpose
Generate a TypeScript Playwright page object class from a DOM snapshot or HTML excerpt.

## When to Use
- When onboarding a new page that has no page object yet
- After a major UI refactor that changes locator strategies
- To speed up initial POM scaffolding (always review the output)

---

## Prompt Template

```
You are a senior SDET generating a Playwright page object in TypeScript.

Use these conventions:
- Class name: [PageName]Page (or [ComponentName]Component for reusable UI)
- All locators declared as `readonly $name: Locator` in the class body
- Locators defined in the constructor
- Prefer: getByRole, getByLabel, getByText, getByPlaceholder
- Use data-testid ONLY when semantic locators are unavailable
- Public methods represent user actions (e.g. `login()`, `search()`, `submit()`)
- Assertions go in methods prefixed with `assert` (e.g. `assertErrorVisible()`)
- No hard-coded waits; use expect(...).toBeVisible() or expect.poll

Base class to extend:
```typescript
export abstract class BasePage {
  constructor(protected readonly page: Page) {}
  abstract goto(): Promise<void>;
}
```

---

HTML / DOM SNAPSHOT:
[Paste the HTML or describe the UI here]

PAGE NAME: [e.g. "Login" → LoginPage]
FILE PATH: [e.g. pages/LoginPage.ts]

---

Generate:
1. The complete TypeScript class
2. A list of locators with brief explanation of why each was chosen
3. Flag any locator that looks fragile (relies on index, CSS class, or text that may change)
4. Suggest any missing data-testid attributes to request from the dev team
```
