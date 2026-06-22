from datetime import datetime
from uuid import UUID

from pydantic import BaseModel

from src.domains.artifact.schemas.artifact_response import ArtifactResponse
from src.domains.document.schemas.document_response import DocumentResponse
from src.domains.generation.enums.generation_status import GenerationStatus


class GenerationResponse(BaseModel):
    id: UUID
    status: GenerationStatus
    created_at: datetime
    started_at: datetime | None = None
    finished_at: datetime | None = None
    documents: list[DocumentResponse]
    artifacts: list[ArtifactResponse]
