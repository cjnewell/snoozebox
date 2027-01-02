# Household-owned data: requirements

What this feature must do, and why. Read this first.

- [design.md](design.md): how it works, including formats, API and database
- [pieces.md](pieces.md): the work, split into pieces to build one at a time
- [test-vectors.json](test-vectors.json): known inputs and outputs for the encryption code

Status: agreed on 2027-01-01. Piece 1 is built, except for the checks on a real Android
phone. If a piece seems to need something that contradicts this page, stop and ask. Don't change the requirement to fit the code.

## Goal

A family's tracking data belongs to the people caring for the child. They hold it on
their phones and share it with people they choose. Our servers pass it between those
phones and keep a locked copy, but we can never read it.

The public promise:

> We can't read your data, and we delete our copy when you stop using the app.

Privacy is the reason for this design. Saving storage cost is not.

## Words used here

| Word | Meaning |
| --- | --- |
| Household | A group of people who share the records of one or more babies |
| Member | A person with an account who has joined a household |
| Primary | A member who can also manage the household. At most two |
| Caretaker | A profile (name, birth date and so on). May or may not be a member |
| Record | One saved thing: a baby, a caretaker, later a sleep or a feed |
| Locked | Encrypted on a phone with a key our servers never have |
| Household key | The key that locks a household's records. Has a version number |
| Personal key | One secret per person. It unlocks their copy of each household key |

## Requirements

### Privacy

- **P1** Records are locked on the phone before they are sent. Our servers never
  receive a household key, a personal key, or anything that could unlock them.
- **P2** The server may hold only this in readable form:
  - each account's email address, and the day it was created
  - which accounts are in which household, and their role, using random IDs
  - for each signed-in phone: a random ID, a hash of its session token, its
    notification address, and the day it was last used
  - members' public keys
  - the day each household last connected
  - for locked records: a random ID, order, arrival day, key version and padded size
  - open invites, phone transfers and sign-in codes, until used or expired
  - random IDs of removed members and deleted households, so their phones can be told
- **P3** IP addresses and exact request times appear only in server logs, which are
  deleted after 7 days.
- **P4** Names of babies, caretakers and households are locked. So are birth dates,
  relationships, and who logged what and when.
- **P5** No analytics, and no crash reporting code in the app. The crash reports that Apple
  and Google collect from people who agreed to share them are fine to use.
- **P6** Notifications and emails never contain anything from a record.
- **P7** Phone backups that Apple or Google could read must not include the records.
- **P8** P2 is a test for every later feature. Needing more than it lists is a
  product decision for the owner, not an implementation detail.

### Logging and sync

- **S1** Logging never waits for a network, a sign-in, a restore or a warning.
- **S2** A change is sent about 5 seconds after it is saved, which leaves time to undo.
- **S3** With two phones open and online, a change appears on the other within 15
  seconds of being sent. A phone also catches up whenever the app is opened.
- **S4** Changes made offline are kept and sent together when the phone reconnects.
- **S5** A record that has not been sent shows "Not synced yet" on the phone that
  saved it. The app does not try to warn other phones about it, because it can't.
- **S6** If two people change different fields of one record, both changes are kept. If
  they change the same field, the change that reaches the server last wins. Phone
  clocks never decide.
- **S7** If one person edits a record while another deletes it, the record stays.
- **S8** If two people log the same event, both records are kept. Either can be deleted.
- **S9** Times are stored in UTC and shown in the viewer's current time zone. The time
  zone where it was logged is stored too, but not used yet. Dates with no time, such
  as birth dates, are never converted.
- **S10** The app may say when something was last logged. It never says or implies that it's
  safe to give another dose, because another phone may have changes it hasn't sent.

### Households

- **H1** A person can belong to several households, with a separate role in each. A
  Households screen lets them enter one at a time. People with only one never see it.
- **H2** The household's name is always visible on screens where something can be logged.
- **H3** A household can have several babies.
- **H4** The person who creates a household is its primary. A primary can make one other
  member a primary too.
- **H5** Permissions:

  | Action | Primary | Member |
  | --- | --- | --- |
  | See everything, add records | Yes | Yes |
  | Edit, delete and undo anyone's records | Yes | Yes |
  | Invite and approve new people | Yes | No |
  | Let an existing member back in | Yes | Yes |
  | Remove a member | Yes | No |
  | Delete a baby, or the household | Yes | No |

- **H6** A primary can't remove or demote another primary. A primary can step down.
- **H7** The last primary can't leave or step down. They first make someone else a
  primary, or delete the household.
- **H8** Any primary can leave and take a full copy of the history into a new household
  of their own. After that, neither household sees the other's changes.
- **H9** Every record shows who added it, and who last changed it.

### Joining and leaving

- **J1** There are two ways to invite: a QR code in person, or a link that the inviter's
  own phone shares. Our servers never send an invite.
- **J2** An invite works once and expires after 24 hours.
- **J3** Having the link is not enough. Nothing is shared until a primary taps Approve.
- **J4** Primaries get a notification when someone asks to join. If notifications are
  off, the request waits in the app. The request shows the person's name and phone type.
- **J5** Nobody has to compare or type a code.
- **J6** A removed member receives nothing new. Their app erases its copy of that
  household the next time it connects. The app says that this can't be guaranteed.

### Recovery

- **R1** On a new phone of the same type, signing in brings the history back with no
  further steps, if Apple or Google carried the personal key over.
- **R2** A working old phone can pass the personal key to a new phone of any type.
- **R3** Any member can let an existing member back in. They return with their old role.
- **R4** A recovery code is available in settings. Setup does not push it.
- **R5** If none of those work, the history can't be recovered, by us or anyone. The app
  says so plainly, and never suggests that support can help.
- **R6** The personal key is never backed up anywhere Apple or Google could read it. If
  a phone can't back it up safely, the app shows one short, dismissible warning with the
  fix, such as "Turn on a screen lock to protect your history".
- **R7** Replaced and deleted versions of a record are kept for 7 days, so a mistake can
  be undone. The number of days is a server setting that families don't see.
- **R8** Backup is free and on for everyone who signs in.

### Ending

- **E1** A household is quiet when no member's phone has connected to it for 24 months.
  We then email every member three warnings over 60 days, each explaining how to export.
  If nobody connects, we delete our copy. All of these periods are server settings.
- **E2** Deleting our copy of a quiet household never deletes anything on a phone. A
  phone that returns with the records can put them back.
- **E3** People can export a household's records as files from the app.
- **E4** People can delete their account in the app. If others share a household, its
  history stays with them.

### Platforms and cost

- **C1** iPhone and Android only. Families get no desktop or browser version.
- **C2** No paid software licences.
- **C3** Sign-in uses a code sent by email. There are no passwords.
- **C4** The whole app can be developed and tried on a Mac before it goes on a phone: in a
  browser, an Android emulator and the iPhone simulator. Changes appear without reinstalling.

## Not in the first version

- Hiding some records from some members
- Joining two households into one, including a fresh start and a recovered history
- More than two primaries
- Detecting that two people logged the same event
- Any kind of tracking, such as sleep or feeds. Those are separate features, starting with
  the [sleep tracker](../sleep-tracker/README.md)
- Photos
- Charging money
- Archive storage for old data. Quiet households are deleted instead

## Limits we accept

Be honest about these in the app and in public.

- Entries made offline are lost if the phone is destroyed before it reconnects.
- A removed person keeps what they already saw, and may have copied it.
- We can tell that a household is active, and roughly how active, but not what it logs.
- The first person to open a leaked invite can ask to join under a false name. A primary
  could approve them by mistake.
- Members trust each other. The server can't check rules about the contents of records,
  such as who may delete a baby, because it can't read them. The app enforces those.
- A server under someone else's control could hide recent changes from a phone. It could
  not read or forge them.

## Before anyone but the owner uses it

These need a person, not a coding agent.

- [ ] An independent security review of the encryption design and code
- [ ] Legal advice on children's and health data. Don't assume encryption exempts us
- [ ] A privacy policy that matches P2 and P3
- [ ] An Apple Developer Program membership ($99 a year), a Google Play account, and a
      domain name for invite links
- [ ] Production hosting and an email provider. Database backups must expire within 7
      days, so that deleted data really goes
