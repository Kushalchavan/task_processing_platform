from unittest.mock import Mock, patch

import pytest

from app.domain.job import JobStatus
from app.models.job_model import JobModel
from app.models.outbox_event_model import OutboxEventModel
from app.repositories.postgres_job_repository import (
    PostgresJobRepository,
)
from app.queue.redis_stream import RedisStream
from app.services.job_service import JobService


def test_job_creation_persists_outbox_event(db_session):
    repository = PostgresJobRepository(db_session)
    redis_stream = Mock(spec=RedisStream)
    service = JobService(repository, redis_stream)

    job = service.create_job(
        task_type="print_message",
        payload={"message": "Transactional outbox test"},
    )

    stored_job = repository.get_by_id(job.id)

    event = (
        db_session.query(OutboxEventModel)
        .filter_by(
            aggregate_id=job.id,
            event_type="job.created",
        )
        .one()
    )

    assert stored_job is not None
    assert stored_job.status == JobStatus.PENDING

    assert event.aggregate_id == job.id
    assert event.payload == {"job_id": job.id}
    assert event.published_at is None
    assert event.attempts == 0

    redis_stream.publish_job.assert_not_called()


def test_job_creation_rolls_back_when_outbox_fails(
    db_session,
):
    repository = PostgresJobRepository(db_session)
    redis_stream = Mock(spec=RedisStream)
    service = JobService(repository, redis_stream)

    initial_job_count = db_session.query(JobModel).count()

    initial_event_count = (
        db_session.query(OutboxEventModel).count()
    )

    original_add = db_session.add

    def failing_add(instance, *args, **kwargs):
        if isinstance(instance, OutboxEventModel):
            raise RuntimeError("Simulated outbox failure")

        return original_add(instance, *args, **kwargs)

    with patch.object(
        db_session,
        "add",
        side_effect=failing_add,
    ):
        with pytest.raises(
            RuntimeError,
            match="Simulated outbox failure",
        ):
            service.create_job(
                task_type="print_message",
                payload={"message": "Rollback test"},
            )

    assert (
        db_session.query(JobModel).count()
        == initial_job_count
    )

    assert (
        db_session.query(OutboxEventModel).count()
        == initial_event_count
    )

    redis_stream.publish_job.assert_not_called()


def test_job_creation_does_not_depend_on_redis(
    db_session,
):
    repository = PostgresJobRepository(db_session)
    redis_stream = Mock(spec=RedisStream)

    redis_stream.publish_job.side_effect = ConnectionError(
        "Redis unavailable"
    )

    service = JobService(repository, redis_stream)

    job = service.create_job(
        task_type="print_message",
        payload={"message": "Redis unavailable test"},
    )

    assert repository.get_by_id(job.id) is not None
    assert job.status == JobStatus.PENDING

    event = (
        db_session.query(OutboxEventModel)
        .filter_by(
            aggregate_id=job.id,
            event_type="job.created",
        )
        .one()
    )

    assert event.published_at is None

    redis_stream.publish_job.assert_not_called()