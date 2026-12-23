from typing import Annotated

from fastapi import Depends, FastAPI, status
from sqlalchemy.orm import Session

from app.db.caretakers import PostgresCaretakerRepository
from app.db.session import get_session
from app.models.caretaker import Caretaker, NewCaretaker
from app.repositories.caretakers import CaretakerRepository
from app.services.caretakers import create_caretaker

app = FastAPI(title="Baby Tracker API")


def get_caretaker_repository(
    session: Annotated[Session, Depends(get_session)],
) -> CaretakerRepository:
    return PostgresCaretakerRepository(session)


@app.get("/")
def read_root() -> dict[str, str]:
    return {"message": "Hello World"}


@app.post("/caretakers", status_code=status.HTTP_201_CREATED)
def post_caretaker(
    new_caretaker: NewCaretaker,
    repository: Annotated[CaretakerRepository, Depends(get_caretaker_repository)],
) -> Caretaker:
    return create_caretaker(repository, new_caretaker)
