from uuid import UUID

from pydantic import BaseModel

from src.domains.generation.enums.generation_status import GenerationStatus


class GenerationCreateResponse(BaseModel):
    id: UUID
    status: GenerationStatus

    model_config = {
        "from_attributes": True,
    }
