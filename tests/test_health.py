from unittest.mock import patch

from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def test_liveness():
    response = client.get("/health/live")

    assert response.status_code == 200
    assert response.json() == {"status": "alive"}


def test_readiness_healthy():
    with (
        patch("app.api.routes.health.engine.connect"),
        patch(
            "app.api.routes.health.check_redis_connection",
            return_value=True,
        ),
    ):
        response = client.get("/health/ready")

    assert response.status_code == 200
    assert response.json() == {
        "status": "ready",
        "postgres": "healthy",
        "redis": "healthy",
    }


def test_readiness_postgres_unavailable():
    with (
        patch(
            "app.api.routes.health.engine.connect",
            side_effect=ConnectionError("PostgreSQL unavailable"),
        ),
        patch(
            "app.api.routes.health.check_redis_connection",
            return_value=True,
        ),
    ):
        response = client.get("/health/ready")

    assert response.status_code == 503
    assert response.json() == {
        "status": "not_ready",
        "postgres": "unhealthy",
        "redis": "healthy",
    }


def test_readiness_redis_unavailable():
    with (
        patch("app.api.routes.health.engine.connect"),
        patch(
            "app.api.routes.health.check_redis_connection",
            side_effect=ConnectionError("Redis unavailable"),
        ),
    ):
        response = client.get("/health/ready")

    assert response.status_code == 503
    assert response.json() == {
        "status": "not_ready",
        "postgres": "healthy",
        "redis": "unhealthy",
    }


def test_readiness_both_dependencies_unavailable():
    with (
        patch(
            "app.api.routes.health.engine.connect",
            side_effect=ConnectionError("PostgreSQL unavailable"),
        ),
        patch(
            "app.api.routes.health.check_redis_connection",
            side_effect=ConnectionError("Redis unavailable"),
        ),
    ):
        response = client.get("/health/ready")

    assert response.status_code == 503
    assert response.json() == {
        "status": "not_ready",
        "postgres": "unhealthy",
        "redis": "unhealthy",
    }