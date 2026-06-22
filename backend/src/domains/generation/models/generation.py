from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING
from uuid import UUID, uuid4

from sqlalchemy import DateTime, Enum, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.core.database.base import Base
from src.domains.generation.enums.generation_status import GenerationStatus

if TYPE_CHECKING:
    from src.domains.artifact.models.artifact import Artifact
    from src.domains.generation.models.generation_document import GenerationDocument


class Generation(Base):
    __tablename__ = "generation"

    id: Mapped[UUID] = mapped_column(
        primary_key=True,
        default=uuid4,
    )

    workspace_id: Mapped[UUID] = mapped_column(ForeignKey("workspace.id"), nullable=False)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    started_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    finished_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )

    status: Mapped[GenerationStatus] = mapped_column(
        Enum(GenerationStatus, name="generation_status"), default=GenerationStatus.PENDING, nullable=False
    )

    generation_documents: Mapped[list[GenerationDocument]] = relationship(cascade="all, delete-orphan")

    artifacts: Mapped[list[Artifact]] = relationship(cascade="all, delete-orphan")
