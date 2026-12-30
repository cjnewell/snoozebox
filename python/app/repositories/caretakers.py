from typing import Protocol
from uuid import UUID

from app.models.caretaker import Caretaker, NewCaretaker


class CaretakerRepository(Protocol):
    def add(self, new_caretaker: NewCaretaker) -> Caretaker:
        """Save a new caretaker and return it with its ID."""
        ...

    def get_all(self) -> list[Caretaker]:
        """Return every caretaker, oldest first."""
        ...

    def update(
        self, caretaker_id: UUID, details: NewCaretaker
    ) -> Caretaker | None:
        """Replace a caretaker's details. Return None if the ID is unknown."""
        ...
