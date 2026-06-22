from uuid import UUID

from sqlalchemy.orm import Session

from src.core.exceptions import ValidationException
from src.domains.artifact.enums.artifact_status import ArtifactStatus
from src.domains.artifact.models.artifact import Artifact
from src.domains.generation.enums.generation_status import GenerationStatus
from src.domains.generation.models.generation import Generation
from src.domains.generation.models.generation_document import GenerationDocument
from src.domains.generation.repositories.generation_repository import GenerationRepository
from src.domains.generation.schemas.generation_create import GenerationCreate
from src.domains.workspace_document.repositories.workspace_document_repository import WorkspaceDocumentRepository
from src.domains.workspace_event.enums.workspace_event_type import WorkspaceEventType
from src.domains.workspace_event.services.workspace_event_service import WorkspaceEventService


class GenerationService:
    def __init__(
        self,
        session: Session,
        generation_repository: GenerationRepository,
        workspace_document_repository: WorkspaceDocumentRepository,
        workspace_event_service: WorkspaceEventService,
    ):
        self.session = session
        self.generation_repository = generation_repository
        self.workspace_document_repository = workspace_document_repository
        self.workspace_event_service = workspace_event_service

    def create(self, workspace_id: UUID, generation_create: GenerationCreate) -> Generation:
        with self.session.begin():
            workspace_documents = self.workspace_document_repository.find_by_workspace_id_and_not_detached(workspace_id)

            # TODO: Criar Exception para entidades não encontradas e centralizar tratamento de erros da API
            if len(workspace_documents) == 0:
                raise ValidationException("generation.no_documents")

            generation = Generation(workspace_id=workspace_id, status=GenerationStatus.PENDING)

            generation.generation_documents = [
                GenerationDocument(document_id=workspace_document.document_id)
                for workspace_document in workspace_documents
            ]

            generation.artifacts = [
                Artifact(type=artifact_type, status=ArtifactStatus.PENDING, content={})
                for artifact_type in generation_create.artifact_types
            ]

            generation = self.generation_repository.save(generation)

            self.session.flush()

            self.workspace_event_service.create_generation_event(
                workspace_id, generation.id, WorkspaceEventType.GENERATION_STARTED
            )

        return generation
