from typing import Annotated
from uuid import UUID

from fastapi import Depends, FastAPI, HTTPException, status
from sqlalchemy.orm import Session

from app.db.caretakers import PostgresCaretakerRepository
from app.db.session import get_session
from app.models.caretaker import Caretaker, NewCaretaker
from app.repositories.caretakers import CaretakerRepository
from app.services.caretakers import create_caretaker, list_caretakers, update_caretaker

app = FastAPI(title="Baby Tracker API")


def get_caretaker_repository(
    session: Annotated[Session, Depends(get_session)],
) -> CaretakerRepository:
    return PostgresCaretakerRepository(session)


@app.get("/")
def read_root() -> dict[str, str]:
    return {"message": "Hello World"}


@app.get("/caretakers")
def get_caretakers(
    repository: Annotated[CaretakerRepository, Depends(get_caretaker_repository)],
) -> list[Caretaker]:
    return list_caretakers(repository)


@app.post("/caretakers", status_code=status.HTTP_201_CREATED)
def post_caretaker(
    new_caretaker: NewCaretaker,
    repository: Annotated[CaretakerRepository, Depends(get_caretaker_repository)],
) -> Caretaker:
    return create_caretaker(repository, new_caretaker)


@app.put(
    "/caretakers/{caretaker_id}",
    responses={status.HTTP_404_NOT_FOUND: {"description": "Caretaker not found"}},
)
def put_caretaker(
    caretaker_id: UUID,
    details: NewCaretaker,
    repository: Annotated[CaretakerRepository, Depends(get_caretaker_repository)],
) -> Caretaker:
    caretaker = update_caretaker(repository, caretaker_id, details)
    if caretaker is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Caretaker not found")
    return caretaker
