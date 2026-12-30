# Baby Tracker

- `python/`: FastAPI backend ([details](python/README.md))
- `typescript/`: React frontend ([details](typescript/README.md))
- `compose.yaml`: local Postgres
- `infra/`: Terraform (empty so far)
- `docs/`: [architecture notes](docs/architecture.md)

## Setup from a fresh clone

### 1. Install the prerequisites

- [Git](https://git-scm.com/)
- [Docker Desktop](https://docs.docker.com/get-started/get-docker/), or another Docker engine with Compose v2
- [uv](https://docs.astral.sh/uv/getting-started/installation/), which also installs the right Python version
- [Node.js](https://nodejs.org/) 22.22 or later 22.x, 24.x, or 26 and later

### 2. Start the database

Make sure Docker is running, then from the repo root:

```bash
docker compose up -d --wait
```

This starts Postgres 18 and waits until it accepts connections. No configuration is needed.

### 3. Install dependencies

```bash
(cd python && uv sync)
```

```bash
(cd typescript && npm ci && npx playwright install chromium)
```

### 4. Create the database tables

```bash
(cd python && uv run alembic upgrade head)
```

Run this again after pulling changes that add a migration.

### 5. Run the app

In one terminal, the API at http://localhost:8000:

```bash
cd python && uv run fastapi dev
```

In another, the web app at http://localhost:5173:

```bash
cd typescript && npm run dev
```

### 6. Run the tests

The Python integration tests and the web acceptance tests need the database from step 2.

```bash
(cd python && uv run pytest)
```

```bash
(cd typescript && npm test && npm run test:acceptance)
```

## Local database

The API, the migrations and the tests all use this database server.
The tests keep to their own databases: `baby_tracker_test` for the Python
integration tests and `baby_tracker_acceptance` for the web acceptance tests.

| Setting  | Default        |
| -------- | -------------- |
| Host     | `localhost`    |
| Port     | `5432`         |
| Database | `baby_tracker` |
| User     | `baby_tracker` |
| Password | `baby_tracker` |

These credentials are for local development only. The port is bound to localhost.

Open a SQL shell (no local `psql` needed):

```bash
docker compose exec db psql -U baby_tracker -d baby_tracker
```

Stop the database and keep its data:

```bash
docker compose down
```

Delete the database **and all its data**, to start clean:

```bash
docker compose down -v
```

### Changing the defaults

If port 5432 is already taken, or you want different settings, copy the example file and edit it:

```bash
cp .env.example .env
```

A new port applies the next time you run `docker compose up -d --wait`. A new user, password or database name only applies to an empty database, so it also needs `docker compose down -v` first.
