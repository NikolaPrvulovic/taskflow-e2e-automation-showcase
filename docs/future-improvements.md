# Future Improvements

This document lists planned enhancements. The current framework is fully functional — these are additions that would extend its capabilities further.

---

## Short-term

- **Visual regression testing** — integrate Playwright screenshot comparison or Argos for pixel-level diff detection
- **Accessibility checks** — add `axe-playwright` for automated WCAG 2.1 validation on key pages
- **Multi-browser matrix** — add Firefox and WebKit projects to `playwright.config.ts` and CI
- **Test tagging refinement** — expand `@smoke` / `@regression` tagging with `@critical`, `@p0`, `@p1` levels

## Medium-term

- **Docker support** — containerize the demo app and test runner via `docker-compose.e2e.yml`
- **Allure reporting** — richer reports with history trends, categories, and environment info
- **Contract testing** — add Pact or OpenAPI-based contract tests between frontend and API
- **Richer CI summaries** — post test result summaries as PR comments with pass/fail counts
- **File upload tests** — expand coverage for type validation, size limits, and drag-and-drop

## Long-term

- **Performance baselines** — Lighthouse integration to catch page load regressions
- **Security scanning** — automated OWASP ZAP or similar tool in the CI pipeline
- **Real database mode** — environment flag to switch from in-memory store to SQLite/PostgreSQL
- **Slack/Teams notifications** — post CI results to a channel on completion
- **Mutation testing** — evaluate assertion quality by introducing code mutations and checking detection rate
- **Test management integration** — sync test cases with TestRail or Zephyr via API

---

## Non-goals

These are explicitly out of scope for this portfolio project:

- Production deployment or hosting
- Real user authentication providers (OAuth, SSO)
- Paid third-party integrations
- Mobile testing (this is a desktop web showcase)
