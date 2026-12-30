from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_private_speech_is_disabled() -> None:
    r = client.post("/v1/private-speech", json={"text": "x"})
    assert (r.status_code, r.json()) == (403, {"detail": "disabled"})
