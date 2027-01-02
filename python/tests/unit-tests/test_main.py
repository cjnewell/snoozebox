from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_the_api_responds() -> None:
    assert client.get("/").status_code == 200


def test_the_api_has_no_caretakers() -> None:
    assert client.get("/caretakers").status_code == 404
