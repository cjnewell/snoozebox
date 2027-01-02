# Household-owned data: design

How to meet the [requirements](README.md). Codes such as **S6** refer to them.

## Overview

```
Phone A                         Server                          Phone B
React screens                   FastAPI + Postgres              React screens
record rules                    accounts, memberships           record rules
on-phone database  -- locked -> locked records, in order <- locked -- on-phone database
household keys                  (can't open any of it)          household keys
```

- The phone holds the readable records and does all the work on them.
- The server checks who may send and receive, puts changes in order, and stores them.
- There is no separate backup. The server always holds the latest version of every
  record, so a new phone is just a phone that is very far behind.

### What changes from today

| Today | After |
| --- | --- |
| Website, served to a browser | The same React and MUI screens inside an app, using Capacitor |
| `GET/POST/PUT /caretakers`, readable in Postgres | Removed. Caretakers are records on the phone |
| Rules in `python/app/models/caretaker.py` | Rules in TypeScript only. The server can't read records |
| IDs are UUIDv7 | IDs are UUIDv4, because v7 contains the time it was made (P3, P4) |

### Packages

All free. Versions were checked on 2027-01-01.

| Need | Package | Licence |
| --- | --- | --- |
| App shell | `@capacitor/core` 9, with the iOS and Android packages | MIT |
| Android's back gesture, returning to the app | `@capacitor/app` 9 | MIT |
| On-phone database | `@capacitor-community/sqlite` 9 | MIT |
| That database in a browser, for development only | `jeep-sqlite` 2.8.0 and `sql.js` 1.11.0, exactly. Newer `sql.js` files don't work | MIT |
| Secure storage | `@aparajita/capacitor-secure-storage` 9 | MIT |
| Encryption | `libsodium-wrappers` 0.9 | ISC |
| Notifications, sharing | `@capacitor/push-notifications`, `@capacitor/share` 9 | MIT |

Use only libsodium for encryption. Never write an encryption routine by hand.

### Front-end code layout

Keep the sync, encryption and storage code free of React and MUI, so that the screens
could be replaced later. Put it in `typescript/src/household/`:

| File | Holds |
| --- | --- |
| `crypto.ts` | Locking, unlocking and key derivation. No storage and no network |
| `records.ts` | Record shape, merging |
| `store.ts` | The on-phone database |
| `keys.ts` | Keeping and carrying the personal key |
| `api.ts` | Calls to the server |
| `sync.ts` | Sending, receiving, key changes |

Screens stay in `typescript/src/`, and never import `crypto.ts`, `store.ts` or `api.ts`.

## Keys

| Key | Made by | Kept |
| --- | --- | --- |
| Personal key, 32 random bytes | The person's first phone | Secure storage, and carried by Apple or Google |
| Public and private key pair | Derived from the personal key | Not stored. Derived when needed |
| Household key, 32 random bytes, versions 1, 2, 3... | The phone that creates or changes it | On the phone in secure storage. On the server only when wrapped |

Only the personal key has to reach a new phone. Everything else can be fetched with it.

### Formats

- Text is UTF-8. Byte values in JSON and links are base64url without padding.
- `derive(secret, name)` is `crypto_generichash(32, "babytracker/v1/" + name, secret)`.
- `seal(key, ad, text)` is a random 24-byte nonce followed by
  `crypto_aead_xchacha20poly1305_ietf_encrypt(text, ad, null, nonce, key)`.
- The key pair is `crypto_box_seed_keypair(derive(personal_key, "box-seed"))`.

[test-vectors.json](test-vectors.json) has a worked example of each. Its nonces are
fixed for testing. Real code must use `randombytes_buf` for every nonce.

### Wrapped household keys

The text inside is `{"household_id", "key_version", "key"}`. When opening one, check that
the household and version match what was asked for. There are two forms:

- **Self-wrapped:** `seal(derive(personal_key, "self-wrap"), ad, text)`, where `ad` is
  `household-key|<household_id>|<key_version>|<public_key>`.
- **Wrapped by someone else:** a random nonce followed by
  `crypto_box_easy(text, nonce, recipient_public_key, sender_private_key)`.

Rules that stop the server from slipping in a key of its own:

1. Wrap only to public keys found in the household's own locked `member` records. Never
   use one just because the server supplied it.
2. Accept a key from someone else only if the sender's public key is in those records.
   While joining, accept the one in the locked invite response instead.
3. After opening a key from someone else, self-wrap it and upload that in its place.
4. On a new phone, open self-wrapped keys first and read the `member` records with them.
   Only then open keys from other people.

### Changing the household key

The key changes when someone is removed, leaves, deletes their account, or returns with
a new personal key.

1. Sync, so the `member` records are up to date.
2. Make a new random key with the next version number.
3. Wrap it for every remaining member, and upload the set in one request.
4. The server accepts it only if the version is exactly one higher and there is one
   wrapped key for each remaining member, using the public key it holds for them.
   Otherwise it responds 409, and the phone starts again from step 1.

When someone leaves for any reason, clear `account_id` and `public_key` in their `member`
record, so that no later key is ever wrapped for them. Their name stays (H9).

For a removal, steps 3 and 4 are the same request as the removal itself. In the other
cases the server marks the household `needs_new_key`, and the next phone to sync does it.

Old records are not locked again. Each says which key version locked it, and members keep
every version. The same field allows hiding some records from some members later.

### Carrying the personal key

| | iPhone | Android |
| --- | --- | --- |
| Carried by | iCloud Keychain | Google Block Store |
| How | The secure storage plugin with `sync: true` | A small plugin of our own, in Kotlin |
| Safe when | iCloud Keychain is on | `isEndToEndEncryptionAvailable()` is true |
| If not safe | Keep on the phone only, show the R6 warning | Call `storeBytes` with cloud backup off, show the R6 warning |

- Store it under a name that includes the account ID. Two people may share one Apple
  account, and one person may end up with two personal keys.
- Keep a second copy in the phone's own, unsynced secure storage.
- On iPhone, deleting a synced item deletes it on **every** device. Delete it only when
  the account is deleted, never at sign-out.
- On iPhone, don't use an accessibility option ending in `ThisDeviceOnly` for the synced
  copy. It prevents syncing.
- An app may not be able to tell whether iCloud Keychain is on. If not, show a short
  note in settings instead of a warning. Piece 2 finds out.
- Google's newer Restore Credentials is for restoring sign-ins. It can't hold our key.

Sources: [kSecAttrSynchronizable](https://developer.apple.com/documentation/security/ksecattrsynchronizable),
[Block Store](https://developer.android.com/identity/block-store),
[iCloud Keychain recovery](https://support.apple.com/guide/security/secdeb202947/web).

**This is the least proven part of the design.** Piece 2 tests it on real phones first.

### Recovery code

The personal key followed by the first 3 bytes of
`derive(personal_key, "recovery-check")`: 35 bytes, written in Crockford base32 as 14
groups of 4 characters. Ignore case, spaces and dashes when reading it. If the check
bytes don't match, say that the code was mistyped.

## Records

Before locking, a record is JSON:

```json
{
  "type": "caretaker",
  "version": 3,
  "deleted": false,
  "created_at": "2027-01-01T02:04:00Z",
  "created_by": "<record ID of a member>",
  "edited_at": "2027-01-01T02:09:00Z",
  "edited_by": "<record ID of a member>",
  "fields": {}
}
```

To lock it: pad with `sodium.pad(text, 512)`, then `seal` with the household key, where
`ad` is `record|<household_id>|<record_id>|<key_version>`. Padding hides the real size.

- `version` goes up by one on each save. A phone ignores a version lower than one it has.
- The sizes above mean about 6 MB a year for a household logging 30 records a day.
- A time in `fields` is `{"at": "<UTC time>", "zone": "Europe/London"}`. A date with no
  time is `"YYYY-MM-DD"`, and is never converted (S9).
- A phone must keep fields and record types it doesn't know, so that an older app
  doesn't destroy a newer app's data.

### Types in the first version

| Type | Fields |
| --- | --- |
| `household` | `name`. Exactly one |
| `member` | `name`, `account_id`, `public_key`, `caretaker_id` or null |
| `caretaker` | As today: `name`, `caretaker_type`, `date_of_birth`, `gender`. The last two are null until added |
| `baby` | `name` (1 to 100 characters), `date_of_birth` (not in the future) |
| `invite` | `invite_id`, `secret`. Lets either primary approve |

The rules for caretakers and babies are in `typescript/src/people.ts` and `fields.ts`.
Trackers add their own types, starting with [`sleep`](../sleep-tracker/design.md#a-sleep-record).

A caretaker without a phone is just a `caretaker` record. When someone joins, they pick
which caretaker they are, or add themselves, and that sets `caretaker_id`.

### Deleting and undoing

Deleting saves a new version with `"deleted": true` and empty `fields`. The server keeps
the earlier version for 7 days (R7). Undo fetches that version and saves it again as a
new one. After 7 days the contents are gone from the server.

### Merging

Each phone keeps, for a record with unsent changes, the last version it got from the
server (`base`) as well as its own (`mine`). If the server has a newer one (`theirs`):

| Situation | Result for that field |
| --- | --- |
| Only I changed it | Mine |
| Only they changed it | Theirs |
| Both changed it | Mine, because mine reaches the server last (S6) |

- If I edited and they deleted: `base` with my changes, not deleted (S7).
- If I deleted and they edited: theirs, not deleted (S7).
- The merged `version` is one more than the higher of the two.
- If the result is the same as `theirs`, there is nothing to send.

## On the phone

The on-phone database has:

- `households`: ID, role, last sequence number received, and which `member` record is the
  person using this phone
- `records`: household ID, record ID, sequence number, the readable JSON, and for unsent
  changes the `base` JSON and the time it was saved

Household keys and the session token go in secure storage, not synced.

**Keep the database out of phone backups (P7).** It is readable, and not every backup is
end-to-end encrypted. On iPhone, set `isExcludedFromBackup` on its file. On Android,
exclude it in the backup rules for both cloud backup and device transfer. Don't use
`localStorage` or IndexedDB for records: [phones can clear them](https://capacitorjs.com/docs/guides/storage).

### Local development

Try a change in the quickest place that can show it (C4):

| Where | Good for | Can't show |
| --- | --- | --- |
| Browser on the Mac, `npm run dev` | Screens, rules, sync. Most daily work, and the Playwright tests | Anything below |
| Android emulator, iPhone simulator | The real on-phone database, secure storage, sharing | Carrying the key to a new phone |
| A real phone | Key carrying, the camera, notifications, how it feels in the hand | |

In the browser, the database and secure storage use their plugins' web versions. Those are
not secure, so they are for made-up data only, and no browser version is ever published.

For live changes, keep `npm run dev` running and point the app at it:

```bash
npm run android
```

```bash
npm run ios
```

The first works for an emulator, and for a phone on a USB cable. The second is for the
simulator. A real iPhone needs the Mac's network address instead, with Vite started using
`--host`. Test installs without `--url` too, because that is how the released app runs.

Development installs use their own app identifier and name, "Baby Tracker Dev", so they
never touch the records of the app in daily use.

### Android's back gesture

Back closes an open dialog or menu, or else goes back a screen. On the welcome screen and a
household's home screen it leaves the app. New dialogs need nothing extra, because the
gesture does what Escape does. `typescript/src/backGesture.ts` handles it.

### First opening

The first screen offers **I'm new here** and **I already use Baby Tracker**.

- **I'm new here** asks for the person's name, their relationship to the child and the
  household's name. It makes a household on the phone straight away, with no sign-in and
  no network (S1). In it are a `member` record for them, so that every record has an author
  (H9), and a linked `caretaker` record. The member's `account_id` and `public_key` are null
  until they sign in. A banner offers "Sign in to back up and share". Signing in uploads it.
- **I already use Baby Tracker** signs in, then looks for the personal key. If it's
  found, history downloads. If not, the app offers: use your old phone, enter a recovery
  code, ask someone in the household for a return link, or start fresh.

Someone who starts fresh gets a new household. The old one is listed as "Locked", and
opens if its key turns up later. The two are not joined.

## Sync

The server gives every accepted change the next number in its household: its `seq`.

**Sending.** Five seconds after a save, or on reconnecting, send all unsent changes, at
most 100 at a time. Each says which `seq` it was based on. For each one the server says:

- `saved`, with the new `seq`
- `conflict`, with the current version. Merge and send again
- `old_key`. Fetch the new household key, lock again and send again

**Receiving.** Ask for everything after the last `seq` received. Do this on opening the
app, on returning to it, on reconnecting, after sending, and every 10 seconds while the
app is on screen. Save the records and the new `seq` in one database transaction.

Sending the same change twice is harmless. The second is a conflict with an identical
version, so merging leaves nothing to send.

### When the server refuses

| Response | Meaning | The phone |
| --- | --- | --- |
| 401 | Signed out | Keeps everything, asks for sign-in, still allows logging |
| 410 `removed` | This person was removed | Erases that household |
| 410 `household_deleted` | A primary deleted it | Erases that household |
| 404 | The server has no such household, for example after quiet cleanup | Keeps everything. Offers to restore it |
| Anything else | A fault | Keeps everything, tries again later |

**Only the two 410 responses may erase records.** Restoring uses the same code as leaving
with a copy.

### Leaving with a copy, and restoring

On the phone: make a new household with a new ID and key, copy every record that isn't
deleted with a new record ID, and update references between records to match. In copied
`member` records, clear `account_id` and `public_key` for everyone else, so that names
still show (H9). Upload the copy completely before leaving the old household.

## Joining

One flow covers the QR code, the link, and letting an existing member back in.

Link: `https://<domain>/join/<invite_id>#<secret>`. The secret is 32 random bytes. It
comes after `#`, which browsers don't send to the server. The QR code holds the same link.

1. The inviter's phone creates the invite, and saves an `invite` record so that the other
   primary can approve too. It shows the QR code, or opens the phone's share menu.
2. The new person opens the link, installs the app if needed and opens the link again,
   then signs in.
3. Their phone sends `seal(derive(secret, "invite-request"), "invite|<invite_id>", ...)`
   containing their `account_id`, `public_key`, `name` and `phone_type`. The first request
   uses up the invite.
4. Primaries get the notification "Someone wants to join your household".
5. A primary's phone opens the request. It checks that `account_id` matches the one the
   server reports, then shows the name and phone type with Approve and Decline.
6. Approve sends every version of the household key, wrapped to the new public key, and
   `seal(derive(secret, "invite-response"), "invite|<invite_id>", ...)` containing the
   approver's `public_key`. It then saves the new `member` record.
7. The new phone opens the keys, self-wraps them, and syncs.

If a request can't be opened or the account doesn't match, show "This request can't be
trusted" and only offer Decline.

**Letting a member back in (R3).** Any member creates an invite of kind `return` for that
person. Only that account can use it, and any member can approve. They keep their role,
their `member` record gets the new public key, and the household key changes afterwards.

**The web page at the link** is for people without the app. It shows store links and
"Install the app, then open this link again". It has no scripts at all, so nothing on it
can read the secret.

**Before there is a domain:** use the QR code, scanned inside the app.

### Old phone to new phone

1. Both are signed in to the same account. The new phone shows a QR code with a random
   transfer ID and a 32-byte secret, valid for 5 minutes.
2. The old phone scans it and asks "Move your history to this new phone?"
3. It uploads `seal(derive(secret, "transfer"), "transfer|<transfer_id>", ...)` holding
   its personal keys. The new phone fetches and opens it, and the server deletes it.

## Server

Keep the current layers: routes in `app/main.py`, rules in `app/services/`, interfaces in
`app/repositories/`, and Postgres in `app/db/`.

### Tables

All IDs are random UUIDv4. Store days, not times, except where a short expiry needs one.

| Table | Columns |
| --- | --- |
| `accounts` | `id`, `email` (unique, lower case), `created_on` |
| `sign_in_codes` | `email`, `code_hash`, `expires_at`, `attempts` |
| `phones` | `id`, `account_id`, `token_hash`, `platform`, `push_token`, `last_used_on` |
| `households` | `id`, `key_version`, `last_seq`, `needs_new_key`, `last_connected_on`, `warnings_sent` |
| `memberships` | `household_id`, `account_id`, `role`, `public_key` |
| `wrapped_keys` | `household_id`, `account_id`, `key_version`, `sender_public_key` or null if self-wrapped, `wrapped` |
| `record_versions` | `household_id`, `seq`, `record_id`, `key_version`, `locked`, `received_on`, `replaced_on` or null |
| `invites` | `id`, `household_id`, `kind`, `for_account_id`, `requested_by`, `locked_request`, `locked_response`, `expires_at` |
| `transfers` | `id`, `account_id`, `locked`, `expires_at` |
| `departures` | `household_id`, `account_id` or null for the whole household, `reason`, `created_on` |

When saving changes, lock the household's row, check each change against the latest
version, and take the next `seq` from `last_seq` in the same transaction. Don't use a
Postgres sequence for `seq`: a phone could then skip a change that committed late.

### API

Everything except sign-in needs `Authorization: Bearer <token>`. Every household route
checks membership first. Errors have the form `{"detail": ..., "reason": ...}`.

| Route | Who | Does |
| --- | --- | --- |
| `POST /sign-in/code` `{email}` | Anyone | Emails a code. Same response whether or not the account exists |
| `POST /sign-in` `{email, code, platform}` | Anyone | Creates the account if new. Returns a token and the account ID |
| `PUT /phone` `{push_token}` | Signed in | Saves the notification address |
| `DELETE /phone` | Signed in | Signs out |
| `DELETE /account` | Signed in | 409 if the last primary of a household with other members |
| `GET /households` | Signed in | Each household's ID, role, key version, `needs_new_key` and the caller's wrapped keys |
| `POST /households` `{id, public_key, wrapped_key}` | Signed in | Creates one. The caller is its primary |
| `DELETE /households/{id}` | Primary | Deletes it for everyone |
| `GET /households/{id}/records?after=` | Member | Latest version of each record after that `seq`, in order, 500 at a time |
| `POST /households/{id}/records` `[{record_id, based_on, key_version, locked}]` | Member | One result per change, as described in Sync |
| `GET /households/{id}/records/{record_id}/versions` | Member | Kept versions of one record |
| `PUT /households/{id}/wrapped-keys` | Member | Replaces the caller's keys with self-wrapped ones |
| `POST /households/{id}/keys` `{key_version, wrapped_keys}` | Member | Changes the key. Only when `needs_new_key` |
| `GET /households/{id}/members` | Member | Account IDs, roles and public keys |
| `POST /households/{id}/removals` `{account_id, key_version, wrapped_keys}` | Primary | Removes a member and changes the key |
| `PUT /households/{id}/members/{account_id}/role` `{role}` | Primary | Makes a primary, or steps down. At most two, at least one |
| `DELETE /households/{id}/members/me` | Member | Leaves. 409 for the last primary |
| `POST /households/{id}/invites` `{id, kind, for_account_id}` | Primary. Any member for `return` | Creates an invite |
| `GET /households/{id}/invites` | Member | Open invites with their requests |
| `POST /households/{id}/invites/{invite_id}/approval` `{public_key, wrapped_keys, locked_response}` | Primary. Any member for `return` | Adds or restores the member. Needs one wrapped key for every key version |
| `DELETE /households/{id}/invites/{invite_id}` | As for approval | Declines or cancels. Kept as declined until it expires |
| `POST /invites/{invite_id}/request` `{locked_request}` | Signed in | Asks to join. 409 if already used, 410 if expired |
| `GET /invites/{invite_id}` | The person who asked | Waiting, declined, or approved with the response |
| `PUT /transfers/{id}`, `GET /transfers/{id}` | Same account | Passes the personal key. Deleted once read |

Limits: 16 KB for each locked value, 100 changes for each request.

If the only member of a household deletes their account, the household is deleted too.

### Sign-in

- The code is 6 digits, lasts 10 minutes, and allows 5 tries. At most 5 codes an hour for
  each email address.
- The token is 32 random bytes. Store only its SHA-256 hash. For codes, store an HMAC
  using a server secret, because 6 digits are easy to guess from a plain hash.
- Signing in proves who someone is. It never unlocks records.

### Email and notifications

Put both behind interfaces, like repositories, so that tests can use fakes: `EmailSender`
and `PushSender`. In development, email is written to the API's log. Send to iPhones
through Apple directly, and to Android through Firebase Cloud Messaging with its
analytics left out.

### Daily job

`uv run python -m app.daily`, safe to run more than once:

1. Delete record versions replaced more than `REWIND_DAYS` ago. Never delete a latest version.
2. Delete expired codes, invites and transfers.
3. For households with no connection for `QUIET_MONTHS`, email all members on day 0, 30 and
   53, then delete the household on day 60. Any connection resets this. Don't add a
   `departures` row: it would make returning phones erase their records (E2).
4. Delete accounts that have no household and haven't been used for `QUIET_MONTHS`.
5. Delete `departures` older than `QUIET_MONTHS`.

Never delete a household unless all three warnings were sent. `warnings_sent` records that,
so a job that hasn't run for months sends the first warning instead of deleting.

### Settings

In `app/config.py`, with these defaults:

| Setting | Default |
| --- | --- |
| `REWIND_DAYS` | 7 |
| `QUIET_MONTHS` | 24 |
| `QUIET_WARNING_DAYS` | 0, 30, 53 |
| `QUIET_DELETE_DAY` | 60 |
| `INVITE_HOURS` | 24 |

### Logs

Never log request bodies, tokens, email addresses or codes. The development email log is
the only exception, and production must not be able to turn it on.
