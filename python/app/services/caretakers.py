from uuid import UUID

from app.models.caretaker import Caretaker, NewCaretaker
from app.repositories.caretakers import CaretakerRepository


def create_caretaker(
    repository: CaretakerRepository, new_caretaker: NewCaretaker
) -> Caretaker:
    return repository.add(new_caretaker)


def update_caretaker(
    repository: CaretakerRepository, caretaker_id: UUID, details: NewCaretaker
) -> Caretaker | None:
    return repository.update(caretaker_id, details)
