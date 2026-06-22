from datetime import datetime
from uuid import UUID

from fastapi import UploadFile
from sqlalchemy.orm import Session

from src.core.exceptions import NotFoundException
from src.domains.document.models.document import Document
from src.domains.document.services.document_processing_service import DocumentProcessingService
from src.domains.document.services.document_service import DocumentService
from src.domains.document.services.page_html_fetcher import PageHtmlFetcher
from src.domains.document.utils.html_filename import build_html_filename
from src.domains.workspace.repositories.workspace_repository import WorkspaceRepository
from src.domains.workspace_document.models.workspace_document import WorkspaceDocument
from src.domains.workspace_document.repositories.workspace_document_repository import WorkspaceDocumentRepository
from src.domains.workspace_event.enums.workspace_event_type import WorkspaceEventType
from src.domains.workspace_event.services.workspace_event_service import WorkspaceEventService


class WorkspaceDocumentService:
    def __init__(
        self,
        session: Session,
        repository: WorkspaceDocumentRepository,
        document_service: DocumentService,
        page_html_fetcher: PageHtmlFetcher,
        workspace_repository: WorkspaceRepository,
        document_processing_service: DocumentProcessingService,
        workspace_event_service: WorkspaceEventService,
    ):
        self.session = session
        self.repository = repository
        self.document_service = document_service
        self.page_html_fetcher = page_html_fetcher
        self.workspace_repository = workspace_repository
        self.document_processing_service = document_processing_service
        self.workspace_event_service = workspace_event_service

    def attach(self, workspace_id: UUID, document_id: UUID) -> WorkspaceDocument:
        workspace_document = WorkspaceDocument(
            workspace_id=workspace_id,
            document_id=document_id,
        )

        workspace_document = self.repository.save(workspace_document)
        self.session.flush()

        self.workspace_event_service.create_document_event(
            workspace_id, workspace_document.id, WorkspaceEventType.DOCUMENT_ATTACHED
        )

        return workspace_document

    async def attach_from_upload(self, workspace_id: UUID, upload_file: UploadFile) -> WorkspaceDocument:
        with self.session.begin():
            document = await self.document_service.create(upload_file)

            workspace_document = self.attach_and_process(workspace_id, document)

        return workspace_document

    async def attach_from_url(self, workspace_id: UUID, url: str) -> WorkspaceDocument:
        capture = await self.page_html_fetcher.fetch(url)

        filename = build_html_filename(capture.title, capture.url)
        content = capture.html.encode("utf-8")

        with self.session.begin():
            if not self.workspace_repository.exists_by_id(workspace_id):
                raise NotFoundException("workspace.not_found")

            document = self.document_service.create_from_bytes(content, filename)
            workspace_document = self.attach_and_process(workspace_id, document)

        return workspace_document

    def attach_and_process(self, workspace_id: UUID, document: Document) -> WorkspaceDocument:
        workspace_document = self.attach(workspace_id, document.id)
        self.document_processing_service.process(document)

        return workspace_document

    def get_attached_document(self, workspace_id: UUID, document_id: UUID) -> Document:
        workspace_document = self.repository.find_by_workspace_id_and_document_id(
            workspace_id,
            document_id,
        )

        if workspace_document is None:
            raise NotFoundException("workspace_document.not_found")

        return workspace_document.document

    def detach_by_document_id(self, workspace_id: UUID, document_id: UUID) -> WorkspaceDocument:
        workspace_document = self.repository.find_by_workspace_id_and_document_id(
            workspace_id,
            document_id,
        )

        if workspace_document is None:
            raise NotFoundException("workspace_document.not_found")

        return self._detach_workspace_document(workspace_document)

    def detach(self, workspace_document_id: UUID) -> WorkspaceDocument:
        workspace_document = self.repository.find_by_id(workspace_document_id)

        if workspace_document is None:
            raise NotFoundException("workspace_document.not_found")

        return self._detach_workspace_document(workspace_document)

    def _detach_workspace_document(self, workspace_document: WorkspaceDocument) -> WorkspaceDocument:
        workspace_document.detached_at = datetime.now()
        workspace_document = self.repository.save(workspace_document)

        self.workspace_event_service.create_document_event(
            workspace_document.workspace_id,
            workspace_document.id,
            WorkspaceEventType.DOCUMENT_DETACHED,
        )

        return workspace_document
