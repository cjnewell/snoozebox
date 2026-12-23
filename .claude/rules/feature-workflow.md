# Feature workflow

A first draft, meant to be iterated on. Change it when the process changes.

## Flow

1. The user writes an item in monday.com with a high-level description and the overall goal. Issues are tracked there, not in GitHub Issues.
2. A new session picks up that item, using the monday.com connector. One feature at a time.
3. Build it together, with the user in the loop. Agree the approach before writing code.

Monday is used because it is private. Don't copy an item's text into the repo, commit messages or pull requests. Describe the change in your own words.

## Definition of done

- The feature is built in the API, the front end, or both, as the issue describes.
- Backend changes come with new unit tests **and** integration tests. Unit tests go in `python/tests/unit-tests/` and use fakes instead of a database. Integration tests go in `python/tests/integration-tests/` and use the real Postgres from `compose.yaml`, in a separate test database.
- Frontend changes come with full acceptance tests (Playwright), covering every behaviour the issue describes.
- All tests pass.

## Not yet decided

Ask the user when one of these comes up, then record the answer here.

- What each stage looks like: planning, implementation, review.
- Whether acceptance tests run against the real API and database, or a stand-in.
