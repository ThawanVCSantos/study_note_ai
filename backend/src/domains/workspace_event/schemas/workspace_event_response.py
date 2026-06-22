from datetime import datetime
from uuid import UUID

from pydantic import BaseModel

from src.domains.document.schemas.document_response import DocumentResponse
from src.domains.generation.schemas.generation_response import GenerationResponse
from src.domains.workspace_event.enums.workspace_event_type import WorkspaceEventType


class WorkspaceEventResponse(BaseModel):
    id: UUID
    type: WorkspaceEventType
    document: DocumentResponse | None = None
    generation: GenerationResponse | None = None
    created_at: datetime
