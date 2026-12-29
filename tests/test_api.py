import pytest
from unittest.mock import Mock

from fastapi.testclient import TestClient

from app.queue.redis_stream import RedisStream
from app.repositories.job_repository import JobRepository
from app.services.job_service import JobService
from main import app, get_job_service


TEST_API_KEY = "nexus-test-api-key"


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setenv("NEXUS_API_KEY", TEST_API_KEY)

    repository = JobRepository()
    redis_stream = Mock(spec=RedisStream)
    service = JobService(repository, redis_stream)

    app.dependency_overrides[get_job_service] = lambda: service

    try:
        with TestClient(
            app,
            headers={"X-API-Key": TEST_API_KEY},
        ) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.pop(get_job_service, None)


def test_create_job(client):
    response = client.post(
        "/jobs",
        json={
            "task_type": "send_email",
            "payload": {"to": "user@example.com"},
        },
    )

    assert response.status_code == 201
    assert response.json()["task_type"] == "send_email"
    assert response.json()["status"] == "pending"


def test_create_job_with_invalid_data(client):
    response = client.post(
        "/jobs",
        json={
            "task_type": "",
            "payload": {"to": "user@example.com"},
        },
    )

    assert response.status_code == 422


def test_get_all_jobs(client):
    create_response = client.post(
        "/jobs",
        json={
            "task_type": "send_email",
            "payload": {"to": "user@example.com"},
        },
    )

    assert create_response.status_code == 201

    job_id = create_response.json()["id"]
    response = client.get("/jobs")

    assert response.status_code == 200
    assert any(job["id"] == job_id for job in response.json())


def test_get_job_id(client):
    create_response = client.post(
        "/jobs",
        json={
            "task_type": "send_email",
            "payload": {"to": "user@example.com"},
        },
    )

    assert create_response.status_code == 201

    job_id = create_response.json()["id"]
    response = client.get(f"/jobs/{job_id}")

    assert response.status_code == 200
    assert response.json()["id"] == job_id