from datetime import date
from uuid import uuid7

from app.models.caretaker import Caretaker, CaretakerType, Gender, NewCaretaker
from app.services.caretakers import create_caretaker


class FakeCaretakerRepository:
    def __init__(self) -> None:
        self.saved: list[Caretaker] = []

    def add(self, new_caretaker: NewCaretaker) -> Caretaker:
        caretaker = Caretaker(id=uuid7(), **new_caretaker.model_dump())
        self.saved.append(caretaker)
        return caretaker


def test_saves_the_caretaker_and_returns_it() -> None:
    repository = FakeCaretakerRepository()
    new_caretaker = NewCaretaker(
        name="Sam Example",
        date_of_birth=date(1992, 4, 17),
        gender=Gender.MALE,
        caretaker_type=CaretakerType.FATHER,
    )

    caretaker = create_caretaker(repository, new_caretaker)

    assert repository.saved == [caretaker]
    assert caretaker.model_dump(exclude={"id"}) == new_caretaker.model_dump()
