from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from src.core.database.repositories.base_repository import BaseRepository
from src.domains.workspace_event.models.workspace_event import WorkspaceEvent


class WorkspaceEventRepository(BaseRepository[WorkspaceEvent, UUID]):
    def __init__(self, session: Session):
        super().__init__(session, WorkspaceEvent, UUID)

    def find_by_generation_id(self, generation_id: UUID) -> WorkspaceEvent | None:
        statement = select(WorkspaceEvent).where(WorkspaceEvent.generation_id == generation_id)
        return self.session.scalar(statement)
