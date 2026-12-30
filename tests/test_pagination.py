from datetime import datetime, timedelta, timezone

import pytest

from app.domain.job import Job
from app.repositories.job_repository import JobRepository
from app.repositories.postgres_job_repository import (
    PostgresJobRepository,
)


@pytest.fixture(params=["memory", "postgres"])
def repository(request):
    if request.param == "memory":
        return JobRepository()

    db_session = request.getfixturevalue("db_session")
    return PostgresJobRepository(db_session)


def seed_jobs(repository, count=5):
    jobs = []
    base_time = datetime.now(timezone.utc)

    for i in range(count):
        job = Job(
            task_type="print_message",
            payload={"message": f"Job {i}"},
            created_at=base_time + timedelta(seconds=i),
        )

        repository.create(job)
        jobs.append(job)

    return jobs


def test_repository_pagination_first_page(repository):
    jobs = seed_jobs(repository)

    result = repository.get_paginated(
        limit=2,
        offset=0,
    )

    assert len(result) == 2
    assert [job.id for job in result] == [
        jobs[4].id,
        jobs[3].id,
    ]


def test_repository_pagination_second_page(repository):
    jobs = seed_jobs(repository)

    result = repository.get_paginated(
        limit=2,
        offset=2,
    )

    assert len(result) == 2
    assert [job.id for job in result] == [
        jobs[2].id,
        jobs[1].id,
    ]


def test_repository_pagination_last_page(repository):
    jobs = seed_jobs(repository)

    result = repository.get_paginated(
        limit=2,
        offset=4,
    )

    assert len(result) == 1
    assert result[0].id == jobs[0].id


def test_repository_pagination_empty(repository):
    assert repository.get_paginated(
        limit=20,
        offset=0,
    ) == []

    assert repository.count() == 0


def test_repository_pagination_offset_out_of_range(repository):
    seed_jobs(repository)

    result = repository.get_paginated(
        limit=10,
        offset=100,
    )

    assert result == []


def test_repository_count(repository):
    seed_jobs(repository, count=5)

    assert repository.count() == 5


def test_repository_pagination_tie_breaker(repository):
    timestamp = datetime.now(timezone.utc)

    jobs = [
        Job(
            id=job_id,
            task_type="print_message",
            payload={},
            created_at=timestamp,
        )
        for job_id in ["job-a", "job-c", "job-b"]
    ]

    for job in jobs:
        repository.create(job)

    result = repository.get_paginated(
        limit=3,
        offset=0,
    )

    assert [job.id for job in result] == [
        "job-c",
        "job-b",
        "job-a",
    ]


@pytest.mark.parametrize(
    "limit, offset",
    [
        (0, 0),
        (-1, 0),
        (10, -1),
    ],
)
def test_repository_pagination_invalid_parameters(
    repository,
    limit,
    offset,
):
    with pytest.raises(ValueError):
        repository.get_paginated(
            limit=limit,
            offset=offset,
        )