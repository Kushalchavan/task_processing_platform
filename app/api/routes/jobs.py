from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database.dependencies import get_db
from app.repositories.postgres_job_repository import PostgresJobRepository
from app.queue.redis_stream import RedisStream
from app.services.job_service import JobService
from app.schemas.job import CreateJob, JobResponse, PaginatedJobResponse
from app.core.security import verify_api_key

router = APIRouter(
    prefix="/jobs", tags=["Jobs"], dependencies=[Depends(verify_api_key)]
)


def get_job_service(db: Session = Depends(get_db)):
    repository = PostgresJobRepository(db)
    redis_stream = RedisStream()

    return JobService(repository, redis_stream)


@router.post("", response_model=JobResponse, status_code=201)
def create_job(
    request: CreateJob,
    service: JobService = Depends(get_job_service),
):
    return service.create_job(
        task_type=request.task_type,
        payload=request.payload,
    )


@router.get("/{job_id}", response_model=JobResponse)
def get_job(
    job_id: str,
    service: JobService = Depends(get_job_service),
):
    job = service.get_job(job_id)

    if job is None:
        raise HTTPException(status_code=404, detail="Job does not exist")

    return job


@router.get("", response_model=PaginatedJobResponse)
def get_all_jobs(
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    service: JobService = Depends(get_job_service),
):
    return service.get_paginated_jobs(
        limit=limit,
        offset=offset,
    )