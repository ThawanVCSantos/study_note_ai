from pydantic import BaseModel

from src.domains.artifact.schemas.content.artifact_theme import ArtifactTheme


class MindMapNode(BaseModel):
    id: str
    label: str
    parent_id: str | None = None
    theme: ArtifactTheme


class MindMapContent(BaseModel):
    root: str
    nodes: list[MindMapNode]
