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

## Future goal: a private, shared household

Not part of the initial build.

- A "household" can be created and shared between its members.
- Data syncs between those members.
- Most data about the baby stays with the members, not in a database in AWS, so that it stays private.

**Design implication, not yet worked through:** data access interfaces let the backend swap one database for another, but a backend hosted in AWS cannot reach storage on a member's device. This goal would probably also move some business logic and storage onto the device, and needs a way to sync between members.

Decided on 2026-12-22: the initial design does nothing to prepare for this.

## Open questions

- Which feature comes first?
- Is deploying to AWS part of the first feature, or later?
