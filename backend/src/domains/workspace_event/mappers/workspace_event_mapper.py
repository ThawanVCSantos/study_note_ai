from src.domains.document.schemas.document_response import DocumentResponse
from src.domains.generation.mappers.generation_mappers import GenerationMapper
from src.domains.workspace_event.models.workspace_event import WorkspaceEvent
from src.domains.workspace_event.schemas.workspace_event_response import WorkspaceEventResponse


class WorkspaceEventMapper:
    @staticmethod
    def to_workspace_event_response(workspace_event: WorkspaceEvent) -> WorkspaceEventResponse:
        document = None
        if workspace_event.workspace_document_id:
            document = DocumentResponse.model_validate(workspace_event.worspace_document.document)

        generation = (
            GenerationMapper.to_generation_response(workspace_event.generation)
            if workspace_event.generation_id
            else None
        )

        return WorkspaceEventResponse(
            id=workspace_event.id,
            type=workspace_event.type,
            document=document,
            generation=generation,
            created_at=workspace_event.created_at,
        )
