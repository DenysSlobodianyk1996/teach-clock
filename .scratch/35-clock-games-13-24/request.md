# Request

From the author, 2026-12-19:

> I want 1 more feature for Drag arrows. So right now, we have 1-12, I want 13-24. 1 not clear point about 00 .. 01 hour. We can't ask user to set 24:15, it should ask 00:15. But inside clock we show 24 since we have mode 13-24.

> the same approach could be for Set time. Exactly the same clock structure for 13-24 mode. cover both in 1 scope

> I think add 1 more adjustment. show minutes circles always inside drag arrows and set time

Today only Drag Hours has Hours; batch 14 left Drag Arrows and Set Time as later work, because a 1–12 face cannot tell 3:40 from 15:40. A 13–24 face can, so Set Time needs no sun/moon cue.

## Decisions (grilling, 2026-12-19)

Both Games, in Hours 13–24:

1. **Times:** 00:00–00:59 and 13:00–23:59, random like every other hour, snapped to the Level. Never 24:xx; 23:59 is the last. 12:30 stays in 1–12. Drag Arrows skips 00:00, where its hands start (as it skips 12:00 in 1–12); Set Time may show it (the author set the limits and did not name 00:00 itself).
2. **Written** 00:15, never 24:15 or 0:15.
3. **Face:** 00 is the main number at the top, 24 in a small circle above the rim, then 13–23. No Hour Badges: the hands cover the ones the Player needs. The Round, the Hint and the Summary all use it. Chosen: variant 2 in `images/01-00-main-variants.png`; the earlier 24-main variants are in `images/01-24-main-variants.png`.
4. **Teach lines:** the hour line uses the face's numbers ("between 00 and 13 — so the hour is 00"). The minute lines: see 12; on the hour, where the face has no 12, "The long hand points at the top — so it's 15:00 exactly."
5. **Settings:** Drag Arrows and Set Time show Hours below Level; one Hours choice shared with Drag Hours.

Drag Arrows:

6. The Hour Hand left at the top with the Minute Hand at :15 is 00:15: right if that is the Task, wrong otherwise.

Set Time:

7. The Range under the hour box is "13–23 or 00" (first "13–23, 00"; changed in ticket 05).
8. An impossible hour (24, 12, 3…) shows "Hours go from 13 to 23, or 00" for the Player to fix; it is not a wrong Answer.
9. After a first digit 0, 1 or 2 the hour box waits for a second; after 3–9 it hands over to the minutes. A lone 0 reads as 00.

Minute circles, in Drag Arrows and Set Time, in both Hours:

10. In **Teach only**, small circles with the minutes 05–55 sit **outside the rim**, one by each number, so the hands never cover them. Chosen: row B in `images/03-minute-circles-variants.png`. In 1–12 the top circle is 00; in 13–24 the 24 circle keeps that place, and the face's 00 reads as minute 00 too. Test has none: the Player works the minutes out.
11. The clock gets about 15% smaller to make room. It is the same size in Teach and Test, so it does not jump between Modes (proposed, not objected to).
12. The minute line names the circle, not the hour number: "The long hand points at 20 — that's 20 minutes."; between circles, count the small marks from the last one (proposed, not objected to).
13. The Hint's clock shows the circles; the Summary's small clocks do not, where they would be too small to read (proposed, not objected to).

Unchanged: Drag Hours (24 stays at the top), Drag Minutes, and in 1–12 everything but the minute circles, the clock's size and the minute lines.
