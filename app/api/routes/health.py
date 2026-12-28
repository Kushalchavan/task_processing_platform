import logging

from fastapi import APIRouter
from fastapi.responses import JSONResponse
from sqlalchemy import text

from app.database.connection import engine
from app.database.redis import check_redis_connection

router = APIRouter(
    prefix="/health",
    tags=["Health"],
)

logger = logging.getLogger(__name__)


@router.get("/live")
def liveness():
    return {"status": "alive"}


@router.get("/ready")
def readiness():
    postgres_healthy = False
    redis_healthy = False

    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        postgres_healthy = True

    except Exception:
        logger.exception("PostgreSQL health check failed")

    try:
        redis_healthy = bool(check_redis_connection())

    except Exception:
        logger.exception("Redis health check failed")

    ready = postgres_healthy and redis_healthy

    return JSONResponse(
        status_code=200 if ready else 503,
        content={
            "status": "ready" if ready else "not_ready",
            "postgres": ("healthy" if postgres_healthy else "unhealthy"),
            "redis": ("healthy" if redis_healthy else "unhealthy"),
        },
    )
