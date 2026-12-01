---
name: verify
description: Drive Experiment Explorer in a real browser when verifying UI changes, reporting visual regressions, or checking keyboard and pointer journeys.
---

# Verify Experiment Explorer

## Launch

From the repo root, run `npm ci` if dependencies are missing or the lockfile changed. Install the browser once with `npx playwright install chromium`. On Linux, install any missing system libraries with `npx playwright install --with-deps chromium`.

```sh
evidence_dir=$(mktemp -d "${TMPDIR:-/tmp}/explorer-verify.XXXXXX")
VERIFY_ARTIFACTS="$evidence_dir" npm run verify
```

Playwright starts Vite from this checkout on `127.0.0.1:4173`. It uses a fresh browser context per test. The app bundles its dataset and needs no account, backend, migrations, or environment file. Vite's ready line confirms the server started. The doctor below confirms the page works. For concurrent runs, set a different free `VERIFY_PORT` and a fresh evidence directory for each invocation. The harness refuses to reuse an existing server on its port. It can run alongside the user's Vite session on a different port.

## Doctor

Run `npm run verify -- --grep doctor` if startup or build identity looks wrong. This opens the freshly launched checkout, confirms the **Relationships** heading, and checks that the plot contains 25 points with `20170105_EXP_42` initially selected. Use the Vite output to confirm which port the harness started. If the port is taken, retry on a free port.

## Drive

Start at the [feature map](features/README.md). Run all mapped journeys for a broad UI change, or select the affected journeys with the feature's `--grep` command. [The browser suite](../../../verification/explorer.browser.mjs) uses accessible names to drive the actual app. Add a browser journey when a user-reported failure falls outside the current map. Run it against the failing state when available, then rerun it after the fix.

## Evidence

Capture the user action and the resulting screen. Playwright saves a trace for each journey, screenshots of key states, and a screenshot on failure. Open a trace with `npx playwright show-trace /absolute/path/to/trace.zip`. For a visual change, also inspect the saved desktop and narrow screenshots. Passing DOM assertions alone cannot establish visual quality.

Use fresh evidence directories to keep results from separate runs. The default `test-results/` is replaced on the next run. Report which journeys passed and which were skipped, with the reason. For this client-only app, observable effects are the selected point, current ID, measurements, and lookup state in the same browser. Use real interactions and the bundled data.

## Cleanup

Playwright closes the browsers and stops the Vite process it started when the command exits, including on failure. If you interrupt it, verify that its port is free with `lsof -nP -iTCP:4173 -sTCP:LISTEN`, substituting the run's port. Leave any existing development server alone. Confirm the traces and screenshots still exist in the evidence directory.

## Helpers

`npm run verify` runs the suite through [the Playwright config](../../../playwright.config.mjs). Add `-- --headed` to watch it run, or set `VERIFY_BROWSER_CHANNEL=chrome` to use a locally installed Chrome.
