from pydantic import BaseModel

from src.domains.artifact.enums.artifact_type import ArtifactType


class GenerationCreate(BaseModel):
    artifact_types: list[ArtifactType]
