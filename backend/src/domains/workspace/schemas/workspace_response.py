from datetime import datetime
from uuid import UUID

from pydantic import BaseModel


class WorkspaceResponse(BaseModel):
    id: UUID
    name: str
    last_activity_at: datetime
    total_documents: int
