from typing import Annotated

from pydantic import (
    BaseModel,
    ConfigDict,
    StringConstraints,
)


class PrintMessagePayload(BaseModel):
    model_config = ConfigDict(extra="forbid")

    message: Annotated[
        str,
        StringConstraints(
            strip_whitespace=True,
            min_length=1,
            max_length=5000,
        ),
    ]


TASK_PAYLOAD_SCHEMAS: dict[str, type[BaseModel]] = {
    "print_message": PrintMessagePayload,
}