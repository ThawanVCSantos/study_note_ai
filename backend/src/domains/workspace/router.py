from uuid import UUID

from fastapi import APIRouter, BackgroundTasks, Depends, File, UploadFile, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse

from src.core.database.session import SessionLocal
from src.core.realtime.connection_manager import ConnectionManager
from src.core.storage.provider import get_file_manager
from src.domains.document.schemas.attach_document_from_url_request import AttachDocumentFromUrlRequest
from src.domains.generation.schemas.generation_create import GenerationCreate
from src.domains.generation.schemas.generation_create_response import GenerationCreateResponse
from src.domains.generation.services.generation_runner import GenerationRunner
from src.domains.generation.services.generation_service import GenerationService
from src.domains.workspace.dependencies import get_generation_runner, get_generation_service, get_workspace_service
from src.domains.workspace.mappers.workspace_mapper import WorkspaceMapper
from src.domains.workspace.repositories.workspace_repository import WorkspaceRepository
from src.domains.workspace.schemas.workspace_create import WorkspaceCreate
from src.domains.workspace.schemas.workspace_details_response import WorkspaceDetailsResponse
from src.domains.workspace.schemas.workspace_response import WorkspaceResponse
from src.domains.workspace.schemas.workspace_update import WorkspaceUpdate
from src.domains.workspace.services.workspace_service import WorkspaceService

router = APIRouter(prefix="/workspaces", tags=["Workspaces"])


@router.websocket("/{workspace_id}/ws")
async def workspace_websocket(
    websocket: WebSocket,
    workspace_id: UUID,
):
    manager: ConnectionManager = websocket.app.state.connection_manager

    with SessionLocal() as session:
        repository = WorkspaceRepository(session)

        if not repository.exists_by_id(workspace_id):
            await websocket.close(code=4404, reason="Workspace not found")
            return

    await manager.connect(workspace_id, websocket)

    try:
        while True:
            message = await websocket.receive_text()

            if message == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        pass
    finally:
        manager.disconnect(workspace_id, websocket)


@router.post("", response_model=WorkspaceResponse)
def create_workspace(request: WorkspaceCreate, service: WorkspaceService = Depends(get_workspace_service)):
    workspace = service.create(request)

    return service.to_workspace_response(workspace)


@router.get("/{workspace_id}", response_model=WorkspaceDetailsResponse)
def get_workspace(workspace_id: UUID, service: WorkspaceService = Depends(get_workspace_service)):

    workspace = service.get_by_id(workspace_id)

    return WorkspaceMapper.to_workspace_details_response(workspace)


# TODO: ENDPOINT TEMPORÁRIO PARA TESTES, FUTURAMENTE OS WORKSPACES DISPONÍVEIS SERÃO ATRELADOS AO USUÁRIO
@router.get("", response_model=list[WorkspaceResponse])
def get_workspaces(service: WorkspaceService = Depends(get_workspace_service)):
    workspaces = service.get_all()
    activity_map = service.repository.find_last_activity_by_workspace_ids([workspace.id for workspace in workspaces])

    response = []

    for workspace in workspaces:
        response.append(
            WorkspaceMapper.to_workspace_response(
                workspace,
                activity_map.get(workspace.id, workspace.created_at),
            )
        )

    response = sorted(response, key=lambda x: x.last_activity_at, reverse=True)

    return response


@router.post("/{workspace_id}/documents", response_model=str)
async def attach_document(
    workspace_id: UUID, file: UploadFile = File(...), service: WorkspaceService = Depends(get_workspace_service)
):
    await service.attach_document(workspace_id, file)

    return "Document attached successfully"


@router.post("/{workspace_id}/documents/from-url", response_model=str)
async def attach_document_from_url(
    workspace_id: UUID,
    request: AttachDocumentFromUrlRequest,
    service: WorkspaceService = Depends(get_workspace_service),
):
    await service.attach_document_from_url(workspace_id, str(request.url))

    return "Document attached successfully"


@router.get("/{workspace_id}/documents/{document_id}/download")
def download_document(
    workspace_id: UUID,
    document_id: UUID,
    service: WorkspaceService = Depends(get_workspace_service),
):
    document = service.get_attached_document(workspace_id, document_id)
    file_manager = get_file_manager()
    file_path = file_manager.resolve(document.path)

    return FileResponse(
        path=file_path,
        filename=document.original_name,
        media_type="application/octet-stream",
    )


@router.delete("/{workspace_id}/documents/{document_id}", response_model=str)
def detach_document(
    workspace_id: UUID,
    document_id: UUID,
    service: WorkspaceService = Depends(get_workspace_service),
):
    service.detach_document(workspace_id, document_id)

    return "Document detached successfully"


@router.put("/{workspace_id}", response_model=WorkspaceResponse)
async def update_workspace(
    workspace_id: UUID, request: WorkspaceUpdate, service: WorkspaceService = Depends(get_workspace_service)
):
    workspace = service.update(workspace_id, request)

    return service.to_workspace_response(workspace)


@router.delete("/{workspace_id}", response_model=str)
async def delete_workspace(workspace_id: UUID, service: WorkspaceService = Depends(get_workspace_service)):
    service.delete(workspace_id)

    return "Workspace deleted successfully"


@router.post("/{workspace_id}/generations", response_model=GenerationCreateResponse)
def create_generation(
    workspace_id: UUID,
    request: GenerationCreate,
    background_tasks: BackgroundTasks,
    generation_service: GenerationService = Depends(get_generation_service),
    generation_runner: GenerationRunner = Depends(get_generation_runner),
):
    generation = generation_service.create(workspace_id, request)

    background_tasks.add_task(generation_runner.run, generation.id)

    return GenerationCreateResponse.model_validate(generation)
