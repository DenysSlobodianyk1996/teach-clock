# 01: Drag Arrows in 13–24

**Blocked by:** none

**Status:** done

**What to build:** a Player picks Drag Arrows and Hours 13–24 in Settings and plays a Round on the 13–24 face, in Teach and Test, through to the Summary (decisions 1–6 in `request.md`).

**Checklist:**

- [x] Tests first (`src/game`): the times a Round can ask, in both Hours; how a time is written (00:15, 15:05); the hour and on-the-hour Teach lines in 13–24 (the minute lines are ticket 03).
- [x] Hours reaches a clock Round and its Summary; today `round.ts` and `summary.ts` carry it for the drag Games only.
- [x] `ClockFace.vue` draws the 13–24 face; the Lit Place works on it (00 lights at the top).
- [x] Every place that writes a time follows Hours: the target, the clock's label, the Hint, the Summary and its words for screen readers.
- [x] Settings shows Hours below Level for Drag Arrows; the Summary line names Level and Hours.
- [x] New texts in all six languages; add the drafted ones to the native-check list.
- [x] Settings with the extra row, and the Round, Hint and Summary with the circle above the rim, fit 360 × 640 with nothing scrolled or cut off.
- [x] Playwright: a Drag Arrows 13–24 Teach Round.
