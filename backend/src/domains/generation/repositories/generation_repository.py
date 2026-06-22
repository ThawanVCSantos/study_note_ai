from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from src.core.database.repositories.base_repository import BaseRepository
from src.domains.generation.models.generation import Generation
from src.domains.generation.models.generation_document import GenerationDocument


class GenerationRepository(BaseRepository[Generation, UUID]):
    def __init__(self, session: Session):
        super().__init__(session, Generation, UUID)

    def find_by_id_with_relations(self, generation_id: UUID) -> Generation | None:
        statement = (
            select(Generation)
            .where(Generation.id == generation_id)
            .options(
                selectinload(Generation.artifacts),
                selectinload(Generation.generation_documents).selectinload(GenerationDocument.document),
            )
        )

        return self.session.scalar(statement)
