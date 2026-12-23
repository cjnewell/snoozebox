# Baby Tracker

A baby tracker for parents and caregivers.

- `python/`: FastAPI backend, managed with uv. See `python/README.md`.
- `typescript/`: React and TypeScript web app, built with Vite. See
  `typescript/README.md`.
- `infra/`: Terraform (empty so far).

The web app doesn't call the API yet.

## Set up a fresh checkout

```bash
(cd python && uv sync --locked)
(cd typescript && npm ci)
```

No env files are needed. Acceptance tests that open a page need Playwright's
browser, once per machine: `cd typescript && npx playwright install chromium`.

## Dev servers

- Web: `cd typescript && npm run dev -- --port <port> --strictPort`
  (default 5173).
- API: `cd python && uv run fastapi dev --port <port>` (default 8000).

A factory agent that is given a port runs the web app on it, and the API, if
needed, on that port + 3000.

## Validation

`bash factory/checks.sh` installs dependencies and runs all of these:

- in `python/`: `uv run pytest`
- in `typescript/`: `npm run lint`, `npm run build` (includes the typecheck),
  `npm test` (unit and integration) and `npm run test:acceptance`

## Software factory

`/factory run` builds every open GitHub issue labeled `factory` through
intake → spec → build → gate → review → approve, one PR per issue. State is in
`factory/jobs/` (gitignored); `factory/bin/job` is its only writer. Checks:
`factory/checks.sh`. Dashboard:
`cd factory && python3 -m http.server 8787 --bind 127.0.0.1`, then open
http://localhost:8787/dashboard.html.

Each job works in its own git worktree, a full checkout of the repo at
`.worktrees/<job-id>` (gitignored). A tool run from the repo root that doesn't
read `.gitignore` sees those copies too; exclude `.worktrees/` in its config.
