# 02: Set Time in 13–24

**Blocked by:** 01

**Status:** todo

**What to build:** the same face and Hours choice in Set Time, with the hour typed as 13–23 or 00 (decisions 1–5 and 7–9 in `request.md`).

**Checklist:**

- [ ] Tests first (`src/game/timeEntry.ts`): waiting and hand-over by first digit, a lone 0, 24 and 12 as impossible hours; 1–12 unchanged.
- [ ] The Range and the error follow Hours, in all six languages, and fit under the box on a 320 px phone.
- [ ] "Set correct answer" fills 00 for the hour after midnight.
- [ ] Settings shows Hours for Set Time.
- [ ] Playwright: a Set Time 13–24 Round, with 24 typed once and fixed.
