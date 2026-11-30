# Request

A request from the author, as given.

> Set time mode. I want to have fields with the same width

## Decisions

- Both boxes hold up to two digits, yet the hour box was 92 px and the minute box 150 px (76 / 120 px on a phone), from ticket 03's first Set Time with no recorded reason.
- Both are now one width: 120 px on desktop, 96 px on a phone. Two digits and the replace highlight fit with room to spare, and the row stays well inside a 320 px screen.
- The short desktop window keeps the desktop width; it only lowers the height and the font.

## Change

- `src/components/SetTimeAnswer.vue`: one `.timebox` width per layout, no per-box widths.
- `e2e/set-time-test.spec.ts`: the hour and minute boxes are the same width, on desktop and on a phone.
- `docs/design/project/theme.css` and `docs/product-brief.md` follow.
