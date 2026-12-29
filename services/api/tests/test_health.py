from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_private_speech_does_not_exist() -> None:
    assert client.post("/v1/private-speech", json={"text": "x"}).status_code == 404
