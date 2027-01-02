# Household-owned data: pieces

Build these in order, one at a time. Each ends with something working and tested.

## For whoever builds a piece

Read, in this order:

1. [The requirements](README.md)
2. The sections of [the design](design.md) listed under the piece
3. [The project's rules](../../.claude/rules/feature-workflow.md), which include the
   definition of done and the front-end rules

Then:

- Codes such as **S6** are requirements. Name the code in the test that covers it.
- P5, P8, C1 and C2 apply to every piece. S8 and S10 apply to trackers built later.
- Build only what the piece lists. If something is missing or contradicts the
  requirements, stop and ask. Don't guess.
- Don't add a package that isn't in the design without asking.
- Never weaken encryption, or make the server read more, to get a test to pass.
- Tests for two phones use two Playwright browser contexts against the real API.
- Steps marked **By hand** need a real phone. List them for the owner, and don't report
  them as done.

| Piece | Needs | Gives the owner |
| --- | --- | --- |
| 1. Phone app with its own storage | – | The app on a phone, working offline |
| 2. Prove the key can be carried | 1 | Proof that recovery will work, or a change of plan |
| 3. Encryption | – | Tested code, nothing visible |
| 4. Accounts and sign-in | 1 | Signing in with an emailed code |
| 5. Households and sync | 3, 4 | The same account on two phones, in step |
| 6. Joining | 5 | Two people sharing a household |
| 7. Roles, removing and leaving | 6 | A household that can change |
| 8. Recovery | 2, 6 | A new phone that gets its history back |
| 9. Undo, deleted records and export | 5 | Mistakes can be fixed |
| 10. Ending | 7, 9 | Account deletion and quiet-household cleanup |

---

## 1. Phone app with its own storage

**Goal:** the existing app runs on iPhone and Android, and keeps caretakers and babies on
the phone with no server.

**Design sections:** Overview, Records (types and dates), On the phone (including Local
development).

**Build**

- Add Capacitor and the iOS and Android projects to `typescript/`. App name "Baby
  Tracker". Ask the owner for the app identifier, because it can't be changed later.
- `household/store.ts` and `household/records.ts`, using the on-phone database. In a
  browser, for development and tests only, use the SQLite plugin's web version.
- First opening: "I'm new here" makes a household after asking for the person's name, their
  relationship to the child, and the household's name. Leave out "I already use Baby
  Tracker" until piece 8.
- Move caretakers to the on-phone store. The screens should look and behave as now.
- A Babies screen like the caretakers one: list, add, view, edit. Each household screen
  has its own address under `/households/:id/`. The home screen gets a Babies item.
  Every household screen shows the household's name (H2).
- Local development in a browser, emulator and simulator, with live changes (C4), and a
  separate "Baby Tracker Dev" app. Explain the setup in `typescript/README.md`, starting
  from a Mac with neither Xcode nor Android Studio.
- Keep the database out of phone backups.
- Android's back gesture closes a dialog, or else goes back a screen.
- Remove the caretakers API, its table (with a migration), and its tests.
- Update the READMEs, and the rule in `.claude/rules/feature-workflow.md` that says the
  app must work in a desktop window. Remove the `desktop` Playwright project.

**Done when**

- Every behaviour in `tests/acceptance/caretakers.spec.ts` still passes, except those
  about the API failing, which are replaced by tests for the on-phone store.
- Several babies can be added, viewed and edited (H3), with errors for a missing name and a future
  birth date.
- Everything works with the network off and the API stopped (S1).
- A birth date shows the same day in `Pacific/Auckland` and `America/Los_Angeles` (S9).
- `npm run dev` alone is enough to use the whole app in a browser. A refresh keeps the
  records.
- **By hand:** a saved change to a screen appears in the emulator and the simulator without
  reinstalling. The Dev app and the normal app can be on one phone with separate records.
- **By hand:** records are still there after restarting the app on an Android phone and in
  the iPhone simulator. An Android backup and restore doesn't bring the database back (P7).

**Not in this piece:** accounts, sync, encryption, a Households list.

## 2. Prove the key can be carried

**Goal:** find out whether the personal key really reaches a new phone. Recovery depends
on it, and it's the least certain part of the design.

**Design sections:** Carrying the personal key.

**Build**

- `household/keys.ts`: save, load and delete a personal key for an account ID, and report
  whether it's safely backed up (`yes`, `no` or `unknown`).
- The Android Block Store plugin, in Kotlin.
- A development-only screen that makes a test key, and shows whether one is present and
  its first 4 characters. It must not be in release builds.
- `docs/household-data/key-carry-results.md`, with the table below for the owner to fill in.

**Done when**

- Unit tests cover `keys.ts` with a fake plugin, including two accounts on one phone.
- With no screen lock, the Android plugin never turns cloud backup on (R6).
- **By hand,** and recorded in the results file:

| Test | Cost |
| --- | --- |
| Android: uninstall and reinstall, with Google backup on | Free |
| Android: copy to a second or reset phone by cable or wirelessly | Free |
| Android: restore from cloud backup. Google says the app must be submitted to Play | Google Play account |
| iPhone: key appears on a second Apple device with the same Apple account | May need Apple membership |
| iPhone: key returns after erasing and setting up again | May need Apple membership |
| iPhone: can the app tell whether iCloud Keychain is on? | Free |

**If a test fails:** stop and tell the owner. The likely change is to show the recovery
code during setup on that type of phone, which changes R4.

## 3. Encryption

**Goal:** all encryption in one small, well-tested file.

**Design sections:** Keys, Records (locking), Joining (the sealed messages).

**Build** `household/crypto.ts`, with no storage, network, React or MUI:

- making random keys, and deriving the key pair
- wrapping and opening household keys, in both forms
- locking and unlocking a record
- sealing and opening invite requests, invite responses and transfers
- writing and reading a recovery code

**Done when**

- Every value in `test-vectors.json` is reproduced exactly, and opens again. Nonces are
  passed in only by tests, through a function the rest of the app can't import.
- Opening fails, with no partial result, if any of these changes: one byte, the household
  ID, the record ID, the key version, or the key.
- Locking the same record twice gives different output.
- Records with short and long names have the same locked size, if both fit in 512 bytes.
- A recovery code survives lower case, extra spaces and missing dashes. One wrong
  character is reported as mistyped.
- **By hand:** the tests also pass inside the app on a real Android phone and iPhone or
  simulator.

## 4. Accounts and sign-in

**Goal:** a person can sign in on their phone with a code sent by email.

**Design sections:** Server (tables `accounts`, `sign_in_codes`, `phones`), API, Sign-in,
Email and notifications, Logs.

**Build**

- The three tables, `EmailSender`, and the routes for sign-in, `/phone` and `/account`.
  `PUT /phone` can wait for piece 6.
- Settings for the address of the API in the app, and for which app origins may call it.
- The "Sign in to back up and share" banner, the sign-in screens, and an Account screen
  showing the email address, with Sign out.
- On first sign-in, make the personal key and save it with `keys.ts`.
- Bring back `python/tests/acceptance_api.py`, removed in piece 1, so that the acceptance
  tests use the real API again.
- On the acceptance test server only, a route that returns the last code for an email.

**Done when**

- A wrong, expired or already used code is refused, and so is a sixth try.
- Nothing asks for or stores a password (C3).
- The response to asking for a code is the same for known and unknown email addresses.
- A sixth code within an hour isn't sent.
- The database holds no readable token or code, and logs hold no email address or code (P3).
- Signing out keeps the records on the phone and the carried personal key.
- Logging still works before signing in, after signing out, and when the token is refused
  (S1).

## 5. Households and sync

**Goal:** two phones signed in to one account show the same records.

**Design sections:** Keys (wrapped keys), Merging, Sync, Server.

**Build**

- The tables `households`, `memberships`, `wrapped_keys`, `record_versions` and
  `departures`, with their routes, except those for members, invites and key changes.
- `household/api.ts` and `household/sync.ts`.
- Uploading the household made before sign-in.
- "Not synced yet" on records with unsent changes (S5), and an Undo message for 5 seconds after
  a save.
- The Households screen, for people with more than one (H1), and renaming a household.
  Whoever creates a household is its primary (H4).
- For testing with two phones before piece 8, a development-only way to copy the personal
  key. It must not be in release builds.

**Done when**

- A change appears on the other phone within 15 seconds of being sent (S3).
- Changes made offline on both phones all arrive after reconnecting (S4).
- Different fields edited on two offline phones are both kept. For the same field, the
  last to reach the server wins, even when that phone's clock is a day slow (S6).
- An edit and a delete leave the record in place, in either order (S7). Test this in
  `sync.ts`, because the delete button comes in piece 9.
- Everyone who signs in gets the full server copy, with nothing to turn on (R8).
- Undo within 5 seconds sends nothing to the server (S2).
- A response lost halfway doesn't create a duplicate or lose a change.
- A test saves at the same moment from many connections, and a phone reading throughout
  misses nothing.
- A person who isn't a member gets 404 from every household route.
- A test reads every column of every table and finds none of the names, dates or text that
  were entered (P1, P2, P4). No ID in the database is a UUIDv7.
- 404, 401 and 500 responses never erase anything from a phone.

**If the [sleep tracker](../sleep-tracker/README.md) is built by then:** two phones can each start a
sleep for one baby before they sync, which leaves two unfinished sleeps. Its screens allow for
only one. Ask the owner what to show.

## 6. Joining

**Goal:** a second person joins a household, by QR code or link.

**Design sections:** Joining, Wrapped household keys (the four rules), Email and
notifications.

**Build**

- The `invites` table and routes, and `GET /members`.
- A Household screen listing members and their roles, with Invite.
- Showing and scanning the QR code, and sharing the link from the phone (J1).
- The join flow, the approval screen (J4, J5), and choosing which caretaker you are.
- `PushSender`, asking for permission only when someone first creates an invite, and the
  notification itself.
- The web page shown to people without the app. Links need a domain, so until there is one
  show only the QR code.

**Done when**

- Nothing in a household can be read or downloaded before Approve (J3).
- After approval, the new member sees the full history.
- An invite can't be used twice, or after 24 hours. Each case has a clear message (J2).
- Only primaries can create, see the request for, or approve an invite for a new person.
- Either primary can approve an invite that the other one made.
- If the server swaps the public key in a request, the phone refuses it. Test this by
  changing the data on the server.
- The secret is never sent to the server. Test this by searching every request.
- The notification contains no names (P6).
- **By hand:** the notification arrives on a real Android phone with the app closed, and on
  an iPhone once there is an Apple membership.

## 7. Roles, removing and leaving

**Goal:** households can change without leaking new records to people who have left.

**Design sections:** Changing the household key, Leaving with a copy, When the server
refuses.

**Build**

- The routes for removals, roles, leaving, key changes and deleting a household.
- On the Household screen: Make primary, Step down, Remove, Leave, Leave with a copy, and
  Delete household. Each explains what will happen, and asks first.
- Erasing a household on the phone after a 410.

**Done when**

- Every cell of the table in H5 has a test, on the server where it can check and in the app
  where it can't.
- There are never more than two primaries or fewer than one, even with two requests at once.
- A primary can't remove or demote another (H6). The last one can't leave (H7).
- After a removal, the removed person's old keys can't unlock anything saved later (J6).
- The removed phone erases that household when it next connects, and keeps its others.
- A phone that was offline during a key change sends its waiting changes afterwards.
- After leaving with a copy, both households have the full history with the right names, and
  a change in one never appears in the other (H8, H9).
- If the copy fails halfway, the person is still in the old household.

## 8. Recovery

**Goal:** someone with a new phone gets their history back, or is told plainly that they
can't.

**Design sections:** First opening, Recovery code, Letting a member back in, Old phone to
new phone. Also `key-carry-results.md` from piece 2.

**Build**

- "I already use Baby Tracker" on first opening, and everything it leads to.
- The `transfers` table and routes, and `return` invites.
- The recovery code in the Account screen, and entering one.
- The R6 warning. Once dismissed, it doesn't return on that phone.
- "Locked" households in the Households screen.

**Done when**

- With the key already on the phone, signing in shows the full history with no more steps
  (R1).
- Each of these brings the history back: the old phone, a recovery code, and a return link
  from an ordinary member (R2, R3, R4). A returning primary is still a primary.
- A return link works only for the person it was made for.
- After a return, the household key changes.
- A transfer works once, and not after 5 minutes.
- Starting fresh allows logging straight away. Entering the recovery code later opens the
  old household next to the new one.
- When nothing works, the app says the history can't be recovered, and doesn't mention
  contacting support (R5).
- **By hand:** moving from the owner's Android phone to their iPhone, and back.

## 9. Undo, deleted records and export

**Goal:** mistakes can be undone for 7 days, and families can take their records away.

**Design sections:** Deleting and undoing, Daily job (step 1).

**Build**

- Deleting caretakers and babies. Only primaries can delete a baby.
- The history of a record: who changed it and when, with Restore.
- "Recently deleted" in the Household screen, with Restore.
- `app/daily.py`, with steps 1 and 2.
- Export: one CSV file for each type of record, through the phone's share menu. Leave out
  keys, invites and account IDs.

**Done when**

- A record can be restored on a different phone from the one that deleted it.
- After 7 days, the old contents are gone from the database, and Restore isn't offered (R7).
- The latest version of a record is never deleted, however old it is.
- Exported files (E3) open in a spreadsheet, with accents, commas and line breaks intact. Text
  starting with `=`, `+`, `-` or `@` doesn't run as a formula.

**If the [sleep tracker](../sleep-tracker/README.md) is built by then:** deleted sleeps can be
restored too, so its "This can’t be undone" has to change. Ask the owner what happens to a
baby's sleeps when the baby is deleted, and how a sleep's times awake should look in a CSV file.

## 10. Ending

**Goal:** we stop holding data when people stop using the app.

**Design sections:** Daily job, When the server refuses, Restoring.

**Build**

- Delete account, in the app. It explains what happens to each household first, and deletes
  the personal key from everywhere it's stored.
- Steps 3, 4 and 5 of the daily job, and the three emails.
- "This household is no longer on our servers", with Restore.

**Done when**

- Deleting an account removes its email address, phones and memberships from every table (E4).
  Other members keep their history. The household key changes.
- The last primary of a shared household is told to hand over or delete it first (H7).
- A household gets warnings on day 0, 30 and 53, and is deleted on day 60 (E1).
- A phone connecting on day 59 stops the deletion and resets the warnings.
- A job that didn't run for three years sends the first warning, and deletes nothing.
- The emails explain how to export, and contain nothing from any record (P6).
- After cleanup, a returning phone still has all its records, and Restore puts them in a new
  household (E2).
