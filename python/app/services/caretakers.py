from app.models.caretaker import Caretaker, NewCaretaker
from app.repositories.caretakers import CaretakerRepository


def create_caretaker(
    repository: CaretakerRepository, new_caretaker: NewCaretaker
) -> Caretaker:
    return repository.add(new_caretaker)
