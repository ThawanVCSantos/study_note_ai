from uuid import UUID

from pydantic import BaseModel

from src.domains.artifact.enums.artifact_status import ArtifactStatus
from src.domains.artifact.enums.artifact_type import ArtifactType


class ArtifactResponse(BaseModel):
    id: UUID
    type: ArtifactType
    content: dict | list
    status: ArtifactStatus

    model_config = {
        "from_attributes": True,
    }
