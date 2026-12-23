from datetime import date
from enum import StrEnum
from uuid import UUID, uuid7

from sqlalchemy import Enum, MetaData, String
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

from app.models.caretaker import NAME_MAX_LENGTH, CaretakerType, Gender


class Base(DeclarativeBase):
    # Predictable constraint names, so later migrations can refer to them.
    metadata = MetaData(
        naming_convention={
            "pk": "pk_%(table_name)s",
            "ck": "ck_%(table_name)s_%(constraint_name)s",
        }
    )


def text_enum(enum_class: type[StrEnum], name: str) -> Enum:
    """Store an enum's values as text, limited by a check constraint.

    Unlike a native Postgres enum, the allowed values are easy to change later.
    """
    return Enum(
        enum_class,
        name=name,
        native_enum=False,
        create_constraint=True,
        length=20,
        values_callable=lambda members: [member.value for member in members],
    )


class CaretakerRow(Base):
    __tablename__ = "caretakers"

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid7)
    name: Mapped[str] = mapped_column(String(NAME_MAX_LENGTH))
    date_of_birth: Mapped[date]
    gender: Mapped[Gender] = mapped_column(text_enum(Gender, "gender"))
    caretaker_type: Mapped[CaretakerType] = mapped_column(
        text_enum(CaretakerType, "caretaker_type")
    )
