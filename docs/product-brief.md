# Teach Clock — product brief

A game that teaches children to read and set an analogue clock. It runs as a Web App (a website you
can install from the browser) and as an Android App on Google Play, built from the same code.
Rebuild of the 2019 thesis project "Time Teacher" (`docs/original/`, in Ukrainian). From 2019 only the
idea and game mechanics carry over. The old stack, code, accounts, results tracking and the
"say the time in English" game are dropped.

Terms are defined in [`GLOSSARY.md`](../GLOSSARY.md). Decisions are in [`docs/adr/`](adr/).

## Principles

- **Teaching first.** A wrong Answer is a moment to show what's right, not a penalty.
- **No accounts, nothing stored about the Player.** The name is typed in only for greetings (ADR 0002).
- **No timer, no sound.** Animations are welcome.
- **Works everywhere.** Phone, tablet, desktop; touch and mouse; offline.

## Where it runs

- **Web App**: the website on GitHub Pages, installable from the browser. A service worker keeps it
  playable offline after the first visit. Every merge to `main` that changes the app redeploys it.
  Installed, it keeps the Game Name in the interface language at install time (ADR 0005).
  For search engines and link previews (batches 30, 31), its page is in English before any
  JavaScript: Welcome itself, rendered at build time into `index.html`, which the app replaces in
  the Player's language when it starts (hidden from the first paint on any other address); a
  description that is the Play short description in each language; Open Graph tags; a JSON-LD
  educational web app in six languages; `sitemap.xml`, `robots.txt`; and the Search Console tag.
  Once the Android App is in production, Welcome links its Play listing ("Get it on Google Play",
  `GOOGLE_PLAY_LIVE` in `src/config.ts`), never inside the Android App.
- **Android App**: Google Play, package `app.teachclockforkids`, built with Capacitor (ADR 0004).
  The whole game is packaged inside, so it plays with no internet from the first launch; there is
  no service worker. The Android back button never leaves a Round by accident: on Welcome it exits,
  on Settings and Summary it goes to Welcome, in a Round it opens "Leave this Round?" (or closes
  it), and an open popup closes first. Every change is a Play release: CI uploads each merge to
  closed testing, and production is released by hand (`docs/android-release.md`). When Play has a
  newer version, the app opens Play's own "Update available" screen at start, or when it comes back
  to the front, on Welcome or Settings only, never in a Round; Play draws it in the phone's
  language, downloads the update and restarts the app. Closed with ✕, it waits for the next start
  (batch 20, `src/android/playUpdate.ts`). The name under
  its icon follows the phone's languages, not the Language Menu: the Game Name of the first listed
  language, "Teach Clock" when none is listed (ADR 0005). One Play listing: English is the default;
  Ukrainian, German, French, Italian and Spanish are translations (`docs/store/<lang>/`).
- The two differ only through `src/platform.ts`: no service worker in the Android App.
- The Game Name is never shortened: "Teach Clock" (English), "Вчимо годинник" (Ukrainian), "Uhr
  lernen" (German), "Apprendre l'heure" (French), "Impara l'ora" (Italian), "Aprende la hora" (Spanish).

## Screens

1. **Welcome**: a short description of what the app teaches, a required name field (a red
   asterisk on its label), Start. Start is always enabled: with an empty name, or only spaces, Start
   or Enter marks the field red, focuses it and shows a short message, which the first typed
   letter clears. The field has one border: red with an error, yellow while focused, even with
   the error showing (batch 28). On a phone held
   upright it is one screen down to Start (a 360 × 640 phone too): the clock shrinks to the height
   left (about 120–230 px), the description is hidden and an ⓘ after the heading's last word opens
   it in an **Info Popup** headed by the Game Name.
2. **Settings**: choose the Game, Mode, Level and Hours. Four Games, in this order: Drag Hours,
   Drag Minutes, Drag Arrows, Set Time (no Level for Drag Hours or Drag Minutes). Each option has a
   one-line description; each Game and Mode also has an icon (Teach: a lightbulb, Test: a check
   mark in a circle). Drag Hours in Teach with Hours 1–12 is picked when Settings opens. Drag Hours
   shows **Hours**: **1–12** "first half of the day" or **13–24** "second half of the day" (uk:
   "Години", "перша / друга половина доби"; no AM/PM); the Drag Hours card then says "Drag the numbers 13–24 to their places". Picking Drag Arrows or Set Time shows the
   Level, set to 1 minute, and **Hours** below it. The three Games share one Hours choice: picked in
   one, it stays for the others. Choices are kept until a reload: "Play again" and "Choose game" on the
   Summary keep them. Back returns to Welcome. On a phone Settings fits a 360 × 640 screen down to
   Back and Play for every Game: no card shows its description, the Game and Mode cards are compact
   (a small icon beside the title; Games two by two, Modes side by side), Level and Hours show their
   titles only, and the greeting is smaller. The sections stand clearly further apart than the cards inside
   them: the gap grows with the screen, up to 28 px, and is the same for every Game. The Game and Mode headings each have an ⓘ that opens an
   Info Popup listing every option by name with its description (the Drag Hours line follows the
   picked Hours).
3. **Round**: the Game itself. A row of dots shows progress; a Round only moves forward. Under the
   dots, "Task 1 of 10 · Teach" with the Mode's icon before its name.
   Leaving asks "Leave this Round?" and returns to Settings; nothing is kept.
4. **Summary**: read-only. A line with the Player's name, Game, Mode, Level (Drag Arrows, Set Time) and
   Hours (every Game but Drag Minutes), the score and the
   Round's dots; then Tasks grouped into **Right** (first) and **Wrong**. Right Tasks are drawn as
   big clocks with their times. Each wrong Task shows the Player's first Answer next to the correct
   one, both as big clocks (on a phone the pair stacks: the Player's Answer, a down arrow, then the
   correct one). Buttons: Play again, back to Settings.

The **Info Popup** is the text an ⓘ stands for, on the phone layout only (on desktop the text is on
the screen and there is no ⓘ): a heading, one paragraph or a list of names with descriptions, and
one Got it button. Got it, Escape or a tap on the scrim closes it; reading it changes nothing.

Welcome and Settings end with the **Footer**, a plain bar at the bottom of the screen, always in
view (batch 25). It is never shown in a Round or on the Summary. It holds:

- **Privacy**: opens the **Privacy Page** as an app screen, `/privacy-policy`, in the Web App and
  in the Android App alike: one text, in the interface language, with the app header and a "До
  гри" / "Back to the game" button that returns to the screen that opened it (Welcome when the
  page was opened straight from its address); the phone's Back does the same. It says nothing is
  collected or sent: no accounts, ads, analytics or permissions; only the Preferences and the last
  name stay on the device; results are not kept after a Round. It names the author (Denys
  Slobodianyk / Денис Слободяник) and gives the contact email and the public GitHub issues. Its
  "Updated" date is the day of the deploy it came with (the built commit's date, batch 21). Under
  it, "Версія: 1.0.23" / "Version: 1.0.23": the app's version, the same in the Web App and the
  Android App built from one commit and the same as Google Play's (package.json's major.minor and
  the Android build's run number, batch 27). It works offline. The text lives once per language in i18n (`privacy.*`, batch 24).
  The Web App build also renders the same screen into a static page for Google Play's listing,
  `privacy/index.html`, at https://denysslobodianyk1996.github.io/teach-clock/privacy/ (batch 23):
  all six languages, with a link to each at the top and a link back to the game under each, in the
  device's light or dark theme, with no JavaScript.
- **Contact**: a `mailto:` link to the author with the subject "Contact support from teach clock
  for kids" (set in `src/config.ts`).

A small header on every screen holds the Preferences: interface language and theme, light or
dark. Each is a round button like Home (batch 25). The theme button shows its sun or moon and one
tap switches it; until then the game follows the device (dark when the device is in dark mode,
otherwise light). The language button shows the key of the language in use and opens the
**Language Menu** (batch 28): EN, УК, DE, FR, IT, ES, each with the language's own name and the
current one ticked. Choosing one switches the interface at once and closes the menu; a tap outside
or Escape closes it with no change. Until the Player chooses, the game uses the first of the
device's languages that is on the list, otherwise English. The device remembers Preferences the
Player picked and the last name typed.

## Games

| Game             | Player sees                                                                                     | Player does                                                                               | Round          | Levels                              |
| ---------------- | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | -------------- | ----------------------------------- |
| **Drag Hours**   | An empty clock face with 12 slots and a tray of shuffled numbers (13–24: an Hour Badge by each) | Drags each number 1–12 onto its slot (13–24: hour N + 12 on the slot of N, 24 at the top) | All 12 numbers | Hours: 1–12 / 13–24                 |
| **Drag Minutes** | An empty clock face with 12 slots, an Hour Badge 1–12 by each, and a tray of shuffled minutes   | Drags each minute 5, 10, … 60 onto the slot of its hour (60 at the top)                   | All 12 minutes | —                                   |
| **Drag Arrows**  | A target Clock Time `H:MM` and a clock with hands at the top                                    | Drags the hands to show the target, presses Submit                                        | 10 Tasks       | 1 / 5 / 15 min; Hours: 1–12 / 13–24 |
| **Set Time**     | A clock showing a Clock Time                                                                    | Enters `H:MM` on an on-screen number pad, presses Submit                                  | 10 Tasks       | 1 / 5 / 15 min; Hours: 1–12 / 13–24 |

2019 screenshots of the original games are in `docs/original/screenshots/` (reference for mechanics
only, not for look).

Drag Hours and Drag Minutes share one set of rules and one board, in both Modes: a number is moved
by dragging it, or by tapping it and then a slot. While a number is picked by a tap or held in a
drag, every free slot turns from grey dashes to orange; the slot under the finger gets a stronger
orange ring. Letting go or cancelling turns them grey again. On the Drag Minutes face each slot has
an Hour Badge (the hour 1–12 in a soft circle, towards the centre from the slot), and so does the
Drag Hours face in 13–24. The Badges are part of the face, not a Hint: they stay visible after a
tile is placed, in Teach and in Test, and in the Summary.

The Summary of Drag Minutes and of Drag Hours in 13–24 looks like Drag Hours, with their own tiles
and the Hour Badges on every face. In Teach the Правильно card shows one face with each right number on its slot,
filled green, and the slots of the helped numbers left empty (all green after a perfect Round); the Потренуймо ще card
shows each helped number's first drop next to its slot. In Test the Player's face sits next to the correct one.

Rules shared by Drag Arrows and Set Time:

- In Hours 1–12 a Clock Time goes from 1:00 to 12:59. In Hours 13–24 it goes from 13:00 to 23:59, or
  from 00:00 to 00:59, written 00:15, never 24:15 or 0:15. No seconds, no AM/PM.
- In 13–24 the face has 00 at the top, then 13–23, and the **24 Circle**, a small circle with 24,
  above the rim. There are no Hour Badges, because the hands would cover them. The Round, the Hint and the Summary all use this face.
- In Teach, in both Hours, small **Minute Circles** with the minutes 05–55 sit outside the rim, one by
  each number, so the hands never cover them. The top one is 00 in 1–12; in 13–24 the 24 Circle
  keeps that place, and the face's 00 reads as minute 00 too. In Test there are none: the Player
  works the minutes out. The Hint's clock shows them; the Summary's clocks do not, where they would
  be too small to read.
- Minutes are multiples of the Level step. A Round never repeats a Clock Time.
- In Teach the clock shows the Lit Place, a Teach help: the Minute Hand's tick in the Minute
  Hand's colour, a little thicker, with a glow; and the number of the hour the Hour Hand has passed
  (at 2:55 the 2, at 12:40 the 12, at 00:40 the 00) in the Hour Hand's colour, with a glow. The lit
  number is drawn over the Grips, so it stays readable where a Grip sits on it (at 3:15 the 3). In Test nothing is
  lit at any point, before or after dragging. The Hint's clock shows its Lit Place too; clocks in the
  Summary light nothing.

### Drag Arrows: how the hands move

- One Clock Time drives both hands, so the hands can never disagree.
- The short Hour Hand moves gradually between numbers as minutes pass, like a real clock.
- Dragging the long Minute Hand changes minutes and snaps to the Level step. Passing the top rolls the
  hour forward or back (in 13–24, 23 to 00 and 00 to 13).
- Dragging the Hour Hand changes only the hour. It jumps to the hour whose position (with the
  current minutes) is nearest the finger. At 1:30 the Hour Hand is between 1 and 2, whichever
  hand was set first.
- In Teach the lit tick and number follow the hands while they are dragged and stay lit after
  letting go.
- The **Hand Legend** by the clock says "Short — hours, Long — minutes". In Teach each row also shows a
  number as the clock draws it, an hour from the face and a Minute Circle (4 or 16, and 20). Drag
  Arrows has it in both Modes, in Test with the hands only. Set Time has it in Teach, on tablets and
  desktops only: on a phone it would take the clock's height.
- The short Hour Hand is drawn over the long Minute Hand, so both show when they overlap, as at 21:49.
- Hands start at the top for every Task: 12:00, or 00:00 in 13–24. That time is never a target
  here, so an untouched submit is wrong (Set Time may show it). In 13–24, the Hour Hand left at the top with the Minute Hand at :15 is
  00:15: right if that is the Task, wrong otherwise.

### Set Time: input

- Hour and minute boxes of the same width, up to two digits each. The Player taps a box to select it. One digit reads
  with a leading zero (`1` → 01, `5` minutes → 05).
- A box is complete when no further digit could fit its range: the hours after a first digit 2–9
  (3–9 in 13–24, where 0, 1 and 2 wait for a second digit; shown as typed, `8`), the minutes after
  a first digit 6–9 (shown at once as `07`), either box after two digits. A complete hour box hands over to the minutes; a complete minute box stays
  selected and nothing is submitted on its own. A complete box takes no more digits while it stays
  selected. No leading zero is ever needed (batch 29, #87). In 13–24 a lone `0` in the hour
  box reads as 00.
- The first digit typed into a box after it is selected (tap, ←/→, Tab, the hour hand-over, "Set
  correct answer") replaces what it holds; later digits add to it. Selecting alone loses nothing,
  and until the first digit the box's digits look highlighted, like selected text. So a box is
  retyped without Clear (batch 29, #88).
- Under each box its range, in every Mode and Level: "1–12" under the hours ("13–23 or 00" in
  13–24), "0–59" under the minutes. It only tells the Player which numbers fit; any two-digit
  value can still be typed (`13` or `00` in 1–12, `24` in 13–24) and is reported only on Submit. The number pad sits close under the ranges.
- On-screen number pad (0–9, clear). Clear empties the whole selected box. A physical keyboard
  also works: digits, Backspace/Delete to clear, ←/→ or Tab to switch boxes, Enter to submit.
- Submit is enabled once both boxes have a digit. An impossible value (hour outside 1–12, or in
  13–24 any hour but 13–23 and 00, such as 24, 12 or 3; minute outside 00–59) shows an error under
  the boxes (on a wide screen in place of the ranges) and is not submitted; the Player fixes it first. It is not a wrong Answer. In 13–24 the hour error is "Hours
  go from 13 to 23, or 00".

## Modes

### Teach

- Every Game shows a wrong Answer the same way: a popup ("Almost! Here's how it is:") with the
  Hint and two buttons. Nothing about the Hint is added to the Round's layout.
- Set Time and Drag Arrows: the popup shows the correct Answer (a small clock with the Lit Place
  and the Minute Circles, plus the digits) and a teaching line for the kind of mistake. The Player's
  hands or digits stay where they were.
- The hour line uses the face's numbers ("between 00 and 13 — so the hour is 00"). The minute line
  names the Minute Circle, not the hour number: "The long hand points at 20 — that's 20 minutes.";
  between circles it counts the small marks from the last one. On the hour in 13–24, where the face
  has no 12, it is "The long hand points at the top — so it's 15:00 exactly."
- **Got it** (on the right, below on a narrow phone, and focused) closes the popup; the Player fixes it themselves. Escape or a tap on
  the scrim does the same. Another wrong try opens the popup again.
- **Set correct answer** closes the popup and puts it right: in Set Time the digits appear, in Drag
  Arrows the hands animate; the Player still presses Submit.
- The Round moves on only after a right Answer. Dots: green = right first time, yellow = needed help.
  A Task that needed help is listed under **Wrong** in the Summary.
- Drag Hours and Drag Minutes: a number dropped on the wrong slot (a filled one too) goes straight
  back to the tray and the same popup opens; a drop is never lost silently. While one finger drags,
  another finger touching the screen does not take the drag over. Its picture is a small face with that number's slot lit green between
  its two neighbours (Hour Badges in Drag Minutes and 13–24), and its line is "7 goes between 6 and 8"
  (Drag Minutes: "10 goes between 5 and 15"; 13–24: "15 goes between 14 and 16"; across the top it
  wraps: "60 goes between 55 and 5", "24 goes between 23 and 13"). **Got it** leaves the number in the tray. **Set correct answer** puts it on
  its slot for the Player: the slot rings green for a moment (a still ring with reduced motion) and
  focus moves to the next tray tile. Either way the number stays helped (yellow dot, under
  **Wrong** in the Summary), since the wrong drop already happened.
- Drag Hours and Drag Minutes: an eye button to the right of the heading opens the **Filled Clock**,
  a popup titled "This is how the clock should look" with the Round's face (the same component, not
  a picture) and every number yellow on its own slot: 1–12, 13–24 or 5…60, with the Hour Badges
  where the Round has them. One button, **Got it** (Escape and the scrim too); focus goes back to the
  eye. Looking is free: nothing in the Round, the dots or the Summary changes. The eye is disabled
  while the wrong-drop popup is open and after the last number. Teach only.

### Test

- No feedback during the Round. Every Submit moves on; dots turn green or red.
- Drag Hours and Drag Minutes: numbers can be placed and swapped freely, with no feedback. Submit
  becomes available when all 12 are placed. The Summary shows the Player's face next to the correct
  one.

## Look

- Two themes, light and dark, with a soft but saturated palette (warm cream or white clock face,
  coral Hour Hand, teal Minute Hand, mustard highlights, softened green/red for right/wrong). The
  device decides which one comes first; the Player can switch with the theme button. The Android
  splash sits on the dark theme's background. The app icon (Android, the Web App's maskable and
  Apple touch icons, the Play icon) is the clock on the clock face's cream, with no dark tile: the
  clock fills the launcher's safe circle, so on a round launcher the icon is the clock itself and
  on a squircle or square one it sits whole on cream; the store screenshots and the store
  feature graphic show the light theme.
- Both hands are thin on every clock, so a number they cross stays readable; they differ by length
  and colour. In Drag Arrows each hand ends in a Grip: both Grips are the same small ring in their
  hand's colour, with a bigger invisible touch area around them, and every number is drawn over the
  hands and Grips, so a Grip never hides a number. On clocks without Grips the numbers stay under
  the hands.
- Text meets WCAG AA contrast. Touch targets at least 48 px.
- The play area fills the window under the header at every width, and a screen's content stops at
  1200 px, centred, with the header's brand and tools lined up with it. Every screen switches to the phone layout when the window is 768 px wide or less, taller
  than wide (an upright tablet too), or 500 px tall or less (a phone held sideways). There the
  screen stacks, and the clock sits above the answer area (beside it on a sideways
  phone wider than 600 px). The breakpoint is defined once, in `src/styles/media.ts`.
- The clock never moves during a Round, on any screen. The Hint opens in a popup over it, so no
  space is kept around the clock for it. Anything else that can appear beside it (a Set Time error,
  the drag Games' Submit) has its space kept from the first Task, empty until needed.
- On a phone the clock is as big as the screen allows, one size for the whole Round: it takes the
  height the header, the dots and the answer area leave, never below about 150 px, and grows on
  taller phones. In Drag Arrows and Set Time the clock is about a sixth smaller than its space, to leave
  room for the circles outside the rim: the same size in Teach and Test, so it does not
  jump between Modes. Every Round fits a 360 × 640 screen without scrolling, Submit or Done in view,
  in Teach and Test.
- The app is the screen's height and never scrolls as a whole (batch 25): the header stays on top,
  the Footer (Welcome, Settings) at the bottom, and only the screen between them scrolls, when it
  cannot fit (very big text, a phone held sideways, the Privacy Page, a short desktop window).
  Welcome, Settings and every Round fit 360 × 640, 360 × 728 and 320 × 640 with nothing scrolled.
- The Android App draws edge to edge on every Android version (`EdgeToEdge.enable`, batch 25): backgrounds run under the status bar, a camera cutout and the
  navigation bar, and every control stays between them, in both builds (batch 21). The bars' icons
  follow the theme. Fitting is measured inside that safe area: every screen fits a 360 × 720 phone
  with its bars; Welcome, Settings and the drag Games also fit 360 × 640 with them.
- All art is original SVG. The 2019 palette and images are not reused.

## Out of scope

Accounts, admin, stored results and statistics, e-mail from the app (Contact only opens the
Player's own mail app), iOS, timers, sound, telling the time in a
foreign language.
