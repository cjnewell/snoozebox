from datetime import date

from app.models.caretaker import CaretakerType, Gender, NewCaretaker
from app.services.caretakers import create_caretaker, list_caretakers

NEW_CARETAKER = NewCaretaker(
    name="Sam Example",
    date_of_birth=date(1992, 4, 17),
    gender=Gender.FEMALE,
    caretaker_type=CaretakerType.MOTHER,
)


def test_returns_every_caretaker(repository) -> None:
    first = create_caretaker(repository, NEW_CARETAKER)
    second = create_caretaker(repository, NEW_CARETAKER)

    assert list_caretakers(repository) == [first, second]


def test_returns_an_empty_list_when_there_are_none(repository) -> None:
    assert list_caretakers(repository) == []
