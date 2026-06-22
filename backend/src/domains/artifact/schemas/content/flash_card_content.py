from pydantic import BaseModel

from src.domains.artifact.schemas.content.artifact_theme import ArtifactTheme


class FlashCardItem(BaseModel):
    front: str
    back: str
    theme: ArtifactTheme


class FlashCardContent(BaseModel):
    cards: list[FlashCardItem]
