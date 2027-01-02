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
only pass it on and keep a locked copy they can't read. Agreed on 2027-01-01, and not built
yet. It replaces the decision of 2026-12-22 not to prepare for this.

- [Requirements](household-data/README.md)
- [Design](household-data/design.md)
- [Pieces to build](household-data/pieces.md)

Until it's built, the decisions above describe the code as it is today. Afterwards, the
business logic for records moves to the phone, and the API no longer sees their contents.

## Open questions

- Which feature comes first?
- Is deploying to AWS part of the first feature, or later?
