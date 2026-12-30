from datetime import date
from uuid import uuid7

from app.models.caretaker import CaretakerType, Gender, NewCaretaker
from app.services.caretakers import create_caretaker, update_caretaker

ORIGINAL = NewCaretaker(
    name="Sam Example",
    date_of_birth=date(1992, 4, 17),
    gender=Gender.FEMALE,
    caretaker_type=CaretakerType.MOTHER,
)
CHANGED = NewCaretaker(
    name="Alex Example",
    date_of_birth=date(1960, 1, 2),
    gender=Gender.OTHER,
    caretaker_type=CaretakerType.GRANDPARENT,
)


def test_replaces_the_details_and_keeps_the_id(repository) -> None:
    saved = create_caretaker(repository, ORIGINAL)

    updated = update_caretaker(repository, saved.id, CHANGED)

    assert updated is not None
    assert updated.id == saved.id
    assert updated.model_dump(exclude={"id"}) == CHANGED.model_dump()
    assert repository.saved == [updated]


def test_leaves_other_caretakers_alone(repository) -> None:
    first = create_caretaker(repository, ORIGINAL)
    second = create_caretaker(repository, ORIGINAL)

    update_caretaker(repository, second.id, CHANGED)

    assert repository.saved[0] == first


def test_returns_none_for_an_unknown_id(repository) -> None:
    saved = create_caretaker(repository, ORIGINAL)

    assert update_caretaker(repository, uuid7(), CHANGED) is None
    assert repository.saved == [saved]
