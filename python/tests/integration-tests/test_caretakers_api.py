from datetime import date, timedelta
from uuid import UUID

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import Engine, select
from sqlalchemy.orm import Session

from app.db.tables import CaretakerRow

VALID = {
    "name": "Sam Example",
    "date_of_birth": "1992-04-17",
    "gender": "female",
    "caretaker_type": "mother",
}


def saved_rows(engine: Engine) -> list[CaretakerRow]:
    with Session(engine) as session:
        return list(session.scalars(select(CaretakerRow)))


def test_creates_a_caretaker(client: TestClient, engine: Engine) -> None:
    response = client.post("/caretakers", json=VALID)

    assert response.status_code == 201
    body = response.json()
    caretaker_id = UUID(body.pop("id"))
    assert body == VALID

    [row] = saved_rows(engine)
    assert row.id == caretaker_id
    assert row.name == "Sam Example"
    assert row.date_of_birth == date(1992, 4, 17)
    assert row.gender == "female"
    assert row.caretaker_type == "mother"


def test_each_caretaker_gets_its_own_id(client: TestClient, engine: Engine) -> None:
    first = client.post("/caretakers", json=VALID).json()
    second = client.post("/caretakers", json=VALID).json()

    assert first["id"] != second["id"]
    assert len(saved_rows(engine)) == 2


@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("name", "   "),
        ("name", "a" * 101),
        ("date_of_birth", str(date.today() + timedelta(days=1))),
        ("gender", "unknown"),
        ("caretaker_type", "neighbour"),
    ],
)
def test_rejects_an_invalid_value(
    client: TestClient, engine: Engine, field: str, value: str
) -> None:
    response = client.post("/caretakers", json=VALID | {field: value})

    assert response.status_code == 422
    assert response.json()["detail"][0]["loc"] == ["body", field]
    assert saved_rows(engine) == []


@pytest.mark.parametrize("field", VALID)
def test_rejects_a_missing_field(
    client: TestClient, engine: Engine, field: str
) -> None:
    body = {key: value for key, value in VALID.items() if key != field}

    response = client.post("/caretakers", json=body)

    assert response.status_code == 422
    assert response.json()["detail"][0]["loc"] == ["body", field]
    assert saved_rows(engine) == []
