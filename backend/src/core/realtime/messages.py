from enum import StrEnum
from uuid import UUID

from pydantic import BaseModel

from src.domains.generation.enums.generation_status import GenerationStatus


class WorkspaceRealtimeMessageType(StrEnum):
    GENERATION_UPDATED = "generation.updated"


class GenerationUpdatedPayload(BaseModel):
    id: UUID
    status: GenerationStatus


class GenerationUpdatedMessage(BaseModel):
    type: WorkspaceRealtimeMessageType = WorkspaceRealtimeMessageType.GENERATION_UPDATED
    payload: GenerationUpdatedPayload
