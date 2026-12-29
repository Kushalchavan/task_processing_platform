import pytest
from fastapi.testclient import TestClient

from main import app


TEST_API_KEY = "nexus-test-api-key"


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setenv("NEXUS_API_KEY", TEST_API_KEY)

    with TestClient(app) as test_client:
        yield test_client


@pytest.mark.parametrize(
    "method, path",
    [
        ("GET", "/jobs"),
        ("GET", "/jobs/nonexistent-id"),
        ("POST", "/jobs"),
    ],
)
def test_missing_api_key(client, method, path):
    response = client.request(
        method,
        path,
        json={
            "task_type": "print_message",
            "payload": {"message": "Test"},
        } if method == "POST" else None,
    )

    assert response.status_code == 401


def test_invalid_api_key(client):
    response = client.get(
        "/jobs",
        headers={"X-API-Key": "wrong-key"},
    )

    assert response.status_code == 401


def test_valid_api_key(client):
    response = client.get(
        "/jobs/nonexistent-id",
        headers={"X-API-Key": TEST_API_KEY},
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Job does not exist"


def test_missing_server_api_key(client, monkeypatch):
    monkeypatch.delenv("NEXUS_API_KEY", raising=False)

    response = client.get("/jobs")

    assert response.status_code == 503


def test_liveness_without_api_key(client):
    response = client.get("/health/live")

    assert response.status_code == 200