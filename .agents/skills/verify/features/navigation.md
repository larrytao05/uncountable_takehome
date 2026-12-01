# Open the explorer

The Relationships page opens directly at the home route and is reachable from the shared navigation.

## Sub-features

- Home opens the bundled experiment dataset.
- Unknown routes offer a way back to the explorer.

## How to get to it (user POV)

Open `/`, click **Relationships** in the Views navigation, or click **Return to explorer** on an unknown route.

## Driving it with Playwright

Precondition is a fresh browser context with the harness server running.

- Run `npm run verify -- --grep 'doctor|navigation'`. Open home and check for the Relationships heading, all 25 plot points, and the initial selection.
- Open `/unknown`, follow **Return to explorer**, then click the **Relationships** nav link. Confirm the home view is usable and the nav marks it current. Inspect `recovered-explorer.png`.

## Gotchas

Production hosting must serve the app shell for unknown client routes. This check drives Vite's local fallback.
