from fastapi import Depends
from sqlalchemy.orm import Session

from src.core.database.provider import get_db
from src.core.document_processing.registry import ParserRegistry
from src.core.storage.provider import get_file_manager
from src.domains.document.repositories.document_repository import DocumentRepository
from src.domains.document.services.document_processing_service import DocumentProcessingService
from src.domains.document.services.document_service import DocumentService
from src.domains.document.services.page_html_fetcher import PageHtmlFetcher
from src.domains.generation.dependencies import get_generation_runner
from src.domains.generation.repositories.generation_repository import GenerationRepository
from src.domains.generation.services.generation_service import GenerationService
from src.domains.workspace.repositories.workspace_repository import WorkspaceRepository
from src.domains.workspace.services.workspace_service import WorkspaceService
from src.domains.workspace_document.repositories.workspace_document_repository import WorkspaceDocumentRepository
from src.domains.workspace_document.services.workspace_document_service import WorkspaceDocumentService
from src.domains.workspace_event.repositories.workspace_event_repository import WorkspaceEventRepository
from src.domains.workspace_event.services.workspace_event_service import WorkspaceEventService

__all__ = ["get_generation_runner"]


def get_workspace_event_service(
    session: Session = Depends(get_db),
) -> WorkspaceEventService:
    repository = WorkspaceEventRepository(session)
    return WorkspaceEventService(session, repository)


def get_workspace_service(
    session: Session = Depends(get_db),
) -> WorkspaceService:

    repository = WorkspaceRepository(session)

    file_manager = get_file_manager()

    document_repository = DocumentRepository(session)
    document_service = DocumentService(session, document_repository, file_manager)

    workspace_document_repository = WorkspaceDocumentRepository(session)
    page_html_fetcher = PageHtmlFetcher()

    document_processing_service = DocumentProcessingService(
        session, document_repository, file_manager, ParserRegistry()
    )

    workspace_event_service = get_workspace_event_service(session)

    workspace_document_service = WorkspaceDocumentService(
        session,
        workspace_document_repository,
        document_service,
        page_html_fetcher,
        repository,
        document_processing_service,
        workspace_event_service,
    )

    return WorkspaceService(session, repository, workspace_document_service, workspace_event_service)


def get_generation_service(
    session: Session = Depends(get_db),
) -> GenerationService:
    repository = GenerationRepository(session)

    workspace_document_repository = WorkspaceDocumentRepository(session)
    workspace_event_service = get_workspace_event_service(session)
    return GenerationService(session, repository, workspace_document_repository, workspace_event_service)
