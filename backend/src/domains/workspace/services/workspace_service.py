from uuid import UUID

from fastapi import UploadFile
from sqlalchemy.orm import Session

from src.core.exceptions import NotFoundException
from src.domains.document.models.document import Document
from src.domains.workspace.models.workspace import Workspace
from src.domains.workspace.repositories.workspace_repository import WorkspaceRepository
from src.domains.workspace.schemas.workspace_create import WorkspaceCreate
from src.domains.workspace.schemas.workspace_response import WorkspaceResponse
from src.domains.workspace.schemas.workspace_update import WorkspaceUpdate
from src.domains.workspace_document.models.workspace_document import WorkspaceDocument
from src.domains.workspace_document.services.workspace_document_service import WorkspaceDocumentService
from src.domains.workspace_event.enums.workspace_event_type import WorkspaceEventType
from src.domains.workspace_event.services.workspace_event_service import WorkspaceEventService


class WorkspaceService:
    def __init__(
        self,
        session: Session,
        repository: WorkspaceRepository,
        workspace_document_service: WorkspaceDocumentService,
        workspace_event_service: WorkspaceEventService,
    ):
        self.session = session
        self.repository = repository
        self.workspace_document_service = workspace_document_service
        self.workspace_event_service = workspace_event_service

    def create(self, data: WorkspaceCreate) -> Workspace:
        workspace = Workspace(name=data.name)

        with self.session.begin():
            workspace = self.repository.save(workspace)
            self.session.flush()

            self.workspace_event_service.create(workspace.id, WorkspaceEventType.WORKSPACE_CREATED)

        return workspace

    def update(self, workspace_id: UUID, data: WorkspaceUpdate) -> Workspace:
        with self.session.begin():
            workspace = self.repository.find_by_id(workspace_id)

            if workspace is None:
                raise NotFoundException("workspace.not_found")

            workspace.name = data.name
            workspace = self.repository.save(workspace)

        return workspace

    def get_by_id(self, workspace_id: UUID) -> Workspace:
        workspace = self.repository.find_by_id(workspace_id)

        if workspace is None:
            raise NotFoundException("workspace.not_found")

        return workspace

    async def attach_document(self, workspace_id: UUID, upload_file: UploadFile) -> WorkspaceDocument:
        return await self.workspace_document_service.attach_from_upload(workspace_id, upload_file)

    async def attach_document_from_url(self, workspace_id: UUID, url: str) -> WorkspaceDocument:
        return await self.workspace_document_service.attach_from_url(workspace_id, url)

    def get_attached_document(self, workspace_id: UUID, document_id: UUID) -> Document:
        if not self.repository.exists_by_id(workspace_id):
            raise NotFoundException("workspace.not_found")

        return self.workspace_document_service.get_attached_document(workspace_id, document_id)

    def detach_document(self, workspace_id: UUID, document_id: UUID) -> None:
        with self.session.begin():
            if not self.repository.exists_by_id(workspace_id):
                raise NotFoundException("workspace.not_found")

            self.workspace_document_service.detach_by_document_id(workspace_id, document_id)

    # TODO: Método temporário para testes, futuramente os workspaces disponíveis serão atrelados ao usuário
    def get_all(self) -> list[Workspace]:
        return self.repository.find_all_not_deleted()

    def to_workspace_response(self, workspace: Workspace) -> WorkspaceResponse:
        from src.domains.workspace.mappers.workspace_mapper import WorkspaceMapper

        activity_map = self.repository.find_last_activity_by_workspace_ids([workspace.id])

        return WorkspaceMapper.to_workspace_response(
            workspace,
            activity_map.get(workspace.id, workspace.created_at),
        )

    def delete(self, workspace_id: UUID) -> None:
        with self.session.begin():
            self.repository.delete(workspace_id)

        return workspace_id
