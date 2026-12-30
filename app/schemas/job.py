from datetime import datetime
from typing import Annotated, Any, Self

from pydantic import (
    BaseModel,
    ConfigDict,
    StringConstraints,
    field_validator,
    model_validator,
)

from app.workers.registry_factory import create_task_registry
from app.schemas.task_payload import TASK_PAYLOAD_SCHEMAS


task_registry = create_task_registry()


class CreateJob(BaseModel):
    model_config = ConfigDict(extra="forbid")

    task_type: Annotated[
        str,
        StringConstraints(
            strip_whitespace=True,
            min_length=1,
            max_length=100,
        ),
    ]

    payload: dict[str, Any]

    @field_validator("task_type")
    @classmethod
    def validate_task_type(cls, value: str) -> str:
        if not task_registry.is_registered(value):
            supported = ", ".join(
                task_registry.supported_tasks()
            )

            raise ValueError(
                f"Unsupported task type: {value}. "
                f"Supported tasks: {supported}"
            )

        return value

    @model_validator(mode="after")
    def validate_payload(self) -> Self:
        payload_schema = TASK_PAYLOAD_SCHEMAS.get(
            self.task_type
        )

        if payload_schema is None:
            raise ValueError(
                f"No payload schema registered for: "
                f"{self.task_type}"
            )

        validated_payload = payload_schema.model_validate(
            self.payload
        )

        self.payload = validated_payload.model_dump()

        return self


class JobResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    task_type: str
    payload: dict[str, Any]
    status: str
    attempts: int
    created_at: datetime


class PaginatedJobResponse(BaseModel):
    items: list[JobResponse]
    total: int
    limit: int
    offset: int
    has_more: bool