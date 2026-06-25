# UC-04 — Navigate repository UI pages

## Goal

Display a manageable subset while preserving complete totals, filtering, and sorting.

## Main flow

1. Derive the filtered and sorted collection.
2. Display six repositories for the current UI page.
3. Navigate with Previous and Next controls.
4. Persist pages after the first in the `page` query parameter.

## Alternatives

- A missing, invalid, negative, or excessive page resolves to a safe visible page.
- One or zero pages omit pagination controls.
- Changing filters or sort returns to page one.

## Acceptance criteria

- Pagination never changes the total-star calculation.
- Disabled controls cannot navigate beyond the available range.
- Current and total pages are announced accessibly.

## Tests

- `src/app/App.test.tsx`
