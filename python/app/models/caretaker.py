from datetime import date
from enum import StrEnum
from typing import Annotated
from uuid import UUID

from pydantic import BaseModel, StringConstraints, field_validator

NAME_MAX_LENGTH = 100


class Gender(StrEnum):
    FEMALE = "female"
    MALE = "male"
    OTHER = "other"


class CaretakerType(StrEnum):
    MOTHER = "mother"
    FATHER = "father"
    GRANDPARENT = "grandparent"
    GUARDIAN = "guardian"
    OTHER = "other"


class NewCaretaker(BaseModel):
    """The details of a caretaker, as sent by a client to create or replace one."""

    name: Annotated[
        str,
        StringConstraints(
            strip_whitespace=True, min_length=1, max_length=NAME_MAX_LENGTH
        ),
    ]
    date_of_birth: date
    gender: Gender
    caretaker_type: CaretakerType

    @field_validator("date_of_birth")
    @classmethod
    def date_of_birth_is_not_in_the_future(cls, value: date) -> date:
        if value > date.today():
            raise ValueError("date of birth cannot be in the future")
        return value


class Caretaker(NewCaretaker):
    """A saved caretaker profile."""

    id: UUID
