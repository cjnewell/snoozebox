# Baby Tracker API

FastAPI backend, managed with uv.

Start the database first ([setup](../README.md)), then:

```bash
uv sync
uv run alembic upgrade head
uv run fastapi dev
```

The API runs at http://localhost:8000, with interactive docs at http://localhost:8000/docs.

There are no features in it yet. Caretakers moved to people's phones, and accounts are next ([the plan](../docs/household-data/pieces.md)).

## Layout

| Path                | What is in it                                   |
| ------------------- | ----------------------------------------------- |
| `app/main.py`       | The app and its routes                          |
| `app/models/`       | Data shapes and their validation rules          |
| `app/services/`     | Business logic                                  |
| `app/repositories/` | Data access interfaces that services depend on  |
| `app/db/`           | Postgres: tables, sessions and repositories     |
| `app/config.py`     | Database settings, from the environment or `.env` |
| `migrations/`       | Alembic migrations                              |

## Migrations

Alembic is configured in `pyproject.toml`; there is no `alembic.ini`.

After changing `app/db/tables.py`, with the database up to date, generate a migration:

```bash
uv run alembic revision --autogenerate -m "describe the change"
```

Read the new file in `migrations/versions/` before applying it. Autogenerate
misses some changes: a renamed column appears as a drop and an add, which loses
data, and changes to the allowed values of an enum are not detected at all.

Apply it:

```bash
uv run alembic upgrade head
```

Undo the last one:

```bash
uv run alembic downgrade -1
```

## Tests

Tests run with pytest.

- `tests/unit-tests/`: no database needed
- `tests/integration-tests/`: real Postgres, in a `_test` database that is
  rebuilt from the migrations on every run

```bash
uv run pytest
```
