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
