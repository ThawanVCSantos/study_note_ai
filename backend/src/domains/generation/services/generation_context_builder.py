from uuid import UUID

from sqlalchemy.orm import Session

from src.core.exceptions import ValidationException
from src.domains.generation.models.generation import Generation
from src.domains.generation.repositories.generation_repository import GenerationRepository
from src.domains.generation.schemas.generation_context import GenerationContext, GenerationSourceDocument


class GenerationContextBuilder:
    def build(self, session: Session, generation: Generation) -> GenerationContext:
        source_documents: list[GenerationSourceDocument] = []

        for generation_document in generation.generation_documents:
            document = generation_document.document
            content = document.content

            if content is None or not content.strip():
                continue

            source_documents.append(
                GenerationSourceDocument(
                    document_id=document.id,
                    original_name=document.original_name,
                    content=content,
                )
            )

        if len(source_documents) == 0:
            raise ValidationException("generation.no_document_content")

        return GenerationContext(
            generation_id=generation.id,
            workspace_id=generation.workspace_id,
            source_documents=source_documents,
        )

    def build_by_id(self, session: Session, generation_id: UUID) -> GenerationContext:
        generation = GenerationRepository(session).find_by_id_with_relations(generation_id)

        if generation is None:
            raise ValidationException("generation.not_found")

        return self.build(session, generation)
