# Sleep tracker: screens

**Open [screens.html](screens.html) in a browser next to this page.** It draws every workflow step by
step, in light and dark. This page adds what a drawing can't show. Codes such as **V1** are
[requirements](README.md).

The drawing settles layout, order and wording. Colors, sizes and spacing come from
`typescript/src/theme.ts`, and the components from MUI. Where the drawing and the theme differ
slightly, follow the theme.

## Workflows

| # | Someone wants to | Taps | Covers |
| --- | --- | --- | --- |
| 1 | Log a night when the baby wakes once | 2 to start, 6 in all | T1–T4, V1, V2, N3 |
| 2 | Carry on a sleep they ended too soon | 1 | T5 |
| 3 | Fix a night when they fell asleep before tapping Resume | 4 | F2, T7 |
| 4 | Correct a late Start, while it's running | 2 | F2 |
| 5 | Correct a late Stop, that evening | 5 | F2, F3 |
| 6 | Add a nap afterwards | 4, or 3 with no time awake | F1, F3 |
| 7 | Delete a sleep logged by accident | 3 | F7 |
| 8 | Add the first baby, and find them again later | 2, then 2 | N5, N6 |
| 9 | Not a workflow: errors, and the light or dark menu | – | F5, F6, N5 |

Entering times isn't counted.

## Home

Address: `/households/:householdId`, as now.

- The title and household name stay. The cog replaces the theme button. Its label for screen
  readers is "Settings".
- One card for each baby, in name order. Inside is a Sleep row, which is a link to that baby's
  sleep screen. Later trackers add rows to the same card.
- The row's second line says what's happening:

  | State | Text |
  | --- | --- |
  | Running | Asleep now, 3h 45m so far |
  | Stopped | Stopped at 9:30pm |
  | None unfinished | Last sleep ended 3:05pm |
  | Never | No sleeps yet |

- With no babies: "Add a baby to start tracking." and an **Add a baby** button, which opens the
  existing Add baby dialog. After saving, the baby's card appears.
- There are no Start or Stop buttons here (N4).

## Settings dialog

Opened with the cog. It has the title "Settings", a close button, and three rows:

- **Babies** and **Caretakers** open their existing screens, at their existing addresses. Those
  screens don't change, and their back arrow still goes home.
- **Light or dark** shows the current choice, and opens the same menu as the theme button
  did: Light, Dark, System.

Android's back gesture closes the menu, then the dialog.

## Sleep screen

Address: `/households/:householdId/babies/:babyId/sleep`. The title is "Ada’s sleep", with the
household name below it (H2) and a back arrow to home.

### At the top: the timer

| State | Shows | Buttons |
| --- | --- | --- |
| Nothing unfinished | – | **Start sleep** |
| Running | "Asleep now", the total, the bar from falling asleep to "now" | **Stop** |
| Stopped | "Stopped at 9:30pm", the total, the bar up to the last Stop | **Resume**, then **End sleep** |

- Below the total is "asleep", or "asleep in total, woke once" if there were times awake. Then
  "woke twice", "woke 3 times" and so on.
- Under the bar is the most recent time, with a pencil that opens the form: "Fell asleep" in
  a running sleep with no time awake, "Asleep again" in one with, and "Woke up" when stopped.
- Resume is the filled button because settling again is the more urgent of the two, and it's
  in the same place as Stop.
- **Don't add hints or suggestions** based on how long it has been stopped. The owner rejected
  that: the app should be predictable, not clever (T7).

### Below: past sleeps

- "Past sleeps" with **Add** beside it, in every timer state.
- Ended sleeps under the day they ended: Today, Yesterday, or the date.
- Each shows its times, its total in words ("10h 30m asleep, woke once") and its bar.
- **Resume** is under the latest sleep only, and only when nothing is unfinished (T5).
- With none: "No sleeps yet".

### The bar

Solid is asleep. A dashed outline is awake. Widths follow the lengths, with a minimum so that a
short gap can still be seen. It's hidden from screen readers, because the words beside it
say the same.

## Sleep details

A dialog, opened by tapping a past sleep. It's titled with the times, and has a pencil and a close
button, like the dialog for a person.

- The total in words, and the bar.
- Every stretch in order: Asleep or Awake, its times and its length. Leave out any of 0m.
- "Added by Maria", and "Last changed by Sam" if that's someone else.
- **Delete sleep** opens "Delete this sleep?" with "Ada’s sleep from 7:00pm to 6:00am will be
  deleted. This can’t be undone.", and **Cancel** and **Delete**.

## The form

A dialog titled "Add a past sleep" or "Edit sleep".

1. Fell asleep
2. Woke up. Left out while the sleep is running
3. For each time awake: the heading "Time awake" with a bin to remove it, then Woke and Back asleep
4. **Add a time awake**
5. The total, such as "1h 45m asleep in total", or "15m asleep so far" while running. It updates
   as times are entered, and is hidden until they make sense
6. **Cancel** and **Save**

- Each time is one date-and-time field: a `TextField` with `type="datetime-local"`.
- Adding starts with both fields empty and no time awake.
- Cancel, and Android's back gesture, leave without saving. A tap outside does nothing, so that it
  can't throw away what was entered.
- Editing from the details returns to the details. Editing from the timer returns to the timer.

### Messages

Under the field they're about, unless it says otherwise:

| Problem | Message |
| --- | --- |
| Empty or half filled in | Enter a full date and time |
| In the future | Fell asleep cannot be in the future (with that field's name) |
| Woke up is not later | Woke up must be after Fell asleep |
| Back asleep is not later | Back asleep must be after Woke |
| A time awake is outside the sleep | This must be during the sleep |
| Two times awake overlap | This overlaps another time awake |
| Overlaps an ended sleep, above the buttons | Ada already has a sleep from 1:10pm to 2:50pm. Change the times here, or edit that one instead. |
| Overlaps an unfinished sleep, above the buttons | Ada has an unfinished sleep that started at 7:00pm. End it first, or change the times here. |

## When something goes wrong

| Where | What happens |
| --- | --- |
| Loading home or the sleep screen | The existing `Loading.tsx`, which shows a spinner |
| Loading the babies on home fails | The same component: "Couldn’t load babies." with **Retry** |
| Loading the sleeps fails, on either screen | The same component: "Couldn’t load sleeps." with **Retry** |
| A timer button fails to save | "Couldn’t save. Try again." above the button. The timer stays as it was |
| The form fails to save | The message `FieldsForm.tsx` uses now. What was entered stays |
| Deleting fails | "Couldn’t delete. Try again." in the dialog, which stays open |
