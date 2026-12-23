#!/usr/bin/env bash
# The repo's checks. Exit 0 only when the branch is fit to review.
#
# The gate runs this script from the main checkout with the job's worktree as
# the working directory. Keep it fast, deterministic and non-interactive: no
# watch modes, no prompts, nothing that rewrites files.
#
# CI=1 keeps the test runners from writing new snapshots or accepting `.only`.
set -euo pipefail
export CI=1

echo "== python: install, test"
(
  cd python
  uv sync --locked
  uv run --locked pytest
)

echo "== typescript: install, lint, typecheck and build, test"
(
  cd typescript
  npm ci --prefer-offline --no-audit --no-fund
  npm run lint
  npm run build # tsc -b typechecks the app, the tests and the config files
  npm test
  # A free port, so jobs running side by side (or your own dev server) don't collide.
  port=$(python3 -I -c 'import socket; s = socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
  PLAYWRIGHT_PORT="$port" npm run test:acceptance
)
