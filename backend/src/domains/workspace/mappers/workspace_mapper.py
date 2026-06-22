from datetime import datetime

from src.domains.document.schemas.document_response import DocumentResponse
from src.domains.generation.mappers.generation_mappers import GenerationMapper
from src.domains.workspace.models.workspace import Workspace
from src.domains.workspace.schemas.workspace_details_response import WorkspaceDetailsResponse
from src.domains.workspace.schemas.workspace_response import WorkspaceResponse
from src.domains.workspace_event.mappers.workspace_event_mapper import WorkspaceEventMapper


class WorkspaceMapper:
    @staticmethod
    def to_workspace_response(
        workspace: Workspace,
        last_activity_at: datetime | None = None,
    ) -> WorkspaceResponse:
        activity_at = last_activity_at or workspace.created_at
        active_documents = [
            workspace_document
            for workspace_document in workspace.workspace_documents
            if workspace_document.detached_at is None
        ]

        return WorkspaceResponse(
            id=workspace.id,
            name=workspace.name,
            last_activity_at=activity_at,
            total_documents=len(active_documents),
        )

    @staticmethod
    def to_workspace_details_response(workspace: Workspace) -> WorkspaceDetailsResponse:
        documents = [
            workspace_document.document
            for workspace_document in workspace.workspace_documents
            if workspace_document.detached_at is None
        ]

        return WorkspaceDetailsResponse(
            id=workspace.id,
            name=workspace.name,
            documents=[
                DocumentResponse(id=document.id, original_name=document.original_name) for document in documents
            ],
            events=[
                WorkspaceEventMapper.to_workspace_event_response(workspace_event)
                for workspace_event in workspace.workspace_events
            ],
            generations=[GenerationMapper.to_generation_response(generation) for generation in workspace.generations],
        )
