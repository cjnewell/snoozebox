from datetime import date, timedelta
from uuid import UUID, uuid7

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
CHANGED = {
    "name": "Alex Example",
    "date_of_birth": "1960-01-02",
    "gender": "other",
    "caretaker_type": "grandparent",
}
INVALID_VALUES = [
    ("name", "   "),
    ("name", "a" * 101),
    ("date_of_birth", str(date.today() + timedelta(days=1))),
    ("gender", "unknown"),
    ("caretaker_type", "neighbour"),
]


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


@pytest.mark.parametrize(("field", "value"), INVALID_VALUES)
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


def create(client: TestClient, body: dict[str, str] = VALID) -> dict[str, str]:
    response = client.post("/caretakers", json=body)
    assert response.status_code == 201
    return response.json()


def saved_caretakers(engine: Engine) -> dict[str, dict[str, str]]:
    """Every saved caretaker's details, keyed by ID, as the API would show them."""
    return {
        str(row.id): {
            "name": row.name,
            "date_of_birth": row.date_of_birth.isoformat(),
            "gender": row.gender.value,
            "caretaker_type": row.caretaker_type.value,
        }
        for row in saved_rows(engine)
    }


def test_updates_a_caretaker(client: TestClient, engine: Engine) -> None:
    caretaker_id = create(client)["id"]

    response = client.put(f"/caretakers/{caretaker_id}", json=CHANGED)

    assert response.status_code == 200
    assert response.json() == {"id": caretaker_id} | CHANGED
    assert saved_caretakers(engine) == {caretaker_id: CHANGED}


def test_update_leaves_other_caretakers_alone(
    client: TestClient, engine: Engine
) -> None:
    other_id = create(client)["id"]
    caretaker_id = create(client)["id"]

    client.put(f"/caretakers/{caretaker_id}", json=CHANGED)

    assert saved_caretakers(engine) == {other_id: VALID, caretaker_id: CHANGED}


def test_update_trims_spaces_around_the_name(
    client: TestClient, engine: Engine
) -> None:
    caretaker_id = create(client)["id"]

    response = client.put(
        f"/caretakers/{caretaker_id}", json=CHANGED | {"name": "  Alex  "}
    )

    assert response.json()["name"] == "Alex"
    assert saved_caretakers(engine)[caretaker_id]["name"] == "Alex"


def test_update_ignores_an_id_in_the_body(client: TestClient, engine: Engine) -> None:
    caretaker_id = create(client)["id"]

    response = client.put(
        f"/caretakers/{caretaker_id}", json=CHANGED | {"id": str(uuid7())}
    )

    assert response.json()["id"] == caretaker_id
    assert saved_caretakers(engine) == {caretaker_id: CHANGED}


def test_update_of_an_unknown_id_is_not_found(
    client: TestClient, engine: Engine
) -> None:
    caretaker_id = create(client)["id"]

    response = client.put(f"/caretakers/{uuid7()}", json=CHANGED)

    assert response.status_code == 404
    assert response.json() == {"detail": "Caretaker not found"}
    assert saved_caretakers(engine) == {caretaker_id: VALID}


def test_update_rejects_a_malformed_id(client: TestClient, engine: Engine) -> None:
    caretaker_id = create(client)["id"]

    response = client.put("/caretakers/not-a-uuid", json=CHANGED)

    assert response.status_code == 422
    assert response.json()["detail"][0]["loc"] == ["path", "caretaker_id"]
    assert saved_caretakers(engine) == {caretaker_id: VALID}


@pytest.mark.parametrize(("field", "value"), INVALID_VALUES)
def test_update_rejects_an_invalid_value(
    client: TestClient, engine: Engine, field: str, value: str
) -> None:
    caretaker_id = create(client)["id"]

    response = client.put(
        f"/caretakers/{caretaker_id}", json=CHANGED | {field: value}
    )

    assert response.status_code == 422
    assert response.json()["detail"][0]["loc"] == ["body", field]
    assert saved_caretakers(engine) == {caretaker_id: VALID}


@pytest.mark.parametrize("field", CHANGED)
def test_update_rejects_a_missing_field(
    client: TestClient, engine: Engine, field: str
) -> None:
    caretaker_id = create(client)["id"]
    body = {key: value for key, value in CHANGED.items() if key != field}

    response = client.put(f"/caretakers/{caretaker_id}", json=body)

    assert response.status_code == 422
    assert response.json()["detail"][0]["loc"] == ["body", field]
    assert saved_caretakers(engine) == {caretaker_id: VALID}


def test_lists_caretakers_oldest_first(client: TestClient) -> None:
    first = client.post("/caretakers", json=VALID).json()
    second = client.post("/caretakers", json=CHANGED).json()

    response = client.get("/caretakers")

    assert response.status_code == 200
    assert response.json() == [first, second]


def test_updating_a_caretaker_changes_its_details_but_not_its_place_in_the_list(
    client: TestClient,
) -> None:
    first = client.post("/caretakers", json=VALID).json()
    second = client.post("/caretakers", json=VALID).json()

    client.put(f"/caretakers/{first['id']}", json=CHANGED)

    assert client.get("/caretakers").json() == [CHANGED | {"id": first["id"]}, second]


def test_lists_nothing_when_there_are_no_caretakers(client: TestClient) -> None:
    response = client.get("/caretakers")

    assert response.status_code == 200
    assert response.json() == []
