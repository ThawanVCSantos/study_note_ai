from pydantic import BaseModel


class WorkspaceUpdate(BaseModel):
    name: str
