# Feature workflow

A first draft, meant to be iterated on. Change it when the process changes.

## Flow

1. The user writes an item in monday.com with a high-level description and the overall goal. Issues are tracked there, not in GitHub Issues.
2. A new session picks up that item, using the monday.com connector. One feature at a time.
3. Build it together, with the user in the loop. Agree the approach before writing code.

When an idea is planned with `/interview-idea`, that session ends with the spec. Each piece is then built in a new session, which works from the spec alone.

Monday is used because it is private. Don't copy an item's text into the repo, commit messages or pull requests. Describe the change in your own words.

## Front-end design rules

These apply to every front-end feature.

- **Light and dark mode:** every screen is designed, built and tested in both. Users can choose light, dark or system.
- **Phone only:** design for a phone. Families get no desktop or browser version. The browser is only for development and tests.
- **One design guide:** `typescript/src/theme.ts` holds every font, text size, color, space and corner. Components refer to those values by role and never contain their own, so a change in that file applies everywhere.
- **Components and icons:** use MUI and its Material icons.
- **Home screen:** a card for each baby, with a row for each tracker that shows what's happening now. Each tracker has its own address. Things that are set up once, such as babies and caretakers, are behind the cog.

## Definition of done

- The feature is built in the API, the front end, or both, as the issue describes.
- Backend changes come with new unit tests **and** integration tests. Unit tests go in `python/tests/unit-tests/` and use fakes instead of a database. Integration tests go in `python/tests/integration-tests/` and use the real Postgres from `compose.yaml`, in a separate test database.
- Frontend changes come with full acceptance tests (Playwright), covering every behaviour the issue describes. They use the real on-phone database, in its browser version, and check readability in light and dark mode. Features that use the API run against the real API and Postgres, in a separate acceptance database.
- All tests pass.

## Not yet decided

Ask the user when one of these comes up, then record the answer here.

- What each stage looks like: planning, implementation, review.
