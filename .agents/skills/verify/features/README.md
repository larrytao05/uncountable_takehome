# Experiment Explorer feature map

The suite starts each journey in a fresh Chromium context against the current checkout. Start with the [verify skill](../SKILL.md) for launch, doctor, and evidence instructions.

| Feature | Journeys | Focus |
|---|---|---|
| [Open the explorer](navigation.md) | `doctor`, `navigation` | Home route, shared navigation, unknown route recovery |
| [Inspect a plot point](plot-selection.md) | `plot selection`, `axis selectors`, `coincident points` | Initial run, pointer, Enter, Space, axis changes, and measurement updates |
| [Compare experiments](compare.md) | `compare selected` | Prefilled comparison, dated pickers, signed differences, input filter |
| [Find an experiment](experiment-lookup.md) | `lookup` | Partial and repeated IDs, dismissal, keyboard and pointer selection, phone layout |

Selectors and scenario assertions live in [the browser suite](../../../../verification/explorer.browser.mjs). For each changed feature, run every mapped entry point it affects. Add new paths to the suite and this map together. Inspect screenshots for layout changes and keep traces for failures.
