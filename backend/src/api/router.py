from fastapi import APIRouter

from src.domains.workspace.router import router as workspace_router

api_router = APIRouter()

api_router.include_router(workspace_router)
