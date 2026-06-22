from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from src.core.database.repositories.base_repository import BaseRepository
from src.domains.workspace_document.models.workspace_document import WorkspaceDocument


class WorkspaceDocumentRepository(BaseRepository[WorkspaceDocument, UUID]):
    def __init__(self, session: Session):
        super().__init__(session, WorkspaceDocument, UUID)

    def find_by_workspace_id_and_not_detached(self, workspace_id: UUID) -> list[WorkspaceDocument]:
        statement = select(self.entity_class).where(
            self.entity_class.workspace_id == workspace_id, self.entity_class.detached_at.is_(None)
        )

        return self.session.scalars(statement).all()

    def find_by_workspace_id_and_document_id(
        self,
        workspace_id: UUID,
        document_id: UUID,
    ) -> WorkspaceDocument | None:
        statement = (
            select(self.entity_class)
            .options(joinedload(self.entity_class.document))
            .where(
                self.entity_class.workspace_id == workspace_id,
                self.entity_class.document_id == document_id,
                self.entity_class.detached_at.is_(None),
            )
        )

        return self.session.scalar(statement)
