from datetime import date

from app.models.caretaker import CaretakerType, Gender, NewCaretaker
from app.services.caretakers import create_caretaker


def test_saves_the_caretaker_and_returns_it(repository) -> None:
    new_caretaker = NewCaretaker(
        name="Sam Example",
        date_of_birth=date(1992, 4, 17),
        gender=Gender.MALE,
        caretaker_type=CaretakerType.FATHER,
    )

    caretaker = create_caretaker(repository, new_caretaker)

    assert repository.saved == [caretaker]
    assert caretaker.model_dump(exclude={"id"}) == new_caretaker.model_dump()
