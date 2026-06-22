from uuid import UUID

from pydantic import BaseModel

from src.domains.document.schemas.document_response import DocumentResponse
from src.domains.generation.schemas.generation_response import GenerationResponse
from src.domains.workspace_event.schemas.workspace_event_response import WorkspaceEventResponse


class WorkspaceDetailsResponse(BaseModel):
    id: UUID
    name: str
    documents: list[DocumentResponse]
    events: list[WorkspaceEventResponse]
    generations: list[GenerationResponse]
