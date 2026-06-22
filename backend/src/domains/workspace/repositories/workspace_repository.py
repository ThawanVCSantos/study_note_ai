from datetime import datetime
from uuid import UUID

from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from src.core.database.repositories.base_repository import BaseRepository
from src.domains.workspace.models.workspace import Workspace
from src.domains.workspace_event.models.workspace_event import WorkspaceEvent


class WorkspaceRepository(BaseRepository[Workspace, UUID]):
    def __init__(self, session: Session):
        super().__init__(session, Workspace, UUID)

    def find_all_not_deleted(self) -> list[Workspace]:
        statement = select(self.entity_class).where(self.entity_class.deleted_at.is_(None))

        return list(self.session.scalars(statement).all())

    def find_last_activity_by_workspace_ids(
        self,
        workspace_ids: list[UUID],
    ) -> dict[UUID, datetime]:
        if not workspace_ids:
            return {}

        statement = (
            select(
                WorkspaceEvent.workspace_id,
                func.max(WorkspaceEvent.created_at),
            )
            .where(WorkspaceEvent.workspace_id.in_(workspace_ids))
            .group_by(WorkspaceEvent.workspace_id)
        )

        return {workspace_id: last_activity_at for workspace_id, last_activity_at in self.session.execute(statement)}

    def delete(self, workspace_id: UUID) -> None:
        statement = (
            update(self.entity_class).where(self.entity_class.id == workspace_id).values(deleted_at=datetime.now())
        )

        self.session.execute(statement)
