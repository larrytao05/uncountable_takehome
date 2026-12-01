# Inspect a plot point

Select a point to see the dated experiment ID and its measurements. The scatterplot also reports correlation for the displayed properties.

## Sub-features

- Initial selection and correlation.
- Point selection with the pointer, Enter, or Space.
- Inspector values follow the selected point.

## How to get to it (user POV)

Open **Relationships**. Click a point or focus one and press Enter or Space.

## Driving it with Playwright

Precondition is the default dataset and a fresh visit to `/`.

- Run `npm run verify -- --grep 'plot selection'`. Check the initial point `20170105_EXP_42` and Pearson correlation `+0.81`.
- Click `20170104_EXP_56`. Confirm its point is pressed and the inspector shows tensile strength `13.7`.
- Focus `20170105_EXP_42` and press Enter. Confirm its pressed state and tensile strength `13.9`. Use Space on the other point and check its dated ID in the inspector. Inspect `point-selected.png` for the copper ring.

## Gotchas

Use full dated IDs to address points. Runs can share a short number, and nearby marks can be hard to distinguish visually. Use the lookup journey for access to those runs.
