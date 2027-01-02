# Sleep tracker: requirements

What this feature must do, and why. Read this first.

- [design.md](design.md): how a sleep is stored, and the rules for changing one
- [screens.md](screens.md): the workflows and screens, with a [drawing](screens.html) to open in a browser
- [pieces.md](pieces.md): the work, in three pieces to build one at a time

Status: agreed on 2027-01-01. Piece 1 is built, and its **By hand** steps are still to do. If a piece seems to need something that
contradicts this page, stop and ask. Don't change the requirement to fit the code.

## Goal

The app's first tracker. A caretaker can record when a baby sleeps, either live with a timer
or by typing the times in afterwards, and can see when a sleep was interrupted.

It must be **straightforward and predictable**. The same button does the same thing at 3am as
at noon. The app never guesses what someone meant from how much time has passed.

## Words used here

| Word | Meaning |
| --- | --- |
| Sleep | One session, from falling asleep to waking for good. It may have times awake in it |
| Time awake | A gap inside a sleep, when the baby woke and then went back to sleep |
| Running | The baby is asleep now and the timer is counting |
| Stopped | The baby woke. The sleep can be resumed or ended |
| Ended | Finished. It's in the list of past sleeps |
| Unfinished | Running or stopped |
| Latest sleep | Of a baby's ended sleeps, the one with the latest waking time |

## Requirements

### The timer

- **T1** A sleep starts when someone taps Start sleep.
- **T2** While a sleep is running, the only way to change its state is Stop. Resume and End
  sleep are offered only once it's stopped.
- **T3** Resume means the baby woke and went back to sleep. The time between Stop and Resume
  becomes a time awake.
- **T4** A sleep finishes at the moment of the last Stop, not when End sleep was tapped, because
  people forget to tap End.
- **T5** An ended sleep can be resumed, and then shows the interruption like any other. Only
  the baby's latest sleep can be, and only when that baby has no unfinished sleep.
- **T6** Each baby has their own timer, and at most one unfinished sleep. It must be ended
  before another can start.
- **T7** The app never stops, ends, changes or deletes a sleep by itself. Nothing has a time
  limit, and there are no reminders.
- **T8** The timer stays right if the app is closed, the phone restarts or there's no network.

### Fixing and adding

- **F1** A past sleep can be added by entering when the baby fell asleep and woke up. Times
  awake are optional.
- **F2** Every time in a sleep can be changed, whether it's running, stopped or ended. Times awake
  can be added and removed.
- **F3** One form does both, so there's only one to learn.
- **F4** The person decides what the real times were. Nothing marks a time as approximate.
- **F5** A time can't be in the future, and the times must be in a possible order.
- **F6** A sleep can't be saved if it overlaps another sleep of the same baby, because that would
  count the same hours twice. The message says which sleep it overlaps.
- **F7** A sleep can be deleted. The app asks first, because it can't be undone yet.

### What people see

- **V1** An interrupted sleep never looks continuous. Wherever a sleep is shown, its times
  awake are visible as gaps, and counted in words.
- **V2** The total is time asleep. It leaves out times awake.
- **V3** A baby's past sleeps are listed with the newest first, under the day each one ended.
- **V4** A sleep shows who added it, and who last changed it if that was someone else
  ([H9](../household-data/README.md#households)).
- **V5** Times follow the viewer's time zone, and a sleep across a clock change has the right
  length ([S9](../household-data/README.md#logging-and-sync)).

### Getting around

- **N1** Home shows a card for each baby, with their trackers inside and what's happening now.
  Sleep is the only tracker so far.
- **N2** A household with one baby works exactly like a household with several.
- **N3** A sleep can be started two taps after opening the app.
- **N4** Nothing can be started or stopped from the home screen, where a stray tap is easy.
- **N5** Babies, Caretakers and the light or dark choice move from the home screen into a
  dialog, opened with a cog. They're set up once and rarely touched, while sleep is used
  several times a day.
- **N6** With no babies, home asks for one to be added. Nothing can be tracked without one.

## Not in this feature

- Seeing or stopping a timer on another phone. That needs
  [sync](../household-data/pieces.md#5-households-and-sync)
- Undoing a delete. That needs
  [piece 9 of the household work](../household-data/pieces.md#9-undo-deleted-records-and-export)
- Reminders, or a timer on the lock screen
- Charts, daily totals and advice
- A label for naps and nights. Everything is a sleep
- Notes on a sleep
- Other trackers, such as feeds

## Limits we accept

- **Testing only, for now.** The owner accepts that records can be lost.
- A lost phone loses every sleep. There's no sync yet, and the database is kept out of phone
  backups on purpose ([P7](../household-data/README.md#privacy)).
- The app's identifier is a placeholder. Changing it makes phones see a new app without the old
  records ([details](../../typescript/README.md#the-app-identifier)).
- The list of past sleeps has no end and no paging. That's fine for testing, but a year of
  use is about 2,000 sleeps for each baby.

Before anyone relies on this for real sleeps, choose the identifier and build sync.
