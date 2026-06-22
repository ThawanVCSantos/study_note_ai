from __future__ import annotations

from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import DateTime, Enum, ForeignKey, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from src.core.database.base import Base
from src.domains.artifact.enums.artifact_status import ArtifactStatus
from src.domains.artifact.enums.artifact_type import ArtifactType


class Artifact(Base):
    __tablename__ = "artifact"

    id: Mapped[UUID] = mapped_column(
        primary_key=True,
        default=uuid4,
    )

    generation_id: Mapped[UUID] = mapped_column(ForeignKey("generation.id"), nullable=False)

    type: Mapped[ArtifactType] = mapped_column(Enum(ArtifactType, name="artifact_type"), nullable=False)

    content: Mapped[dict | list] = mapped_column(JSONB, nullable=False)

    status: Mapped[ArtifactStatus] = mapped_column(
        Enum(ArtifactStatus, name="artifact_status"), default=ArtifactStatus.PENDING, nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
