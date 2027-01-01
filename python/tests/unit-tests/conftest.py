from uuid import UUID, uuid7

import pytest

from app.models.caretaker import Caretaker, NewCaretaker


class FakeCaretakerRepository:
    def __init__(self) -> None:
        self.saved: list[Caretaker] = []

    def add(self, new_caretaker: NewCaretaker) -> Caretaker:
        caretaker = Caretaker(id=uuid7(), **new_caretaker.model_dump())
        self.saved.append(caretaker)
        return caretaker

    def get_all(self) -> list[Caretaker]:
        return list(self.saved)

    def update(
        self, caretaker_id: UUID, details: NewCaretaker
    ) -> Caretaker | None:
        for index, caretaker in enumerate(self.saved):
            if caretaker.id == caretaker_id:
                self.saved[index] = Caretaker(id=caretaker_id, **details.model_dump())
                return self.saved[index]
        return None


@pytest.fixture
def repository() -> FakeCaretakerRepository:
    return FakeCaretakerRepository()
