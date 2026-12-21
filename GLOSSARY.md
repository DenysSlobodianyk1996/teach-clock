# Teach Clock

A game that teaches children to read and set an analogue clock.

## Language

### Playing

**Player**:
The child playing, known only by the name they type in to be greeted.
_Avoid_: User, account, profile

**Game**:
One of the four clock puzzles: Drag Hours, Drag Minutes, Drag Arrows, Set Time.
_Avoid_: Module, exercise

**Mode**:
How a Round treats wrong Answers: Teach or Test.
_Avoid_: Game type

**Teach**:
The Mode where a wrong Answer opens a popup with a Hint, and the Player must put it right before moving on: by themselves after **Got it**, or with the popup's **Set correct answer**.
_Avoid_: Practice, learn mode

**Test**:
The Mode where every Answer moves on, right or wrong, with no help, and the result is shown only in the Summary.
_Avoid_: Exam, challenge

**Level**:
The minute step that Clock Times in a Round snap to: 1, 5 or 15 minutes (1 by default). Drag Hours and Drag Minutes have no Level.
_Avoid_: Priority, difficulty

**Hours**:
The half of the day a Round uses, picked in Settings: **1–12** ("first half of the day", the default) or **13–24** ("second half of the day"). Drag Hours, Drag Arrows and Set Time share one choice; Drag Minutes has no Hours. In 13–24, Drag Hours places the numbers 13–24, hour N + 12 on the slot of N and 24 at the top, with an Hour Badge by every slot. Drag Arrows and Set Time use Clock Times from the second half of the day, on a face with 00 at the top, then 13–23, and the 24 Circle above it.
_Avoid_: AM/PM, 24-hour mode, Day Half

**Round**:
One playthrough of a Game in a Mode: ten Tasks, or the twelve numbers in Drag Hours or Drag Minutes. A Round only moves forward.
_Avoid_: Session, level

**Task**:
A single question inside a Round, such as "what time does this clock show?".
_Avoid_: Question, puzzle

**Answer**:
The Player's response to a Task, submitted with a button and marked right or wrong.

**Hint**:
What the wrong-answer popup shows a Player in Teach: in Set Time and Drag Arrows a small clock with the correct Clock Time, its Minute Circles and its digits; in Drag Hours and Drag Minutes a small face with the number's slot lit and "7 goes between 6 and 8" ("10 goes between 5 and 15"). Its **Set correct answer** button puts the Answer right for the Player (fills the digits, turns the hands, or places the number). A Task or number that needed a Hint counts as wrong.
_Avoid_: Tip, solution, Place-It button (retired: its action is now **Set correct answer**)

**Summary**:
The read-only screen at the end of a Round, grouping Tasks into right and wrong and showing the Player's first Answer next to the correct one.
_Avoid_: Results, report

**Settings**:
The choice of Game, Mode, Level and Hours (each only for the Games that have it) the Player makes before a Round. Kept until a reload.
_Avoid_: Options, setup

**Preferences**:
The interface language (one of the six on the Language Menu) and colour theme (light or dark), each the device's choice until the Player picks one, kept on the device. A device with no listed language starts in English.
_Avoid_: Settings, config

**Language Menu**:
The list the header's language button opens: EN, УК, DE, FR, IT, ES, each with the language's own name and the current one ticked. Choosing a row switches the interface at once; a tap outside changes nothing.
_Avoid_: language toggle, language switch

### The clock

**Clock Time**:
An hour and a minute shown on an analogue clock; there are no seconds. The hour is 1–12 in Hours 1–12, and 13–23 or 00 in Hours 13–24. The hour after midnight is written 00:15, never 24:15 or 0:15.
_Avoid_: Time value, 24:xx

**Hour Hand**:
The short hand; it moves gradually between numbers as the minutes pass.
_Avoid_: Small arrow

**Minute Hand**:
The long hand.
_Avoid_: Big arrow

**Grip**:
The circle at a hand's tip in Drag Arrows that the Player grabs to turn the hand.
_Avoid_: Handle, knob

**Lit Place**:
The tick the Minute Hand points to and the number the Hour Hand has passed, lit in the hands' colours. Shown in Teach only, in Drag Arrows and Set Time.
_Avoid_: Highlight, pointed place, target, ring

**24 Circle**:
The small circle with 24 above the rim of the Drag Arrows and Set Time clock in Hours 13–24: the 00 at the top is also 24 o'clock. It is part of the face, so it shows in both Modes, in the Hint and in the Summary; it is not a Hint.
_Avoid_: 24 badge, Hour Badge, Minute Circle

**Minute Circle**:
One of the small circles outside the rim of the Drag Arrows and Set Time clock, one by each number, with its minutes: 05–55, and 00 at the top in Hours 1–12 (in 13–24 the 24 Circle has that place). Shown in Teach only, in the Round and in the Hint's clock, never in the Summary.
_Avoid_: Minute badge, Hour Badge, minute number

**Hand Legend**:
The two rows by the clock that say the short hand shows the hours and the long one the minutes. In Teach each row also has a number as the clock draws it: an hour from the face (4, or 16 in Hours 13–24) and a Minute Circle (20), both from the same place. Drag Arrows always has it, in Test with the hands only; Set Time has it in Teach only, and only where the screen has room, never on a phone.
_Avoid_: key, description, Hint

### Games

**Drag Hours**:
The Game where the Player drags the numbers 1–12 (or 13–24, by Hours) onto an empty clock face.
_Avoid_: Drag Numbers

**Drag Minutes**:
The Game where the Player drags the minutes 5, 10, … 60 onto an empty clock face: minute N×5 goes on the slot of hour N (60 at the top).

**Hour Badge**:
The small hour 1–12 by each slot on the Drag Minutes face, and on the Drag Hours face in 13–24; never on the Drag Arrows or Set Time clock. It is part of the face, so it shows in both Modes; it is not a Hint.
_Avoid_: hint, label

**Filled Clock**:
The read-only popup that the eye by the heading opens in Drag Hours and Drag Minutes, in Teach only: the Round's face with every number on its own slot, as plain yellow tiles ("This is how the clock should look"). Looking at it changes nothing, so it is not a Hint.
_Avoid_: Hint, answer key, solution, Заповнений циферблат

**Info Popup**:
The popup that the ⓘ by a heading opens on a phone, where the text it holds would not fit on the screen: on Welcome, what the four Games are; on Settings, the Game or Mode options, each by its name with what it does. Reading it changes nothing.
_Avoid_: tooltip, help, Hint

**Drag Arrows**:
The Game where the Player is given a Clock Time (in the picked Hours) and drags the Hour Hand and Minute Hand to show it.
_Avoid_: Set the Clock, ArrowManipulation

**Set Time**:
The Game where the clock shows a Clock Time (in the picked Hours) and the Player enters it as digits.
_Avoid_: Read the Clock, TimeArrow

**Range**:
The numbers a Set Time box accepts, shown under it: "1–12" for the hours ("13–23 or 00" in Hours 13–24), "0–59" for the minutes. Shown in every Mode; it is not a Hint.
_Avoid_: Hint, tooltip

### Where it runs

**Game Name**:
What the game is called, never shortened: "Teach Clock" (English), "Вчимо годинник" (Ukrainian), "Uhr lernen" (German), "Apprendre l'heure" (French), "Impara l'ora" (Italian), "Aprende la hora" (Spanish). Under the Android App's icon it follows the device's language; everywhere else it follows the language around it.
_Avoid_: app name, title, Годинник, Clock, Time Teacher

**Web App**:
Teach Clock as a website, including when installed to a home screen from the browser.
_Avoid_: PWA, site, web version

**Android App**:
Teach Clock as an app installed from Google Play, with the whole game inside it so it plays without internet from the first launch.
_Avoid_: mobile app, native app, Play version, APK

**Footer**:
The plain bar at the bottom of Welcome and Settings with the links to the Privacy Page and to contact the author, always on the screen (only the screen above it scrolls). Never shown during a Round or on the Summary.
_Avoid_: bottom bar, links bar

**Privacy Page**:
The screen that says nothing about the Player is collected or sent: `/privacy-policy`, opened from the Footer in the Web App and the Android App, in the interface language, with a way back to the game. Its text is one per language in i18n (`privacy.*`). The Web App build also renders all six languages, with links to each at the top and no JavaScript, into the static `privacy/index.html`, whose public address, https://denysslobodianyk1996.github.io/teach-clock/privacy/, is the one in Google Play's listing (batches 24, 28).
_Avoid_: privacy policy screen, terms
