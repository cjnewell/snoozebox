from pathlib import Path

from alembic.config import Config
from sqlalchemy import create_engine, text

from app.config import get_settings

PYPROJECT = Path(__file__).resolve().parents[1] / "pyproject.toml"


def create_fresh_database(suffix: str) -> Config:
    """Drop and recreate a database named after the development one plus a suffix.

    Return the Alembic config that builds its tables. The new database's URL is
    in the config's `database_url` attribute.
    """
    settings = get_settings()
    name = f"{settings.postgres_db}_{suffix}"

    admin = create_engine(settings.database_url, isolation_level="AUTOCOMMIT")
    with admin.connect() as connection:
        connection.execute(text(f'DROP DATABASE IF EXISTS "{name}" WITH (FORCE)'))
        connection.execute(text(f'CREATE DATABASE "{name}"'))
    admin.dispose()

    config = Config(toml_file=PYPROJECT)
    config.attributes["database_url"] = settings.database_url.set(database=name)
    return config
