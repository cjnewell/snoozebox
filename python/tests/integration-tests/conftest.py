"""Fixtures for tests that use the real Postgres from compose.yaml.

The tests use their own database, named after the development one with `_test`
on the end. It is dropped and rebuilt from the migrations on every run.
"""

from collections.abc import Iterator

import pytest
from alembic import command
from alembic.config import Config
from sqlalchemy import Engine, create_engine

from tests.fresh_database import create_fresh_database


@pytest.fixture(scope="session")
def alembic_config() -> Config:
    return create_fresh_database("test")


@pytest.fixture(scope="session")
def engine(alembic_config: Config) -> Iterator[Engine]:
    command.upgrade(alembic_config, "head")
    engine = create_engine(alembic_config.attributes["database_url"])
    yield engine
    engine.dispose()
