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

    data = response.json()

    assert any(job["id"] == job_id for job in data["items"])

    assert data["total"] == 1
    assert data["limit"] == 20
    assert data["offset"] == 0
    assert data["has_more"] is False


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

# Test job pagination
def test_jobs_pagination(client):
    created_ids = []

    for i in range(5):
        response = client.post(
            "/jobs",
            json={
                "task_type": "print_message",
                "payload": {"message": f"Job {i}"},
            },
        )

        assert response.status_code == 201
        created_ids.append(response.json()["id"])

    expected_ids = list(reversed(created_ids))

    response = client.get("/jobs?limit=2&offset=0")
    assert response.status_code == 200

    data = response.json()

    assert len(data["items"]) == 2
    assert data["total"] == 5
    assert data["limit"] == 2
    assert data["offset"] == 0
    assert data["has_more"] is True

    assert [job["id"] for job in data["items"]] == expected_ids[:2]

    response = client.get("/jobs?limit=2&offset=2")
    assert response.status_code == 200

    data = response.json()

    assert len(data["items"]) == 2
    assert data["has_more"] is True

    assert [job["id"] for job in data["items"]] == expected_ids[2:4]

    response = client.get("/jobs?limit=2&offset=4")
    assert response.status_code == 200

    data = response.json()

    assert len(data["items"]) == 1
    assert data["has_more"] is False

    assert [job["id"] for job in data["items"]] == expected_ids[4:]

def test_jobs_pagination_empty(client):
    response = client.get("/jobs")

    assert response.status_code == 200

    assert response.json() == {
        "items": [],
        "total": 0,
        "limit": 20,
        "offset": 0,
        "has_more": False,
    }


def test_jobs_pagination_offset_out_of_range(client):
    response = client.post(
        "/jobs",
        json={
            "task_type": "print_message",
            "payload": {},
        },
    )

    assert response.status_code == 201
    response = client.get("/jobs?limit=10&offset=100")
    assert response.status_code == 200
    data = response.json()

    assert data["items"] == []
    assert data["total"] == 1
    assert data["offset"] == 100
    assert data["has_more"] is False


@pytest.mark.parametrize(
    "query",
    [
        "limit=0",
        "limit=-1",
        "limit=101",
        "limit=abc",
        "offset=-1",
        "offset=abc",
    ],
)
def test_jobs_pagination_invalid_parameters(client, query):
    response = client.get(f"/jobs?{query}")
    assert response.status_code == 422