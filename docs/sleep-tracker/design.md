# Sleep tracker: design

How to meet the [requirements](README.md). Codes such as **T4** refer to them. Codes starting
with S, H or P are in the [household requirements](../household-data/README.md).

Everything is in `typescript/`. The API isn't used, and no package is added.

## A sleep record

A sleep is a [household record](../household-data/design.md#records) of a new type, `sleep`. Its
fields follow the form that people fill in:

```json
{
  "baby_id": "<record ID of a baby>",
  "asleep_at": { "at": "2026-12-31T19:00:00Z", "zone": "Europe/London" },
  "woke_at": { "at": "2027-01-01T06:00:00Z", "zone": "Europe/London" },
  "awake": [
    {
      "from": { "at": "2026-12-31T21:30:00Z", "zone": "Europe/London" },
      "to": { "at": "2026-12-31T22:00:00Z", "zone": "Europe/London" }
    }
  ],
  "ended": true
}
```

- `woke_at` is null while the sleep is running.
- `awake` is in time order, and is empty if the baby didn't wake.
- **Every time is cut down to the whole minute.** The screens and the form show minutes, so stored
  seconds would make a total disagree with the times beside it.
- `zone` is `Intl.DateTimeFormat().resolvedOptions().timeZone` where the time was entered. It's
  stored because S9 asks for it, and isn't used yet.

| State | `woke_at` | `ended` |
| --- | --- | --- |
| Running | null | anything |
| Stopped | set | false |
| Ended | set | true |

**Why times awake and not a list of stretches.** When sync is built, two people's changes are
merged one field at a time (S6). This way, one phone can correct `asleep_at` while another taps
Stop, and both changes survive. In a single list of stretches, one would be lost. A merge can
leave `woke_at` null with `ended` true, which is why null always means running.

## Changing a sleep

`now` is the current minute. Each action saves the record once, with `saveFields`.

| Action | Allowed when | Changes |
| --- | --- | --- |
| Start | The baby has no unfinished sleep | New record: `asleep_at` = now, `woke_at` null, `awake` empty, `ended` false |
| Stop | Running | `woke_at` = now |
| Resume | Stopped, or the latest sleep with nothing unfinished | Adds `{from: woke_at, to: now}` to `awake`. `woke_at` null, `ended` false |
| End | Stopped | `ended` true |

- Resume in the same minute as Stop adds nothing to `awake`. It was a mistaken tap, not an
  interruption.
- If the phone's clock has been put back, `now` can be earlier than the last saved time. Use the
  last saved time instead, so that no length is ever negative.
- Ignore taps while a save is in progress. A double tap on Start must not make two sleeps.
- If a save fails, nothing on the screen changes except the error. See [screens](screens.md#when-something-goes-wrong).

### Total time asleep

`(woke_at or now) - asleep_at - each time awake`, worked out from the UTC times. Never count
ticks: phones pause an app's timers in the background (T8).

| Example | Total |
| --- | --- |
| The record above | 10h 30m |
| The same sleep, still running at 23:15 UTC on 31 December | 3h 45m |
| London, 7:00pm on 28 March 2026 to 6:00am, when clocks go forward | 10h |
| London, 7:00pm on 24 October 2026 to 6:00am, when clocks go back | 12h |

Write lengths as `10h 30m`, `2h`, `45m` and `0m`.

### Checking the form

Check on Save, as `FieldsForm.tsx` does. The messages are in [screens](screens.md#messages).

- Fell asleep is required. So is Woke up, except for a running sleep, where it isn't shown.
- No time is later than now (F5).
- Woke up is after Fell asleep.
- In each time awake, both times are required, and Back asleep is after Woke.
- Each time awake is inside the sleep, and none overlaps another. They may touch each other or the
  ends of the sleep.
- The sleep doesn't overlap another sleep of the same baby (F6). Two sleeps may touch. Here, an
  **unfinished sleep lasts until now, even if it's stopped**. Otherwise a nap could be added inside
  a gap that Resume would later turn into a time awake.

Overlaps are checked only when saving the form. Once there's sync, two people can log the same
sleep, and both are kept (S8). So the screens must cope with sleeps that overlap.

**Keep an untouched time exactly as it was stored.** A `datetime-local` field holds local time with
no zone. When clocks go back, 1:30am happens twice, and reading it back picks the first. Someone
correcting one time must not move another by an hour. Compare each field with the text it
opened with, and keep the stored value if it's the same. Convert changed text with
`new Date(text)`.

Saving the form never changes `ended`.

## Deleting

Add `deleteRecord(householdId, id)` to `household/store.ts`. It saves a new version with
`deleted` true and empty `fields`, as the
[household design](../household-data/design.md#deleting-and-undoing) says. Don't remove the row:
sync will need to send it. `getRecords` already leaves deleted records out.

## Showing times

- Use the phone's language and the viewer's time zone, with `toLocaleTimeString(undefined,
  {timeStyle: 'short'})`. The drawing shows `7:00pm`, but many phones will show `19:00`.
- On the timer and the home screen, show only the time if it was less than 24 hours ago, and
  otherwise add the date. A time alone means one moment in the last 24 hours, but not before.
- Group past sleeps by the local day of `woke_at`: Today, Yesterday, then the date.

The timer redraws when the minute changes, and as soon as the app returns to the screen, using
`visibilitychange`. Put this in a small hook, `useNow.ts`. Checking once a second is enough.

## Who added it

`created_by` and `edited_by` hold the ID of a `member` record. Show that record's `name`. Show
"Last changed by" only when it isn't the person who added it (V4).

## Code layout

| File | Change |
| --- | --- |
| `src/household/records.ts` | Add `'sleep'` to `RecordType`, and the deleted version of a record |
| `src/household/store.ts` | Add `deleteRecord`. The tables don't change |
| `src/sleep.ts` | New. Sleep type, the actions above, totals, checks, loading and saving. No React |
| `src/time.ts` | New. Writing times, days and lengths |
| `src/useNow.ts` | New. The current minute |
| `src/HomePage.tsx` | Cards for babies, and the cog |
| `src/SettingsDialog.tsx` | New. What the cog opens |
| `src/ThemeMenu.tsx` | Becomes a row in that dialog. Same three choices |
| `src/SleepPage.tsx` | New. The timer, and past sleeps |
| `src/SleepBar.tsx` | New. The bar with gaps |
| `src/SleepDialog.tsx`, `src/SleepForm.tsx` | New. Details and delete, and the form |
| `src/App.tsx` | The route below |
| `src/theme.ts` | A text size for the timer's number. The bar uses the existing colors |

`FieldsForm.tsx` can't hold a list that grows, so the sleep form is its own component. Follow how
`FieldsForm.tsx` and `PersonDialog.tsx` handle errors, saving, Cancel and stray taps.
`PersonDialog.tsx` is used as it is for adding a baby from home.

The sleep screen's address is `/households/:householdId/babies/:babyId/sleep`. If the baby isn't in
the household, go to the household's home screen.

## Testing with time

Use Playwright's `page.clock.setFixedTime`. It was tried with this app on 2027-01-01: the on-phone
database still works, the app's own timers keep running, a later call moves the clock, and the
new time survives a reload. The tests run in `en-GB`, so they see `19:00`.
