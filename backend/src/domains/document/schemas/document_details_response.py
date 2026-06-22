from uuid import UUID

from pydantic import BaseModel


class DocumentDetailsResponse(BaseModel):
    id: UUID
    original_name: str
    bytes: bytes
