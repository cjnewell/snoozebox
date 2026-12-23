from typing import Protocol

from app.models.caretaker import Caretaker, NewCaretaker


class CaretakerRepository(Protocol):
    def add(self, new_caretaker: NewCaretaker) -> Caretaker:
        """Save a new caretaker and return it with its ID."""
        ...
