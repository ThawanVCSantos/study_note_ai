import logging
from datetime import UTC, datetime
from uuid import UUID

from sqlalchemy.orm import Session

from src.core.database.session import sessionmaker
from src.core.realtime.publisher import RealtimePublisher
from src.domains.artifact.enums.artifact_status import ArtifactStatus
from src.domains.artifact.enums.artifact_type import ArtifactType
from src.domains.artifact.models.artifact import Artifact
from src.domains.generation.enums.generation_status import GenerationStatus
from src.domains.generation.generators.registry import ArtifactGeneratorRegistry
from src.domains.generation.repositories.generation_repository import GenerationRepository
from src.domains.generation.schemas.generation_context import GenerationContext
from src.domains.generation.services.generation_context_builder import GenerationContextBuilder
from src.domains.workspace_event.enums.workspace_event_type import WorkspaceEventType
from src.domains.workspace_event.repositories.workspace_event_repository import WorkspaceEventRepository
from src.domains.workspace_event.services.workspace_event_service import WorkspaceEventService

logger = logging.getLogger(__name__)


class GenerationRunner:
    def __init__(
        self,
        session_factory: sessionmaker[Session],
        publisher: RealtimePublisher,
        generator_registry: ArtifactGeneratorRegistry,
        context_builder: GenerationContextBuilder | None = None,
    ) -> None:
        self.session_factory = session_factory
        self.publisher = publisher
        self.generator_registry = generator_registry
        self.context_builder = context_builder or GenerationContextBuilder()

    def run(self, generation_id: UUID) -> None:
        workspace_id: UUID | None = None

        try:
            workspace_id = self._mark_running(generation_id)

            if workspace_id is None:
                return

            self.publisher.publish_generation_updated(workspace_id, generation_id, GenerationStatus.RUNNING)

            context = self._build_context(generation_id)
            completed_count = self._process_artifacts(generation_id, context)
            final_status = GenerationStatus.COMPLETED if completed_count > 0 else GenerationStatus.FAILED

            workspace_id = self._finalize_generation(generation_id, final_status)

            if workspace_id is None:
                return

            self.publisher.publish_generation_updated(workspace_id, generation_id, final_status)
        except Exception:
            logger.exception("Falha na geração %s", generation_id)

            try:
                workspace_id = self._mark_failed(generation_id) or workspace_id

                if workspace_id is not None:
                    self.publisher.publish_generation_updated(workspace_id, generation_id, GenerationStatus.FAILED)
            except Exception:
                logger.exception(
                    "Falha ao persistir status FAILED da geração %s",
                    generation_id,
                )

    def _build_context(self, generation_id: UUID) -> GenerationContext:
        with self.session_factory() as session:
            return self.context_builder.build_by_id(session, generation_id)

    def _load_artifact_jobs(
        self,
        generation_id: UUID,
    ) -> list[tuple[UUID, ArtifactType]]:
        with self.session_factory() as session:
            generation = GenerationRepository(session).find_by_id_with_relations(generation_id)

            if generation is None:
                return []

            return [(artifact.id, artifact.type) for artifact in generation.artifacts]

    def _process_artifacts(
        self,
        generation_id: UUID,
        context: GenerationContext,
    ) -> int:
        artifact_jobs = self._load_artifact_jobs(generation_id)
        completed_count = 0

        for artifact_id, artifact_type in artifact_jobs:
            try:
                generator = self.generator_registry.get(artifact_type)
                content = generator.generate(context)
                self._save_artifact_completed(artifact_id, content.model_dump(mode="json"))
                completed_count += 1
            except Exception:
                logger.exception(
                    "Falha ao gerar artefato %s da geração %s",
                    artifact_type,
                    generation_id,
                )
                self._save_artifact_failed(artifact_id)

        return completed_count

    def _save_artifact_completed(self, artifact_id: UUID, content: dict | list) -> None:
        with self.session_factory() as session:
            with session.begin():
                artifact = session.get(Artifact, artifact_id)

                if artifact is None:
                    return

                artifact.content = content
                artifact.status = ArtifactStatus.COMPLETED

    def _save_artifact_failed(self, artifact_id: UUID) -> None:
        with self.session_factory() as session:
            with session.begin():
                artifact = session.get(Artifact, artifact_id)

                if artifact is None:
                    return

                artifact.status = ArtifactStatus.FAILED

    def _mark_running(self, generation_id: UUID) -> UUID | None:
        with self.session_factory() as session:
            with session.begin():
                generation = self._get_generation(session, generation_id)

                if generation is None:
                    return None

                generation.status = GenerationStatus.RUNNING
                generation.started_at = datetime.now(UTC)

                for artifact in generation.artifacts:
                    artifact.status = ArtifactStatus.RUNNING

                return generation.workspace_id

    def _finalize_generation(
        self,
        generation_id: UUID,
        final_status: GenerationStatus,
    ) -> UUID | None:
        with self.session_factory() as session:
            with session.begin():
                generation = self._get_generation(session, generation_id)

                if generation is None:
                    return None

                generation.status = final_status
                generation.finished_at = datetime.now(UTC)

                event_type = (
                    WorkspaceEventType.GENERATION_COMPLETED
                    if final_status == GenerationStatus.COMPLETED
                    else WorkspaceEventType.GENERATION_FAILED
                )

                self._update_generation_event(
                    session,
                    generation_id,
                    event_type,
                )

                return generation.workspace_id

    def _mark_failed(self, generation_id: UUID) -> UUID | None:
        with self.session_factory() as session:
            with session.begin():
                generation = self._get_generation(session, generation_id)

                if generation is None:
                    return None

                generation.status = GenerationStatus.FAILED
                generation.finished_at = datetime.now(UTC)

                for artifact in generation.artifacts:
                    if artifact.status == ArtifactStatus.RUNNING:
                        artifact.status = ArtifactStatus.FAILED

                self._update_generation_event(
                    session,
                    generation_id,
                    WorkspaceEventType.GENERATION_FAILED,
                )

                return generation.workspace_id

    def _get_generation(
        self,
        session: Session,
        generation_id: UUID,
    ):
        return GenerationRepository(session).find_by_id_with_relations(generation_id)

    def _update_generation_event(
        self,
        session: Session,
        generation_id: UUID,
        event_type: WorkspaceEventType,
    ) -> None:
        event_service = WorkspaceEventService(session, WorkspaceEventRepository(session))
        event_service.update_generation_event_type(generation_id, event_type)
