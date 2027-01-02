# Sleep tracker: pieces

Build these in order, one at a time. Each ends with something working and tested.

## For whoever builds a piece

Read, in this order:

1. [The requirements](README.md)
2. [The screens](screens.md), with [the drawing](screens.html) open
3. The sections of [the design](design.md) listed under the piece
4. [The project's rules](../../.claude/rules/feature-workflow.md), which include the definition of
   done and the front-end rules

Then:

- Codes such as **T4** are requirements. Name the code in the test that covers it.
- Build only what the piece lists. If something is missing or contradicts the requirements,
  stop and ask. Don't guess.
- Don't add a package without asking.
- All of it is front end, so each piece needs Playwright acceptance tests, in light and dark mode.
  Rules in `sleep.ts` and `time.ts` also get Vitest unit tests, as `people.ts` has.
- Steps marked **By hand** need a phone or a person. List them for the owner, and don't report
  them as done.

| Piece | Needs | Gives the owner |
| --- | --- | --- |
| 1. Home and cog | – | A card for each baby, and settings out of the way |
| 2. Live timer | 1 | Logging a sleep as it happens |
| 3. Fix and add | 2 | Correcting, adding and deleting |

Until piece 3 is done, mistakes can't be corrected.

---

## 1. Home and cog

**Goal:** the home screen is about the babies, and everything set up once is behind the cog.

**Design sections:** Code layout.

**Screens:** Home, Settings dialog. Workflow 8.

**Build**

- A card for each baby, showing only the name for now. The Sleep row comes in piece 2.
- "Add a baby" when there are none, using `PersonDialog.tsx`.
- `SettingsDialog.tsx`, with Babies, Caretakers and Light or dark. Remove them from the home
  screen.
- Update the tests that reach those lists or the theme from the home screen:
  `openList` in `tests/acceptance/helpers.ts`, and `home.spec.ts`, `back.spec.ts`,
  `babies.spec.ts`, `caretakers.spec.ts` and `welcome.spec.ts`. What they check stays the same.

**Done when**

- A new household can add its first baby from home, and the card appears (N6).
- Two babies give two cards, in name order. One baby gives one, with nothing else different
  (N1, N2).
- Babies, Caretakers and all three theme choices work from the cog, and none is on the home
  screen itself (N5). The theme is still remembered.
- The back gesture closes the theme menu, then the dialog.
- A failure to load the babies shows a message and Retry.
- **By hand, and worth doing first:** on an Android phone and an iPhone or its simulator, open
  [a page with a `datetime-local` field](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/datetime-local)
  in the browser and enter "yesterday, 9:30pm". Piece 3 depends on that field. **If it's awkward,**
  tell the owner before piece 3. The likely change is a separate date and time field for each
  time.
- **By hand:** on an Android phone, with the dialog closed, the back gesture on home leaves the
  app. A browser can't show this.

**Not in this piece:** anything about sleep.

## 2. Live timer

**Goal:** someone can log a sleep as it happens, including a baby who wakes and settles again.

**Design sections:** A sleep record, Changing a sleep (except Checking the form), Showing times, Code
layout, Testing with time.

**Screens:** Home (the Sleep row), Sleep screen, The bar, When something goes wrong. Workflows 1
and 2.

**Build**

- The `sleep` record, and the actions in `sleep.ts`.
- `time.ts` and `useNow.ts`.
- The sleep screen: the timer, and the list of past sleeps with Resume on the latest.
- The Sleep row in each card on home.
- Leave out the pencil, Add, and opening a past sleep.

**Done when**

- Workflow 1 passes as drawn, with the clock set to each step's time. The total is 10h 30m, and the
  gap and "woke once" are shown while running, when stopped and in the list (T1–T4, V1, V2).
- A sleep stopped at 6:00am and ended at 6:25am finishes at 6:00am (T4).
- While running there's no End or Resume. While stopped there's no Start (T2, T6).
- Workflow 2 passes. Resume isn't on any sleep but the latest, or on any while one is
  unfinished (T5).
- Two babies can be asleep at once, and stopping one doesn't touch the other (T6, N2).
- A timer left running for three days is still running, and one left stopped is still stopped, with
  the date shown as well as the time (T7).
- Closing and reopening the page in the middle of a sleep gives the right total, with the network
  off (T8).
- The number on the screen changes when the minute does, without touching anything.
- From opening the app, two taps start a sleep (N3). Home has no Start or Stop (N4).
- The list is newest first, under the day each sleep ended (V3).
- Each example under "Total time asleep" in the design passes, including both clock changes (V5).
- Stop and Resume in one minute leave no time awake. A clock that was put back never gives a negative
  length. A double tap on Start makes one sleep.
- A failed save shows the message, and the timer doesn't change.
- The address of a baby who doesn't exist goes home.
- **By hand:** start a sleep on a phone, close the app fully, wait 10 minutes and open it. The
  total is right. Then leave it in the background for a few minutes and return. The number is
  right straight away.

**Not in this piece:** changing times, adding, deleting.

## 3. Fix and add

**Goal:** any sleep can be put right, added afterwards or deleted.

**Design sections:** Checking the form, Deleting, Showing times, Who added it.

**Screens:** Sleep details, The form, Messages, When something goes wrong. Workflows 3 to 7, and 9.

**Build**

- `SleepDialog.tsx` and `SleepForm.tsx`.
- The pencil on the timer, Add beside Past sleeps, and opening a past sleep.
- `deleteRecord` in the store, with the confirmation.

**Done when**

- Workflows 3, 4, 5, 6 and 7 pass as drawn (F1, F2, F3, F7).
- Each message in the table appears for its problem, and nothing is saved (F5, F6).
- Overlap is refused against a running sleep, a stopped one and an ended one. It's allowed for
  another baby, and for sleeps that only touch (F6).
- A sleep being edited isn't compared with itself.
- Editing a running sleep leaves it running, a stopped one stopped, and an ended one ended.
- With the clocks going back, changing one time leaves the others exactly as stored, including one
  in the repeated hour (V5).
- A sleep added in one time zone shows the same moment in another (V5). Test with two Playwright
  time zones, or in a unit test.
- After deleting, the sleep is gone from the list and from home, also after a reload. Resume moves to
  the sleep that's now the latest. The record is still in the database, marked deleted, with
  empty fields.
- The details say who added the sleep. A unit test covers "Last changed by", because there's only
  one person on a phone until sync (V4).
- Nothing marks an entered time as approximate (F4).
- The back gesture goes from the form to the details, and then closes them.
- A failed save keeps what was entered. A failed delete keeps the sleep.
- **By hand:** enter and change times on an Android phone and in the iPhone simulator, in light and
  dark mode.
