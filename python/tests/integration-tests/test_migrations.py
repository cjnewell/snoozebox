from alembic import command
from alembic.config import Config
from sqlalchemy import Engine, inspect


def test_migrations_match_the_tables(alembic_config: Config, engine: Engine) -> None:
    # Fails if app/db/tables.py has changes that no migration covers.
    command.check(alembic_config)


def test_migrations_can_be_rolled_back(alembic_config: Config, engine: Engine) -> None:
    command.downgrade(alembic_config, "base")
    command.upgrade(alembic_config, "head")


def test_the_database_has_no_caretakers(engine: Engine) -> None:
    assert inspect(engine).get_table_names() == ["alembic_version"]
