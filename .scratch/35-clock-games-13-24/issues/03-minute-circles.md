# 03: Minute circles in Teach

**Blocked by:** 01, 02

**Status:** todo

**What to build:** in Teach, the Drag Arrows and Set Time clocks show the minutes 05–55 in small circles outside the rim, in 1–12 and 13–24 (decisions 10–13 in `request.md`).

**Checklist:**

- [ ] Tests first: the circles show in Teach and not in Test; the top one is 00 in 1–12, and the 24 circle in 13–24.
- [ ] The circles never catch a pointer, and a hand can still be dragged over them.
- [ ] The minute lines name the circle, in both Hours and all six languages; add the drafted ones to the native-check list.
- [ ] The Hint's clock shows the circles and they are readable on a phone; the Summary's clocks do not show them.
- [ ] The circles' digits meet WCAG AA in both themes (`theme.spec.ts`).
- [ ] The clock is the same size in Teach and Test; the Round and the Hint fit 360 × 640 and 320 × 640 with nothing scrolled or cut off.
- [ ] Playwright: a Teach Round shows the circles, a Test Round does not.
