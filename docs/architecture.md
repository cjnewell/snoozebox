# Architecture

Companion notes for [architecture.drawio](architecture.drawio).

## Decisions so far

- **Layers:** API, business logic, data access, database.
- **Two databases, one at a time:** Postgres in Docker for development ([setup](../README.md)) and RDS Postgres in production, on the same major version (18).
- **Data access behind interfaces:** a new destination database can be dropped in later, and unit tests of the business logic can use fakes.
- **Any front end:** the API should not assume a particular client, so different front ends can call it as needs change.
- **One feature at a time:** there will be several things to track. Each is built separately, with a human in the loop.

## Why this project exists

The main goal is to practise AI-assisted and agentic development, and to iterate on a personal process for it.

## Next: household-owned data

Families hold their own data on their phones and share it within a household. Our servers
only pass it on and keep a locked copy they can't read. Agreed on 2027-01-01. Caretakers and
babies are now kept in the on-phone database, and the API no longer has them. Accounts,
encryption and sync are not built yet. It replaces the decision of 2026-12-22 not to prepare for this.

- [Requirements](household-data/README.md)
- [Design](household-data/design.md)
- [Pieces to build](household-data/pieces.md)

The business logic for records is on the phone. The layers above describe the API, which has
no features of its own until accounts are added.

## First tracker: sleep

Agreed on 2027-01-01, and not built yet. It's for testing only until there's sync, because a
lost phone loses its records. It also changes the home screen to a card for each baby.

- [Requirements](sleep-tracker/README.md)
- [Design](sleep-tracker/design.md)
- [Screens](sleep-tracker/screens.md)
- [Pieces to build](sleep-tracker/pieces.md)

## Open questions

- Is deploying to AWS part of the first feature, or later?
