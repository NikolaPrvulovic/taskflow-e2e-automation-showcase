# Screenshot Assets

Add the following screenshots to this folder for the README and documentation:

## Required Screenshots

| Filename                | Description                                         | How to Capture                                                    |
| ----------------------- | --------------------------------------------------- | ----------------------------------------------------------------- |
| `app-dashboard.png`     | Demo app dashboard after logging in as admin        | Run `yarn app:start`, open http://localhost:3000, log in as admin |
| `playwright-report.png` | Playwright HTML report showing test results         | Run `yarn test`, then `yarn report`, screenshot the browser       |
| `github-actions.png`    | GitHub Actions workflow run (green or with details) | Push to GitHub, trigger the workflow, screenshot the Actions tab  |
| `trace-viewer.png`      | Playwright trace viewer showing a test timeline     | Open a trace: `yarn playwright show-trace <path-to-trace.zip>`    |

## Guidelines

- Use 1440×900 or similar resolution for consistency
- Crop to show relevant content, avoid excessive whitespace
- Do not include real credentials, personal data, or sensitive information in screenshots
- PNG format, reasonable file size (under 500KB each)

## Optional Screenshots

- `test-run-terminal.png` — terminal output during a test run
- `project-structure.png` — VS Code sidebar showing the folder tree
- `api-test-results.png` — API test results in the HTML report
