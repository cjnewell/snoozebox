# Baby Tracker

- `python/`: FastAPI backend ([details](python/README.md))
- `typescript/`: the phone app, in React ([details](typescript/README.md))
- `compose.yaml`: local Postgres
- `infra/`: Terraform (empty so far)
- `docs/`: [architecture notes](docs/architecture.md)

## Setup from a fresh clone

### 1. Install the prerequisites

- [Git](https://git-scm.com/)
- [Docker Desktop](https://docs.docker.com/get-started/get-docker/), or another Docker engine with Compose v2
- [uv](https://docs.astral.sh/uv/getting-started/installation/), which also installs the right Python version
- [Node.js](https://nodejs.org/) 24.x, or 26 and later

The app itself only needs Node.js. Docker and uv are for the API, which the app doesn't use yet.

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

The app, in a browser at http://localhost:5173:

```bash
cd typescript && npm run dev
```

To run it on an Android phone or iPhone, see [the app's README](typescript/README.md#on-a-phone).

The API, at http://localhost:8000. The app doesn't need it yet:

```bash
cd python && uv run fastapi dev
```

### 6. Run the tests

The Python integration tests need the database from step 2.

```bash
(cd python && uv run pytest)
```

```bash
(cd typescript && npm test && npm run test:acceptance)
```

## Local database

The API, the migrations and the tests all use this database server.
The Python integration tests keep to their own database, `baby_tracker_test`.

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
