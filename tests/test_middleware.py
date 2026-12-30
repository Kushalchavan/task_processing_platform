import pytest

from fastapi import FastAPI, Request
from fastapi.testclient import TestClient

from app.core.middleware import RequestBodyLimitMiddleware


MAX_BODY_SIZE = 64 * 1024


@pytest.fixture
def client():
    app = FastAPI()

    app.add_middleware(
        RequestBodyLimitMiddleware,
        max_body_size=MAX_BODY_SIZE,
    )

    @app.post("/test")
    async def receive_body(request: Request):
        body = await request.body()

        return {"size": len(body)}

    @app.get("/health")
    async def health():
        return {"status": "ok"}

    with TestClient(app) as test_client:
        yield test_client


def test_small_request_body(client):
    response = client.post(
        "/test",
        content=b"Hello Nexus",
    )

    assert response.status_code == 200
    assert response.json()["size"] == 11


def test_request_body_at_exact_limit(client):
    response = client.post(
        "/test",
        content=b"a" * MAX_BODY_SIZE,
    )

    assert response.status_code == 200
    assert response.json()["size"] == MAX_BODY_SIZE


def test_request_body_exceeds_limit(client):
    response = client.post(
        "/test",
        content=b"a" * (MAX_BODY_SIZE + 1),
    )

    assert response.status_code == 413
    assert response.json()["detail"] == "Request body too large"


def test_streamed_body_within_limit(client):
    def generate_body():
        yield b"a" * 1024
        yield b"b" * 1024

    response = client.post(
        "/test",
        content=generate_body(),
    )

    assert "content-length" not in response.request.headers
    assert response.status_code == 200
    assert response.json()["size"] == 2048


def test_streamed_body_exceeds_limit(client):
    def generate_body():
        for _ in range(65):
            yield b"a" * 1024

    response = client.post(
        "/test",
        content=generate_body(),
    )

    assert "content-length" not in response.request.headers
    assert response.status_code == 413


def test_invalid_content_length(client):
    response = client.post(
        "/test",
        content=b"hello",
        headers={"Content-Length": "invalid"},
    )

    assert response.status_code == 400


def test_get_request_unaffected(client):
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "ok"