from src.domains.artifact.schemas.artifact_response import ArtifactResponse
from src.domains.document.schemas.document_response import DocumentResponse
from src.domains.generation.models.generation import Generation
from src.domains.generation.schemas.generation_response import GenerationResponse


class GenerationMapper:
    @staticmethod
    def to_generation_response(generation: Generation) -> GenerationResponse:
        return GenerationResponse(
            id=generation.id,
            status=generation.status,
            created_at=generation.created_at,
            started_at=generation.started_at,
            finished_at=generation.finished_at,
            documents=[
                DocumentResponse.model_validate(generation_document.document)
                for generation_document in generation.generation_documents
            ],
            artifacts=[ArtifactResponse.model_validate(artifact) for artifact in generation.artifacts],
        )
