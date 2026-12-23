# Request

A request from the author, as given.

> I want to increase space between sections in settings page in mobile specially. Because to close to each other each group

## Decisions

- On a phone the gap between two sections was 5, 8 or 12 px, about the gap between a section's own cards, while 90 to 250 px stood empty above and below the block.
- The gap now takes the height left, up to 28 px. It is counted for four sections, so it does not change when a Game shows or hides Level and Hours.
- Cards, headings and the order stay as they were, and nothing scrolls. A 360 × 640 phone with system bars has room for 8 px only.
- Desktop and tablets follow, 16 px up to 28 px, when the window is tall enough. Short desktop windows keep their tight gaps.

## Change

- `src/views/SettingsView.vue`: `gap` from `<main>`'s height (`cqh`), with the old value as the fallback for old WebViews.
- `e2e/no-app-scroll.spec.ts`: the gap between sections is at least twice the gap between cards.
- Follow-up: the four `PhoneSettings*` boards, locally and on the online canvas, and store image 2 (Settings) in every language and size. The other store images do not show Settings.
- From the author, now a rule in `CLAUDE.md`: "after ui change update local and external canvas + store images. for any near ready pr".

![Before and after](images/01-before-after.png)
