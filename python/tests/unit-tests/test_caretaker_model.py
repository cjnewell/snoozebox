from datetime import date, timedelta
from typing import Any

import pytest
from pydantic import ValidationError

from app.models.caretaker import CaretakerType, Gender, NewCaretaker

VALID: dict[str, Any] = {
    "name": "Sam Example",
    "date_of_birth": "1992-04-17",
    "gender": "female",
    "caretaker_type": "mother",
}


def test_accepts_a_valid_caretaker() -> None:
    caretaker = NewCaretaker(**VALID)

    assert caretaker.name == "Sam Example"
    assert caretaker.date_of_birth == date(1992, 4, 17)
    assert caretaker.gender is Gender.FEMALE
    assert caretaker.caretaker_type is CaretakerType.MOTHER


@pytest.mark.parametrize("gender", ["female", "male", "other"])
def test_accepts_each_gender(gender: str) -> None:
    assert NewCaretaker(**VALID | {"gender": gender}).gender == gender


@pytest.mark.parametrize(
    "caretaker_type", ["mother", "father", "grandparent", "guardian", "other"]
)
def test_accepts_each_caretaker_type(caretaker_type: str) -> None:
    caretaker = NewCaretaker(**VALID | {"caretaker_type": caretaker_type})

    assert caretaker.caretaker_type == caretaker_type


def test_trims_spaces_around_the_name() -> None:
    assert NewCaretaker(**VALID | {"name": "  Sam  "}).name == "Sam"


def test_accepts_a_name_of_100_characters() -> None:
    assert len(NewCaretaker(**VALID | {"name": "a" * 100}).name) == 100


def test_accepts_a_date_of_birth_of_today() -> None:
    today = date.today()

    assert NewCaretaker(**VALID | {"date_of_birth": today}).date_of_birth == today


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("name", ""),
        ("name", "   "),
        ("name", "a" * 101),
        ("date_of_birth", date.today() + timedelta(days=1)),
        ("date_of_birth", "not a date"),
        ("gender", "unknown"),
        ("caretaker_type", "neighbour"),
    ],
)
def test_rejects_an_invalid_value(field: str, value: object) -> None:
    with pytest.raises(ValidationError) as error:
        NewCaretaker(**VALID | {field: value})

    assert [problem["loc"] for problem in error.value.errors()] == [(field,)]


@pytest.mark.parametrize("field", VALID)
def test_requires_every_field(field: str) -> None:
    values = {key: value for key, value in VALID.items() if key != field}

    with pytest.raises(ValidationError) as error:
        NewCaretaker(**values)

    assert [problem["loc"] for problem in error.value.errors()] == [(field,)]
