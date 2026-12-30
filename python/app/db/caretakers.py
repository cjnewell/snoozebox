from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.tables import CaretakerRow
from app.models.caretaker import Caretaker, NewCaretaker


class PostgresCaretakerRepository:
    def __init__(self, session: Session) -> None:
        self._session = session

    def add(self, new_caretaker: NewCaretaker) -> Caretaker:
        row = CaretakerRow(**new_caretaker.model_dump())
        self._session.add(row)
        self._session.commit()
        return Caretaker.model_validate(row, from_attributes=True)

    def get_all(self) -> list[Caretaker]:
        # IDs are UUIDv7, so ordering by ID is ordering by creation time.
        rows = self._session.scalars(select(CaretakerRow).order_by(CaretakerRow.id))
        return [Caretaker.model_validate(row, from_attributes=True) for row in rows]

    def update(
        self, caretaker_id: UUID, details: NewCaretaker
    ) -> Caretaker | None:
        row = self._session.get(CaretakerRow, caretaker_id)
        if row is None:
            return None
        for field, value in details.model_dump().items():
            setattr(row, field, value)
        self._session.commit()
        return Caretaker.model_validate(row, from_attributes=True)
