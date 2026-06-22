from uuid import UUID

from sqlalchemy.orm import Session

from src.domains.workspace_event.enums.workspace_event_type import WorkspaceEventType
from src.domains.workspace_event.models.workspace_event import WorkspaceEvent
from src.domains.workspace_event.repositories.workspace_event_repository import WorkspaceEventRepository


class WorkspaceEventService:
    def __init__(self, session: Session, repository: WorkspaceEventRepository):
        self.session = session
        self.repository = repository

    def create(self, workspace_id: UUID, event_type: WorkspaceEventType) -> WorkspaceEvent:
        workspace_event = self._build_event(workspace_id, event_type)

        return self.repository.save(workspace_event)

    def create_document_event(
        self, workspace_id: UUID, workspace_document_id: UUID, event_type: WorkspaceEventType
    ) -> WorkspaceEvent:
        workspace_event = self._build_event(workspace_id, event_type)
        workspace_event.workspace_document_id = workspace_document_id

        return self.repository.save(workspace_event)

    def create_generation_event(
        self, workspace_id: UUID, generation_id: UUID, event_type: WorkspaceEventType
    ) -> WorkspaceEvent:
        workspace_event = self._build_event(workspace_id, event_type)
        workspace_event.generation_id = generation_id

        return self.repository.save(workspace_event)

    def update_generation_event_type(
        self, generation_id: UUID, event_type: WorkspaceEventType
    ) -> WorkspaceEvent | None:
        workspace_event = self.repository.find_by_generation_id(generation_id)

        if workspace_event is None:
            return None

        workspace_event.type = event_type

        return workspace_event

    def _build_event(self, workspace_id: UUID, event_type: WorkspaceEventType) -> WorkspaceEvent:
        return WorkspaceEvent(
            workspace_id=workspace_id,
            type=event_type,
        )
