"""The real API on its own database, for the front end's acceptance tests.

Playwright starts this itself. The database is named after the development one
with `_acceptance` on the end, and is rebuilt from the migrations on every start.
"""

from collections.abc import Iterator

import uvicorn
from alembic import command
from fastapi import status
from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session

from app.db.session import get_session
from app.main import app
from tests.fresh_database import create_fresh_database

PORT = 8001

if __name__ == "__main__":
    config = create_fresh_database("acceptance")
    command.upgrade(config, "head")
    engine = create_engine(config.attributes["database_url"])

    def get_acceptance_session() -> Iterator[Session]:
        with Session(engine) as session:
            yield session

    app.dependency_overrides[get_session] = get_acceptance_session

    # Exists only on this test server, so each test can start with no data.
    @app.post("/test/reset", status_code=status.HTTP_204_NO_CONTENT)
    def reset() -> None:
        with engine.begin() as connection:
            connection.execute(text("TRUNCATE caretakers"))

    uvicorn.run(app, host="127.0.0.1", port=PORT, log_level="warning")
