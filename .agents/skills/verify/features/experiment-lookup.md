# Find an experiment

The inspector search finds a run by any part of its dated ID. Choosing a result updates the chart and the current selection together.

## Sub-features

- Case-insensitive matching and full dated options for repeated short IDs.
- Pointer and arrow-key selection.
- Empty results, clearing the query, and dismissing with Escape or blur.
- Search results float below the input without shifting the inspector on desktop or phone widths.

## How to get to it (user POV)

Open **Relationships** and click, tap, or Tab to **Find an experiment**. Choose a dated result by pointer or move through results with the arrow keys and press Enter. A single match can also be chosen directly with Enter.

## Driving it with Playwright

Precondition is a fresh visit with `20170105_EXP_42` selected. Run `npm run verify -- --grep lookup`.

- Type `exp_56`. Confirm that both `20170102_EXP_56` and `20170104_EXP_56` appear and the current run stays selected. Press ArrowDown twice, capture `keyboard-search-results.png`, and press Enter. The second result is now pressed on the chart and the inspector reads `13.7`.
- Search for the original full ID and click its result. The chart and inspector return to that run. Start another query and click a chart point. The query clears and the current selection follows the point.
- Delete a partial query and click the Relationships heading. The field stays empty, the list closes, and the selected run is retained. Try a nonmatching query, capture `no-search-matches.png`, then Tab away and confirm the query clears. Repeat with Escape from an open list.
- At 375 pixels, open the results. Confirm the list is scrollable, fits without horizontal page scroll, and overlays the current selection while the selection row stays in place. Inspect `phone-open-search.png`. Pick the second dated result from a filtered list and confirm its point is selected.

## Gotchas

The **Current selection** row shows the active run even when the search is empty. A query is cleared when dismissed or when a result is selected. Inspect both saved viewport states to catch cramped labels or clipping that bounds assertions miss.
