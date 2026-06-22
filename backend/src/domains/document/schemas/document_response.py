from uuid import UUID

from pydantic import BaseModel


class DocumentResponse(BaseModel):
    id: UUID
    original_name: str

    model_config = {
        "from_attributes": True,
    }
